// Search functionality
document.addEventListener('DOMContentLoaded', function() {
  // Get query parameter from URL
  const urlParams = new URLSearchParams(window.location.search);
  const query = urlParams.get('q') || '';
  
  // Set query in search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.value = query;
  }
  
  // Set query text in results
  const searchQueryElements = document.querySelectorAll('#search-query, #no-results-query');
  searchQueryElements.forEach(el => {
    if (el) el.textContent = query;
  });
  
  // Perform search if query exists
  if (query) {
    performSearch(query);
  } else {
    // Handle empty query
    const loadingElement = document.querySelector('.loading');
    if (loadingElement) {
      loadingElement.style.display = 'none';
    }
    const statsElement = document.getElementById('search-stats');
    if (statsElement) {
      statsElement.textContent = 'Please enter a search term';
    }
  }
  
  // Add suggestions container
  const suggestionsContainer = document.getElementById('search-suggestions');
  let selectedSuggestionIndex = -1;
  
  // Search button click event
  const searchButton = document.getElementById('search-button');
  if (searchButton) {
    searchButton.addEventListener('click', function() {
      const newQuery = searchInput.value.trim();
      if (newQuery) {
        window.location.href = `search-results.html?q=${encodeURIComponent(newQuery)}`;
      }
    });
  }
  
  // Function to display suggestions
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
    
    // Create suggestion items
    suggestions.forEach((suggestion, index) => {
      const suggestionItem = document.createElement('div');
      suggestionItem.className = 'suggestion-item';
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
      
      // Add click event
      suggestionItem.addEventListener('click', function() {
        searchInput.value = suggestion.term;
        suggestionsContainer.classList.remove('active');
        if (searchButton) {
          searchButton.click();
        } else {
          window.location.href = `search-results.html?q=${encodeURIComponent(suggestion.term)}`;
        }
      });
      
      suggestionsContainer.appendChild(suggestionItem);
    });
    
    suggestionsContainer.classList.add('active');
  }
  
  // Add input event for suggestions
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      const inputValue = this.value.trim();
      selectedSuggestionIndex = -1;
      
      if (inputValue.length >= 2) {
        displaySuggestions(inputValue);
      } else {
        if (suggestionsContainer) {
          suggestionsContainer.classList.remove('active');
        }
      }
    });
    
    // Add keydown event for keyboard navigation
    searchInput.addEventListener('keydown', function(event) {
      if (!suggestionsContainer || !suggestionsContainer.classList.contains('active')) return;
      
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
          event.preventDefault();
          if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
            suggestions[selectedSuggestionIndex].click();
          } else if (this.value.trim()) {
            window.location.href = `search-results.html?q=${encodeURIComponent(this.value.trim())}`;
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
          
          // Scroll into view if necessary
          const containerRect = suggestionsContainer.getBoundingClientRect();
          const itemRect = item.getBoundingClientRect();
          
          if (itemRect.bottom > containerRect.bottom) {
            suggestionsContainer.scrollTop += (itemRect.bottom - containerRect.bottom);
          } else if (itemRect.top < containerRect.top) {
            suggestionsContainer.scrollTop -= (containerRect.top - itemRect.top);
          }
        } else {
          item.classList.remove('selected');
        }
      });
    });
    
    // Handle blur event to close suggestions
    document.addEventListener('click', function(event) {
      if (suggestionsContainer && 
          !searchInput.contains(event.target) && 
          !suggestionsContainer.contains(event.target)) {
        suggestionsContainer.classList.remove('active');
      }
    });
  }
  
  // Clear search button
  const clearSearchBtn = document.getElementById('clear-search');
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', function() {
      searchInput.value = '';
      if (suggestionsContainer) {
        suggestionsContainer.classList.remove('active');
      }
      searchInput.focus();
    });
  }
  
  // Filter checkboxes event listeners
  const typeFilters = document.querySelectorAll('.type-filter');
  const levelFilters = document.querySelectorAll('.level-filter');
  
  [...typeFilters, ...levelFilters].forEach(filter => {
    filter.addEventListener('change', function() {
      applyFilters();
    });
  });
  
  // Clear filters button
  const clearFiltersBtn = document.getElementById('clear-filters');
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', function() {
      resetFilters();
    });
  }
  
  // Toggle filters on mobile
  const toggleFiltersBtn = document.getElementById('toggle-filters');
  const searchSidebar = document.querySelector('.search-sidebar');
  
  if (toggleFiltersBtn && searchSidebar) {
    toggleFiltersBtn.addEventListener('click', function() {
      searchSidebar.classList.toggle('mobile-visible');
      
      if (searchSidebar.classList.contains('mobile-visible')) {
        toggleFiltersBtn.textContent = 'Hide Filters';
        document.body.style.overflow = 'hidden'; // Prevent scrolling when filter overlay is open
      } else {
        toggleFiltersBtn.textContent = 'Show Filters';
        document.body.style.overflow = '';
      }
    });
    
    // Add a real close button for better accessibility and usage
    // Create and add a real close button
    const filterSection = searchSidebar.querySelector('.filter-section');
    if (filterSection) {
      // Create a real close button instead of relying on the pseudo-element
      const closeButton = document.createElement('button');
      closeButton.className = 'filter-close-btn';
      closeButton.innerHTML = '×';
      closeButton.setAttribute('aria-label', 'Close filters');
      
      // Add to the filter section
      filterSection.appendChild(closeButton);
      
      // Add event listener to the real button
      closeButton.addEventListener('click', function() {
        searchSidebar.classList.remove('mobile-visible');
        document.body.style.overflow = '';
        toggleFiltersBtn.textContent = 'Show Filters';
      });
    }
  }
  
  // Reset search button
  const resetSearchBtn = document.getElementById('reset-search');
  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', function() {
      window.location.href = 'search-results.html';
    });
  }
});

// Function to perform search
function performSearch(query) {
  // Hide loading state after a short delay (simulating search)
  setTimeout(() => {
    document.querySelector('.loading').style.display = 'none';
    
    // Normalize query for search
    const normalizedQuery = query.toLowerCase().trim();
    
    // Filter results based on query
    const results = searchInData(normalizedQuery);
    
    // Update result count
    document.getElementById('result-count').textContent = results.length;
    
    // Display results or no results message
    if (results.length > 0) {
      displayResults(results, normalizedQuery);
      countResultsByType(results);
    } else {
      // Show no results message
      document.getElementById('no-results').style.display = 'flex';
      
      // Find alternative suggestions for "did you mean" feature
      const suggestions = findSimilarTerms(normalizedQuery);
      if (suggestions.length > 0) {
        addDidYouMeanSuggestion(suggestions[0].term, normalizedQuery);
      }
    }
  }, 500);
}

// Function to add "Did you mean" suggestion when no results found
function addDidYouMeanSuggestion(suggestion, originalQuery) {
  // Find or create the did-you-mean element
  let didYouMeanElem = document.querySelector('.did-you-mean');
  
  if (!didYouMeanElem) {
    didYouMeanElem = document.createElement('div');
    didYouMeanElem.className = 'did-you-mean';
    
    // Add it after the "Try checking your spelling..." paragraph
    const noResultsElem = document.getElementById('no-results');
    if (noResultsElem) {
      const paragraphs = noResultsElem.querySelectorAll('p');
      if (paragraphs.length >= 2) {
        paragraphs[1].insertAdjacentElement('afterend', didYouMeanElem);
      } else {
        noResultsElem.appendChild(didYouMeanElem);
      }
    }
  }
  
  // Set suggestion text
  didYouMeanElem.innerHTML = `Did you mean: <a href="search-results.html?q=${encodeURIComponent(suggestion)}">${suggestion}</a>?`;
}

// Function to search in data
function searchInData(query) {
  // If no search data is available, return empty array
  if (!allSearchableItems) return [];
  
  // Filter items that match the query
  return allSearchableItems.filter(item => {
    // Check title
    if (item.title.toLowerCase().includes(query)) return true;
    
    // Check description
    if (item.description.toLowerCase().includes(query)) return true;
    
    // Check category
    if (item.category.toLowerCase().includes(query)) return true;
    
    // Check keywords
    if (item.keywords && item.keywords.some(keyword => keyword.toLowerCase().includes(query))) {
      return true;
    }
    
    return false;
  });
}

// Function to calculate Levenshtein distance (for suggestions)
function levenshteinDistance(a, b) {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  // Initialize matrix
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let i = 0; i <= a.length; i++) {
    matrix[0][i] = i;
  }

  // Fill matrix
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return matrix[b.length][a.length];
}

// Function to find similar terms for suggestions
function findSimilarTerms(input) {
  if (!input || input.length < 2) return [];

  const inputLower = input.toLowerCase();
  const allTerms = [];
  
  // Collect all searchable terms
  allSearchableItems.forEach(item => {
    // Add title
    allTerms.push({
      term: item.title,
      type: item.type,
      id: item.id,
      category: item.category || ''
    });
    
    // Add keywords
    if (item.keywords) {
      item.keywords.forEach(keyword => {
        allTerms.push({
          term: keyword,
          type: item.type,
          id: item.id,
          category: item.category || ''
        });
      });
    }
  });
  
  // Find similar terms
  const suggestions = allTerms
    .filter(item => {
      const itemLower = item.term.toLowerCase();
      
      // Exact match at start
      if (itemLower.startsWith(inputLower)) return true;
      
      // Contains the term
      if (itemLower.includes(inputLower)) return true;
      
      // Calculate Levenshtein distance for fuzzy matching
      // Only for terms with similar length (within ±3 chars)
      if (Math.abs(itemLower.length - inputLower.length) <= 3) {
        const distance = levenshteinDistance(itemLower, inputLower);
        // Accept terms with distance less than 1/3 of the input length or max 3
        return distance <= Math.min(3, Math.floor(inputLower.length / 3) + 1);
      }
      
      return false;
    })
    .sort((a, b) => {
      const aLower = a.term.toLowerCase();
      const bLower = b.term.toLowerCase();
      
      // Prioritize exact matches at start
      const aStartsWith = aLower.startsWith(inputLower);
      const bStartsWith = bLower.startsWith(inputLower);
      
      if (aStartsWith && !bStartsWith) return -1;
      if (!aStartsWith && bStartsWith) return 1;
      
      // Then prioritize contains
      const aContains = aLower.includes(inputLower);
      const bContains = bLower.includes(inputLower);
      
      if (aContains && !bContains) return -1;
      if (!aContains && bContains) return 1;
      
      // Finally use Levenshtein distance
      const aDistance = levenshteinDistance(aLower, inputLower);
      const bDistance = levenshteinDistance(bLower, inputLower);
      
      return aDistance - bDistance;
    });
  
  // Remove duplicates based on term
  const uniqueSuggestions = [];
  const seenTerms = new Set();
  
  for (const suggestion of suggestions) {
    if (!seenTerms.has(suggestion.term.toLowerCase())) {
      seenTerms.add(suggestion.term.toLowerCase());
      uniqueSuggestions.push(suggestion);
      if (uniqueSuggestions.length >= 8) break; // Limit to 8 suggestions
    }
  }
  
  return uniqueSuggestions;
}

// Function to count results by type and level
function countResultsByType(results) {
  // Count by type
  const typeCounts = {
    course: 0,
    quiz: 0,
    lab: 0,
    resource: 0
  };
  
  // Count by level
  const levelCounts = {
    Beginner: 0,
    Intermediate: 0,
    Advanced: 0
  };
  
  // Count results
  results.forEach(result => {
    // Count by type
    if (typeCounts[result.type] !== undefined) {
      typeCounts[result.type]++;
    }
    
    // Count by level
    if (levelCounts[result.level] !== undefined) {
      levelCounts[result.level]++;
    }
  });
  
  // Update count displays
  Object.keys(typeCounts).forEach(type => {
    const countElement = document.getElementById(`${type}-count`);
    if (countElement) {
      countElement.textContent = typeCounts[type];
    }
  });
  
  Object.keys(levelCounts).forEach(level => {
    const countElement = document.getElementById(`${level.toLowerCase()}-count`);
    if (countElement) {
      countElement.textContent = levelCounts[level];
    }
  });
}

// Function to highlight search terms in text
function highlightText(text, query) {
  if (!query || query.trim() === '') return text;
  
  // Escape regex special characters in the query
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // Create regex for the query terms
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  
  // Replace matching text with highlighted version
  return text.replace(regex, '<span class="mark">$1</span>');
}

// Function to display search results
function displayResults(results, query) {
  const resultsContainer = document.getElementById('search-results');
  
  // Clear container
  resultsContainer.innerHTML = '';
  
  // Create result items
  results.forEach(result => {
    const resultItem = createResultItem(result, query);
    resultsContainer.appendChild(resultItem);
  });
  
  // Apply any active filters
  applyFilters();
}

// Function to create a result item
function createResultItem(result, query) {
  const resultItem = document.createElement('div');
  resultItem.className = 'search-result-item';
  resultItem.dataset.type = result.type;
  resultItem.dataset.level = result.level;
  
  // Highlight matching text if query exists
  const highlightedTitle = query ? highlightText(result.title, query) : result.title;
  const highlightedDescription = query ? highlightText(result.description, query) : result.description;
  
  // Icon based on result type
  let iconSvg = '';
  switch (result.type) {
    case 'course':
      iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>';
      break;
    case 'quiz':
      iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
      break;
    case 'lab':
      iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31"></path><path d="M14 9.3V2"></path><path d="M8.5 2h7"></path><path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path></svg>';
      break;
    case 'resource':
      iconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"></path><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="m2 2 7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg>';
      break;
  }
  
  // Get type label
  const typeLabel = result.type.charAt(0).toUpperCase() + result.type.slice(1);
  
  // Metadata based on result type
  let metadata = '';
  metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>${typeLabel}</span>`;
  
  metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h20"></path><path d="M16 6 22 12 16 18"></path></svg>${result.level}</span>`;
  
  if (result.type === 'quiz') {
    metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>${result.duration}</span>`;
  } else if (result.type === 'lab') {
    metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>${result.duration}</span>`;
    
    if (result.activity) {
      metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>${result.activity}</span>`;
    }
  } else if (result.type === 'resource') {
    if (result.category) {
      metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>${result.category}</span>`;
    }
    
    if (result.format) {
      metadata += `<span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>${result.format}</span>`;
    }
  }
  
  // Build tags from keywords (max 5)
  const tags = result.keywords ? result.keywords.slice(0, 5).map(tag => {
    // Highlight keyword if it matches query
    const tagText = query && tag.toLowerCase().includes(query.toLowerCase()) 
      ? highlightText(tag, query) 
      : tag;
      
    return `<span class="result-tag">${tagText}</span>`;
  }).join('') : '';
  
  // HTML structure
  resultItem.innerHTML = `
    <div class="result-icon ${result.type}">
      ${iconSvg}
    </div>
    <div class="result-content">
      <h3>${highlightedTitle}</h3>
      <p>${highlightedDescription}</p>
      <div class="result-meta">
        ${metadata}
      </div>
      <div class="result-tags">
        ${tags}
      </div>
      <a href="${result.url}" class="btn-view">
        View ${typeLabel}
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
      </a>
    </div>
  `;
  
  return resultItem;
}

// Function to apply filters
function applyFilters() {
  // Get selected type filters
  const selectedTypeFilters = Array.from(document.querySelectorAll('.type-filter:checked'))
    .map(el => el.value);
  
  // Get selected level filters
  const selectedLevelFilters = Array.from(document.querySelectorAll('.level-filter:checked'))
    .map(el => el.value);
  
  // Get all result items
  const resultItems = document.querySelectorAll('.search-result-item');
  
  // Filter items based on selected filters
  let visibleCount = 0;
  
  resultItems.forEach(item => {
    const type = item.dataset.type;
    const level = item.dataset.level;
    
    const matchesType = selectedTypeFilters.includes(type);
    const matchesLevel = selectedLevelFilters.includes(level);
    
    if (matchesType && matchesLevel) {
      item.style.display = 'flex';
      visibleCount++;
    } else {
      item.style.display = 'none';
    }
  });
  
  // Update result count
  document.getElementById('result-count').textContent = visibleCount;
  
  // Show/hide no results message
  if (visibleCount === 0) {
    document.getElementById('no-results').style.display = 'flex';
    document.getElementById('no-results-query').textContent = 'your filtered search';
  } else {
    document.getElementById('no-results').style.display = 'none';
  }
}

// Function to reset all filters
function resetFilters() {
  // Check all filter checkboxes
  document.querySelectorAll('.type-filter, .level-filter').forEach(checkbox => {
    checkbox.checked = true;
  });
  
  // Reapply filters
  applyFilters();
}

// Add responsive behavior for the filters
function setupMobileFilters() {
  // Add responsive behavior for smaller screens
  const mediaQuery = window.matchMedia('(max-width: 768px)');
  
  function handleScreenChange(e) {
    const searchSidebar = document.querySelector('.search-sidebar');
    const toggleFiltersBtn = document.getElementById('toggle-filters');
    
    if (!searchSidebar || !toggleFiltersBtn) return;
    
    if (e.matches) {
      // Mobile view
      searchSidebar.classList.remove('mobile-visible');
      toggleFiltersBtn.parentElement.style.display = 'block';
    } else {
      // Desktop view
      searchSidebar.classList.remove('mobile-visible');
      toggleFiltersBtn.parentElement.style.display = 'none';
    }
  }
  
  // Initial check
  handleScreenChange(mediaQuery);
  
  // Add listener for changes
  mediaQuery.addEventListener('change', handleScreenChange);
}

// Call setupMobileFilters when DOM is loaded
window.addEventListener('DOMContentLoaded', setupMobileFilters);