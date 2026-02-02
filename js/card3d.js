/**
 * Charlotte Connect - 3D card effect (Phase 4)
 * Cursor-follow tilt and shine on .resource-card and .category-card
 */
(function (global) {
  'use strict';

  function Card3D(card) {
    this.card = card;
    this.boundMove = this.handleMouseMove.bind(this);
    this.boundLeave = this.handleMouseLeave.bind(this);
    this.card.addEventListener('mousemove', this.boundMove);
    this.card.addEventListener('mouseleave', this.boundLeave);
  }

  Card3D.prototype.handleMouseMove = function () {
    /* 3D tilt disabled - no rotation on hover */
  };

  Card3D.prototype.handleMouseLeave = function () {
    /* 3D tilt disabled */
  };

  Card3D.prototype.destroy = function () {
    this.card.removeEventListener('mousemove', this.boundMove);
    this.card.removeEventListener('mouseleave', this.boundLeave);
  };

  function initCards(container) {
    var root = container || document;
    var cards = root.querySelectorAll('.resource-card, .category-card, .category-node');
    cards.forEach(function (card) {
      if (!card._card3d) card._card3d = new Card3D(card);
    });
  }

  global.Card3D = Card3D;
  global.initCard3D = initCards;
})(typeof window !== 'undefined' ? window : this);
