/**
 * Charlotte Connect - Voice search (Phase 4)
 * SpeechRecognition button next to search input.
 */
(function (global) {
  'use strict';

  var SpeechRecognition = global.SpeechRecognition || global.webkitSpeechRecognition;

  function VoiceSearch(inputEl) {
    if (!inputEl || !SpeechRecognition) return null;
    this.input = inputEl;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';
    this.listening = false;
    this.button = null;
    this.boundResult = this.onResult.bind(this);
    this.boundError = this.onError.bind(this);
    this.init();
  }

  VoiceSearch.prototype.init = function () {
    var wrap = this.input.closest('.search-input-wrapper') || this.input.parentElement;
    if (!wrap) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'voice-search-btn';
    btn.title = 'Voice search';
    btn.setAttribute('aria-label', 'Voice search');
    btn.innerHTML = '<span aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg></span>';
    wrap.appendChild(btn);
    this.button = btn;
    var self = this;
    btn.addEventListener('click', function () {
      if (self.listening) self.stop();
      else self.start();
    });
    this.recognition.onresult = this.boundResult;
    this.recognition.onerror = this.boundError;
  };

  VoiceSearch.prototype.onResult = function (e) {
    var transcript = (e.results && e.results[0] && e.results[0][0]) ? e.results[0][0].transcript : '';
    if (transcript) {
      this.input.value = transcript;
      this.input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    this.stop();
  };

  VoiceSearch.prototype.onError = function () {
    this.stop();
  };

  VoiceSearch.prototype.start = function () {
    if (this.listening) return;
    this.listening = true;
    if (this.button) this.button.classList.add('listening');
    this.input.placeholder = 'Listening…';
    this.recognition.start();
  };

  VoiceSearch.prototype.stop = function () {
    this.listening = false;
    try { this.recognition.stop(); } catch (e) {}
    if (this.button) this.button.classList.remove('listening');
    this.input.placeholder = this.input.getAttribute('data-placeholder') || 'Search resources…';
  };

  global.VoiceSearch = VoiceSearch;
})(typeof window !== 'undefined' ? window : this);
