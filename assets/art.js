/* Elaine Gaffney: soft reveal on scroll, and a lightbox that shows each work whole (the half-screen panels crop to fill).
   The lightbox steps through every image on the page, in page order: arrows, arrow keys or a swipe. */
(function () {
  var rows = document.querySelectorAll('.row');
  if ('IntersectionObserver' in window && rows.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rows.forEach(function (r) { io.observe(r); });
  } else {
    rows.forEach(function (r) { r.classList.add('seen'); });
  }

  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile[data-full]'));
  if (!tiles.length) return;
  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML = '<button type="button" class="x" aria-label="Close">&times;</button>' +
    '<button type="button" class="pv" aria-label="Previous image">&#8249;</button>' +
    '<button type="button" class="nx" aria-label="Next image">&#8250;</button>' +
    '<p class="ct" aria-live="polite"></p>' +
    '<img alt=""><div class="cap"></div>';
  document.body.appendChild(lb);
  var img = lb.querySelector('img'), cap = lb.querySelector('.cap'), ct = lb.querySelector('.ct');
  var group = tiles, at = 0, back = null, warm = {};

  function preload(i) { // fetch the neighbours so flicking through is instant
    var src = group[(i + group.length) % group.length].getAttribute('data-full');
    if (warm[src]) return;
    warm[src] = new Image(); warm[src].decoding = 'async'; warm[src].src = src;
  }

  function show(i) {
    at = (i + group.length) % group.length;
    var t = group[at];
    img.src = t.getAttribute('data-full');
    img.alt = t.getAttribute('data-alt') || '';
    cap.textContent = '';
    var b = document.createElement('b'); b.textContent = t.getAttribute('data-title') || '';
    cap.appendChild(b);
    cap.appendChild(document.createTextNode((t.getAttribute('data-sub') || '').replace(/^\s*·\s*/, '')));
    var holder = t.closest('figure') || t.closest('.panel');
    var credit = holder && holder.querySelector('.photo-credit');
    if (credit) {
      var creditLine = document.createElement('small');
      creditLine.className = 'photo-credit';
      creditLine.textContent = credit.textContent;
      cap.appendChild(creditLine);
    }
    ct.textContent = (at + 1) + ' / ' + group.length;
    lb.setAttribute('data-one', group.length < 2 ? '1' : '0');
    if (group.length > 1) { preload(at + 1); preload(at - 1); }
  }
  function open(t) {
    back = t;
    show(group.indexOf(t));
    lb.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    lb.querySelector('.x').focus();
  }
  function close() {
    lb.classList.remove('on');
    document.documentElement.style.overflow = '';
    img.removeAttribute('src');
    if (back) back.focus();
  }
  tiles.forEach(function (t) { t.addEventListener('click', function () { open(t); }); });
  document.querySelectorAll('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('.row'); var t = row && row.querySelector('.tile[data-full]'); if (t) open(t);
    });
  });
  lb.addEventListener('click', function (e) {
    if (e.target.closest('.x') || e.target === lb) close();
    else if (e.target.closest('.pv')) show(at - 1);
    else if (e.target.closest('.nx')) show(at + 1);
  });
  // swipe left or right on touch screens
  var sx = null, sy = 0;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) show(dx < 0 ? at + 1 : at - 1);
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('on')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(at - 1);
    else if (e.key === 'ArrowRight') show(at + 1);
    else if (e.key === 'Tab') { // keep focus inside the viewer
      var f = lb.querySelectorAll('button'); var vis = Array.prototype.filter.call(f, function (x) { return x.offsetParent !== null; });
      if (!vis.length) return;
      var first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
