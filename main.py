
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.errors import DuplicateKeyError
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional, List
import os
from dotenv import load_dotenv
import shutil
from pathlib import Path
from bson import ObjectId

load_dotenv()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-this")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Database
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/undrstanding")
client = AsyncIOMotorClient(MONGODB_URI)
db = client.undrstanding

# Create uploads directory
uploads_dir = Path("uploads")
uploads_dir.mkdir(exist_ok=True)

# Models
class User:
    def __init__(self, name: str, email: str, password: str):
        self.name = name
        self.email = email
        self.password = password
        self.joinedDate = datetime.now()
        self.progress = {"completedCourses": [], "completedQuizzes": []}

class Video:
    def __init__(self, title: str, description: str, url: str, creator: str):
        self.title = title
        self.description = description
        self.url = url
        self.creator = creator
        self.likes = []
        self.comments = []
        self.views = 0
        self.createdAt = datetime.now()

# Auth functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("userId")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Could not validate credentials")
        user = await db.users.find_one({"_id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

# Routes
@app.post("/api/auth/signup")
async def signup(name: str = Form(...), email: str = Form(...), password: str = Form(...)):
    try:
        hashed_password = get_password_hash(password)
        user_data = {
            "name": name,
            "email": email,
            "password": hashed_password,
            "joinedDate": datetime.now(),
            "progress": {"completedCourses": [], "completedQuizzes": []}
        }
        result = await db.users.insert_one(user_data)
        user_id = str(result.inserted_id)
        
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"userId": user_id}, expires_delta=access_token_expires
        )
        
        return {
            "token": access_token,
            "user": {"id": user_id, "name": name, "email": email}
        }
    except DuplicateKeyError:
        raise HTTPException(status_code=400, detail="Email already registered")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/login")
async def login(email: str = Form(...), password: str = Form(...)):
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user["password"]):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"userId": str(user["_id"])}, expires_delta=access_token_expires
    )
    
    return {
        "token": access_token,
        "user": {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}
    }

@app.get("/api/videos")
async def get_videos():
    videos = []
    async for video in db.videos.find().sort("createdAt", -1):
        # Convert ObjectId to string for creator lookup
        creator_id = video["creator"]
        if isinstance(creator_id, str):
            creator_id = ObjectId(creator_id)
        
        creator = await db.users.find_one({"_id": creator_id})
        video["_id"] = str(video["_id"])
        video["creator"] = creator["name"] if creator else "Unknown"
        video["author"] = video["creator"]
        videos.append(video)
    return videos

@app.post("/api/videos")
async def create_video(
    title: str = Form(...),
    description: str = Form(""),
    video: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if not title or not video:
        raise HTTPException(status_code=400, detail="Title and video file are required")
    
    # Save video file
    file_extension = video.filename.split(".")[-1]
    filename = f"{datetime.now().timestamp()}_{hash(video.filename)}.{file_extension}"
    file_path = uploads_dir / filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(video.file, buffer)
    
    video_data = {
        "title": title.strip(),
        "description": description.strip() if description else "",
        "url": f"/uploads/{filename}",
        "creator": ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"],
        "likes": [],
        "comments": [],
        "views": 0,
        "createdAt": datetime.now()
    }
    
    result = await db.videos.insert_one(video_data)
    video_data["_id"] = str(result.inserted_id)
    return video_data

@app.post("/api/videos/{video_id}/like")
async def toggle_like(video_id: str, current_user: dict = Depends(get_current_user)):
    try:
        video_object_id = ObjectId(video_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid video ID")
        
    video = await db.videos.find_one({"_id": video_object_id})
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    
    user_id = ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"]
    likes = video.get("likes", [])
    
    if user_id in likes:
        likes.remove(user_id)
    else:
        likes.append(user_id)
    
    await db.videos.update_one({"_id": video_object_id}, {"$set": {"likes": likes}})
    updated_video = await db.videos.find_one({"_id": video_object_id})
    updated_video["_id"] = str(updated_video["_id"])
    return updated_video

@app.post("/api/videos/{video_id}/comment")
async def add_comment(
    video_id: str,
    text: str = Form(...),
    current_user: dict = Depends(get_current_user)
):
    try:
        video_object_id = ObjectId(video_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid video ID")
        
    video = await db.videos.find_one({"_id": video_object_id})
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    
    comment = {
        "user": ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"],
        "text": text,
        "createdAt": datetime.now()
    }
    
    await db.videos.update_one(
        {"_id": video_object_id},
        {"$push": {"comments": comment}}
    )
    
    updated_video = await db.videos.find_one({"_id": video_object_id})
    updated_video["_id"] = str(updated_video["_id"])
    return updated_video

@app.put("/api/user/profile")
async def update_profile(
    name: str = Form(...),
    email: str = Form(...),
    bio: str = Form(""),
    current_user: dict = Depends(get_current_user)
):
    try:
        user_id = ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"]
        
        # Check if email is already taken by another user
        existing_user = await db.users.find_one({"email": email, "_id": {"$ne": user_id}})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already taken")
        
        update_data = {
            "name": name.strip(),
            "email": email.strip(),
            "bio": bio.strip(),
            "updatedAt": datetime.now()
        }
        
        await db.users.update_one({"_id": user_id}, {"$set": update_data})
        
        updated_user = await db.users.find_one({"_id": user_id})
        return {
            "id": str(updated_user["_id"]),
            "name": updated_user["name"],
            "email": updated_user["email"],
            "bio": updated_user.get("bio", "")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/api/user/password")
async def update_password(
    current_password: str = Form(...),
    new_password: str = Form(...),
    current_user: dict = Depends(get_current_user)
):
    try:
        # Verify current password
        if not verify_password(current_password, current_user["password"]):
            raise HTTPException(status_code=400, detail="Current password is incorrect")
        
        # Validate new password
        if len(new_password) < 6:
            raise HTTPException(status_code=400, detail="New password must be at least 6 characters long")
        
        # Hash new password
        hashed_password = get_password_hash(new_password)
        
        # Update password in database
        user_id = ObjectId(current_user["_id"]) if isinstance(current_user["_id"], str) else current_user["_id"]
        await db.users.update_one(
            {"_id": user_id},
            {"$set": {"password": hashed_password, "updatedAt": datetime.now()}}
        )
        
        return {"message": "Password updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Serve static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/UndrStanding/Undrstanding-main", StaticFiles(directory="UndrStanding/Undrstanding-main"), name="static")

@app.get("/")
async def read_root():
    return FileResponse("UndrStanding/Undrstanding-main/index.html")

@app.get("/{path:path}")
async def serve_static(path: str):
    file_path = f"UndrStanding/Undrstanding-main/{path}"
    if os.path.exists(file_path):
        return FileResponse(file_path)
    else:
        return FileResponse("UndrStanding/Undrstanding-main/index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
