/* G1 Computing hub: shared helper loaded by the hub and every G1 Computing app.
   - remembers the student's name and class from the hub sign-in
   - keeps each Mark My Sheet homework's best stars in this browser (the hub shows them)
   - sends a new best to the teacher's Star Tracker sheet ("S4 G1 Comp data" tab),
     through the same Google Apps Script web app the A Math apps use
   - adds a "G1 Computing hub" button to every app page
   - the Theory Tester asks for name and class before it can be used */
(function () {
  'use strict';
  var PROFILE_KEY = 'g1hub.profile';
  var KEY = 'g1hub.v1';
  var OUTBOX = 'g1hub.starsOutbox';
  // Star Tracker 2027 web app (stars-sync.gs in the amath-apps repo). Leave empty to turn sending off.
  var STARS_URL = 'https://script.google.com/macros/s/AKfycbx_knMmVfLbVoeQFuoUsRaoLhwaG8rj0ZJHBrT12Z-XZqGeoE8IX7pJ0mG0UgxH2iQ/exec';
  var SUBJECT = 'G1 Comp'; // the Star Tracker tab "S4 G1 Comp data"

  var isHub = !!document.querySelector('meta[name="g1hub-home"]');
  var app = (location.pathname.match(/\/g1-computing\/([^\/]+)\//) || [, 'hub'])[1];

  function read(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function load() { var d = read(KEY, null); return d && d.best ? d : { v: 1, best: {}, visits: {} }; }

  function profile() { var p = read(PROFILE_KEY, null); return p && p.name ? p : null; }
  function setProfile(name, cls) {
    var p = { name: String(name || '').trim().slice(0, 40), cls: String(cls || '').trim().toUpperCase().slice(0, 20) };
    write(PROFILE_KEY, p);
    // Mark My Sheet keeps its own copy of the name and class
    try { localStorage.setItem('mms-name', p.name); localStorage.setItem('mms-class', p.cls); } catch (e) {}
    return p;
  }
  function signOut() { try { localStorage.removeItem(PROFILE_KEY); } catch (e) {} }
  function isOwner(name, cls) {
    return String(name || '').replace(/\s+/g, '').toLowerCase() === 'wonjon' && String(cls || '').trim().toLowerCase() === 'axolotl';
  }

  // visits per app
  if (!isHub) { var d0 = load(); d0.visits[app] = (d0.visits[app] || 0) + 1; write(KEY, d0); }

  // ---------- sending stars ----------
  function outbox() { return read(OUTBOX, []); }
  function setOutbox(q) { write(OUTBOX, q.slice(-30)); }
  var flushing = false;
  function flushOutbox() {
    if (!STARS_URL || flushing) return;
    var q = outbox(); if (!q.length) return;
    flushing = true;
    var item = q[0];
    fetch(STARS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(item) })
      .then(function () {
        setOutbox(outbox().filter(function (x) { return x.id !== item.id; }));
        flushing = false; flushOutbox();
      }, function () { flushing = false; });
  }
  addEventListener('online', flushOutbox);
  setTimeout(flushOutbox, 1500);

  // 1 star for finishing, 2 stars at 50% and above, 3 stars at 85% and above (same as Mark My Sheet)
  function starsFor(pct) { return pct >= 85 ? 3 : pct >= 50 ? 2 : 1; }

  /* Called by Mark My Sheet when a student submits a homework, and by the Theory Tester
     when a student finishes a set of 10+ questions in a topic tab (exercise "Theory <tab name>").
     Keeps the best stars on this device and sends a new best to the Star Tracker.
     Returns { prev, best, sent }. */
  function submit(o) {
    var ex = String(o.exercise || '').trim().toUpperCase(), stars = Math.max(0, Math.min(3, Math.round(Number(o.stars) || 0)));
    var pct = Math.round(Number(o.pct) || 0), name = String(o.name || '').trim(), cls = String(o.cls || '').trim().toUpperCase();
    if (!ex) return { prev: 0, best: stars, sent: false };
    var d = load(), cur = d.best[ex] || { stars: 0, pct: 0, n: 0 };
    var prev = cur.stars || 0;
    cur.n = (cur.n || 0) + 1; cur.t = Date.now(); cur.chapter = o.chapter || cur.chapter || '';
    if (stars > cur.stars || (stars === cur.stars && pct > cur.pct)) { cur.stars = stars; cur.pct = pct; }
    d.best[ex] = cur; write(KEY, d);
    var sent = false;
    if (STARS_URL && stars > prev && stars >= 1 && name.length >= 2 && !isOwner(name, cls)) {
      var q = outbox();
      q.push({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), name: name, cls: cls, subject: SUBJECT, col: ex,
        stars: stars, pct: pct, app: 'g1/' + app, part: ex, when: new Date().toISOString() });
      setOutbox(q); flushOutbox(); sent = true;
    }
    return { prev: prev, best: Math.max(prev, stars), sent: sent };
  }

  // ---------- "back to hub" button in every app ----------
  function homeButton() {
    if (isHub || document.getElementById('g1Home')) return;
    var st = document.createElement('style');
    st.textContent = '#g1Home{position:fixed;left:12px;bottom:12px;z-index:2147482999;display:inline-flex;align-items:center;gap:6px;background:#fff;color:#1b2440;border:1.5px solid #dde3ef;border-radius:999px;padding:7px 13px 7px 10px;font:700 13px/1.2 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(20,30,60,.16)}#g1Home:hover{background:#eef2fb;border-color:#1f6f6b}#g1Home svg{width:16px;height:16px}@media (max-width:600px){#g1Home{padding:8px;left:8px;bottom:8px}#g1Home span{display:none}}@media print{#g1Home{display:none}}';
    document.head.appendChild(st);
    var a = document.createElement('a'); a.id = 'g1Home'; a.href = '../'; a.title = 'Back to the G1 Computing hub';
    a.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5 10 3l7 6.5"/><path d="M5 8.5V17h10V8.5"/></svg><span>G1 Computing hub</span>';
    document.body.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', homeButton); else homeButton();

  // ---------- name and class gate (Theory Tester) ----------
  var GATED = { 'theory-tester': 'Theory Tester' };
  function gate() {
    if (isHub || !GATED[app] || profile() || document.getElementById('g1Gate')) return;
    var st = document.createElement('style');
    st.textContent = '#g1Gate{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;background:rgba(20,30,60,.55);font-family:"Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;padding:16px}' +
      '#g1Gate form{background:#fff;color:#1b2440;border-radius:16px;box-shadow:0 18px 50px rgba(20,30,60,.35);padding:22px 24px;width:min(94vw,400px);display:flex;flex-direction:column;gap:10px;border-top:5px solid #1f6f6b}' +
      '#g1Gate h2{margin:0;font:800 1.25rem/1.2 "Bricolage Grotesque",system-ui,sans-serif}#g1Gate p{margin:0;color:#5a6580;font-size:.9rem}' +
      '#g1Gate label{display:flex;flex-direction:column;gap:3px;font-size:.8rem;font-weight:700;color:#5a6580}' +
      '#g1Gate input{border:1.5px solid #dde3ef;border-radius:10px;padding:8px 10px;font:inherit;font-size:1rem;color:#1b2440;min-height:40px}#g1Gate input:focus{border-color:#1f6f6b;outline:none}' +
      '#g1Gate button{margin-top:4px;background:#1f6f6b;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:700 1rem/1 inherit;cursor:pointer}#g1Gate button:disabled{opacity:.5;cursor:default}';
    document.head.appendChild(st);
    var w = document.createElement('div'); w.id = 'g1Gate'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'g1GateH');
    var mn = '', mc = '';
    try { mn = localStorage.getItem('mms-name') || ''; mc = localStorage.getItem('mms-class') || ''; } catch (e) {}
    w.innerHTML = '<form autocomplete="on"><h2 id="g1GateH">Who is practising?</h2><p>Type your name and class before you start. Use the name your teacher has for you, so the stars you earn for each chapter go to the right place.</p>' +
      '<label>Name<input id="g1GName" maxlength="40" autocomplete="name" placeholder="e.g. Tan Wei Ling" required></label>' +
      '<label>Class<input id="g1GCls" maxlength="20" placeholder="e.g. 4E1" required></label><button type="submit" disabled>Start</button></form>';
    document.body.appendChild(w);
    var n = w.querySelector('#g1GName'), c = w.querySelector('#g1GCls'), b = w.querySelector('button');
    n.value = mn; c.value = mc;
    function ok() { b.disabled = !(n.value.trim().length >= 2 && c.value.trim().length >= 1); }
    n.addEventListener('input', ok); c.addEventListener('input', ok); ok();
    w.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); if (b.disabled) return;
      setProfile(n.value, c.value); w.remove(); whoChip();
    });
    setTimeout(function () { (n.value ? c : n).focus(); }, 50);
  }
  // small "signed in as" chip with a Change button, on gated apps
  function whoChip() {
    if (isHub || !GATED[app]) return;
    var p = profile(), el = document.getElementById('g1Who');
    if (!p) { if (el) el.remove(); return; }
    if (!el) {
      var st = document.createElement('style');
      st.textContent = '#g1Who{position:fixed;right:12px;bottom:12px;z-index:2147482999;display:inline-flex;align-items:center;gap:8px;background:#fff;color:#1b2440;border:1.5px solid #dde3ef;border-radius:999px;padding:5px 6px 5px 12px;font:700 12px/1.2 "Atkinson Hyperlegible","Segoe UI",system-ui,sans-serif;box-shadow:0 4px 14px rgba(20,30,60,.16)}#g1Who button{border:1px solid #dde3ef;background:#f5f7fb;border-radius:999px;padding:4px 9px;font:inherit;cursor:pointer;color:inherit}@media print{#g1Who{display:none}}';
      document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'g1Who'; document.body.appendChild(el);
    }
    el.innerHTML = '<span></span><button type="button">Change</button>';
    el.querySelector('span').textContent = p.name + (p.cls ? ' · ' + p.cls : '');
    el.querySelector('button').onclick = function () { signOut(); el.remove(); gate(); };
  }
  function startGate() { gate(); whoChip(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startGate); else startGate();

  window.G1Hub = { profile: profile, setProfile: setProfile, signOut: signOut, load: load, submit: submit, starsFor: starsFor, isOwner: isOwner, starsOn: !!STARS_URL };
})();
