// API endpoints
const API_URL = window.location.origin + '/api';

// Global variables
let videos = [];

// Utility functions
async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Don't set Content-Type for FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(url, {
    ...options,
    headers
  });
}

// Load videos from backend
async function loadVideosFromAPI() {
  try {
    const response = await fetchWithAuth(`${API_URL}/videos`);
    if (response.ok) {
      videos = await response.json();
      loadVideos();
    } else {
      console.error('Failed to load videos');
    }
  } catch (error) {
    console.error('Error loading videos:', error);
  }
}

// Video interactions
async function handleLike(videoId) {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please log in to like videos');
    return;
  }

  try {
    const response = await fetchWithAuth(`${API_URL}/videos/${videoId}/like`, {
      method: 'POST'
    });
    if (response.ok) {
      const data = await response.json();
      updateVideoCard(videoId, data);
    }
  } catch (error) {
    console.error('Error liking video:', error);
  }
}

async function handleComment(videoId, commentText) {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please log in to comment');
    return;
  }

  try {
    const formData = new FormData();
    formData.append('text', commentText);
    
    const response = await fetchWithAuth(`${API_URL}/videos/${videoId}/comment`, {
      method: 'POST',
      body: formData
    });
    
    if (response.ok) {
      const data = await response.json();
      updateVideoCard(videoId, data);
    }
  } catch (error) {
    console.error('Error posting comment:', error);
  }
}

async function handleVideoUpload(event) {
  event.preventDefault();
  
  // Check if user is logged in
  const token = localStorage.getItem('token');
  let user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // If no user in localStorage, create a mock user for testing
  if (!user.id) {
    user = {
      id: 'user_' + Date.now(),
      name: 'Guest User',
      email: 'guest@example.com'
    };
    localStorage.setItem('user', JSON.stringify(user));
  }

  const formData = new FormData();
  const title = document.getElementById('videoTitle').value.trim();
  const description = document.getElementById('videoDescription')?.value?.trim() || '';
  const videoFile = document.getElementById('videoFile').files[0];
  const thumbnailFile = document.getElementById('thumbnailFile')?.files[0];

  if (!title || !videoFile) {
    showNotification('Please provide both title and video file', 'error');
    return;
  }

  formData.append('title', title);
  formData.append('description', description);
  formData.append('video', videoFile);
  formData.append('creator', user.name || 'Unknown');
  formData.append('author', user.name || 'Unknown');
  formData.append('user_id', user.id);
  
  if (thumbnailFile) {
    formData.append('thumbnail', thumbnailFile);
  }

  // Show loading state
  const submitBtn = document.querySelector('#uploadForm button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Uploading...';
  submitBtn.disabled = true;

  try {
    const response = await fetchWithAuth(`${API_URL}/videos`, {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      showNotification('Video uploaded successfully!', 'success');
      document.getElementById('uploadForm').reset();
      clearFileSelections();
      document.getElementById('uploadDialog').style.display = 'none';
      loadVideosFromAPI();
    } else {
      const errorText = await response.text();
      let errorMessage = 'Unknown error';
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData.detail || errorData.message || 'Upload failed';
      } catch {
        errorMessage = errorText || 'Upload failed';
      }
      showNotification('Upload failed: ' + errorMessage, 'error');
    }
  } catch (error) {
    console.error('Error uploading video:', error);
    showNotification('Upload failed. Please check your connection and try again.', 'error');
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

function clearFileSelections() {
  const videoUploadArea = document.getElementById('videoUploadArea');
  const thumbnailUploadArea = document.getElementById('thumbnailUploadArea');
  const videoInput = document.getElementById('videoFile');
  const thumbnailInput = document.getElementById('thumbnailFile');
  const selectedVideo = document.getElementById('selectedVideo');
  const selectedThumbnail = document.getElementById('selectedThumbnail');
  const thumbnailPreview = document.getElementById('thumbnailPreview');
  
  // Reset upload areas
  if (videoUploadArea) {
    videoUploadArea.innerHTML = `
      <div class="icon"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M23 7l-7 5 7 5V7z"></path>
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
        </svg>
        </div>
      <p>Drag and drop your video here or click to browse</p>
      <p class="file-types">Supported formats: MP4, WebM, MOV</p>
    `;
  }
  
  if (thumbnailUploadArea) {
    thumbnailUploadArea.innerHTML = `
      <div class="icon"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21,15 16,10 5,21"></polyline>
        </svg>
        </div>
      <p>Drag and drop thumbnail image here or click to browse</p>
      <p class="file-types">Supported formats: JPG, PNG, WebP</p>
    `;
  }
  
  // Clear file inputs
  if (videoInput) videoInput.value = '';
  if (thumbnailInput) thumbnailInput.value = '';
  
  // Hide selected file containers
  if (selectedVideo) selectedVideo.style.display = 'none';
  if (selectedThumbnail) selectedThumbnail.style.display = 'none';
  if (thumbnailPreview) thumbnailPreview.innerHTML = '';
}

function updateVideoCard(videoId, videoData) {
  const videoIndex = videos.findIndex(v => v._id === videoId);
  if (videoIndex !== -1) {
    videos[videoIndex] = videoData;
    loadVideos();
  }
}

// Initialize the application
function initializeApp() {
  setupSearch();
  loadVideosFromAPI(); // Load real videos from API
  setupFilters();
  setupUploadDialog();
  setupBackToTop();
  checkAuthStatus();
}

function checkAuthStatus() {
  const uploadBtn = document.getElementById('uploadBtn');
  
  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      const uploadDialog = document.getElementById('uploadDialog');
      if (uploadDialog) {
        uploadDialog.style.display = 'flex';
      }
    });
  }
}

// Helper functions
function formatViews(views) {
  if (views >= 1000000) {
    return `${(views / 1000000).toFixed(1)}M`;
  } else if (views >= 1000) {
    return `${(views / 1000).toFixed(1)}K`;
  }
  return views.toString();
}

function formatDate(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(date).toLocaleDateString();
}

function loadVideos(filteredVideos = videos) {
  const videoGrid = document.querySelector('.videos-grid');
  if (videoGrid) {
    videoGrid.innerHTML = '';
    filteredVideos.forEach(video => {
      videoGrid.appendChild(createVideoCard(video));
    });
  }
}

function createVideoCard(video) {
  const card = document.createElement('div');
  card.className = 'video-card';
  
  // Use video URL if available, otherwise fallback to thumbnail
  const videoSrc = video.url ? video.url : 'assets/project-thumbnail.svg';
  const isVideoFile = video.url && (video.url.includes('.mp4') || video.url.includes('.webm') || video.url.includes('.mov'));
  
  card.innerHTML = `
    <div class="video-thumbnail">
      ${isVideoFile ? 
        `<video src="${videoSrc}" muted preload="metadata" style="width: 100%; height: 100%; object-fit: cover;">
           <img src="assets/project-thumbnail.svg" alt="${video.title}" style="width: 100%; height: 100%; object-fit: cover;">
         </video>` :
        `<img src="${videoSrc}" alt="${video.title}" style="width: 100%; height: 100%; object-fit: cover;">`
      }
      <div class="video-actions">
        <button onclick="handleLike('${video._id}')" class="action-btn ${video.likes && video.likes.includes(localStorage.getItem('userId')) ? 'liked' : ''}">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
          </svg>
          <span>${video.likes ? video.likes.length : 0}</span>
        </button>
        <button onclick="showComments('${video._id}')" class="action-btn">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
          </svg>
          <span>${video.comments ? video.comments.length : 0}</span>
        </button>
      </div>
    </div>
    <div class="video-info">
      <h3 class="video-title">${video.title}</h3>
      <p class="video-description">${video.description || ''}</p>
      <div class="learner-info">
        <div class="learner-avatar">
          <img src="assets/default-profile.svg" alt="${video.creator || video.author || 'Unknown'}">
        </div>
        <div class="learner-details">
          <span class="learner-name">${video.creator || video.author || 'Unknown'}</span>
          <div class="video-meta">
            <span class="video-views">${formatViews(video.views || 0)} views</span>
            <span class="video-date">${formatDate(video.createdAt || video.uploadDate || new Date())}</span>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Add click event to play video if it's a video file
  if (isVideoFile) {
    const videoElement = card.querySelector('video');
    if (videoElement) {
      videoElement.addEventListener('mouseenter', () => {
        videoElement.play().catch(() => {});
      });
      videoElement.addEventListener('mouseleave', () => {
        videoElement.pause();
        videoElement.currentTime = 0;
      });
    }
  }
  
  return card;
}

function setupFilters() {
  const filterBtns = document.querySelectorAll('.topic-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const topic = btn.textContent.trim();
      const filteredVideos = topic === 'All topics' 
        ? videos 
        : videos.filter(v => v.topic === topic);

      loadVideos(filteredVideos);
    });
  });
}

function setupSearch() {
  const searchInput = document.getElementById('videoSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      const filteredVideos = videos.filter(video => 
        video.title.toLowerCase().includes(searchTerm) ||
        (video.author && video.author.toLowerCase().includes(searchTerm)) ||
        (video.creator && video.creator.toLowerCase().includes(searchTerm))
      );
      loadVideos(filteredVideos);
    });
  }
}

function setupFileUploads() {
  const videoUploadArea = document.getElementById('videoUploadArea');
  const thumbnailUploadArea = document.getElementById('thumbnailUploadArea');
  const videoInput = document.getElementById('videoFile');
  const thumbnailInput = document.getElementById('thumbnailFile');
  const selectedVideo = document.getElementById('selectedVideo');
  const selectedThumbnail = document.getElementById('selectedThumbnail');
  const thumbnailPreview = document.getElementById('thumbnailPreview');

  function showPreviewInDropbox(uploadArea, file, isVideo = false) {
    // Clear existing content
    uploadArea.innerHTML = '';
    
    // Create preview container
    const previewContainer = document.createElement('div');
    previewContainer.style.cssText = `
      position: relative;
      width: 100%;
      height: 200px;
      border-radius: 8px;
      overflow: hidden;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
    `;

    if (isVideo) {
      const video = document.createElement('video');
      video.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
      `;
      video.controls = true;
      video.muted = true;
      video.src = URL.createObjectURL(file);
      previewContainer.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.style.cssText = `
        width: 100%;
        height: 100%;
        object-fit: cover;
      `;
      img.src = URL.createObjectURL(file);
      previewContainer.appendChild(img);
    }

    // Add remove button
    const removeBtn = document.createElement('button');
    removeBtn.innerHTML = '×';
    removeBtn.style.cssText = `
      position: absolute;
      top: 8px;
      right: 8px;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: none;
      background: rgba(255, 255, 255, 0.9);
      color: #ff375f;
      font-size: 16px;
      font-weight: bold;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    `;
    
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      resetUploadArea(uploadArea, isVideo);
      if (isVideo) {
        videoInput.value = '';
        selectedVideo.style.display = 'none';
      } else {
        thumbnailInput.value = '';
        selectedThumbnail.style.display = 'none';
        if (thumbnailPreview) thumbnailPreview.innerHTML = '';
      }
    });

    previewContainer.appendChild(removeBtn);

    // Add file name
    const fileName = document.createElement('div');
    fileName.textContent = file.name;
    fileName.style.cssText = `
      position: absolute;
      bottom: 8px;
      left: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    `;
    previewContainer.appendChild(fileName);

    uploadArea.appendChild(previewContainer);
  }

  function resetUploadArea(uploadArea, isVideo = false) {
    uploadArea.innerHTML = `
      <div class="icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          ${isVideo ? 
            '<path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>' :
            '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21,15 16,10 5,21"></polyline>'
          }
        </svg>
      </div>
      <p>Drag and drop your ${isVideo ? 'video' : 'thumbnail image'} here or click to browse</p>
      <p class="file-types">Supported formats: ${isVideo ? 'MP4, WebM, MOV' : 'JPG, PNG, WebP'}</p>
    `;
  }

  function handleFileSelect(fileInput, uploadArea, isVideo = false) {
    const file = fileInput.files[0];
    if (file) {
      showPreviewInDropbox(uploadArea, file, isVideo);
      
      if (!isVideo && thumbnailPreview) {
        const reader = new FileReader();
        reader.onload = (e) => {
          thumbnailPreview.innerHTML = `<img src="${e.target.result}" alt="Thumbnail preview" style="max-width: 100%; border-radius: 8px;">`;
        };
        reader.readAsDataURL(file);
      }
    }
  }

  function addDragAndDropHandlers(uploadArea, fileInput, isVideo = false) {
    if (!uploadArea) return;

    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.style.borderColor = '#ff375f';
      uploadArea.style.backgroundColor = 'rgba(255, 55, 95, 0.05)';
    });

    uploadArea.addEventListener('dragleave', (e) => {
      e.preventDefault();
      uploadArea.style.borderColor = '#e5e7eb';
      uploadArea.style.backgroundColor = '';
    });

    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.style.borderColor = '#e5e7eb';
      uploadArea.style.backgroundColor = '';
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        fileInput.files = files;
        handleFileSelect(fileInput, uploadArea, isVideo);
      }
    });

    uploadArea.addEventListener('click', () => {
      if (!uploadArea.querySelector('video') && !uploadArea.querySelector('img')) {
        fileInput.click();
      }
    });
  }

  if (videoUploadArea && videoInput) {
    addDragAndDropHandlers(videoUploadArea, videoInput, true);
    videoInput.addEventListener('change', () => handleFileSelect(videoInput, videoUploadArea, true));
  }

  if (thumbnailUploadArea && thumbnailInput) {
    addDragAndDropHandlers(thumbnailUploadArea, thumbnailInput, false);
    thumbnailInput.addEventListener('change', () => handleFileSelect(thumbnailInput, thumbnailUploadArea, false));
  }
}

function setupUploadDialog() {
  const uploadBtn = document.getElementById('uploadBtn');
  const uploadDialog = document.getElementById('uploadDialog');
  const closeBtn = document.querySelector('.modal-close-btn');
  const cancelBtn = document.getElementById('cancelUpload');

  if (uploadBtn && uploadDialog) {
    setupFileUploads();
    uploadBtn.addEventListener('click', () => {
      uploadDialog.style.display = 'flex';
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        uploadDialog.style.display = 'none';
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        uploadDialog.style.display = 'none';
      });
    }

    // Close dialog when clicking outside
    uploadDialog.addEventListener('click', (e) => {
      if (e.target === uploadDialog) {
        uploadDialog.style.display = 'none';
      }
    });
  }
}

function showComments(videoId) {
  // For now just console log, we can implement a comments modal later
  console.log('Show comments for video:', videoId);
}

function setupBackToTop() {
  const backToTopButton = document.getElementById('backToTop');
  if (backToTopButton) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        backToTopButton.classList.add('visible');
      } else {
        backToTopButton.classList.remove('visible');
      }
    });

    backToTopButton.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

// Custom notification function (if not available from script.js)
function showNotification(message, type = 'success', duration = 5000) {
  // Check if the function exists in the global scope from script.js
  if (typeof window.showNotification === 'function') {
    return window.showNotification(message, type, duration);
  }

  // Fallback notification system
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: white;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    padding: 12px 16px;
    max-width: 300px;
    border-left: 3px solid ${type === 'success' ? '#10b981' : '#ef4444'};
  `;
  
  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="color: ${type === 'success' ? '#10b981' : '#ef4444'}; font-weight: bold;">
        ${type === 'success' ? '✓' : '✕'}
      </span>
      <span style="flex: 1; color: #333;">${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" 
              style="background: none; border: none; color: #666; cursor: pointer; padding: 2px;">×</button>
    </div>
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, duration);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);