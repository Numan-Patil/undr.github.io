// DOM Elements
const menuButton = document.getElementById('menuButton');
const closeMenu = document.getElementById('closeMenu');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const startLearningBtn = document.getElementById('startLearningBtn');
const searchContainer = document.getElementById('searchContainer');
const searchInput = document.getElementById('searchInput');
const searchButton = document.querySelector('.search-button');

// Toggle Sidebar with enhanced animations
function openSidebar() {
  // Prepare overlay for animation
  overlay.style.opacity = '0';
  overlay.classList.add('visible');

  // Animate overlay fade in
  setTimeout(() => {
    overlay.style.transition = 'opacity 0.3s ease';
    overlay.style.opacity = '1';
  }, 10);

  // Add open class to sidebar with enhanced animation
  sidebar.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.1)';
  sidebar.classList.add('open');

  // Prevent body scrolling
  document.body.style.overflow = 'hidden';

  // Add haptic feedback if supported
  if (window.navigator && window.navigator.vibrate) {
    navigator.vibrate(5);
  }

  // Animate sidebar items with staggered entrance
  setTimeout(() => {
    const sidebarItems = sidebar.querySelectorAll('nav ul li');
    sidebarItems.forEach((item, index) => {
      item.style.opacity = '0';

// Handle clicks outside search container
function handleClickOutside(event) {
  if (searchContainer && 
      !searchContainer.contains(event.target) && 
      searchInput.value.trim() === '') {

    // Remove click outside listener
    document.removeEventListener('click', handleClickOutside);

    // Animate search container out
    searchContainer.style.transition = 'opacity 0.3s ease';
    searchContainer.style.opacity = '0';

    setTimeout(() => {
      searchContainer.classList.add('hidden');
      searchContainer.classList.remove('active');

      // Show start button again
      startLearningBtn.style.display = 'block';
      startLearningBtn.style.opacity = '0';

      setTimeout(() => {
        startLearningBtn.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        startLearningBtn.style.opacity = '1';
        startLearningBtn.style.transform = 'scale(1) translateY(0)';
      }, 50);
    }, 300);
  }
}

      item.style.transform = 'translateX(-20px)';

      // Stagger the animations
      setTimeout(() => {
        item.style.transition = 'all 0.3s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, 50 + (index * 50));
    });
  }, 200);
}

function closeSidebar() {
  // Animate the overlay fading out
  overlay.style.transition = 'opacity 0.3s ease';
  overlay.style.opacity = '0';

  // Animate sidebar closing with slight bounce
  sidebar.style.transition = 'transform 0.4s cubic-bezier(0.6, -0.28, 0.735, 0.045)';
  sidebar.classList.remove('open');

  // Reset body overflow after animation completes
  setTimeout(() => {
    document.body.style.overflow = '';
    overlay.classList.remove('visible');
  }, 300);

  // Add subtle haptic feedback if supported
  if (window.navigator && window.navigator.vibrate) {
    navigator.vibrate(3);
  }
}

// Handle Start Learning button click
function handleStartLearning() {
  // Add pop effect before transitioning
  startLearningBtn.classList.add('pop');

  setTimeout(() => {
    // Add click outside listener after a brief delay
    document.addEventListener('click', function clickHandler(event) {
      if (!searchContainer.contains(event.target) && 
          !startLearningBtn.contains(event.target) && 
          searchInput.value.trim() === '') {

        document.removeEventListener('click', clickHandler);

        searchContainer.style.transition = 'opacity 0.3s ease';
        searchContainer.style.opacity = '0';

        setTimeout(() => {
          searchContainer.classList.add('hidden');
          startLearningBtn.style.display = 'block';
          startLearningBtn.style.opacity = '0';

          setTimeout(() => {
            startLearningBtn.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            startLearningBtn.style.opacity = '1';
            startLearningBtn.style.transform = 'scale(1) translateY(0)';
          }, 50);
        }, 300);
      }
    });
  }, 100);

  setTimeout(() => {
    // Animate button fade out with enhanced easing
    startLearningBtn.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    startLearningBtn.style.opacity = '0';
    startLearningBtn.style.transform = 'scale(0.8) translateY(10px)';

    // Create a ripple effect at the center of the button
    const btnRect = startLearningBtn.getBoundingClientRect();
    const centerX = btnRect.width / 2;
    const centerY = btnRect.height / 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = Math.max(btnRect.width, btnRect.height) * 2 + 'px';
    ripple.style.left = centerX - (Math.max(btnRect.width, btnRect.height)) + 'px';
    ripple.style.top = centerY - (Math.max(btnRect.width, btnRect.height)) + 'px';
    ripple.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
    ripple.style.animationDuration = '0.8s';

    startLearningBtn.appendChild(ripple);

    // Add haptic feedback on supported devices
    if (window.navigator && window.navigator.vibrate) {
      navigator.vibrate(15);
    }

    setTimeout(() => {
      // Hide button and prepare search container
      startLearningBtn.style.display = 'none';
      searchContainer.classList.remove('hidden');
      searchContainer.classList.add('search-container-animation');
      searchContainer.style.opacity = '0';

      // Add animation class to search container with layout-preserving animations
      setTimeout(() => {
        searchContainer.style.transition = 'opacity 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        searchContainer.style.opacity = '1';
        searchContainer.classList.add('active');

        // Use the layout-preserving pulse animation for the search button
        const searchBtn = searchContainer.querySelector('.search-button');
        if (searchBtn) {
          searchBtn.classList.add('search-button-pulse');
          setTimeout(() => {
            searchBtn.classList.remove('search-button-pulse');
          }, 1000);
        }

        // Focus the search input after animation with cursor blink
        setTimeout(() => {
          searchInput.focus();
          searchInput.classList.add('focus-pulse');
          setTimeout(() => {
            searchInput.classList.remove('focus-pulse');
          }, 1000);
        }, 200);
      }, 50);
    }, 300);
  }, 100);
}

// Handle search submission
function handleSearch() {
  const query = searchInput.value.trim();
  if (query) {
    // Create a transition effect before navigation
    const searchBtn = searchContainer.querySelector('.search-button');
    if (searchBtn) {
      // Use our layout-preserving animation instead of transform
      searchBtn.classList.add('search-button-pulse');

      // Add haptic feedback if supported
      if (window.navigator && window.navigator.vibrate) {
        navigator.vibrate(5);
      }
    }

    // Add our layout-preserving animation class
    searchContainer.classList.add('search-container-animation');
    // Simple opacity change that won't affect layout
    searchContainer.style.transition = 'opacity 0.3s ease';
    searchContainer.style.opacity = '0.9';

    // Delay navigation slightly for visual feedback
    setTimeout(() => {
      // Apply page transition effect
      document.body.classList.add('page-transition');

      // Navigate after a short delay
      setTimeout(() => {
        window.location.href = `search-results.html?q=${encodeURIComponent(query)}`;
      }, 100);
    }, 200);
  } else {
    // Give visual feedback for empty search
    searchInput.classList.add('shake');
    setTimeout(() => {
      searchInput.classList.remove('shake');
    }, 600);
  }
}

// Event Listeners
menuButton.addEventListener('click', openSidebar);
closeMenu.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);
startLearningBtn.addEventListener('click', handleStartLearning);

// Search button click event
if (searchButton) {
  searchButton.addEventListener('click', handleSearch);
}

// Enter key in search input
if (searchInput) {
  searchInput.addEventListener('keyup', function(event) {
    if (event.key === 'Enter') {
      handleSearch();
    }
  });
}

// Add script tag to load data.js for suggestions
document.addEventListener('DOMContentLoaded', function() {
  // Only add script if it's not already there
  if (!document.querySelector('script[src="data.js"]')) {
    const dataScript = document.createElement('script');
    dataScript.src = 'data.js';
    dataScript.onload = setupSuggestions;
    document.body.appendChild(dataScript);
  } else {
    setupSuggestions();
  }
});

// Set up search suggestions for the main page
function setupSuggestions() {
  if (typeof findSimilarTerms === 'undefined') {
    // If findSimilarTerms is not defined yet, let's add search.js script
    if (!document.querySelector('script[src="search.js"]')) {
      const searchScript = document.createElement('script');
      searchScript.src = 'search.js';
      searchScript.onload = setupSuggestions;
      document.body.appendChild(searchScript);
      return;
    }
    // Still not defined after loading search.js
    return;
  }

  const suggestionsContainer = document.getElementById('search-suggestions');
  if (!searchInput || !suggestionsContainer) return;

  let selectedSuggestionIndex = -1;

  // Function to display suggestions with animations
  function displaySuggestions(input) {
    if (!suggestionsContainer) return;

    // Clear previous suggestions
    suggestionsContainer.innerHTML = '';

    // Get similar terms
    const suggestions = findSimilarTerms(input);

    if (suggestions.length === 0) {
      suggestionsContainer.classList.remove('active');
      return;
    }

    // Create a container for staggered animations
    const suggestionsList = document.createElement('div');
    suggestionsList.className = 'stagger-container';

    // Create suggestion items
    suggestions.forEach((suggestion, index) => {
      const suggestionItem = document.createElement('div');
      suggestionItem.className = 'suggestion-item stagger-item';

      // Set initial state for animation
      suggestionItem.style.opacity = '0';
      suggestionItem.style.transform = 'translateY(10px)';

      if (index === selectedSuggestionIndex) {
        suggestionItem.classList.add('selected');
      }

      // Highlight the matching parts
      let displayText = suggestion.term;
      if (input) {
        // Escape special regex characters
        const escapedInput = input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedInput})`, 'gi');
        displayText = displayText.replace(regex, '<span class="highlight">$1</span>');
      }

      const typeLabel = suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1);

      suggestionItem.innerHTML = `
        <div class="suggestion-text">
          ${displayText}
          <span class="suggestion-category">${suggestion.category}</span>
        </div>
        <span class="suggestion-type">${typeLabel}</span>
      `;

      // Add hover animation
      suggestionItem.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.2s ease';
        this.style.transform = 'translateX(5px) scale(1.02)';
        this.style.backgroundColor = 'rgba(0, 123, 255, 0.08)';
      });

      suggestionItem.addEventListener('mouseleave', function() {
        if (!this.classList.contains('selected')) {
          this.style.transform = 'translateX(0) scale(1)';
          this.style.backgroundColor = '';
        }
      });

      // Add click event with animation
      suggestionItem.addEventListener('click', function() {
        // Visual feedback on click
        this.style.transition = 'all 0.15s ease';
        this.style.transform = 'scale(0.98)';
        this.style.opacity = '0.9';

        // Haptic feedback
        if (window.navigator && window.navigator.vibrate) {
          navigator.vibrate(5);
        }

        // Set value after brief animation
        setTimeout(() => {
          searchInput.value = suggestion.term;
          suggestionsContainer.classList.remove('active');
          handleSearch();
        }, 150);
      });

      // Animate in with staggered delay
      setTimeout(() => {
        suggestionItem.style.transition = 'all 0.3s ease';
        suggestionItem.style.opacity = '1';
        suggestionItem.style.transform = 'translateY(0)';
      }, 30 * index);

      suggestionsList.appendChild(suggestionItem);
    });

    suggestionsContainer.appendChild(suggestionsList);
    suggestionsContainer.classList.add('active');

    // Add subtle pulse animation to first suggestion
    if (suggestions.length > 0) {
      setTimeout(() => {
        const firstItem = suggestionsContainer.querySelector('.suggestion-item');
        if (firstItem) {
          firstItem.classList.add('pulse');
          setTimeout(() => {
            firstItem.classList.remove('pulse');
          }, 600);
        }
      }, suggestions.length * 30 + 200);
    }
  }

  // Add input event for suggestions
  searchInput.addEventListener('input', function() {
    const inputValue = this.value.trim();
    selectedSuggestionIndex = -1;

    if (inputValue.length >= 2) {
      displaySuggestions(inputValue);
    } else {
      suggestionsContainer.classList.remove('active');
    }
  });

  // Add keydown event for keyboard navigation
  searchInput.addEventListener('keydown', function(event) {
    if (!suggestionsContainer.classList.contains('active')) return;

    const suggestions = suggestionsContainer.querySelectorAll('.suggestion-item');

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
        break;

      case 'ArrowUp':
        event.preventDefault();
        selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
        break;

      case 'Enter':
        if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
          event.preventDefault();
          suggestions[selectedSuggestionIndex].click();
        }
        return;

      case 'Escape':
        suggestionsContainer.classList.remove('active');
        return;

      default:
        return;
    }

    // Update selected suggestion visual cue
    suggestions.forEach((item, index) => {
      if (index === selectedSuggestionIndex) {
        item.classList.add('selected');
      } else {
        item.classList.remove('selected');
      }
    });
  });

  // Handle click outside to close suggestions
  document.addEventListener('click', function(event) {
    if (!searchInput.contains(event.target) && !suggestionsContainer.contains(event.target)) {
      suggestionsContainer.classList.remove('active');
    }
  });
}

// Close sidebar when clicking a menu item, but don't prevent navigation
document.querySelectorAll('.sidebar nav a').forEach(link => {
  link.addEventListener('click', (e) => {
    // Close the sidebar first
    closeSidebar();

    // Small delay to ensure closing animation completes 
    // before navigation happens
    if (link.getAttribute('href') !== '#') {
      // Only add delay for actual pages, not placeholder links
      setTimeout(() => {
        window.location.href = link.getAttribute('href');
      }, 100);

      // Prevent the default behavior since we're handling navigation manually
      e.preventDefault();
    }
  });
});

// Custom Notification System
function showNotification(message, type = 'success', duration = 5000) {
  // Remove existing notifications
  const existingNotifications = document.querySelectorAll('.notification');
  existingNotifications.forEach(notification => {
    notification.remove();
  });

  // Create notification element
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  const icon = type === 'success' ? '✓' : '✕';
  
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-icon">${icon}</span>
      <span class="notification-message">${message}</span>
      <button class="close-notification" onclick="this.parentElement.parentElement.remove()">×</button>
    </div>
  `;

  // Add to document
  document.body.appendChild(notification);

  // Show notification with animation
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);

  // Auto remove after duration
  setTimeout(() => {
    if (notification.parentElement) {
      notification.classList.remove('show');
      setTimeout(() => {
        notification.remove();
      }, 300);
    }
  }, duration);
}

function showLoading(formId) {
  const form = document.getElementById(formId);
  const container = form.closest('.auth-container');
  let loadingOverlay = container.querySelector('.auth-loading');
  
  if (!loadingOverlay) {
    loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'auth-loading';
    loadingOverlay.innerHTML = '<div class="loading-spinner"></div>';
    container.appendChild(loadingOverlay);
  }
  
  loadingOverlay.classList.add('show');
}

function hideLoading(formId) {
  const form = document.getElementById(formId);
  const container = form.closest('.auth-container');
  const loadingOverlay = container.querySelector('.auth-loading');
  
  if (loadingOverlay) {
    loadingOverlay.classList.remove('show');
  }
}

// Authentication functions
async function signup(name, email, password) {
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (password !== confirmPassword) {
    showNotification('Passwords do not match', 'error');
    return;
  }

  if (password.length < 6) {
    showNotification('Password must be at least 6 characters long', 'error');
    return;
  }

  showLoading('signupForm');

  try {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);

    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    hideLoading('signupForm');

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userId', data.user.id);
      showNotification('Account created successfully! Welcome to Undrstanding!', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);
    } else {
      showNotification('Signup failed: ' + (data.detail || 'Please try again'), 'error');
    }
  } catch (error) {
    hideLoading('signupForm');
    console.error('Error:', error);
    showNotification('Signup failed. Please check your connection and try again.', 'error');
  }
}

async function login(email, password) {
  if (!email || !password) {
    showNotification('Please enter both email and password', 'error');
    return;
  }

  showLoading('loginForm');

  try {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const response = await fetch('/api/auth/login', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    hideLoading('loginForm');

    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('userId', data.user.id);
      showNotification('Welcome back! Login successful!', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 2000);
    } else {
      if (response.status === 401) {
        showNotification('Invalid email or password. Please try again.', 'error');
      } else if (response.status === 404) {
        showNotification('Account not found. Please check your email or sign up for a new account.', 'error');
      } else {
        showNotification('Login failed: ' + (data.detail || 'Please try again'), 'error');
      }
    }
  } catch (error) {
    hideLoading('loginForm');
    console.error('Error:', error);
    showNotification('Login failed. Please check your connection and try again.', 'error');
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('userId');
  
  // Reset sidebar header to "Menu"
  const sidebarHeader = document.querySelector('.sidebar-header h2');
  if (sidebarHeader) {
    sidebarHeader.textContent = 'Menu';
  }
  
  showNotification('Successfully logged out. See you next time!', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1500);
}

function updateAuthUI() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const authButtons = document.querySelector('.auth-buttons');
  const sidebarHeader = document.querySelector('.sidebar-header h2');

  // Only show auth buttons on settings page
  if (authButtons && window.location.pathname.includes('settings.html')) {
    if (token) {
      authButtons.innerHTML = `
        <button onclick="logout()" class="auth-btn logout-btn">Logout</button>
      `;
    } else {
      authButtons.innerHTML = `
        <a href="login.html" class="auth-btn login-btn">Login / Sign Up</a>
      `;
    }
  }

  // Update sidebar header based on login status
  if (sidebarHeader) {
    if (token && user.name) {
      // Extract first name from full name
      const firstName = user.name.split(' ')[0];
      sidebarHeader.textContent = `Hello ${firstName}`;
    } else {
      sidebarHeader.textContent = 'Menu';
    }
  }
}

// Form validation helpers
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function setupFormValidation() {
  // Email validation
  const emailInputs = document.querySelectorAll('input[type="email"]');
  emailInputs.forEach(input => {
    input.addEventListener('blur', function() {
      if (this.value && !validateEmail(this.value)) {
        this.classList.add('error');
        this.classList.remove('success');
      } else if (this.value) {
        this.classList.add('success');
        this.classList.remove('error');
      } else {
        this.classList.remove('error', 'success');
      }
    });
  });

  // Password confirmation validation
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const passwordInput = document.getElementById('password');
  
  if (confirmPasswordInput && passwordInput) {
    confirmPasswordInput.addEventListener('input', function() {
      if (this.value && passwordInput.value) {
        if (this.value === passwordInput.value) {
          this.classList.add('success');
          this.classList.remove('error');
        } else {
          this.classList.add('error');
          this.classList.remove('success');
        }
      } else {
        this.classList.remove('error', 'success');
      }
    });
  }

  // Disable forms during submission
  const authForms = document.querySelectorAll('.auth-form');
  authForms.forEach(form => {
    form.addEventListener('submit', function() {
      const inputs = this.querySelectorAll('input');
      const submitButton = this.querySelector('.auth-submit');
      
      inputs.forEach(input => input.disabled = true);
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Please wait...';
      }
      
      // Re-enable after 10 seconds as fallback
      setTimeout(() => {
        inputs.forEach(input => input.disabled = false);
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = form.id === 'loginForm' ? 'Login' : 'Sign Up';
        }
      }, 10000);
    });
  });
}

// Helper functions for DOMContentLoaded
function setupMenuToggle() {
  // Menu toggle functionality is already handled by event listeners above
}

function setupSearchFeatures() {
  // Search features are already set up above
}

function setupScrollEffects() {
  // Add any scroll effects here if needed
}

function setupBackToTop() {
  // Back to top functionality
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', function() {
      if (window.pageYOffset > 300) {
        backToTopBtn.style.display = 'block';
      } else {
        backToTopBtn.style.display = 'none';
      }
    });

    backToTopBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// DOMContentLoaded event
document.addEventListener('DOMContentLoaded', function() {
  setupMenuToggle();
  setupSearchFeatures();
  setupScrollEffects();
  setupBackToTop();
  setupFormValidation();
  updateAuthUI();
});