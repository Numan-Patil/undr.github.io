// Data for search functionality
const searchData = {
  courses: [
    {
      id: 1,
      title: "Introduction to AI",
      description: "A comprehensive introduction to artificial intelligence concepts for complete beginners.",
      category: "AI",
      level: "Beginner",
      keywords: ["artificial intelligence", "ai", "introduction", "machine learning", "beginner"],
      url: "learning.html",
      type: "course"
    },
    {
      id: 2,
      title: "Natural Language Processing",
      description: "Learn how computers process and analyze human language data.",
      category: "AI",
      level: "Intermediate",
      keywords: ["nlp", "natural language", "ai", "text analysis", "language processing"],
      url: "learning.html",
      type: "course"
    },
    {
      id: 3,
      title: "Computer Vision",
      description: "Explore how machines interpret and understand visual information.",
      category: "AI",
      level: "Intermediate",
      keywords: ["computer vision", "image processing", "visual recognition", "ai", "image analysis"],
      url: "learning.html",
      type: "course"
    },
    {
      id: 4,
      title: "Deep Learning",
      description: "Master the principles of neural networks and deep learning architectures.",
      category: "Machine Learning",
      level: "Advanced",
      keywords: ["neural networks", "deep learning", "ai", "machine learning", "backpropagation"],
      url: "learning.html",
      type: "course"
    },
    {
      id: 5,
      title: "Machine Learning Fundamentals",
      description: "Master the principles of machine learning algorithms and applications.",
      category: "Machine Learning",
      level: "Intermediate",
      keywords: ["machine learning", "algorithms", "data science", "ai", "supervised learning"],
      url: "learning.html",
      type: "course"
    }
  ],
  quizzes: [
    {
      id: 101,
      title: "AI Fundamentals Quiz",
      description: "Test your knowledge of basic AI concepts and terminology.",
      category: "AI",
      level: "Beginner",
      keywords: ["ai", "quiz", "fundamentals", "terminology", "beginner"],
      questions: 10,
      duration: "15 minutes",
      url: "quizzes.html",
      type: "quiz"
    },
    {
      id: 102,
      title: "Neural Networks Challenge",
      description: "Challenge yourself with intermediate questions about neural network architectures.",
      category: "Machine Learning",
      level: "Intermediate",
      keywords: ["neural networks", "deep learning", "challenge", "architectures", "intermediate"],
      questions: 15,
      duration: "25 minutes",
      url: "quizzes.html",
      type: "quiz"
    },
    {
      id: 103,
      title: "Ethics in AI Assessment",
      description: "Explore ethical dilemmas and considerations in artificial intelligence.",
      category: "AI Ethics",
      level: "Intermediate",
      keywords: ["ethics", "ai", "assessment", "dilemmas", "considerations"],
      questions: 8,
      duration: "20 minutes",
      url: "quizzes.html",
      type: "quiz"
    }
  ],
  labs: [
    {
      id: 201,
      title: "Image Recognition Lab",
      description: "Explore how neural networks classify images using interactive demos.",
      category: "Computer Vision",
      level: "Intermediate",
      keywords: ["image recognition", "neural networks", "computer vision", "interactive", "demos"],
      duration: "30-45 minutes",
      activity: "Interactive",
      url: "labs.html",
      type: "lab"
    },
    {
      id: 202,
      title: "Build Your First Chatbot",
      description: "Create a simple but functional chatbot using natural language processing techniques.",
      category: "Natural Language Processing",
      level: "Intermediate",
      keywords: ["chatbot", "nlp", "natural language", "development", "interactive"],
      duration: "60 minutes",
      activity: "Hands-on",
      url: "labs.html",
      type: "lab"
    },
    {
      id: 203,
      title: "Data Analysis Workshop",
      description: "Analyze real-world datasets using statistical methods and visualization tools.",
      category: "Data Science",
      level: "Intermediate",
      keywords: ["data analysis", "statistics", "visualization", "workshop", "datasets"],
      duration: "90 minutes",
      activity: "Project-based",
      url: "labs.html",
      type: "lab"
    },
    {
      id: 204,
      title: "Neural Network Playground",
      description: "Experiment with neural network parameters in real-time and see how they affect learning and predictions.",
      category: "Machine Learning",
      level: "Intermediate",
      keywords: ["neural network", "playground", "interactive", "parameters", "visualization"],
      duration: "2 hours",
      activity: "Interactive",
      url: "labs.html",
      type: "lab"
    }
  ],
  resources: [
    {
      id: 301,
      title: "AI: A Modern Approach",
      description: "The standard text in Artificial Intelligence covering both foundational theories and practical applications.",
      category: "Book",
      level: "Intermediate",
      keywords: ["book", "ai", "textbook", "modern approach", "reference"],
      url: "resources.html",
      type: "resource"
    },
    {
      id: 302,
      title: "Deep Learning",
      description: "A comprehensive guide to the principles and applications of deep learning algorithms.",
      category: "Book",
      level: "Advanced",
      keywords: ["book", "deep learning", "reference", "algorithms", "advanced"],
      url: "resources.html",
      type: "resource"
    },
    {
      id: 303,
      title: "Python for Data Analysis",
      description: "Practical guide for manipulating, processing, cleaning, and analyzing datasets using Python.",
      category: "Book",
      level: "Beginner",
      keywords: ["book", "python", "data analysis", "programming", "beginner"],
      url: "resources.html",
      type: "resource"
    },
    {
      id: 304,
      title: "Machine Learning Cheat Sheet",
      description: "A comprehensive reference guide for common machine learning algorithms, formulas, and best practices.",
      category: "Download",
      format: "PDF",
      keywords: ["cheat sheet", "machine learning", "reference", "algorithms", "formulas"],
      url: "resources.html",
      type: "resource"
    },
    {
      id: 305,
      title: "Introduction to Neural Networks - Video Series",
      description: "A 10-part video series explaining the fundamentals of neural networks with visual demonstrations.",
      category: "Video",
      format: "ZIP",
      keywords: ["video series", "neural networks", "fundamentals", "visual demonstrations", "tutorial"],
      url: "resources.html",
      type: "resource"
    }
  ]
};

// Flatten all data into a single searchable array
const allSearchableItems = [
  ...searchData.courses,
  ...searchData.quizzes,
  ...searchData.labs,
  ...searchData.resources
];

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { searchData, allSearchableItems };
}