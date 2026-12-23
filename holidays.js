/* Together: holidays. Festive themes, countdown banner, day-by-day journeys (Christmas, Lunar New Year),
   birthdays and anniversaries, and the greeting helpers. Loaded on every page after site.js. */
(function () {
  'use strict';
  const T = window.Together;
  if (!T) return;
  const DAYMS = 86400000, LS = 'together.season', SPK = 'together.specialdays';

  function dn(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / DAYMS); }
  function ymd(n) { const d = new Date(n * DAYMS); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function fmt(n, o) { return new Date(n * DAYMS).toLocaleDateString(undefined, Object.assign({ day: 'numeric', month: 'long', timeZone: 'UTC' }, o || {})); }
  function today() { return T.dayNumber(0); }
  function esc(s) { return T.esc(String(s == null ? '' : s)); }

  // eve of Lunar New Year (the 5th of Feb 2027 is the eve of New Year's Day on the 6th)
  const CNY_EVE = { 2027: [2, 5], 2028: [1, 25], 2029: [2, 12], 2030: [2, 2], 2031: [1, 22] };

  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return dn(y, mo, da);
  }

  // ---- themes ----
  const THEMES = {
    xmas: { bg: 'linear-gradient(160deg,#0f3326 0%,#1f4d3a 55%,#3a1f1f 100%)', b1: '#1f4d3a', b2: '#2f7a54', ink: '#f4f7f5', acc: '#f2c94c', font: 'Fraunces', pat: 'stars', glyph: '🎄', decor: ['❄', '❅', '✦', '❄'], mode: 'fall' },
    cny: { bg: 'linear-gradient(160deg,#4a0b09 0%,#a8231b 55%,#5e1410 100%)', b1: '#8e1913', b2: '#c0392b', ink: '#fbe9b0', acc: '#f2c94c', font: 'Shippori Mincho', pat: 'rings', glyph: '🏮', decor: ['✦', '🏮', '✨', '🧧'], mode: 'fall' },
    valentine: { bg: 'linear-gradient(160deg,#4a1030 0%,#a02a5e 60%,#5c1a3a 100%)', b1: '#8a2252', b2: '#c24578', ink: '#fff0f5', acc: '#ffc2d6', font: 'Playfair Display', pat: 'dots', glyph: '💝', decor: ['💗', '✿', '💕'], mode: 'rise' },
    easter: { bg: 'linear-gradient(160deg,#1f3b4d 0%,#3f7a6e 60%,#6a5a8a 100%)', b1: '#3f7a6e', b2: '#6a9a8e', ink: '#fffdf2', acc: '#ffe08a', font: 'Fredoka', pat: 'dots', glyph: '🐣', decor: ['🌸', '🥚', '🌷'], mode: 'fall' },
    halloween: { bg: 'linear-gradient(160deg,#150d26 0%,#3b1a4a 55%,#6a3008 100%)', b1: '#3b1a4a', b2: '#6a3008', ink: '#ffe9c8', acc: '#ff9f1c', font: 'Uncial Antiqua', pat: 'cross', glyph: '🎃', decor: ['🦇', '🎃', '✦'], mode: 'fall' },
    party: { bg: 'linear-gradient(160deg,#2b1a4a 0%,#7a2d7a 55%,#c0457a 100%)', b1: '#6a2a8a', b2: '#c0457a', ink: '#fff4fb', acc: '#ffd166', font: 'Righteous', pat: 'dots', glyph: '🎂', decor: ['🎈', '✨', '🎉', '💖'], mode: 'rise' }
  };

  const SINGLE = [
    { id: 'valentine', name: 'Valentine’s Day', emoji: '💝', theme: 'valentine', date: y => dn(y, 2, 14), line: 'A day for the person beside you. Say the thing you usually just mean.', occ: 'Valentine’s Day' },
    { id: 'easter', name: 'Easter', emoji: '🐣', theme: 'easter', date: y => easter(y), line: 'Spring, eggs and a long weekend. Happy Easter.', occ: 'Easter' },
    { id: 'halloween', name: 'Halloween', emoji: '🎃', theme: 'halloween', date: y => dn(y, 10, 31), line: 'The night when the old year’s ghosts come out to play.', occ: 'Halloween' }
  ];

  const META = {
    xmas: { name: 'The Twelve Days of Christmas', short: 'Christmas', emoji: '🎄', theme: 'xmas', occ: 'Christmas', gameName: 'Light the tree',
      label: i => i === 0 ? 'Christmas Eve' : 'Day ' + i + ' of 12', last: 12 },
    cny: { name: 'Lunar New Year: eve to Lantern Festival', short: 'Lunar New Year', emoji: '🧨', theme: 'cny', occ: 'Lunar New Year', gameName: 'Light the firecrackers',
      label: i => i === 0 ? 'New Year’s Eve' : 'Day ' + i + ' of 15', last: 15 }
  };

  function journeysAround(n) {
    const y = ymd(n).y, out = [];
    for (let yy = y - 1; yy <= y + 1; yy++) {
      out.push({ type: 'xmas', id: 'xmas' + yy, year: yy, start: dn(yy, 12, 24), len: 13 });
      if (CNY_EVE[yy]) out.push({ type: 'cny', id: 'cny' + yy, year: yy, start: dn(yy, CNY_EVE[yy][0], CNY_EVE[yy][1]), len: 16 });
    }
    return out.sort((a, b) => a.start - b.start);
  }
  function journeyById(id) { return journeysAround(today()).concat(journeysAround(today() + 366)).find(j => j.id === id) || null; }

  // ---- content (fetched once) ----
  let contentP = null;
  function content() {
    if (!contentP) contentP = fetch('holiday-content.json').then(r => r.json()).catch(() => ({}));
    return contentP;
  }

  // ---- journey progress (on this device) ----
  function readJ() { try { return JSON.parse(localStorage.getItem(LS) || '{}') || {}; } catch (e) { return {}; } }
  function stateOf(j) { return readJ()[j.id] || {}; }
  function complete(j, i, right, late) {
    const a = readJ(); a[j.id] = a[j.id] || {};
    if (!a[j.id][i]) a[j.id][i] = { right: !!right, late: !!late };
    try { localStorage.setItem(LS, JSON.stringify(a)); } catch (e) {}
  }
  function stats(j) {
    const st = stateOf(j), t = today();
    let lit = 0; for (let i = 0; i < j.len; i++) if (st[i]) lit++;
    const cur = Math.min(j.len - 1, Math.max(-1, t - j.start));
    let streak = 0;
    for (let i = cur; i >= 0; i--) { if (st[i] && !st[i].late) streak++; else if (i === cur) continue; else break; }
    return { lit, streak, cur, total: j.len, all: lit === j.len };
  }

  // ---- birthdays and anniversaries (from the groups; cached on this device) ----
  function specials() { try { return (JSON.parse(localStorage.getItem(SPK) || '{}').rows) || []; } catch (e) { return []; } }
  function nextOccurrence(r, from) {
    const y = ymd(from).y;
    for (let yy = y; yy <= y + 1; yy++) { const n = dn(yy, r.month, r.day); if (n >= from) return n; }
    return null;
  }
  function specialLabel(r, n) {
    const yrs = r.year ? ymd(n).y - r.year : 0;
    if (r.kind === 'birthday') return r.label + '’s birthday' + (yrs > 0 ? ' (' + yrs + ')' : '');
    return r.label + (yrs > 0 ? ' · ' + yrs + (yrs === 1 ? ' year' : ' years') : '');
  }
  function refreshSpecials(force) {
    const C = window.TogetherCloud;
    if (!C || !C.configured) return Promise.resolve(specials());
    let c = {}; try { c = JSON.parse(localStorage.getItem(SPK) || '{}'); } catch (e) {}
    if (!force && c.t && Date.now() - c.t < 6 * 3600 * 1000) return Promise.resolve(c.rows || []);
    return C.myGroups().then(gs => {
      const codes = (gs || []).map(g => g.code);
      if (!codes.length) return [];
      return C.groupSpecialDays(codes);
    }).then(rows => {
      rows = rows || [];
      try { localStorage.setItem(SPK, JSON.stringify({ t: Date.now(), rows })); } catch (e) {}
      return rows;
    }).catch(() => specials());
  }

  // ---- what is happening today? ----
  function events(from, to) {
    const out = [];
    journeysAround(from).forEach(j => { if (j.start + j.len > from && j.start <= to) out.push({ kind: 'journey', j, start: j.start, end: j.start + j.len - 1, meta: META[j.type] }); });
    for (let y = ymd(from).y; y <= ymd(to).y; y++) SINGLE.forEach(h => { const n = h.date(y); if (n >= from && n <= to) out.push({ kind: 'day', h, start: n, end: n }); });
    specials().forEach(r => { const n = nextOccurrence(r, from); if (n !== null && n <= to) out.push({ kind: 'special', r, start: n, end: n }); });
    return out.sort((a, b) => a.start - b.start);
  }

  function current() {
    const t = today(), ev = events(t, t + 14);
    const live = ev.filter(e => e.start <= t && e.end >= t);
    const j = live.find(e => e.kind === 'journey');
    if (j) { const i = t - j.j.start; return { mode: 'day', e: j, theme: j.meta.theme, index: i, emoji: j.meta.emoji }; }
    const sp = live.find(e => e.kind === 'special');
    if (sp) return { mode: 'day', e: sp, theme: 'party', emoji: sp.r.kind === 'birthday' ? '🎂' : '💞' };
    const hd = live.find(e => e.kind === 'day');
    if (hd) return { mode: 'day', e: hd, theme: hd.h.theme, emoji: hd.h.emoji };
    const next = ev.filter(e => e.start > t)[0];
    if (next) return { mode: 'soon', e: next, days: next.start - t };
    return null;
  }

  // ---- theme and decoration ----
  function applyThemeVars(name) {
    const th = THEMES[name]; if (!th) return;
    const s = document.documentElement.style;
    s.setProperty('--hol-bg', th.bg); s.setProperty('--hol-b1', th.b1); s.setProperty('--hol-b2', th.b2);
    s.setProperty('--hol-ink', th.ink); s.setProperty('--hol-acc', th.acc);
    document.documentElement.classList.add('hol', 'hol-' + name);
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('holdecor')) return;
    const d = document.createElement('div'); d.id = 'holdecor'; d.className = 'holdecor ' + th.mode; d.setAttribute('aria-hidden', 'true');
    const n = window.innerWidth < 600 ? 12 : 22;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('span');
      sp.textContent = th.decor[i % th.decor.length];
      sp.style.left = (Math.random() * 100).toFixed(1) + '%';
      sp.style.fontSize = (12 + Math.random() * 16).toFixed(0) + 'px';
      sp.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + 's';
      sp.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's';
      d.appendChild(sp);
    }
    document.body.appendChild(d);
  }

  function describe(cur, cont) {
    // returns { title, line, href, emoji } for the banner
    if (!cur) return null;
    if (cur.mode === 'soon') {
      const e = cur.e, d = cur.days, when = d === 1 ? 'tomorrow' : 'in ' + d + ' days';
      if (e.kind === 'journey') return { emoji: e.meta.emoji, title: e.meta.short + ' starts ' + when, line: e.meta.name + ' begins on ' + fmt(e.start) + '. Peek at the plan.', href: 'season.html?j=' + e.j.id };
      if (e.kind === 'day') return { emoji: e.h.emoji, title: e.h.name + ' is ' + when, line: fmt(e.start) + '. Get a greeting ready.', href: 'celebrate.html?o=' + encodeURIComponent(e.h.occ) };
      return { emoji: e.r.kind === 'birthday' ? '🎂' : '💞', title: specialLabel(e.r, e.start) + ' is ' + when, line: fmt(e.start) + '. Get a greeting ready.', href: 'celebrate.html?o=' + encodeURIComponent(e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary') };
    }
    const e = cur.e;
    if (e.kind === 'journey') {
      const entry = cont && cont[e.j.type] && cont[e.j.type][cur.index];
      const st = stats(e.j);
      return { emoji: entry && entry.emoji || e.meta.emoji, title: e.meta.label(cur.index) + (entry ? ' · ' + entry.name : ''), line: (entry && entry.line) || e.meta.name, href: 'season.html?j=' + e.j.id, tail: st.lit + '/' + e.j.len + ' lit' };
    }
    if (e.kind === 'day') return { emoji: e.h.emoji, title: 'Happy ' + e.h.name, line: e.h.line, href: 'celebrate.html?o=' + encodeURIComponent(e.h.occ) };
    return { emoji: cur.emoji, title: e.r.kind === 'birthday' ? 'Today is ' + specialLabel(e.r, e.start) : 'Happy anniversary, ' + specialLabel(e.r, e.start), line: 'Send a little message to make it feel special.', href: 'celebrate.html?o=' + encodeURIComponent(e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary') };
  }

  function banner(cur, cont) {
    if (document.body.hasAttribute('data-nobanner')) return;
    const old = document.getElementById('holbanner'); if (old) old.remove();
    const b = describe(cur, cont); if (!b) return;
    const main = document.querySelector('main'); if (!main) return;
    const a = document.createElement('a'); a.id = 'holbanner'; a.className = 'holbanner' + (cur.mode === 'soon' ? ' soon' : ''); a.href = b.href;
    a.innerHTML = '<span class="hbe">' + esc(b.emoji) + '</span><span class="hbt"><b>' + esc(b.title) + '</b><small>' + esc(b.line) + '</small></span>' +
      (b.tail ? '<span class="hbn">' + esc(b.tail) + '</span>' : '') + '<span class="hba">→</span>';
    main.insertBefore(a, main.firstChild);
  }

  function boot() {
    let cur = current();
    if (cur && cur.mode === 'day') applyThemeVars(cur.theme);
    content().then(c => { banner(cur, c); });
    refreshSpecials(false).then(() => {
      const again = current();
      if (JSON.stringify(again && again.e && again.e.start) !== JSON.stringify(cur && cur.e && cur.e.start) || (again && again.mode) !== (cur && cur.mode)) {
        cur = again; if (cur && cur.mode === 'day') applyThemeVars(cur.theme);
        content().then(c => banner(cur, c));
      }
    });
  }

  // ---- holiday special on the topic and pick pages ----
  function entryFor(day) {
    const j = journeysAround(day).find(x => day >= x.start && day < x.start + x.len);
    return j ? { j, i: day - j.start, meta: META[j.type] } : null;
  }
  function renderSpecial(kind, day, el) {
    if (!el) return;
    const f = entryFor(day);
    if (!f) { el.innerHTML = ''; return; }
    content().then(c => {
      const ent = c[f.j.type] && c[f.j.type][f.i];
      const x = ent && (kind === 'k' ? ent.topic : ent.pick);
      if (!x) { el.innerHTML = ''; return; }
      const th = THEMES[f.meta.theme];
      let h = '<div class="hero" id="holhero"><div class="glyph">' + th.glyph + '</div>' +
        '<div class="tag" style="color:' + th.acc + '">' + esc(f.meta.short) + ' special · ' + esc(f.meta.label(f.i)) + (kind === 'e' && x.medium ? ' · ' + esc(x.medium) : '') + '</div>' +
        '<h1 style="font-family:\'' + th.font + '\',serif">' + T.inline(x.title) + '</h1><p class="hook">' + T.inline(x.hook) + '</p></div>' +
        '<div class="paper">' + x.body.map(p => '<p>' + T.inline(p) + '</p>').join('') + '</div>';
      if (kind === 'e') h += '<div class="box"><h2>How to start</h2><p>' + T.inline(x.start) + '</p></div><div class="box"><h2>Together</h2><p>' + T.inline(x.together) + '</p></div>';
      else h += '<div class="box ask" style="--accent:' + th.acc + '"><h2>Ask each other</h2><p>' + T.inline(x.ask) + '</p></div>';
      h += '<p class="holdiv">' + (kind === 'k' ? 'Today’s regular topic' : 'Today’s regular pick') + ' follows below. <a href="season.html?j=' + f.j.id + '">Open the ' + esc(f.meta.short) + ' journey</a></p>';
      el.innerHTML = h;
      T.applyTheme(document.getElementById('holhero'), th);
    });
  }

  // ---- greetings ----
  const OCC = ['Christmas', 'New Year', 'Lunar New Year', 'Valentine’s Day', 'Easter', 'Halloween', 'Birthday', 'Anniversary', 'Just because'];
  const QUICK = {
    'Christmas': ['Merry Christmas! 🎄', 'Wishing you a cosy, happy Christmas', 'Thank you for this year ❤️', 'Merry Christmas, I love you'],
    'New Year': ['Happy New Year! 🎆', 'Here’s to a wonderful year together', 'Cheers to us and to everything ahead', 'Thank you for last year. Excited for this one'],
    'Lunar New Year': ['Happy Lunar New Year! 🧧', 'Gong xi fa cai! 恭喜发财', '新年快乐! Wishing you luck and good health', 'Chúc mừng năm mới!', '새해 복 많이 받으세요!'],
    'Valentine’s Day': ['Happy Valentine’s Day 💝', 'Still the best part of my day', 'Thank you for being you'],
    'Easter': ['Happy Easter! 🐣', 'Wishing you a lovely spring weekend'],
    'Halloween': ['Happy Halloween! 🎃', 'Have a spooky, fun night'],
    'Birthday': ['Happy birthday! 🎂', 'Hope your day is wonderful', 'Another year of you. So glad you are here'],
    'Anniversary': ['Happy anniversary ❤️', 'Thank you for every day with you', 'Here’s to many more years'],
    'Just because': ['Thinking of you', 'Hope you have a lovely day', 'Thank you for being you']
  };
  function defaultOccasion() {
    const c = current();
    if (!c) return 'Just because';
    if (c.e.kind === 'journey') { const t = today(), d = ymd(t); if (c.e.j.type === 'xmas') return (d.m === 12 && d.d >= 31) || (d.m === 1 && d.d <= 2) ? 'New Year' : 'Christmas'; return 'Lunar New Year'; }
    if (c.e.kind === 'day') return c.e.h.occ;
    if (c.e.kind === 'special') return c.e.r.kind === 'birthday' ? 'Birthday' : 'Anniversary';
    return 'Just because';
  }

  function shuffle(arr, seed) {
    const a = arr.slice(); let s = seed >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); const x = a[i]; a[i] = a[k]; a[k] = x; }
    return a;
  }

  window.TogetherHol = { THEMES, META, SINGLE, OCC, QUICK, journeysAround, journeyById, content, stateOf, complete, stats, current, events,
    describe, defaultOccasion, renderSpecial, entryFor, specials, refreshSpecials, nextOccurrence, specialLabel, applyThemeVars, shuffle, dn, ymd, fmt, today, rerun: boot };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
