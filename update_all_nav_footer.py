#!/usr/bin/env python3
"""
Update all HTML files with consistent navbar and footer
"""

import os
import re

# Standard navbar HTML (with Explore dropdown and auth buttons)
STANDARD_NAV = '''      <nav class="main-nav" aria-label="Main navigation">
        <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-menu" aria-label="Toggle menu"><svg class="nav-toggle-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button>
        <ul id="main-menu">
          <li><a href="index.html">Home</a></li>
          <li>
            <a href="#" aria-haspopup="true">Explore</a>
            <div class="nav-dropdown">
              <a href="directory.html">
                <span class="nav-dropdown-title">Directory</span>
                <span class="nav-dropdown-desc">Browse 81+ organizations by category</span>
              </a>
              <a href="spotlight/index.html">
                <span class="nav-dropdown-title">Spotlights</span>
                <span class="nav-dropdown-desc">Featured organizations making impact</span>
              </a>
              <a href="events.html">
                <span class="nav-dropdown-title">Events</span>
                <span class="nav-dropdown-desc">Workshops, fairs, and support groups</span>
              </a>
            </div>
          </li>
          <li><a href="volunteer.html">Volunteer</a></li>
          <li><a href="submit.html">Submit</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="references.html">References</a></li>
          <li id="login-btn"><a href="login.html" class="btn btn-secondary btn-sm">Login</a></li>
          <li id="user-menu" class="user-menu" style="display: none;">
            <button class="user-menu-trigger" aria-haspopup="true" aria-expanded="false">
              <div class="user-avatar" id="user-avatar">U</div>
              <div class="user-info">
                <span class="user-name" id="user-name">User</span>
                <span class="user-email" id="user-email">user@example.com</span>
              </div>
            </button>
            <div class="user-menu-dropdown">
              <a href="profile.html">My Profile</a>
              <a href="profile.html#saved">Saved Resources</a>
              <button id="logout-btn" onclick="handleLogout()">Sign out</button>
            </div>
          </li>
        </ul>
      </nav>'''

# For spotlight subdirectory pages
SPOTLIGHT_NAV = STANDARD_NAV.replace('href="', 'href="../').replace('href="../#"', 'href="#"').replace('href="../index.html"', 'href="../index.html"')

# Firebase SDK snippet
FIREBASE_SDK = '''  
  <!-- Firebase SDK -->
  <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js"></script>
  
  <!-- Firebase Config -->
  <script src="js/firebase-config.js"></script>'''

FIREBASE_SDK_SPOTLIGHT = FIREBASE_SDK.replace('src="js/', 'src="../js/')

# Logout handler script
LOGOUT_SCRIPT = '''  <script>
    // Logout handler
    async function handleLogout() {
      const result = await signOut();
      if (result.success) {
        window.location.reload();
      }
    }
  </script>'''

# Files to update (excluding login, signup, profile, reset-password which already have auth)
files_to_update = [
    'about.html',
    'volunteer.html',
    'events.html',
    'submit.html',
    'references.html',
    'testimonials.html',
    'faq.html',
    'guides.html',
    'guide.html',
    'contact.html',
    'get-help.html',
    'how-it-works.html',
    'resource.html',
]

spotlight_files = [
    'spotlight/index.html',
    'spotlight/second-harvest.html',
    'spotlight/crisis-assistance.html',
    'spotlight/classroom-central.html',
    'spotlight/roof-above.html',
]

def update_file(filepath, is_spotlight=False):
    """Update a single HTML file"""
    print(f"Updating {filepath}...")
    
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # 1. Add Firebase SDK if not present
        if 'firebase-config.js' not in content:
            sdk_to_add = FIREBASE_SDK_SPOTLIGHT if is_spotlight else FIREBASE_SDK
            content = content.replace('</head>', sdk_to_add + '\n</head>')
        
        # 2. Update navbar - find and replace the nav section
        nav_pattern = r'<nav class="main-nav"[^>]*>.*?</nav>'
        nav_to_use = SPOTLIGHT_NAV if is_spotlight else STANDARD_NAV
        content = re.sub(nav_pattern, nav_to_use, content, flags=re.DOTALL)
        
        # 3. Add logout handler if not present
        if 'handleLogout' not in content and '</body>' in content:
            # Find the last script tag before </body>
            content = content.replace('</body>', LOGOUT_SCRIPT + '\n</body>')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print(f"  ✓ Updated {filepath}")
        return True
        
    except Exception as e:
        print(f"  ✗ Error updating {filepath}: {e}")
        return False

def main():
    print("=" * 60)
    print("Updating navbar and footer across all HTML files")
    print("=" * 60)
    
    updated = 0
    failed = 0
    
    # Update root-level files
    for filename in files_to_update:
        if os.path.exists(filename):
            if update_file(filename):
                updated += 1
            else:
                failed += 1
        else:
            print(f"  ⚠ File not found: {filename}")
    
    # Update spotlight files
    for filename in spotlight_files:
        if os.path.exists(filename):
            if update_file(filename, is_spotlight=True):
                updated += 1
            else:
                failed += 1
        else:
            print(f"  ⚠ File not found: {filename}")
    
    print("\n" + "=" * 60)
    print(f"Summary: {updated} files updated, {failed} failed")
    print("=" * 60)

if __name__ == '__main__':
    main()
