/* Lazy-load the Stay22 lodging map only as the reserved frame nears the viewport. */
(function () {
  'use strict';

  var frames = document.querySelectorAll('[data-stay-embed]');
  if (!frames.length) return;

  function load(frame) {
    var iframe = frame.querySelector('iframe[data-stay-src]');
    var src = iframe && iframe.getAttribute('data-stay-src');
    if (!iframe || !src || iframe.getAttribute('src')) return;
    iframe.setAttribute('src', src);
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (!entries[i].isIntersecting) continue;
        load(entries[i].target);
        observer.unobserve(entries[i].target);
      }
    }, { rootMargin: '240px' });
    for (var i = 0; i < frames.length; i++) observer.observe(frames[i]);
  } else {
    for (var j = 0; j < frames.length; j++) load(frames[j]);
  }
})();
