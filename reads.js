/* Together: "Finished reading" buttons, missed (unread) flags and reminders for the knowledge and entertainment pages.
   Progress is kept on this device (localStorage 'together.reads') and, if you are in a group, shared with it. */
(function () {
  const T = window.Together, I = window.TogetherI18n, C = window.TogetherCloud;
  const KEY = 'together.reads', START = 'together.readstart';
  const first = () => (window.TOGETHER_SCHEDULE && window.TOGETHER_SCHEDULE.start) || 20808;
  const today = () => T.dayNumber(0);

  function all() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  // the first day this person opened the site: earlier days are in the archive but are not counted as missed
  function startDay() {
    let s = null;
    try { s = Number(localStorage.getItem(START)); } catch (e) {}
    if (!s) { s = Math.max(today(), first()); try { localStorage.setItem(START, String(s)); } catch (e) {} }
    return s;
  }
  const done = (kind, day) => { const a = all(); return !!(a[kind] && a[kind][day]); };
  function mark(kind, day, v) {
    const a = all(); a[kind] = a[kind] || {};
    if (v) a[kind][day] = Date.now(); else { delete a[kind][day]; untick(kind, day); }
    save(a);
    if (v) sync();
  }
  // remembered so that un-ticking also reaches your other devices
  function untick(kind, day) {
    try { const u = JSON.parse(localStorage.getItem('together.unread') || '{}') || {}; (u[kind] = u[kind] || {})[day] = Date.now(); localStorage.setItem('together.unread', JSON.stringify(u)); } catch (e) {}
  }
  function missed(kind) {
    const out = [], t = today();
    for (let d = Math.max(startDay(), first()); d < t; d++) if (!done(kind, d)) out.push(d);
    return out;
  }
  const short = day => new Date(day * 86400000).toLocaleDateString(I.locale(), { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const pageOf = kind => kind === 'k' ? 'topic.html' : 'entertainment.html';

  // ---- sharing with the first group (needs supabase-reads.sql; silently skipped otherwise) ----
  async function sync() {
    if (!C || !C.configured || !C.submitReads) return;
    try {
      const a = all(), k = [], d = [];
      Object.keys(a).forEach(kind => Object.keys(a[kind]).forEach(day => { k.push(kind); d.push(Number(day)); }));
      if (k.length) await C.submitReads(k, d);
    } catch (e) {}
  }
  let gpP = null;
  function loadGroup(force) {
    if (gpP && !force) return gpP;
    gpP = (async () => {
      if (!C || !C.configured || !C.groupReads) return null;
      try {
        await sync();
        const gs = await C.myGroups();
        if (!gs || !gs.length) return null;
        const g = gs[0];
        const res = await Promise.all([C.groupReads(g.code), C.board(g.code)]);
        return { code: g.code, name: g.name, rows: res[0] || [], members: (res[1] || []).map(b => ({ nick: b.nickname, me: !!b.is_me })) };
      } catch (e) { return null; }
    })();
    return gpP;
  }
  // names of the other members who finished this day
  function finishedBy(gp, kind, day) {
    const n = {};
    ((gp && gp.rows) || []).forEach(r => { if (r.kind === kind && Number(r.day) === day && !r.is_me) n[r.nickname] = 1; });
    return Object.keys(n);
  }
  // other members who have not finished this day
  function notDone(gp, kind, day) {
    if (!gp) return [];
    const f = finishedBy(gp, kind, day);
    return gp.members.filter(m => !m.me && f.indexOf(m.nick) < 0).map(m => m.nick);
  }

  // ---- item pages ----
  let ctx = null, kind = 'k', seenReminder = false;

  function ensureBar() {
    let bar = document.getElementById('rbar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'rbar'; bar.className = 'rbar';
      const v = document.getElementById('view'); v.parentNode.insertBefore(bar, v);
    }
    return bar;
  }
  function drawBar() {
    const bar = ensureBar(), m = missed(kind), t = today();
    let h = '';
    if (m.length) {
      h += '<div class="rmiss"><span>⚑ ' + T.esc(I.t('r.missed', { n: m.length })) + '</span> ' +
        '<button type="button" id="rgo">' + T.esc(I.t('r.readOldest', { d: short(m[0]) })) + '</button></div>';
    }
    h += '<a class="rarchbtn" href="archive.html?k=' + kind + '">📚 ' + T.esc(I.t('r.archive')) + '</a>';
    bar.innerHTML = h;
    const go = document.getElementById('rgo'); if (go) go.onclick = () => ctx.go(m[0] - t);
  }

  function drawRemind(day) {
    const v = document.getElementById('view'); if (!v) return;
    v.querySelectorAll('.rremind').forEach(n => n.remove());
    if (day > today()) return;
    loadGroup().then(gp => {
      if (!gp || !ctx || today() + ctx.offset() !== day) return;
      const nd = notDone(gp, kind, day); if (!nd.length) return;
      v.querySelectorAll('.rremind').forEach(n => n.remove());
      const box = document.createElement('div'); box.className = 'rremind';
      box.innerHTML = '<div class="rrt">👥 ' + T.esc(I.t('r.g.waiting', { names: nd.join(', ') })) + '</div>' +
        nd.map((n, i) => '<button type="button" data-i="' + i + '">🔔 ' + T.esc(I.t('r.remind', { name: n })) + '</button>').join('');
      v.appendChild(box);
      box.querySelectorAll('button').forEach(b => b.onclick = async () => {
        b.disabled = true;
        try { await C.sendReminder(gp.code, nd[Number(b.dataset.i)], kind, day); b.textContent = '✓ ' + I.t('r.reminded'); }
        catch (e) { b.textContent = ((e && e.message) || '').indexOf('slow') >= 0 ? I.t('r.rem.already') : I.t('g.err.generic'); }
      });
    });
  }

  // called by the page after every render of an item
  function after(k, c) {
    kind = k; ctx = c; startDay();
    drawBar();
    const day = today() + c.offset(), v = document.getElementById('view');
    v.querySelectorAll('.rfinish').forEach(n => n.remove());
    const dn = done(kind, day), wrap = document.createElement('div');
    wrap.className = 'rfinish';
    const missedNow = !dn && day < today() && day >= Math.max(startDay(), first());
    wrap.innerHTML = (missedNow ? '<div class="rcarry">⚑ ' + T.esc(I.t('r.carried', { d: short(day) })) + '</div>' : '') +
      '<button type="button" id="rfin" class="' + (dn ? 'on' : '') + '">' + T.esc(I.t(dn ? 'r.finished' : 'r.finish')) + '</button>';
    v.appendChild(wrap);
    document.getElementById('rfin').onclick = () => { mark(kind, day, !dn); after(kind, ctx); loadGroup(true); };
    drawRemind(day);
    // opened from a reminder notification: mark it as read
    if (!seenReminder) {
      seenReminder = true;
      const r = Number(new URLSearchParams(location.search).get('r'));
      if (r && C && C.markRemindersRead) C.markRemindersRead([r]).catch(() => {});
    }
  }

  // little flags on the home page tiles
  function badges() {
    [['k', 'kSub'], ['e', 'eSub']].forEach(([kd, id]) => {
      const el = document.getElementById(id); if (!el) return;
      const n = missed(kd).length, base = el.textContent.replace(/ · ⚑.*$/, '');
      el.textContent = n ? base + ' · ⚑ ' + I.t('r.missed', { n }) : base;
    });
    const a = document.getElementById('aSub');
    if (a) {
      const n = missed('k').length + missed('e').length;
      a.textContent = n ? I.t('r.arch.some', { n }) : I.t('r.arch.sub');
    }
  }

  const css = document.createElement('style');
  css.textContent = '.rbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 12px}' +
    '.rmiss{flex:1 1 220px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:rgba(255,190,90,.22);border:1px solid rgba(255,210,120,.6);border-radius:12px;padding:8px 12px;font-size:.9rem}' +
    '.rbar button,.rbar a,.rfinish button,.rremind button{border:0;border-radius:999px;padding:8px 14px;font:inherit;font-size:.9rem;cursor:pointer;background:rgba(255,255,255,.2);color:inherit;text-decoration:none}' +
    '.rfinish{margin:22px 0 6px;text-align:center}.rfinish button{padding:14px 26px;font-size:1.05rem;font-weight:700;background:#fff;color:#2b1a55}' +
    '.rfinish button.on{background:#9fe3b9;color:#103d24}.rcarry{margin-bottom:10px;font-size:.9rem;opacity:.9}' +
    '.rremind{margin:14px 0;text-align:center;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}.rremind .rrt{flex:1 1 100%;font-size:.9rem;opacity:.9}' +
    '.rremind button{background:rgba(255,210,120,.3)}';
  document.head.appendChild(css);

  window.addEventListener('langchange', () => { if (ctx) drawBar(); badges(); });
  window.TogetherReads = { after, badges, done, mark, missed, sync, loadGroup, finishedBy, notDone, startDay, first, today, short, pageOf };
})();
