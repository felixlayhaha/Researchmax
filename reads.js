/* Together: "Finished reading" buttons, carried-over (missed) items and the archive for the knowledge and entertainment pages.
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
    if (v) a[kind][day] = Date.now(); else delete a[kind][day];
    save(a);
    if (v) sync();
  }
  function missed(kind) {
    const out = [], t = today();
    for (let d = Math.max(startDay(), first()); d < t; d++) if (!done(kind, d)) out.push(d);
    return out;
  }

  // ---- sharing with the group (needs supabase-reads.sql to have been run; silently skipped otherwise) ----
  let groupRows = null;
  async function sync() {
    if (!C || !C.configured || !C.submitReads) return;
    try {
      const a = all(), k = [], d = [];
      Object.keys(a).forEach(kind => Object.keys(a[kind]).forEach(day => { k.push(kind); d.push(Number(day)); }));
      if (k.length) await C.submitReads(k, d);
    } catch (e) {}
  }
  async function loadGroup() {
    if (groupRows !== null || !C || !C.configured || !C.groupReads) return;
    groupRows = [];
    try {
      await sync();
      const gs = await C.myGroups();
      if (!gs || !gs.length) return;
      const rows = await C.groupReads(gs[0].code);
      groupRows = rows || [];
    } catch (e) { groupRows = []; }
  }
  function others(kind, day) {
    const names = {};
    (groupRows || []).forEach(r => { if (r.kind === kind && Number(r.day) === day && !r.is_me) names[r.nickname] = 1; });
    return Object.keys(names);
  }

  // ---- display ----
  const short = day => new Date(day * 86400000).toLocaleDateString(I.locale(), { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  let ctx = null, kind = 'k', open = false;

  function ensure() {
    let bar = document.getElementById('rbar');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'rbar'; bar.className = 'rbar';
      const v = document.getElementById('view'); v.parentNode.insertBefore(bar, v);
      const arch = document.createElement('div'); arch.id = 'rarch'; arch.className = 'rarch'; arch.hidden = true;
      v.parentNode.insertBefore(arch, v);
    }
    return bar;
  }

  function drawBar() {
    const bar = ensure(), m = missed(kind), t = today();
    let h = '';
    if (m.length) {
      h += '<div class="rmiss"><span>⚑ ' + T.esc(I.t('r.missed', { n: m.length })) + '</span> ' +
        '<button type="button" id="rgo">' + T.esc(I.t('r.readOldest', { d: short(m[0]) })) + '</button></div>';
    }
    h += '<button type="button" class="rarchbtn" id="rtoggle">📚 ' + T.esc(I.t(open ? 'r.close' : 'r.archive')) + '</button>';
    bar.innerHTML = h;
    const go = document.getElementById('rgo'); if (go) go.onclick = () => { open = false; ctx.go(m[0] - t); };
    document.getElementById('rtoggle').onclick = () => { open = !open; drawBar(); drawArch(); };
  }

  function drawArch() {
    const box = document.getElementById('rarch'); if (!box) return;
    box.hidden = !open; if (!open) return;
    const t = today(), s = Math.max(startDay(), first()), list = ctx.list();
    let h = '<h2>' + T.esc(I.t('r.archiveTitle')) + '</h2><div class="rrows">';
    for (let d = t; d >= first(); d--) {
      const it = T.itemFor(list, d, kind), dn = done(kind, d), ms = !dn && d >= s && d < t, oth = others(kind, d);
      let st = dn ? '<b class="ok">✓ ' + T.esc(I.t('r.st.read')) + '</b>' : ms ? '<b class="mi">⚑ ' + T.esc(I.t('r.st.missed')) + '</b>' : d === t ? '<b>' + T.esc(I.t('today')) + '</b>' : '<b class="no">' + T.esc(I.t('r.st.before')) + '</b>';
      let g = '';
      if (groupRows && groupRows.length && d < t) {
        if (!dn && !oth.length) g = '<small>👥 ' + T.esc(I.t('r.g.none')) + '</small>';
        else if (oth.length) g = '<small>👥 ' + T.esc(I.t('r.g.some', { names: oth.join(', ') })) + '</small>';
      }
      h += '<button type="button" class="rrow" data-d="' + d + '"><span class="rd">' + T.esc(short(d)) + '</span><span class="rt">' + T.esc(it.title.replace(/\*/g, '')) + '</span>' + st + g + '</button>';
    }
    h += '</div>';
    box.innerHTML = h;
    box.querySelectorAll('.rrow').forEach(b => b.onclick = () => { open = false; drawBar(); drawArch(); ctx.go(Number(b.dataset.d) - t); });
  }

  // called by the page after every render of an item
  function after(k, c) {
    kind = k; ctx = c; startDay();
    drawBar(); drawArch();
    const day = today() + c.offset(), v = document.getElementById('view');
    v.querySelectorAll('.rfinish').forEach(n => n.remove());
    const dn = done(kind, day), wrap = document.createElement('div');
    wrap.className = 'rfinish';
    const missedNow = !dn && day < today() && day >= Math.max(startDay(), first());
    wrap.innerHTML = (missedNow ? '<div class="rcarry">⚑ ' + T.esc(I.t('r.carried', { d: short(day) })) + '</div>' : '') +
      '<button type="button" id="rfin" class="' + (dn ? 'on' : '') + '">' + T.esc(I.t(dn ? 'r.finished' : 'r.finish')) + '</button>';
    v.appendChild(wrap);
    document.getElementById('rfin').onclick = () => { mark(kind, day, !dn); after(kind, ctx); loadGroup().then(drawArch); };
    loadGroup().then(() => { if (open) drawArch(); });
  }

  // little flag on the home page tiles
  function badges() {
    [['k', 'kSub'], ['e', 'eSub']].forEach(([kd, id]) => {
      const el = document.getElementById(id); if (!el) return;
      const n = missed(kd).length;
      el.dataset.base = el.dataset.base || el.textContent;
      el.textContent = n ? el.textContent.replace(/ · ⚑.*$/, '') + ' · ⚑ ' + I.t('r.missed', { n }) : el.textContent.replace(/ · ⚑.*$/, '');
    });
  }

  const css = document.createElement('style');
  css.textContent = '.rbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 12px}' +
    '.rmiss{flex:1 1 220px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:rgba(255,190,90,.22);border:1px solid rgba(255,210,120,.6);border-radius:12px;padding:8px 12px;font-size:.9rem}' +
    '.rbar button,.rfinish button{border:0;border-radius:999px;padding:8px 14px;font:inherit;font-size:.9rem;cursor:pointer;background:rgba(255,255,255,.2);color:inherit}' +
    '.rfinish{margin:22px 0 6px;text-align:center}.rfinish button{padding:14px 26px;font-size:1.05rem;font-weight:700;background:#fff;color:#2b1a55}' +
    '.rfinish button.on{background:#9fe3b9;color:#103d24}.rcarry{margin-bottom:10px;font-size:.9rem;opacity:.9}' +
    '.rarch{background:rgba(0,0,0,.28);border-radius:14px;padding:12px;margin:0 0 14px;max-height:60vh;overflow:auto}.rarch h2{margin:0 0 8px;font-size:1rem}' +
    '.rrows{display:grid;gap:6px}.rrow{display:grid;grid-template-columns:90px 1fr auto;gap:8px;align-items:center;text-align:left;width:100%;background:rgba(255,255,255,.1)!important;border-radius:10px!important;padding:8px 10px!important;color:inherit}' +
    '.rrow .rd{font-size:.8rem;opacity:.8}.rrow .rt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rrow b{font-size:.78rem}.rrow b.ok{color:#9fe3b9}.rrow b.mi{color:#ffd27a}.rrow b.no{opacity:.6}' +
    '.rrow small{grid-column:2/4;opacity:.85}';
  document.head.appendChild(css);

  window.addEventListener('langchange', () => { if (ctx) { drawBar(); drawArch(); } badges(); });
  window.TogetherReads = { after, badges, done, mark, missed, sync };
})();
