/**
 * Charlotte Connect - Accessibility score (Phase 4)
 * Score resources by accessibility features; badge for cards and detail.
 */
(function (global) {
  'use strict';

  var FEATURES = {
    'Wheelchair Accessible': 25,
    'Spanish Language Services': 20,
    'Free Services': 15,
    'Sliding Scale Fees': 10,
    'Virtual Services Available': 15,
    'ASL Interpreter': 10,
    'After-Hours Services': 5
  };

  function calculateAccessibilityScore(resource) {
    var list = resource.accessibility || [];
    var score = 0;
    for (var i = 0; i < list.length; i++) {
      if (FEATURES[list[i]]) score += FEATURES[list[i]];
    }
    return Math.min(score, 100);
  }

  function createAccessibilityBadge(score) {
    var level, klass;
    if (score >= 80) { level = 'Excellent'; klass = 'accessibility-badge--excellent'; }
    else if (score >= 60) { level = 'Good'; klass = 'accessibility-badge--good'; }
    else if (score >= 40) { level = 'Fair'; klass = 'accessibility-badge--fair'; }
    else { level = 'Limited'; klass = 'accessibility-badge--limited'; }
    return '<span class="accessibility-badge ' + klass + '" title="Accessibility score">' + score + ' · ' + level + '</span>';
  }

  global.calculateAccessibilityScore = calculateAccessibilityScore;
  global.createAccessibilityBadge = createAccessibilityBadge;
})(typeof window !== 'undefined' ? window : this);
