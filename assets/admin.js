(function () {
  var C = window.SITE || {}, KEY = '';
  function $(i) { return document.getElementById(i); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function fmt(iso) { var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleString('en-IE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function call(body) {
    return fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function msg(t) { $('a-msg').textContent = t || ''; }
  function table(head, rows, rowFn) {
    var t = el('table'), th = el('thead'), tr = el('tr');
    head.forEach(function (h) { tr.appendChild(el('th', h)); }); th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody');
    if (!rows.length) { var r0 = el('tr'), c0 = el('td', 'Nothing yet.'); c0.colSpan = head.length; r0.appendChild(c0); tb.appendChild(r0); }
    rows.forEach(function (r) { tb.appendChild(rowFn(r)); });
    t.appendChild(tb); var w = el('div', null, 'tw'); w.appendChild(t); return w;
  }
  function plain(cells) { return function (r) { var tr = el('tr'); cells(r).forEach(function (c) { tr.appendChild(el('td', c)); }); return tr; }; }
  function stat(label, n) { var d = el('div', null, 'stat'); d.appendChild(el('b', n)); d.appendChild(el('span', label)); return d; }
  function section(title) { var s = el('section'); s.appendChild(el('h2', title)); return s; }

  function render(j) {
    var root = $('a-out'); root.textContent = '';
    var bar = el('div', null, 'tabs'), panes = {}, o = el('div'), mp = el('div'), lp = el('div');
    panes.overview = o; panes.map = mp; panes.links = lp;
    [['overview', 'Overview'], ['map', 'Map'], ['links', 'Links']].forEach(function (t) {
      var b = el('button', t[1], 'tab'); b.type = 'button'; b.dataset.t = t[0];
      b.addEventListener('click', function () { show(t[0]); }); bar.appendChild(b);
    });
    root.appendChild(bar); root.appendChild(o); root.appendChild(mp); root.appendChild(lp);
    function show(n) {
      Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== n; });
      Array.prototype.forEach.call(bar.children, function (b) { b.className = 'tab' + (b.dataset.t === n ? ' on' : ''); });
      try { sessionStorage.setItem('eg_admin_tab', n); } catch (e) {}
      if (n === 'map' && !mp.dataset.done) { mp.dataset.done = '1'; drawMap(mp, j.geo || []); }
    }
    drawLinks(lp, j.links || []);
    var t = j.totals, g = el('div', null, 'stats');
    [['Visits today', t.today], ['Last 7 days', t.d7], ['Last 30 days', t.d30], ['All logged', t.all], ['Different IPs', t.ips], ['Messages', t.messages]].forEach(function (x) { g.appendChild(stat(x[0], String(x[1]))); });
    o.appendChild(g);
    var cs = section('Visits per day, last 30 days'), max = Math.max.apply(null, j.days.map(function (d) { return d[1]; }).concat([1])), bars = el('div', null, 'bars');
    j.days.forEach(function (d) { var b = el('i'); b.style.height = Math.max(2, Math.round(d[1] / max * 100)) + '%'; b.title = d[0] + ': ' + d[1]; bars.appendChild(b); });
    cs.appendChild(bars); cs.appendChild(el('p', 'Oldest on the left, today on the right. Hover a bar for the date and count.', 'hint')); o.appendChild(cs);
    var tops = el('div', null, 'cols');
    [['Top countries', 'Country', j.countries], ['Top pages', 'Page', j.pages], ['Came from', 'Referrer', j.refs]].forEach(function (x) {
      var s = section(x[0]); s.appendChild(table([x[1], 'Visits'], x[2], plain(function (r) { return [r[0] || '(direct)', String(r[1])]; }))); tops.appendChild(s);
    });
    o.appendChild(tops);
    var vs = section('Latest visits (up to 200)');
    vs.appendChild(table(['Time', 'IP address', 'Country', 'Region', 'City', 'Network', 'Page', 'Came from', 'Link', 'Browser', ''], j.visits, function (r) {
      var tr = el('tr'); [fmt(r[0]), r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9]].forEach(function (c) { tr.appendChild(el('td', c)); });
      var td = el('td'), b = el('button', 'Erase IP', 'mini'); b.type = 'button';
      b.addEventListener('click', function () { eraseIp(r[1]); }); td.appendChild(b); tr.appendChild(td); return tr;
    }));
    var ex = el('button', 'Download visits as CSV', 'btn2'); ex.type = 'button'; ex.addEventListener('click', function () { csv(j.visits); }); vs.appendChild(ex); o.appendChild(vs);
    var ms = section('Messages (latest 100)'); 
    ms.appendChild(table(['Time', 'Name', 'Email', 'Subject', 'Message'], j.messages, plain(function (r) { return [fmt(r[0]), r[1], r[2], r[3], r[4]]; })));
    o.appendChild(ms);
    var st = el('p', j.paused ? 'Contact-form emails are currently switched OFF (stopped via the unsubscribe link).' : 'Contact-form emails are ON.', 'hint'); o.appendChild(st);
    var want = 'overview'; try { want = sessionStorage.getItem('eg_admin_tab') || 'overview'; } catch (e) {}
    show(panes[want] ? want : 'overview');
  }

  /* ---------- Links tab ---------- */
  function copy(text, btn) {
    function done() { var o = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1400); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this link:', text); });
    else window.prompt('Copy this link:', text);
  }
  function drawLinks(box, links) {
    box.appendChild(el('h2', 'Personal links'));
    box.appendChild(el('p', 'Make a link for one person or one email, for example for a former colleague. When they open it and press Accept on the visitor notice, the visit is tagged with that link. People who press Decline, or block scripts, are not counted, so "0 opens" does not prove nobody clicked.', 'hint'));
    var f = el('form', null, 'lform'), inp = el('input'); inp.type = 'text'; inp.maxLength = 60; inp.placeholder = 'Who is it for? e.g. Jane at Fingal'; inp.setAttribute('aria-label', 'Label for the new link');
    var go = el('button', 'Create link', 'btn2'); go.type = 'submit'; f.appendChild(inp); f.appendChild(go); box.appendChild(f);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var label = inp.value.trim(); if (!label) return;
      go.disabled = true;
      call({ type: 'admin_link_create', token: KEY, label: label }).then(function (j) { go.disabled = false; if (j && j.ok) { sessionStorage.setItem('eg_admin_tab', 'links'); load(); } else msg('Could not create the link.'); }).catch(function () { go.disabled = false; msg('Could not create the link.'); });
    });
    box.appendChild(table(['Label', 'Link', 'Created', 'Opens', 'First opened', 'Last opened', ''], links, function (r) {
      var url = location.origin + '/?r=' + r[0], tr = el('tr');
      tr.appendChild(el('td', r[1])); tr.appendChild(el('td', url));
      tr.appendChild(el('td', fmt(r[2]))); tr.appendChild(el('td', String(r[3]))); tr.appendChild(el('td', r[4] ? fmt(r[4]) : '')); tr.appendChild(el('td', r[5] ? fmt(r[5]) : ''));
      var td = el('td'), c = el('button', 'Copy', 'mini2'), d = el('button', 'Delete', 'mini');
      c.type = d.type = 'button';
      c.addEventListener('click', function () { copy(url, c); });
      d.addEventListener('click', function () {
        if (!confirm('Delete the link for "' + r[1] + '"? Anyone who still has it will open the normal site, and its past visits stay in the log.')) return;
        call({ type: 'admin_link_delete', token: KEY, code: r[0] }).then(function () { load(); }).catch(function () { msg('Could not delete.'); });
      });
      td.appendChild(c); td.appendChild(document.createTextNode(' ')); td.appendChild(d); tr.appendChild(td); return tr;
    }));
  }

  /* ---------- Map tab (self-contained: no map tiles, nothing loaded from other sites) ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function merc(lat) { lat = Math.max(-80, Math.min(80, lat)); return -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI; }
  function drawMap(box, geo) {
    box.appendChild(el('h2', 'Where visitors are'));
    box.appendChild(el('p', 'Only people who pressed Accept appear. Locations come from the IP address, so they are approximate: usually right for the country, often right for the city, and sometimes off by a whole region on mobile data, VPNs or company networks. Each pin has a dashed circle of about 30 km to show that. Pins in the same place are merged. Scroll to zoom, drag to move.', 'hint'));
    if (!geo.length) { box.appendChild(el('p', 'No locations yet. Visits logged before this update have no coordinates.', 'hint')); }
    var W = 360, H = 170, vb = { x: -30, y: -85, w: 60, h: 30 };
    if (geo.length) {
      var xs = geo.map(function (g) { return g[1]; }), ys = geo.map(function (g) { return merc(g[0]); });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var w = Math.max(x1 - x0 + 10, 24), h = Math.max(y1 - y0 + 6, w * 0.5);
      vb = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w: w, h: h };
    }
    var wrap = el('div', null, 'mapwrap'), svg = sv('svg', { 'class': 'map', role: 'img', 'aria-label': 'Map of visitor locations' });
    var land = sv('path', { d: window.ERGO_LAND || '', 'class': 'land', 'vector-effect': 'non-scaling-stroke' });
    svg.appendChild(land);
    var pins = sv('g'); svg.appendChild(pins);
    var info = el('div', 'Click a pin for details.', 'mapinfo');
    function setVB() { svg.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h); var k = vb.w / 900; Array.prototype.forEach.call(pins.children, function (g) { g.setAttribute('transform', 'translate(' + g.dataset.x + ',' + g.dataset.y + ')'); var dot = g.lastChild; dot.setAttribute('r', String(k * (5 + Math.min(10, Math.sqrt(g.dataset.n) * 1.6)))); dot.setAttribute('stroke-width', String(k * 1.5)); g.firstChild.setAttribute('stroke-width', String(k * 1.2)); g.firstChild.setAttribute('stroke-dasharray', (k * 4) + ' ' + (k * 3)); }); }
    geo.forEach(function (g) {
      var grp = sv('g', { 'class': 'pin', tabindex: '0' }); grp.dataset.x = g[1]; grp.dataset.y = merc(g[0]); grp.dataset.n = g[2];
      var acc = sv('circle', { r: 0.27 / Math.cos(g[0] * Math.PI / 180) * Math.cos(g[0] * Math.PI / 180) * 1.0 / 1, 'class': 'acc' });
      acc.setAttribute('r', String(0.27 / Math.cos(g[0] * Math.PI / 180)));   // about 30 km in map units at this latitude
      var dot = sv('circle', { r: 6, 'class': 'dot' });
      var tt = sv('title', {}); tt.textContent = [g[3], g[4], g[5]].filter(Boolean).join(', ') + ': ' + g[2] + (g[2] === 1 ? ' visit' : ' visits'); dot.appendChild(tt);
      grp.appendChild(acc); grp.appendChild(dot); pins.appendChild(grp);
      function pick() { info.textContent = [g[3], g[4], g[5]].filter(Boolean).join(', ') + ' · ' + g[2] + (g[2] === 1 ? ' visit' : ' visits') + (g[6] ? ' · last ' + fmt(g[6]) : ''); }
      grp.addEventListener('click', pick); grp.addEventListener('keydown', function (e) { if (e.key === 'Enter') pick(); });
    });
    setVB();
    function zoom(f, cx, cy) { var nw = Math.min(W * 1.2, Math.max(1.5, vb.w * f)), r = nw / vb.w; vb.x = cx - (cx - vb.x) * r; vb.y = cy - (cy - vb.y) * r; vb.h *= r; vb.w = nw; setVB(); }
    function pt(e) { var b = svg.getBoundingClientRect(); return { x: vb.x + (e.clientX - b.left) / b.width * vb.w, y: vb.y + (e.clientY - b.top) / b.height * vb.h }; }
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = pt(e); zoom(e.deltaY < 0 ? 0.8 : 1.25, p.x, p.y); }, { passive: false });
    var drag = null;
    svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; });
    window.addEventListener('pointerup', function () { drag = null; });
    window.addEventListener('pointermove', function (e) { if (!drag) return; var b = svg.getBoundingClientRect(); vb.x = drag.vx - (e.clientX - drag.x) / b.width * vb.w; vb.y = drag.vy - (e.clientY - drag.y) / b.height * vb.h; setVB(); });
    var ctl = el('div', null, 'mapctl');
    [['+', 0.7], ['−', 1.43]].forEach(function (z) { var b = el('button', z[0], 'btn2'); b.type = 'button'; b.setAttribute('aria-label', z[0] === '+' ? 'Zoom in' : 'Zoom out'); b.addEventListener('click', function () { zoom(z[1], vb.x + vb.w / 2, vb.y + vb.h / 2); }); ctl.appendChild(b); });
    wrap.appendChild(svg); wrap.appendChild(ctl); box.appendChild(wrap); box.appendChild(info);
    if (geo.length) {
      var lst = section('Places'); lst.appendChild(table(['City', 'Region', 'Country', 'Visits', 'Last visit'], geo.slice(0, 40), plain(function (g) { return [g[3], g[4], g[5], String(g[2]), g[6] ? fmt(g[6]) : '']; }))); box.appendChild(lst);
    }
  }
  function csv(rows) {
    function q(v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var lines = [['Time', 'IP', 'Country', 'Region', 'City', 'Network', 'Page', 'Came from', 'Link', 'Browser'].map(q).join(',')].concat(rows.map(function (r) { return r.map(q).join(','); }));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' })); a.download = 'site-visits.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  function load() {
    msg('Loading…');
    return call({ type: 'admin', token: KEY }).then(function (j) {
      if (j && j.ok) { sessionStorage.setItem('eg_admin', KEY); $('a-login').hidden = true; $('a-panel').hidden = false; msg(''); render(j); return; }
      sessionStorage.removeItem('eg_admin'); $('a-login').hidden = false; $('a-panel').hidden = true;
      msg(j && j.error === 'locked' ? 'Too many wrong tries. Locked for 15 minutes.' : 'That key was not accepted.');
    }).catch(function () { msg('Could not reach the Google script. Check the endpoint in config.js and that the web app is deployed.'); });
  }
  function eraseIp(ip) {
    if (!confirm('Delete every logged visit from ' + ip + '? This cannot be undone.')) return;
    call({ type: 'admin_delete_ip', token: KEY, ip: ip }).then(function (j) { if (j && j.ok) { load(); } else msg('Could not delete.'); }).catch(function () { msg('Could not delete.'); });
  }
  if (!C.endpoint) { msg('No Google endpoint is set in assets/config.js yet.'); $('a-go').disabled = true; return; }
  $('a-form').addEventListener('submit', function (e) { e.preventDefault(); KEY = $('a-key').value.trim(); $('a-key').value = ''; if (KEY) load(); });
  $('a-out-btn').addEventListener('click', function () { sessionStorage.removeItem('eg_admin'); KEY = ''; $('a-panel').hidden = true; $('a-login').hidden = false; $('a-out').textContent = ''; msg('Signed out.'); });
  $('a-refresh').addEventListener('click', load);
  var s = sessionStorage.getItem('eg_admin'); if (s) { KEY = s; load(); }
})();
