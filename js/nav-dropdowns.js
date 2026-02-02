/**
 * Navigation Dropdowns
 * Adds dropdown menus to Directory, Spotlights, and Events navigation items
 * Uses both CSS hover and JavaScript for better browser compatibility
 */
(function() {
  'use strict';

  function initNavDropdowns() {
    var mainMenu = document.getElementById('main-menu');
    if (!mainMenu) return;

    // Get the base path (for pages in subdirectories)
    var isInSubdir = window.location.pathname.includes('/spotlight/');
    var basePath = isInSubdir ? '../' : '';

    // Find navigation items and add dropdowns
    var navItems = mainMenu.querySelectorAll(':scope > li');
    
    navItems.forEach(function(li) {
      var link = li.querySelector(':scope > a');
      if (!link) return;
      
      var href = link.getAttribute('href');
      var hasDropdown = li.querySelector('.nav-dropdown');
      
      // Skip if dropdown already exists in HTML
      if (hasDropdown) {
        // Add JS hover handlers for existing dropdowns
        addHoverHandlers(li, hasDropdown);
        return;
      }
      
      var dropdown = null;
      
      // Add Directory dropdown
      if (href && (href.includes('directory.html') || href.endsWith('directory'))) {
        dropdown = document.createElement('div');
        dropdown.className = 'nav-dropdown';
        dropdown.innerHTML = 
          '<a href="' + basePath + 'directory.html">' +
            '<span class="nav-dropdown-title">Browse All Resources</span>' +
            '<span class="nav-dropdown-desc">Search 81+ organizations by category</span>' +
          '</a>' +
          '<div class="nav-dropdown-divider"></div>' +
          '<a href="' + basePath + 'directory.html?category=Food%20Assistance"><span class="nav-dropdown-title">Food Assistance</span></a>' +
          '<a href="' + basePath + 'directory.html?category=Housing%20%26%20Shelter"><span class="nav-dropdown-title">Housing & Shelter</span></a>' +
          '<a href="' + basePath + 'directory.html?category=Health%20%26%20Wellness"><span class="nav-dropdown-title">Health & Wellness</span></a>' +
          '<a href="' + basePath + 'directory.html?category=Education%20%26%20Youth"><span class="nav-dropdown-title">Education & Youth</span></a>';
        li.appendChild(dropdown);
      }
      
      // Add Spotlights dropdown
      if (href && (href.includes('spotlight') || href.includes('Spotlights'))) {
        var spotlightPath = isInSubdir ? '' : 'spotlight/';
        dropdown = document.createElement('div');
        dropdown.className = 'nav-dropdown';
        dropdown.innerHTML = 
          '<a href="' + basePath + spotlightPath + 'index.html">' +
            '<span class="nav-dropdown-title">All Spotlights</span>' +
            '<span class="nav-dropdown-desc">Featured organizations</span>' +
          '</a>' +
          '<div class="nav-dropdown-divider"></div>' +
          '<a href="' + basePath + spotlightPath + 'second-harvest.html"><span class="nav-dropdown-title">Second Harvest Food Bank</span></a>' +
          '<a href="' + basePath + spotlightPath + 'crisis-assistance.html"><span class="nav-dropdown-title">Crisis Assistance Ministry</span></a>' +
          '<a href="' + basePath + spotlightPath + 'classroom-central.html"><span class="nav-dropdown-title">Classroom Central</span></a>' +
          '<a href="' + basePath + spotlightPath + 'roof-above.html"><span class="nav-dropdown-title">Roof Above</span></a>';
        li.appendChild(dropdown);
      }
      
      // Add Events dropdown
      if (href && (href.includes('events.html') || href.endsWith('events'))) {
        dropdown = document.createElement('div');
        dropdown.className = 'nav-dropdown';
        dropdown.innerHTML = 
          '<a href="' + basePath + 'events.html">' +
            '<span class="nav-dropdown-title">All Events</span>' +
            '<span class="nav-dropdown-desc">Workshops, fairs, and support groups</span>' +
          '</a>' +
          '<div class="nav-dropdown-divider"></div>' +
          '<a href="' + basePath + 'events.html#workshops"><span class="nav-dropdown-title">Workshops & Training</span></a>' +
          '<a href="' + basePath + 'events.html#support-groups"><span class="nav-dropdown-title">Support Groups</span></a>' +
          '<a href="' + basePath + 'events.html#resource-fairs"><span class="nav-dropdown-title">Resource Fairs</span></a>';
        li.appendChild(dropdown);
      }
      
      // Add JS hover handlers
      if (dropdown) {
        addHoverHandlers(li, dropdown);
      }
    });
  }
  
  function addHoverHandlers(li, dropdown) {
    // Add class for JS-controlled visibility
    li.addEventListener('mouseenter', function() {
      dropdown.classList.add('is-open');
    });
    
    li.addEventListener('mouseleave', function() {
      dropdown.classList.remove('is-open');
    });
    
    // Also handle focus for keyboard accessibility
    var links = li.querySelectorAll('a');
    links.forEach(function(link) {
      link.addEventListener('focus', function() {
        dropdown.classList.add('is-open');
      });
    });
    
    li.addEventListener('focusout', function(e) {
      // Check if focus moved outside the li
      setTimeout(function() {
        if (!li.contains(document.activeElement)) {
          dropdown.classList.remove('is-open');
        }
      }, 10);
    });
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavDropdowns);
  } else {
    initNavDropdowns();
  }
})();
