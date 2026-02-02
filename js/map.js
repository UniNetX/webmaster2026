/**
 * Charlotte Connect - Resource Map (Phase 3)
 * Leaflet map with clustering, popups, heat layer, radius search, geolocation.
 */
(function (global) {
  'use strict';

  var CHARLOTTE_CENTER = [35.2271, -80.8431];
  var CATEGORY_COLORS = {
    'Health & Wellness': '#10B981',
    'Food Assistance': '#F59E0B',
    'Housing & Shelter': '#3B82F6',
    'Education & Youth': '#8B5CF6',
    'Employment & Training': '#EF4444',
    'Legal Services': '#6366F1',
    'Mental Health': '#EC4899',
    'Senior Services': '#14B8A6',
    'Youth Programs': '#F97316',
    'Crisis Support': '#DC2626',
    'Family Services': '#A855F7',
    'Community Development': '#0EA5E9'
  };

  function escapeHtml(s) {
    if (!s) return '';
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function ResourceMap(containerId, resources) {
    this.containerId = containerId;
    this.resources = (resources || []).filter(function (r) {
      var coords = r.address && r.address.coordinates;
      return coords && typeof coords.lat === 'number' && typeof coords.lng === 'number';
    });
    this.map = null;
    this.clusters = null;
    this.userMarker = null;
    this.userLocation = null;
    this.heatmapLayer = null;
    this.radiusCircle = null;
    this.radiusPanel = null;
  }

  ResourceMap.prototype.init = function () {
    if (!global.L || !document.getElementById(this.containerId)) return;
    var L = global.L;
    this.map = L.map(this.containerId, {
      center: CHARLOTTE_CENTER,
      zoom: 12,
      zoomControl: false,
      minZoom: 10,
      maxZoom: 18
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(this.map);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    this.addResourceMarkers();
    if (typeof L.heatLayer === 'function') this.addHeatMap();
    this.getUserLocation();
    this.addMapControls();
  };

  ResourceMap.prototype.addResourceMarkers = function () {
    var L = global.L;
    var self = this;
    if (this.clusters && this.map.hasLayer(this.clusters)) {
      this.map.removeLayer(this.clusters);
    }
    this.clusters = L.markerClusterGroup({
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      spiderfyOnMaxZoom: true,
      removeOutsideVisibleBounds: true,
      animate: true,
      iconCreateFunction: function (cluster) {
        var count = cluster.getChildCount();
        var c = count < 10 ? 'marker-cluster-small' : (count < 50 ? 'marker-cluster-medium' : 'marker-cluster-large');
        return L.divIcon({
          html: '<div><span>' + count + '</span></div>',
          className: 'marker-cluster ' + c,
          iconSize: L.point(40, 40)
        });
      }
    });
    this.resources.forEach(function (r) {
      var m = self.createMarker(r);
      if (m) self.clusters.addLayer(m);
    });
    this.map.addLayer(this.clusters);
  };

  ResourceMap.prototype.createMarker = function (resource) {
    var L = global.L;
    var coords = resource.address.coordinates;
    var cat = (resource.category && resource.category[0]) || '';
    var color = CATEGORY_COLORS[cat] || '#6B7280';
    var icon = L.divIcon({
      className: 'custom-marker',
      html: '<div class="marker-pin" style="background:' + color + ';"><svg viewBox="0 0 24 24" fill="white" width="14" height="14"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg></div>',
      iconSize: [30, 40],
      iconAnchor: [15, 40],
      popupAnchor: [0, -40]
    });
    var marker = L.marker([coords.lat, coords.lng], { icon: icon });
    marker.bindPopup(this.createPopupContent(resource), { maxWidth: 300, className: 'custom-popup' });
    return marker;
  };

  ResourceMap.prototype.createPopupContent = function (resource) {
    var dist = '';
    if (this.userLocation) {
      dist = ' · ' + this.calculateDistance(this.userLocation, resource.address.coordinates) + ' away';
    }
    var phone = (resource.contact && resource.contact.phone) ? escapeHtml(resource.contact.phone) : '';
    var desc = this.truncate(resource.description || '', 100);
    var slug = (resource.slug || '').replace(/"/g, '&quot;');
    var name = escapeHtml(resource.name);
    var cat = escapeHtml((resource.category && resource.category[0]) || '');
    return (
      '<div class="map-popup">' +
        '<h4 class="popup-title">' + name + '</h4>' +
        '<span class="popup-category">' + cat + dist + '</span>' +
        '<p class="popup-description">' + escapeHtml(desc) + '</p>' +
        (phone ? '<p class="popup-contact"><a href="tel:' + phone + '">' + phone + '</a></p>' : '') +
        '<div class="popup-actions">' +
          '<a href="resource.html?slug=' + slug + '" class="btn btn-primary btn-sm">View Details</a> ' +
          '<a href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(resource.address.coordinates.lat + ',' + resource.address.coordinates.lng) + '" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Directions</a>' +
        '</div>' +
      '</div>'
    );
  };

  ResourceMap.prototype.truncate = function (str, n) {
    if (!str || str.length <= n) return str || '';
    return str.slice(0, n).trim() + '…';
  };

  ResourceMap.prototype.addHeatMap = function () {
    var L = global.L;
    var heatData = this.resources.map(function (r) {
      return [r.address.coordinates.lat, r.address.coordinates.lng, 0.5];
    });
    this.heatmapLayer = L.heatLayer(heatData, {
      radius: 25,
      blur: 35,
      maxZoom: 13,
      gradient: { 0.0: '#7C3AED', 0.5: '#F97316', 1.0: '#EF4444' }
    });
    var self = this;
    var HeatControl = L.Control.extend({
      onAdd: function () {
        var div = L.DomUtil.create('div', 'leaflet-bar heatmap-toggle');
        div.innerHTML = '<button type="button" id="toggle-heatmap" title="Toggle density heat map">Heat</button>';
        div.querySelector('#toggle-heatmap').addEventListener('click', function () {
          if (self.map.hasLayer(self.heatmapLayer)) self.map.removeLayer(self.heatmapLayer);
          else self.map.addLayer(self.heatmapLayer);
        });
        return div;
      }
    });
    this.map.addControl(new HeatControl({ position: 'topright' }));
  };

  ResourceMap.prototype.addMapControls = function () {
    var L = global.L;
    var self = this;
    var RadiusControl = L.Control.extend({
      onAdd: function () {
        var div = L.DomUtil.create('div', 'leaflet-bar draw-control');
        div.innerHTML = '<button type="button" id="radius-search-btn" title="Search within radius">Radius</button>';
        div.querySelector('#radius-search-btn').addEventListener('click', function () { self.enableRadiusSearch(); });
        return div;
      }
    });
    this.map.addControl(new RadiusControl({ position: 'topleft' }));
  };

  ResourceMap.prototype.enableRadiusSearch = function () {
    var L = global.L;
    var self = this;
    if (this.radiusCircle) {
      this.map.removeLayer(this.radiusCircle);
      this.radiusCircle = null;
    }
    if (this.radiusPanel) {
      this.radiusPanel.remove();
      this.radiusPanel = null;
    }
    this.map.once('click', function (e) {
      var center = e.latlng;
      self.radiusCircle = L.circle(center, { radius: 1609, color: '#7C3AED', fillOpacity: 0.15, weight: 2 }).addTo(self.map);
      var panel = document.createElement('div');
      panel.className = 'radius-control-panel';
      panel.innerHTML =
        '<label>Radius: <span id="radius-value">1</span> mi</label>' +
        '<input type="range" id="radius-slider" min="500" max="16093" step="500" value="1609">' +
        '<div class="radius-buttons">' +
          '<button type="button" id="apply-radius" class="btn btn-primary">Find Resources</button> ' +
          '<button type="button" id="cancel-radius" class="btn btn-ghost">Cancel</button>' +
        '</div>';
      document.body.appendChild(panel);
      self.radiusPanel = panel;
      var slider = panel.querySelector('#radius-slider');
      var valueSpan = panel.querySelector('#radius-value');
      function updateRadius() {
        var m = parseInt(slider.value, 10);
        valueSpan.textContent = (m / 1609.34).toFixed(1);
        self.radiusCircle.setRadius(m);
      }
      slider.addEventListener('input', updateRadius);
      panel.querySelector('#apply-radius').addEventListener('click', function () {
        var radius = parseInt(slider.value, 10);
        self.findResourcesInRadius(center, radius, panel);
      });
      panel.querySelector('#cancel-radius').addEventListener('click', function () {
        self.map.removeLayer(self.radiusCircle);
        self.radiusCircle = null;
        panel.remove();
        self.radiusPanel = null;
      });
    });
  };

  ResourceMap.prototype.findResourcesInRadius = function (center, radiusMeters, panel) {
    var L = global.L;
    var self = this;
    var results = this.resources.filter(function (r) {
      var d = self.map.distance(center, [r.address.coordinates.lat, r.address.coordinates.lng]);
      return d <= radiusMeters;
    });
    var miles = (radiusMeters / 1609.34).toFixed(1);
    this.displayRadiusResults(results, miles, panel);
    if (this.radiusCircle) this.map.removeLayer(this.radiusCircle);
    this.radiusCircle = null;
    if (panel) panel.remove();
    this.radiusPanel = null;
  };

  ResourceMap.prototype.displayRadiusResults = function (results, miles, panel) {
    var container = document.getElementById('radius-results-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'radius-results-container';
      container.className = 'radius-results-panel';
      var mapEl = document.getElementById(this.containerId);
      if (mapEl && mapEl.parentNode) mapEl.parentNode.appendChild(container);
      else document.body.appendChild(container);
    }
    var html = '<h3>Within ' + miles + ' mi</h3><p>' + results.length + ' resource(s)</p><ul class="radius-results-list">';
    results.forEach(function (r) {
      html += '<li><a href="resource.html?slug=' + encodeURIComponent(r.slug) + '">' + escapeHtml(r.name) + '</a></li>';
    });
    html += '</ul><p><a href="directory.html" class="btn btn-ghost">View all in directory</a></p>';
    container.innerHTML = html;
    container.classList.add('is-visible');
  };

  ResourceMap.prototype.getUserLocation = function () {
    var self = this;
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        self.userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        var L = global.L;
        var icon = L.divIcon({
          className: 'user-marker',
          html: '<div class="user-marker-dot"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        });
        self.userMarker = L.marker([self.userLocation.lat, self.userLocation.lng], { icon: icon }).addTo(self.map);
        self.addLocationControl();
      },
      function () {}
    );
  };

  ResourceMap.prototype.addLocationControl = function () {
    var L = global.L;
    var self = this;
    var LocControl = L.Control.extend({
      onAdd: function () {
        var div = L.DomUtil.create('div', 'leaflet-bar location-control');
        div.innerHTML = '<button type="button" id="recenter-map" title="Go to my location">My location</button>';
        div.querySelector('#recenter-map').addEventListener('click', function () {
          if (self.userLocation) self.map.flyTo([self.userLocation.lat, self.userLocation.lng], 14);
        });
        return div;
      }
    });
    this.map.addControl(new LocControl({ position: 'bottomright' }));
  };

  ResourceMap.prototype.calculateDistance = function (p1, p2) {
    var R = 3959;
    var dLat = this.toRad(p2.lat - p1.lat);
    var dLon = this.toRad(p2.lng - p1.lng);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(p1.lat)) * Math.cos(this.toRad(p2.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c;
    return d < 1 ? (d * 5280).toFixed(0) + ' ft' : d.toFixed(1) + ' mi';
  };

  ResourceMap.prototype.toRad = function (deg) {
    return deg * (Math.PI / 180);
  };

  ResourceMap.prototype.updateMarkers = function (resources) {
    this.resources = (resources || []).filter(function (r) {
      var coords = r.address && r.address.coordinates;
      return coords && typeof coords.lat === 'number' && typeof coords.lng === 'number';
    });
    this.addResourceMarkers();
  };

  ResourceMap.prototype.destroy = function () {
    if (this.radiusCircle && this.map) this.map.removeLayer(this.radiusCircle);
    if (this.radiusPanel && this.radiusPanel.parentNode) this.radiusPanel.parentNode.removeChild(this.radiusPanel);
    if (this.map) this.map.remove();
    this.map = null;
    this.clusters = null;
  };

  global.ResourceMap = ResourceMap;
})(typeof window !== 'undefined' ? window : this);
