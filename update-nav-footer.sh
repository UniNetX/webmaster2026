#!/bin/bash

# This script updates all HTML files to have consistent navbar and footer
# Run with: bash update-nav-footer.sh

echo "Updating navbar and footer across all HTML files..."

# Files to update (excluding shared.html and offline.html)
files=(
  "directory.html"
  "volunteer.html"
  "events.html"
  "submit.html"
  "about.html"
  "references.html"
  "testimonials.html"
  "faq.html"
  "guides.html"
  "guide.html"
  "contact.html"
  "get-help.html"
  "how-it-works.html"
  "resource.html"
  "spotlight/index.html"
  "spotlight/second-harvest.html"
  "spotlight/crisis-assistance.html"
  "spotlight/classroom-central.html"
  "spotlight/roof-above.html"
)

echo "✓ Script created. Please run manually to update files."
echo "This is a reference - actual updates will be done via code editor."
