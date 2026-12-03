/* Budhan Theatre archive: replaces two things Wix's own code used to do.
   1. Clicking a gallery photo opens it large (arrows, swipe, Esc, close).
   2. The phone menu button opens the menu; "∨" opens each section. */
(function () {
  'use strict';

  /* ---------- 1. Photo viewer ---------- */
  var ITEM = '[data-testid="gallery-item-click-action-image-zoom"]';
  var box, img, caption, list = [], at = 0, touchX = null;

  function fullSize(item) {
    var wow = item.querySelector('wow-image[data-image-info]');
    var shown = item.querySelector('img');
    var fallback = shown ? shown.getAttribute('src') : '';
    if (!wow) return { src: fallback, fallback: fallback };
    try {
      var uri = JSON.parse(wow.getAttribute('data-image-info')).imageData.uri;
      return { src: '/assets/originals/' + uri, fallback: fallback };
    } catch (e) {
      return { src: fallback, fallback: fallback };
    }
  }

  function titleOf(item) {
    var t = item.querySelector('[data-testid="gallery-item-title"]');
    return t ? t.textContent : (item.getAttribute('aria-label') || '');
  }

  function build() {
    box = document.createElement('div');
    box.className = 'bt-zoom';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Photo');
    box.innerHTML =
      '<button class="bt-zoom-close" aria-label="Close">&#x2715;</button>' +
      '<button class="bt-zoom-prev" aria-label="Previous photo">&#x2039;</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="bt-zoom-next" aria-label="Next photo">&#x203A;</button>';
    img = box.querySelector('img');
    caption = box.querySelector('figcaption');
    img.addEventListener('error', function () {
      var fb = img.getAttribute('data-fallback');
      if (fb && img.getAttribute('src') !== fb) img.setAttribute('src', fb);
    });
    box.querySelector('.bt-zoom-close').addEventListener('click', close);
    box.querySelector('.bt-zoom-prev').addEventListener('click', function (e) { e.stopPropagation(); show(at - 1); });
    box.querySelector('.bt-zoom-next').addEventListener('click', function (e) { e.stopPropagation(); show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.tagName === 'FIGURE') close(); });
    box.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    });
    document.body.appendChild(box);
  }

  function show(i) {
    at = (i + list.length) % list.length;
    var s = fullSize(list[at]);
    img.setAttribute('data-fallback', s.fallback);
    img.setAttribute('src', s.src);
    img.setAttribute('alt', titleOf(list[at]));
    caption.textContent = titleOf(list[at]);
    var many = list.length > 1;
    box.querySelector('.bt-zoom-prev').hidden = !many;
    box.querySelector('.bt-zoom-next').hidden = !many;
  }

  var opener = null;
  function open(item) {
    if (!box) build();
    var gallery = item.closest('.wixui-gallery') || document;
    list = Array.prototype.slice.call(gallery.querySelectorAll(ITEM));
    opener = item;
    show(list.indexOf(item));
    box.classList.add('bt-open');
    document.documentElement.classList.add('bt-zoom-lock');
    box.querySelector('.bt-zoom-close').focus();
  }

  function close() {
    box.classList.remove('bt-open');
    document.documentElement.classList.remove('bt-zoom-lock');
    img.removeAttribute('src');
    if (opener) opener.focus();
  }

  document.addEventListener('click', function (e) {
    var item = e.target.closest && e.target.closest(ITEM);
    if (item) { e.preventDefault(); open(item); }
  });
  document.addEventListener('keydown', function (e) {
    if (box && box.classList.contains('bt-open')) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(at - 1);
      else if (e.key === 'ArrowRight') show(at + 1);
      return;
    }
    var item = e.target.closest && e.target.closest(ITEM);
    if (item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(item); }
  });

  /* ---------- 2. Phone menu ---------- */
  var nav = document.getElementById('TINY_MENU');
  if (nav && nav.querySelector('#menuItemsTINY_MENU')) {
    var button = nav.querySelector('[data-testid="tinymenu-menubutton"]');
    button.addEventListener('click', function () {
      var opened = nav.classList.toggle('VA5MGz');
      button.setAttribute('aria-expanded', opened ? 'true' : 'false');
    });
    Array.prototype.forEach.call(nav.querySelectorAll('.t8lGy1'), function (t) {
      t.setAttribute('role', 'button');
      t.setAttribute('tabindex', '0');
      t.setAttribute('aria-label', 'Show more pages');
      function toggle() { t.parentNode.classList.toggle('zFng3Y'); }
      t.addEventListener('click', toggle);
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
    // Mark the page you're on, and open its section, as Wix did.
    var here = location.pathname.replace(/\/+$/, '') || '/';
    Array.prototype.forEach.call(nav.querySelectorAll('a[href]'), function (a) {
      var p = a.getAttribute('href').replace(/\/+$/, '') || '/';
      if (p !== here) return;
      a.classList.add('pMvteG');
      var group = a.closest('ul.B6CZFh');
      if (group) {
        var li = group.parentNode;
        li.classList.add('zFng3Y');
        var top = li.querySelector(':scope > a');
        if (top) top.classList.add('pMvteG');
        var tog = li.querySelector(':scope > .t8lGy1');
        if (tog) tog.classList.add('pMvteG');
      }
    });
  }
})();
