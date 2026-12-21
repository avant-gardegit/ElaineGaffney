/* Elaine Gaffney: visitor-log notice and tracker.
   Nothing is recorded until the visitor presses Accept. */
(function () {
  var C = window.SITE || {};
  var KEY = 'eg_consent_v1';
  var NOLOG = 'eg_nolog';

  // ?nolog=1 stops this browser from ever being logged (use it on your own devices). ?nolog=0 undoes it.
  try {
    var q = new URLSearchParams(location.search).get('nolog');
    if (q === '1') localStorage.setItem(NOLOG, '1');
    if (q === '0') localStorage.removeItem(NOLOG);
  } catch (e) {}

  function read() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {} }
  function blocked() { try { return localStorage.getItem(NOLOG) === '1'; } catch (e) { return false; } }

  function getJSON(url) {
    return fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); });
  }
  function lookup() {
    return getJSON('https://ipwho.is/').then(function (j) {
      if (j && j.success !== false && j.ip) {
        return { ip: j.ip, country: j.country || '', region: j.region || '', city: j.city || '', lat: j.latitude, lon: j.longitude, isp: (j.connection && j.connection.isp) || '' };
      }
      throw new Error('lookup');
    }).catch(function () {
      return getJSON('https://api.ipify.org?format=json').then(function (j) {
        return { ip: (j && j.ip) || '', country: '', city: '', isp: '' };
      }).catch(function () { return { ip: '', country: '', city: '', isp: '' }; });
    });
  }
  var LINK = '';   // personal-link code from ?r=, kept in memory only and sent only if the visitor presses Accept
  try { var rq = new URLSearchParams(location.search).get('r'); if (rq && /^[A-Za-z0-9]{4,16}$/.test(rq)) LINK = rq; } catch (e) {}
  function refOnly() {
    try { if (!document.referrer) return ''; var u = new URL(document.referrer); return u.origin + u.pathname; } catch (e) { return ''; }
  }

  function track() {
    if (!C.endpoint || blocked()) return;
    var seen = 'eg_seen_' + location.pathname;
    try { if (sessionStorage.getItem(seen)) return; sessionStorage.setItem(seen, '1'); } catch (e) {}
    lookup().then(function (g) {
      var body = {
        type: 'visit', key: C.key, page: location.pathname, ref: refOnly(),
        lang: navigator.language || '', screen: (screen.width || 0) + 'x' + (screen.height || 0),
        ua: navigator.userAgent || '', ip: g.ip, country: g.country, region: g.region, city: g.city, lat: g.lat, lon: g.lon, isp: g.isp, r: LINK
      };
      fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), keepalive: true }).catch(function () {});
    });
  }

  var box = null, lastFocus = null;
  function build() {
    box = document.createElement('aside');
    box.className = 'vlog';
    box.setAttribute('role', 'dialog');
    box.setAttribute('tabindex', '-1');
    box.setAttribute('aria-labelledby', 'vlogTitle');
    box.setAttribute('aria-describedby', 'vlogText');
    box.innerHTML =
      '<h2 id="vlogTitle">Visitor log</h2>' +
      '<div id="vlogText">' +
      '<p>We would like to keep a log of visits to this site so we can see how many people use it. If you accept, we record your <b>IP address</b> and approximate location (country, city and a map position), the page you view, any personal link code you arrived with, the page that referred you, your browser and the time.</p>' +
      '<p>Entries are deleted after 90 days and are seen only by the site operator. If you decline, nothing is recorded and the site works exactly the same.</p>' +
      '</div>' +
      '<p class="vlog-more"><a href="./privacy.html">Privacy notice</a> &middot; <a href="./cookies.html">Cookie policy</a></p>' +
      '<div class="vlog-btns">' +
      '<button type="button" class="vlog-btn" data-c="yes">Accept</button>' +
      '<button type="button" class="vlog-btn" data-c="no">Decline</button>' +
      '</div>' +
      '<p class="vlog-foot">You can change your choice at any time using &ldquo;Visitor log choice&rdquo; in the footer.</p>';
    if (C.version) box.querySelector('.vlog-foot').append(' Version ' + C.version + '.');
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]');
      if (!b) return;
      var c = b.getAttribute('data-c');
      save(c);
      hide();
      if (c === 'yes') track();
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { hide(); } });
  }
  function show() {
    if (!box) build();
    lastFocus = document.activeElement;
    box.classList.add('on');
    setTimeout(function () { try { box.focus({ preventScroll: true }); } catch (e) {} }, 80);
  }
  function hide() {
    if (!box) return;
    box.classList.remove('on');
    try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }

  function init() {
    var st = read();
    document.querySelectorAll('[data-visitor-choice]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); show(); });
    });
    if (st && st.c === 'yes') { track(); return; }
    if (st && st.c === 'no') return;
    var ov = document.getElementById('noticeOverlay');
    if (ov && ov.classList.contains('show')) {
      var mo = new MutationObserver(function () {
        if (!ov.classList.contains('show')) { mo.disconnect(); setTimeout(show, 450); }
      });
      mo.observe(ov, { attributes: true, attributeFilter: ['class'] });
    } else {
      setTimeout(show, 900);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 60); });
  else setTimeout(init, 60);
})();
