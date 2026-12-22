/* Together: shared helpers for the games (progress on this device, points, day and week maths). */
(function () {
  const KEY = 'together.games', PKEY = 'together.gameprog';
  const FIRST = 20808; // Monday 21 Dec 2026: first day with hand-made game content
  const POINTS = { ws: 3, ch: 3, cw: 10 };

  function read(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // finished games: { ws: {day: pts}, ch: {day: pts}, cw: {mondayDay: pts} }
  function done(game, key) { const a = read(KEY); return a[game] && a[game][key] !== undefined ? a[game][key] : null; }
  function finish(game, key, pts) {
    const a = read(KEY); a[game] = a[game] || {};
    if (a[game][key] === undefined) a[game][key] = pts;
    write(KEY, a);
    if (window.TogetherCloud && TogetherCloud.configured && TogetherCloud.syncGames) TogetherCloud.syncGames().catch(() => {});
  }
  function total() { const a = read(KEY); let n = 0; Object.keys(a).forEach(g => Object.keys(a[g]).forEach(k => { n += a[g][k] || 0; })); return n; }

  // unfinished progress (found words, hints shown, typed letters)
  function prog(game, key) { const a = read(PKEY); return (a[game] && a[game][key]) || null; }
  function setProg(game, key, v) { const a = read(PKEY); a[game] = a[game] || {}; a[game][key] = v; write(PKEY, a); }

  function monday(day) { return day - ((day + 3) % 7); }          // epoch day 0 was a Thursday
  function today() { return window.Together.dayNumber(0); }
  function dayName(d) { return new Date(d * 86400000).toLocaleDateString(window.TogetherI18n ? TogetherI18n.locale() : undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }); }
  function shortDay(d) { return new Date(d * 86400000).toLocaleDateString(window.TogetherI18n ? TogetherI18n.locale() : undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' }); }

  // small seeded random numbers, so everybody gets the same puzzle on the same day
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  window.TogetherGames = { FIRST, POINTS, done, finish, total, prog, setProg, monday, today, dayName, shortDay, rng };
})();
