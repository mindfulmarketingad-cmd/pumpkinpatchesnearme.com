/* Rewrite directions links for the visitor's device.
   Default href stays a Google Maps URL so no-JS browsers and crawlers
   still get a working destination. On iPhone, iPad and iPadOS (including
   iPads that report as MacIntel with touch) the href becomes Apple Maps.
   Phones and tablets open in the same tab so the OS can hand off to the
   maps app; desktop keeps a new tab. */
(function () {
  'use strict';

  function isAppleMobile() {
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function isMobile() {
    if (isAppleMobile()) return true;
    return /Android/i.test(navigator.userAgent || '');
  }

  function appleHref(link) {
    var lat = link.getAttribute('data-lat');
    var lng = link.getAttribute('data-lng');
    var address = link.getAttribute('data-address') || '';
    var name = link.getAttribute('data-name') || '';
    var href = '';
    if (lat && lng && isFinite(parseFloat(lat)) && isFinite(parseFloat(lng))) {
      href = 'https://maps.apple.com/?daddr=' + lat + ',' + lng;
    } else if (address) {
      href = 'https://maps.apple.com/?daddr=' + encodeURIComponent(address);
    }
    if (!href) return '';
    if (name) href += '&q=' + encodeURIComponent(name);
    return href;
  }

  function enhance(link) {
    if (!link || !link.hasAttribute('data-directions')) return;
    if (isMobile()) {
      link.removeAttribute('target');
    } else {
      link.setAttribute('target', '_blank');
      if (!link.getAttribute('rel')) link.setAttribute('rel', 'noopener nofollow');
    }
    if (isAppleMobile()) {
      var href = appleHref(link);
      if (href) link.setAttribute('href', href);
    }
  }

  function enhanceAll(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var links = scope.querySelectorAll('a[data-directions]');
    for (var i = 0; i < links.length; i++) enhance(links[i]);
  }

  enhanceAll(document);

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[data-directions]') : null;
    if (link) enhance(link);
  }, true);
})();
