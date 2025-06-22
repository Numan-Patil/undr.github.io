// Animations and micro-interactions
document.addEventListener('DOMContentLoaded', function() {
    // Add ripple effect to all buttons with .btn-ripple class
    const buttons = document.querySelectorAll('.btn, .button, .start-button, .search-button, .btn-primary, .btn-secondary, .btn-outline, .card-link, .download-link');
    
    buttons.forEach(button => {
      // Add btn-ripple class if it doesn't have it
      if (!button.classList.contains('btn-ripple')) {
        button.classList.add('btn-ripple');
      }
      
      // Add click event for ripple effect
      button.addEventListener('click', function(e) {
        // Get position relative to button
        const rect = button.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calculate ripple size (should be larger of width or height for round buttons)
        const buttonSize = Math.max(button.offsetWidth, button.offsetHeight);
        
        // Create ripple element
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = buttonSize * 2 + 'px';
        ripple.style.left = x - (buttonSize) + 'px';
        ripple.style.top = y - (buttonSize) + 'px';
        
        // Add ripple to button
        button.appendChild(ripple);
        
        // Give haptic feedback on supported devices
        if (window.navigator && window.navigator.vibrate) {
          navigator.vibrate(5); // Very short pulse
        }
        
        // Remove ripple after animation completes
        setTimeout(() => {
          ripple.remove();
        }, 600); // Matches the ripple animation duration
      });
      
      // Add hover animations
      button.addEventListener('mouseenter', function() {
        // Don't apply to disabled buttons
        if (this.disabled) return;
        
        this.style.transition = 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
        
        // Different hover effects for different button types
        if (this.classList.contains('search-button')) {
          // Use class instead of direct style modification to prevent layout issues
          this.classList.add('search-button-hover');
        } else if (this.classList.contains('btn-primary')) {
          this.style.transform = 'translateY(-2px)';
          this.style.boxShadow = '0 7px 14px rgba(0, 0, 0, 0.15)';
        } else {
          this.style.transform = 'translateY(-2px)';
        }
      });
      
      button.addEventListener('mouseleave', function() {
        this.style.transform = '';
        this.style.boxShadow = '';
        if (this.classList.contains('search-button')) {
          this.classList.remove('search-button-hover'); // Remove hover class instead of direct style modification
        }
      });
    });
    
    // Add success animation to form submissions
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      form.addEventListener('submit', function(e) {
        e.preventDefault(); // Prevent actual submission for demo
        
        // Find submit button
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) {
          // Store original text and disable button
          const originalText = submitBtn.innerHTML;
          submitBtn.disabled = true;
          
          // Show loading state
          submitBtn.innerHTML = '<span class="spinner" style="width: 20px; height: 20px; display: inline-block; margin-right: 8px;"></span> Processing...';
          
          // Simulate processing
          setTimeout(() => {
            // Show success state
            submitBtn.innerHTML = '<span class="success-checkmark"><span class="checkmark-circle"></span><span class="checkmark-check"></span></span> Success!';
            
            // Reset after delay
            setTimeout(() => {
              submitBtn.innerHTML = originalText;
              submitBtn.disabled = false;
            }, 2000);
          }, 1500);
        }
      });
    });
    
    // Add animations to checkboxes and switches
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
      checkbox.addEventListener('change', function() {
        // Find parent label or container
        const container = this.closest('.switch-container, .checkbox-group, .filter-option');
        if (container) {
          // Add temporary pulse animation
          container.classList.add('animate-pulse');
          setTimeout(() => {
            container.classList.remove('animate-pulse');
          }, 300);
        }
      });
    });
    
    // Animate cards on scroll
    const animateOnScroll = () => {
      const cards = document.querySelectorAll('.content-card, .resource-item, .link-card, .settings-card, .search-result-item');
      
      cards.forEach(card => {
        const cardTop = card.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        
        // When card comes into view
        if (cardTop < windowHeight * 0.9 && !card.classList.contains('animated')) {
          card.classList.add('animated');
          card.style.animation = 'fadeIn 0.5s forwards, slideInUp 0.5s forwards';
          
          // Add animation delay to child elements for staggered appearance
          const childElements = card.querySelectorAll('h3, p, .card-link, .download-link');
          childElements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.animation = `fadeIn 0.5s forwards ${0.1 + (index * 0.1)}s`;
          });
        }
      });
    };
    
    // Run on page load and scroll
    animateOnScroll();
    window.addEventListener('scroll', animateOnScroll);
    
    // Animate progress bars
    const animateProgressBars = () => {
      const progressBars = document.querySelectorAll('.progress');
      progressBars.forEach(bar => {
        const originalWidth = bar.style.width;
        // Start at 0 width
        bar.style.width = '0%';
        
        // Animate to original width
        setTimeout(() => {
          bar.style.width = originalWidth;
        }, 300);
      });
    };
    
    // Run progress bar animation
    animateProgressBars();
    
    // Animate sidebar menu items
    const animateSidebarItems = () => {
      const sidebarItems = document.querySelectorAll('.sidebar nav ul li');
      sidebarItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.animation = `fadeIn 0.3s forwards ${0.1 + (index * 0.05)}s, slideInUp 0.3s forwards ${0.1 + (index * 0.05)}s`;
      });
    };
    
    // When sidebar opens, animate items
    const sidebar = document.getElementById('sidebar');
    const menuButton = document.getElementById('menuButton');
    if (menuButton && sidebar) {
      menuButton.addEventListener('click', animateSidebarItems);
    }
    
    // Add hover animations to navigation items
    const navItems = document.querySelectorAll('.sidebar nav ul li a, .settings-nav a');
    navItems.forEach(item => {
      item.addEventListener('mouseenter', function() {
        this.style.transition = 'transform 0.2s ease, background-color 0.2s ease';
        this.style.transform = 'translateX(5px)';
      });
      
      item.addEventListener('mouseleave', function() {
        this.style.transform = 'translateX(0)';
      });
    });
  });