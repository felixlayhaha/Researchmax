/* Together: shared code (themes, wallpaper, daily pick) */
(function () {
  const FONT_URL = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=MedievalSharp&family=Special+Elite&family=Fraunces:wght@700&family=Orbitron:wght@700&family=Space+Grotesk:wght@700&family=Kalam:wght@700&family=Libre+Caslon+Text:wght@700&family=VT323&family=DM+Serif+Display&family=Abril+Fatface&family=Josefin+Sans:wght@700&family=EB+Garamond:wght@700&family=IM+Fell+English&family=Bodoni+Moda:wght@700&family=Righteous&family=Bangers&family=Merriweather:wght@700&family=Uncial+Antiqua&family=Bebas+Neue&family=Limelight&family=Cormorant+Garamond:wght@700&family=Shippori+Mincho:wght@700&family=Yatra+One&family=Rakkas&family=Alfa+Slab+One&family=Bevan&family=Sriracha&family=Anton&family=Dela+Gothic+One&family=Fredoka:wght@600&family=Press+Start+2P&family=DotGothic16&family=Chelsea+Market&family=Libre+Baskerville:wght@700&family=Playfair+Display:wght@700&family=Permanent+Marker&family=Monoton&family=Rubik:wght@700&family=Bowlby+One&family=Source+Serif+4:wght@400;600&display=swap';
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = FONT_URL; document.head.appendChild(l);

  // id, section, genre, font, bg1, bg2, ink, accent, pattern, glyph
  const RAW = [
    ['k1','knowledge','Ancient & Classical History','Cinzel','#3b2a1a','#6b4a2b','#f3e6c8','#d9a441','tiles','🏛️'],
    ['k2','knowledge','Medieval & Early Modern History','MedievalSharp','#2a1f3d','#4b3568','#f0e6d2','#c9a227','cross','🏰'],
    ['k3','knowledge','Modern & Contemporary History','Special Elite','#2f2f2c','#55534c','#ece7da','#c4563a','ledger','⏳'],
    ['k4','knowledge','Geography & Places','Fraunces','#0f3b4c','#1b6a7a','#f0f7f4','#f2b94c','waves','🧭'],
    ['k5','knowledge','Physics & Space','Orbitron','#0a0a23','#2a1a5e','#e8ecff','#7de3ff','stars','🪐'],
    ['k6','knowledge','Chemistry, Earth & Life Science','Space Grotesk','#12332b','#1f6b4f','#eafff4','#b6ff5c','hex','⚗️'],
    ['k7','knowledge','Nature & Animals','Kalam','#27401f','#5a7a2e','#f6f1d9','#f2a03d','dots','🐾'],
    ['k8','knowledge','Mathematics & Logic','Libre Caslon Text','#14213d','#2c3e73','#f4f1ea','#fca311','grid','∞'],
    ['k9','knowledge','Technology & Computing','VT323','#07150c','#0f3b1d','#b9ffb0','#39ff7a','scan','💾'],
    ['k10','knowledge','Economics & Business','DM Serif Display','#1d2a22','#344e3d','#f6efdc','#d4af37','ledger','📈'],
    ['k11','knowledge','Politics, Law & Governance','Abril Fatface','#3a0f14','#7a1f27','#fbf3e4','#f0c36a','stripes','🗳️'],
    ['k12','knowledge','Psychology & the Mind','Josefin Sans','#2b1a3d','#5d3a85','#f7ecff','#ff9ad5','rings','🧠'],
    ['k13','knowledge','Philosophy & Ethics','EB Garamond','#1c1c1c','#3a3a3a','#efe9dc','#b89b5e','dots','🕯️'],
    ['k14','knowledge','Literature & Storytelling','IM Fell English','#3b1d1d','#6a3030','#f3e7d0','#d9b26f','ledger','📖'],
    ['k15','knowledge','Visual Arts, Architecture & Design','Bodoni Moda','#f1ece2','#ffffff','#1a1a1a','#e63946','zig','🎨'],
    ['k16','knowledge','Music & Performing Arts','Righteous','#2a0845','#6441a5','#fff2fb','#ffb347','waves','🎶'],
    ['k17','knowledge','Pop Culture & Media','Bangers','#ffd23f','#ff8a1f','#1a1a1a','#d62828','half','📺'],
    ['k18','knowledge','Language & Linguistics','Merriweather','#233d4d','#3f6c83','#fdf6e3','#fe7f2d','check','🗣️'],
    ['k19','knowledge','Religion, Myth & Folklore','Uncial Antiqua','#2d1b0e','#5a3a1c','#f6e6c4','#e0b04a','cross','🌞'],
    ['k20','knowledge','Society, Food, Health & Sport','Bebas Neue','#0b3d2e','#16795a','#f3fff9','#ffd166','stripes','🤝'],
    ['e1','entertainment','Hollywood & Anglophone Film','Limelight','#1a1208','#3d2a0e','#f6e7b4','#e8b923','rings','🎬'],
    ['e2','entertainment','European & Russian Cinema','Cormorant Garamond','#222831','#393e46','#eeeeee','#d9a5a0','ledger','🎞️'],
    ['e3','entertainment','East Asian Film','Shippori Mincho','#1f1f2e','#42304f','#f5ecdc','#d94f4f','waves','🏯'],
    ['e4','entertainment','South Asian Film','Yatra One','#4a1040','#a02a5e','#fff1d6','#ffb703','zig','🪷'],
    ['e5','entertainment','Middle East, North Africa & Turkey','Rakkas','#10294a','#1d5d8f','#fdf3d9','#e9c46a','tiles','🌙'],
    ['e6','entertainment','Latin American & Iberian','Alfa Slab One','#7a1f1f','#d9531e','#fff3d9','#ffd166','check','🌴'],
    ['e7','entertainment','African & Diaspora','Bevan','#3b2412','#8a4b12','#fff0cf','#f4a300','zig','🥁'],
    ['e8','entertainment','Southeast Asian & Oceanian','Sriracha','#0e4d4a','#1d8b82','#fff9e8','#ff7b54','waves','🌺'],
    ['e9','entertainment','Western TV Series','Anton','#101820','#2b3a4a','#fef9ef','#ff5a5f','scan','📺'],
    ['e10','entertainment','East Asian Drama & Anime','Dela Gothic One','#1b1b3a','#693668','#fff0f6','#ff7eb6','half','🧹'],
    ['e11','entertainment','Animation & Documentary','Fredoka','#16537e','#2a9d8f','#fffdf2','#ffd166','dots','✏️'],
    ['e12','entertainment','Western Video Games','Press Start 2P','#120d2b','#2d1b69','#d6f5ff','#ff3cac','grid','🎮'],
    ['e13','entertainment','Japanese & East Asian Games','DotGothic16','#102a43','#1f5f8b','#fffbea','#ffcb47','check','🗡️'],
    ['e14','entertainment','Indie, Global, Mobile & Tabletop Games','Chelsea Market','#33261d','#7a4e2d','#fdf1d8','#42a5f5','tiles','🎲'],
    ['e15','entertainment','Western Literature','Libre Baskerville','#2b2118','#4e3a28','#f5ead6','#c0392b','ledger','📚'],
    ['e16','entertainment','World Literature in Translation','Playfair Display','#2e1a2b','#5b2f58','#f9eedc','#e8b55a','dots','🌍'],
    ['e17','entertainment','Comics, Manga, Manhwa & Webtoons','Permanent Marker','#fff1a8','#ffc94a','#1b1b1b','#e63946','half','💥'],
    ['e18','entertainment','Western Popular Music','Monoton','#1a0b2e','#40128b','#ffe9f5','#00e5ff','stripes','🎸'],
    ['e19','entertainment','Asian, Latin, African & MENA Music','Rubik','#06382f','#0e7a5f','#fff6df','#ff6f59','zig','🪘'],
    ['e20','entertainment','Podcasts, Stage, Comedy & Local Scenes','Bowlby One','#3d0c11','#8a1c2b','#fff4e0','#ffbe0b','rings','🎭']
  ];
  const THEMES = {};
  RAW.forEach(r => THEMES[r[0]] = { id:r[0], section:r[1], genre:r[2], font:r[3], b1:r[4], b2:r[5], ink:r[6], acc:r[7], pat:r[8], glyph:r[9] });

  const P = {
    grid:    c => ['linear-gradient(' + c + ' 1px,transparent 1px),linear-gradient(90deg,' + c + ' 1px,transparent 1px)', '24px 24px'],
    dots:    c => ['radial-gradient(' + c + ' 1.6px,transparent 2.2px)', '16px 16px'],
    stripes: c => ['repeating-linear-gradient(45deg,' + c + ' 0 2px,transparent 2px 12px)', 'auto'],
    scan:    c => ['repeating-linear-gradient(0deg,' + c + ' 0 1px,transparent 1px 4px)', 'auto'],
    rings:   c => ['repeating-radial-gradient(circle at 85% 115%,' + c + ' 0 2px,transparent 2px 14px)', 'auto'],
    check:   c => ['conic-gradient(' + c + ' 25%,transparent 0 50%,' + c + ' 0 75%,transparent 0)', '30px 30px'],
    cross:   c => ['repeating-linear-gradient(45deg,' + c + ' 0 1px,transparent 1px 10px),repeating-linear-gradient(-45deg,' + c + ' 0 1px,transparent 1px 10px)', 'auto'],
    stars:   c => ['radial-gradient(' + c + ' 1px,transparent 1.6px),radial-gradient(' + c + ' 1.4px,transparent 2px)', '37px 37px,61px 61px'],
    waves:   c => ['radial-gradient(circle at 50% 100%,transparent 11px,' + c + ' 12px,' + c + ' 13px,transparent 14px)', '28px 14px'],
    half:    c => ['radial-gradient(' + c + ' 30%,transparent 32%)', '10px 10px'],
    ledger:  c => ['repeating-linear-gradient(0deg,transparent 0 23px,' + c + ' 23px 24px)', 'auto'],
    tiles:   c => ['linear-gradient(' + c + ' 2px,transparent 2px),linear-gradient(90deg,' + c + ' 2px,transparent 2px)', '44px 22px'],
    zig:     c => ['linear-gradient(135deg,' + c + ' 25%,transparent 25%),linear-gradient(225deg,' + c + ' 25%,transparent 25%)', '22px 22px'],
    hex:     c => {
      const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'><path d='M14 0l14 8v16l-14 8L0 24V8zM14 32l14 8v9M14 32L0 40v9' fill='none' stroke='" + c + "' stroke-width='1'/></svg>";
      return ['url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', '28px 49px'];
    }
  };

  // question genre -> theme id
  const GENRE_MAP = {
    'Ancient & Classical History':'k1','Medieval & Early Modern':'k2','Modern History':'k3','History':'k3','Geography':'k4',
    'Physics & Space':'k5','Chemistry':'k6','Earth Science':'k6','Life Sciences':'k7','Science':'k5','Math & Logic':'k8','Mathematics':'k8',
    'Economics':'k10','Economics & Business':'k10','Psychology':'k12','Philosophy':'k13','Philosophy & Ethics':'k13','Literature':'k14',
    'Arts':'k15','Visual Arts':'k15','Language':'k18','Language & Linguistics':'k18','Religion':'k19','Religion & Myth':'k19','Society & Culture':'k20',
    'Film':'e1','African & Diaspora Film':'e7','African Film':'e7','African Music':'e19','Animation':'e11','Anime':'e10','Board Games':'e14',
    'Tabletop Games':'e14','Indie Games':'e14','Comics':'e17','Comics & Graphic Novels':'e17','East Asian Drama':'e10','East Asian Film':'e3',
    'East Asian Music':'e19','Japanese Games':'e13','Latin Music':'e19','MENA Music':'e19','Music':'e18','Western Music':'e18','Performance':'e20',
    'South Asian Film':'e4','South Asian Music':'e19','Southeast Asian Film':'e8','Video Games':'e12','Western Video Games':'e12','World Literature':'e16',
    'Medieval & Early Modern History':'k2','Modern & Contemporary History':'k3','Geography & Places':'k4',
    'Chemistry, Earth & Life Science':'k6','Nature & Animals':'k7','Mathematics & Logic':'k8','Technology & Computing':'k9',
    'Politics, Law & Governance':'k11','Psychology & the Mind':'k12','Literature & Storytelling':'k14',
    'Visual Arts, Architecture & Design':'k15','Music & Performing Arts':'k16','Pop Culture & Media':'k17',
    'Religion, Myth & Folklore':'k19','Society, Food, Health & Sport':'k20',
    'Hollywood & Anglophone Film':'e1','European & Russian Cinema':'e2','East Asian Film':'e3','South Asian Film':'e4',
    'Middle East, North Africa & Turkey':'e5','Latin American & Iberian':'e6','African & Diaspora':'e7',
    'Southeast Asian & Oceanian':'e8','Western TV Series':'e9','East Asian Drama & Anime':'e10','Animation & Documentary':'e11',
    'Japanese & East Asian Games':'e13','Indie, Global, Mobile & Tabletop Games':'e14','Western Literature':'e15',
    'World Literature in Translation':'e16','Comics, Manga, Manhwa & Webtoons':'e17','Western Popular Music':'e18',
    'Asian, Latin, African & MENA Music':'e19','Podcasts, Stage, Comedy & Local Scenes':'e20'
  };
  function themeForQuestion(q) {
    if (q.section === 'entertainment' && q.genre === 'Literature') return THEMES.e15;
    return THEMES[GENRE_MAP[q.genre]] || (q.section === 'knowledge' ? THEMES.k8 : THEMES.e1);
  }

  function applyTheme(el, t) {
    const pc = 'color-mix(in srgb, ' + t.acc + ' 28%, transparent)';
    const p = P[t.pat](pc);
    el.style.color = t.ink;
    el.style.backgroundImage = p[0] + ',linear-gradient(150deg,' + t.b1 + ',' + t.b2 + ')';
    el.style.backgroundSize = p[1] + ',auto';
  }

  // ---- wallpaper (saved on this device for now) ----
  const WALL_KEY = 'together.wallpaper', WALL_GROUP = 'together.wallgroup';
  function applyWallpaper() {
    let w = null;
    try { w = localStorage.getItem(WALL_KEY); } catch (e) {}
    if (w) document.documentElement.style.setProperty('--wall', 'url("' + w + '")'); else document.documentElement.style.removeProperty('--wall');
    document.documentElement.classList.toggle('has-wall', !!w);
  }
  function setWallpaperFromFile(file, done) {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let max = 1600, q = 0.82, data = '';
      for (let i = 0; i < 3; i++) {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', q);
        try { localStorage.setItem(WALL_KEY, data); localStorage.removeItem(WALL_GROUP); URL.revokeObjectURL(url); applyWallpaper(); done && done(true); return; }
        catch (e) { max = Math.round(max * 0.7); q -= 0.12; }
      }
      URL.revokeObjectURL(url); done && done(false);
    };
    img.onerror = () => done && done(false);
    img.src = url;
  }
  function clearWallpaper() { try { localStorage.removeItem(WALL_KEY); localStorage.removeItem(WALL_GROUP); } catch (e) {} applyWallpaper(); }
  // shrink a photo to a small JPEG data URL (for sharing with a group)
  function fileToDataUrl(file, maxChars, done) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      let max = 1280, q = 0.78, data = '';
      for (let i = 0; i < 6; i++) {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        data = c.toDataURL('image/jpeg', q);
        if (data.length <= maxChars) { URL.revokeObjectURL(url); done(data); return; }
        max = Math.round(max * 0.78); q = Math.max(0.5, q - 0.06);
      }
      URL.revokeObjectURL(url); done(null);
    };
    img.onerror = () => done(null);
    img.src = url;
  }
  // use an already-prepared image as this device's wallpaper, optionally bound to a group's wallpaper
  function setWallpaperData(data, groupCode) {
    try {
      localStorage.setItem(WALL_KEY, data);
      if (groupCode) localStorage.setItem(WALL_GROUP, groupCode); else localStorage.removeItem(WALL_GROUP);
    } catch (e) { return false; }
    applyWallpaper(); return true;
  }
  function wallpaperGroup() { try { return localStorage.getItem(WALL_GROUP); } catch (e) { return null; } }

  // ---- daily pick (same date -> same item for everyone) ----
  function dayNumber(offset) {
    const n = new Date();
    return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000) + (offset || 0);
  }
  function pickFor(list, day) { return list[((day % list.length) + list.length) % list.length]; }
  // key is 'k' (topics) or 'e' (picks). Days in the frozen schedule always give the same item.
  function itemFor(list, day, key) {
    const s = window.TOGETHER_SCHEDULE;
    if (s && s[key] && day >= s.start && day < s.start + s[key].length) { const id = s[key][day - s.start]; const f = list.find(x => x.id === id); if (f) return f; }
    return pickFor(list, day);
  }
  function dateLabel(offset) {
    return new Date(dayNumber(offset) * 86400000).toLocaleDateString(window.TogetherI18n ? window.TogetherI18n.locale() : undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric', timeZone:'UTC' });
  }

  function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>'); }

  applyWallpaper();
  window.Together = { THEMES, themeForQuestion, applyTheme, applyWallpaper, setWallpaperFromFile, clearWallpaper, fileToDataUrl, setWallpaperData, wallpaperGroup, dayNumber, pickFor, itemFor, dateLabel, esc, inline };
})();
