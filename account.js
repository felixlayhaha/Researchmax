/* Together: accounts. Sign in on any device to get the same groups, chats, scores and progress.
   An account is a username and password (Supabase Auth). Server data (groups, chat, scores) follows the account by itself;
   progress kept on each device (finished reading, quiz days, games, settings) is merged and saved here. Needs supabase-account.sql. */
(function () {
  'use strict';
  const C = window.TogetherCloud;
  if (!C || !C.configured || !C.client) return;

  const FLAG = 'together.account';
  const DOMAIN = '@togethertoday.felixlay21.workers.dev';   // accounts are usernames; no mail is ever sent
  const OBJ = ['days', 'games', 'gameprog', 'reads', 'unread', 'season'];
  const SCALAR = ['lang', 'nick', 'lbgroup'];              // the newest change wins
  const HIGH = ['greetseen'];                              // the biggest number wins

  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const stable = v => isObj(v) ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}' : JSON.stringify(v);

  // ---- snapshot of this device ----
  function seenKeys() { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('together.seen.') === 0) out.push(k.slice(14)); } } catch (e) {} return out; }
  function snapshot() {
    const s = { o: {}, s: {}, h: {}, seen: {}, start: Number(get('together.readstart')) || 0, stamp: parse(get('together.stamp')) || {} };
    OBJ.forEach(k => { const v = parse(get('together.' + k)); if (isObj(v)) s.o[k] = v; });
    SCALAR.forEach(k => { const v = get('together.' + k); if (v !== null) s.s[k] = v; });
    HIGH.forEach(k => { const v = Number(get('together.' + k)); if (v) s.h[k] = v; });
    seenKeys().forEach(c => { s.seen[c] = Number(get('together.seen.' + c)) || 0; });
    return s;
  }

  // ---- merging two snapshots: nothing done on either device is lost ----
  function deep(a, b) {
    if (a === undefined) return b;
    if (b === undefined) return a;
    if (isObj(a) && isObj(b)) { const o = {}; Object.keys(a).concat(Object.keys(b)).forEach(k => { o[k] = deep(a[k], b[k]); }); return o; }
    if (Array.isArray(a) && Array.isArray(b)) return b.length > a.length ? b : a;
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    return a;
  }
  function merge(remote, local) {
    remote = remote || {};
    const r = Object.assign({ o: {}, s: {}, h: {}, seen: {}, start: 0, stamp: {} }, remote);
    const m = { o: {}, s: {}, h: deep(r.h, local.h) || {}, seen: deep(r.seen, local.seen) || {}, start: 0, stamp: deep(r.stamp, local.stamp) || {} };
    OBJ.forEach(k => { const v = deep(r.o[k], local.o[k]); if (v !== undefined) m.o[k] = v; });
    SCALAR.forEach(k => {
      const newer = (local.stamp[k] || 0) > (r.stamp[k] || 0);
      const v = newer || r.s[k] === undefined ? local.s[k] : r.s[k];
      if (v !== undefined) m.s[k] = v;
    });
    m.start = r.start && local.start ? Math.min(r.start, local.start) : (r.start || local.start);
    // "Finished reading" that was later un-ticked stays un-ticked
    const un = m.o.unread || {}, rd = m.o.reads || {};
    Object.keys(un).forEach(kind => Object.keys(un[kind]).forEach(day => { if (rd[kind] && rd[kind][day] && un[kind][day] > rd[kind][day]) delete rd[kind][day]; }));
    return m;
  }
  function apply(m) {
    OBJ.forEach(k => { if (m.o[k]) put('together.' + k, JSON.stringify(m.o[k])); });
    SCALAR.forEach(k => { if (m.s[k] !== undefined) put('together.' + k, m.s[k]); });
    HIGH.forEach(k => { if (m.h[k]) put('together.' + k, String(m.h[k])); });
    Object.keys(m.seen).forEach(c => put('together.seen.' + c, String(m.seen[c])));
    if (m.start) put('together.readstart', String(m.start));
    put('together.stamp', JSON.stringify(m.stamp));
  }

  // ---- syncing ----
  let last = null, busy = false, prevScalars = null;
  const signedIn = () => !!get(FLAG);
  function stampChanges() {
    const now = SCALAR.map(k => get('together.' + k));
    if (prevScalars) {
      const st = parse(get('together.stamp')) || {}; let ch = false;
      SCALAR.forEach((k, i) => { if (now[i] !== prevScalars[i]) { st[k] = Date.now(); ch = true; } });
      if (ch) put('together.stamp', JSON.stringify(st));
    }
    prevScalars = now;
  }
  async function rpc(client, name, args) {
    const r = await client.rpc(name, args || {});
    if (r.error) throw new Error(r.error.message || 'error');
    return r.data;
  }
  async function sync() {
    if (!signedIn() || busy) return;
    busy = true;
    try {
      const cl = await C.client();
      const got = await cl.auth.getSession(), user = got.data.session;
      if (!user && got.error) return;   // offline for a moment: stay signed in
      if (!user || !user.user.email) { put(FLAG, null); draw(); return; }   // signed out elsewhere or expired
      stampChanges();
      const remote = await rpc(cl, 'get_state');
      const before = snapshot(), m = merge(remote, before);
      apply(m);
      prevScalars = SCALAR.map(k => get('together.' + k));
      if (stable(m) !== stable(remote)) await rpc(cl, 'save_state', { p_data: m });
      last = stable(snapshot());
      // something new arrived from another device: ask the page to redraw itself
      if (stable(before.o) !== stable(m.o) || stable(before.s) !== stable(m.s)) {
        if (before.s.lang !== m.s.lang && m.s.lang && window.TogetherI18n) window.TogetherI18n.setLang(m.s.lang);
        else window.dispatchEvent(new Event('langchange'));
      }
    } catch (e) { /* offline or database not updated: try again later */ }
    finally { busy = false; }
  }

  // ---- sign up, sign in, sign out ----
  const email = name => name + DOMAIN;
  const otherClient = () => window.supabase.createClient(window.TOGETHER_CONFIG.url, window.TOGETHER_CONFIG.anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'together.auth.tmp' } });

  async function enter(name, password, create) {
    const main = await C.client();
    const acct = otherClient();
    const res = create ? await acct.auth.signUp({ email: email(name), password }) : await acct.auth.signInWithPassword({ email: email(name), password });
    if (res.error) throw res.error;
    if (!res.data.session) throw new Error('setup');               // "Confirm email" is still switched on
    await rpc(acct, 'get_state');                                  // fails early if supabase-account.sql has not been run
    // bring what this device already has into the account
    const cur = (await main.auth.getSession()).data.session;
    if (cur && !cur.user.email) {
      let code;
      try { code = await rpc(main, 'my_code'); } catch (e) { code = await rpc(main, 'make_recovery'); }   // older database
      try { await rpc(acct, 'recover', { p_code: code, p_keep: false }); }
      catch (e) { if (!/could not find/i.test(e.message)) throw e; await rpc(acct, 'recover', { p_code: code }); }
    }
    const set = await main.auth.setSession({ access_token: res.data.session.access_token, refresh_token: res.data.session.refresh_token });
    if (set.error) throw set.error;
    put(FLAG, name);
    put('together.specialdays', null);
    await sync();
  }

  async function leave() {
    await sync();
    const cl = await C.client();
    await cl.auth.signOut({ scope: 'local' });
    OBJ.concat(SCALAR.filter(k => k !== 'lang'), HIGH, ['readstart', 'stamp', 'specialdays', 'wallgroup', 'wallpaper']).forEach(k => put('together.' + k, null));
    seenKeys().forEach(c => put('together.seen.' + c, null));
    put(FLAG, null);
    location.reload();
  }

  // ---- the account card on the Groups page. Each row: en, it, zh, es, ms, fr ----
  const L = {
    title: ['👤 Your account', '👤 Il tuo account', '👤 你的账号', '👤 Tu cuenta', '👤 Akaun anda', '👤 Votre compte'],
    intro: ['One account for all your devices: groups, chats, scores and what you have read stay in step.', 'Un solo account per tutti i dispositivi: gruppi, chat, punteggi e letture restano allineati.', '一个账号通用所有设备：小组、聊天、分数和阅读记录都会同步。', 'Una cuenta para todos tus dispositivos: grupos, chats, puntuaciones y lecturas se mantienen al día.', 'Satu akaun untuk semua peranti: kumpulan, sembang, markah dan bacaan sentiasa seiring.', 'Un seul compte pour tous vos appareils : groupes, discussions, scores et lectures restent synchronisés.'],
    user: ['Username', 'Nome utente', '用户名', 'Nombre de usuario', 'Nama pengguna', 'Nom d’utilisateur'],
    pass: ['Password (at least 8 characters)', 'Password (almeno 8 caratteri)', '密码（至少 8 位）', 'Contraseña (mínimo 8 caracteres)', 'Kata laluan (sekurang-kurangnya 8 aksara)', 'Mot de passe (au moins 8 caractères)'],
    create: ['Create account', 'Crea account', '创建账号', 'Crear cuenta', 'Cipta akaun', 'Créer un compte'],
    signin: ['Sign in', 'Accedi', '登录', 'Iniciar sesión', 'Log masuk', 'Se connecter'],
    out: ['Sign out on this device', 'Esci da questo dispositivo', '在此设备退出登录', 'Cerrar sesión en este dispositivo', 'Log keluar dari peranti ini', 'Se déconnecter de cet appareil'],
    outConfirm: ['Sign out? Your data stays in your account.', 'Uscire? I dati restano nel tuo account.', '确定退出吗？数据会保留在账号里。', '¿Cerrar sesión? Tus datos se quedan en tu cuenta.', 'Log keluar? Data kekal dalam akaun anda.', 'Se déconnecter ? Vos données restent dans votre compte.'],
    in: ['Signed in as {name}. This device is syncing.', 'Accesso come {name}. Sincronizzazione attiva.', '已登录：{name}。此设备正在同步。', 'Sesión iniciada como {name}. Sincronizando.', 'Log masuk sebagai {name}. Peranti ini disegerakkan.', 'Connecté en tant que {name}. Synchronisation active.'],
    keep: ['Write your password down. There is no email, so it cannot be reset. A recovery code (below) is your backup.', 'Annota la password: senza email non si può reimpostare. Il codice di recupero qui sotto è la riserva.', '请记下密码。账号没有邮箱，无法重置密码。下方的恢复代码可作备份。', 'Apunta tu contraseña: sin correo no se puede restablecer. El código de recuperación de abajo es tu respaldo.', 'Catat kata laluan anda. Tiada e-mel, jadi ia tidak boleh ditetapkan semula. Kod pemulihan di bawah ialah sandaran.', 'Notez votre mot de passe : sans e-mail, il ne peut pas être réinitialisé. Le code de récupération ci-dessous sert de secours.'],
    wait: ['Please wait…', 'Attendi…', '请稍候…', 'Espera…', 'Sila tunggu…', 'Patientez…'],
    badName: ['Username: 3 to 20 letters (a to z), numbers, dot or underscore.', 'Nome utente: da 3 a 20 lettere (a-z), numeri, punto o trattino basso.', '用户名：3 到 20 位英文字母、数字、点或下划线。', 'Usuario: de 3 a 20 letras (a-z), números, punto o guion bajo.', 'Nama pengguna: 3 hingga 20 huruf (a-z), nombor, titik atau garis bawah.', 'Nom : 3 à 20 lettres (a-z), chiffres, point ou tiret bas.'],
    badPass: ['The password needs at least 8 characters.', 'La password deve avere almeno 8 caratteri.', '密码至少需要 8 位。', 'La contraseña necesita al menos 8 caracteres.', 'Kata laluan memerlukan sekurang-kurangnya 8 aksara.', 'Le mot de passe doit contenir au moins 8 caractères.'],
    taken: ['That username is taken. Choose another, or sign in.', 'Nome utente già in uso. Scegline un altro o accedi.', '这个用户名已被使用。请换一个，或直接登录。', 'Ese usuario ya existe. Elige otro o inicia sesión.', 'Nama pengguna itu sudah diambil. Pilih yang lain atau log masuk.', 'Ce nom est déjà pris. Choisissez-en un autre ou connectez-vous.'],
    wrong: ['Wrong username or password.', 'Nome utente o password errati.', '用户名或密码错误。', 'Usuario o contraseña incorrectos.', 'Nama pengguna atau kata laluan salah.', 'Nom d’utilisateur ou mot de passe incorrect.'],
    setup: ['Accounts are not switched on yet. Ask the site owner to finish the setup.', 'Gli account non sono ancora attivi. Chiedi al proprietario del sito.', '账号功能尚未开启，请联系网站管理员完成设置。', 'Las cuentas aún no están activadas. Pide al dueño del sitio que termine la configuración.', 'Akaun belum diaktifkan. Minta pemilik laman menyelesaikan persediaan.', 'Les comptes ne sont pas encore activés. Demandez au propriétaire du site.'],
    fail: ['That did not work. Try again in a moment.', 'Non ha funzionato. Riprova tra poco.', '没有成功，请稍后再试。', 'No ha funcionado. Inténtalo en un momento.', 'Tidak berjaya. Cuba lagi sebentar.', 'Cela n’a pas marché. Réessayez dans un instant.']
  };
  L.home = ['You are using the Home Screen app. It keeps its own sign-in, separate from Safari, so sign in here once.', 'Stai usando l’app sulla schermata Home. Ha un accesso separato da Safari: accedi qui una volta.', '你正在使用主屏幕应用。它的登录与 Safari 分开，请在这里登录一次。', 'Estás usando la app de la pantalla de inicio. Tiene su propia sesión, distinta de Safari: inicia sesión aquí una vez.', 'Anda menggunakan aplikasi Skrin Utama. Log masuknya berasingan daripada Safari, jadi log masuk di sini sekali.', 'Vous utilisez l’application de l’écran d’accueil. Sa connexion est séparée de Safari : connectez-vous ici une fois.'];
  const CODES = ['en', 'it', 'zh', 'es', 'ms', 'fr'];
  const t = (k, name) => { const i = window.TogetherI18n ? Math.max(0, CODES.indexOf(window.TogetherI18n.lang)) : 0; return L[k][i].replace('{name}', name || ''); };
  const errKey = e => {
    const m = String((e && (e.message || e.code)) || '').toLowerCase();
    if (m.indexOf('already') >= 0) return 'taken';
    if (m.indexOf('invalid login') >= 0 || m.indexOf('invalid_credentials') >= 0) return 'wrong';
    if (m === 'setup' || m.indexOf('not confirmed') >= 0 || m.indexOf('get_state') >= 0 || m.indexOf('could not find') >= 0 || m.indexOf('disabled') >= 0 || m.indexOf('email address') >= 0) return 'setup';
    return 'fail';
  };

  function draw() {
    const box = document.getElementById('acct'); if (!box) return;
    const name = get(FLAG);
    box.setAttribute('translate', 'no'); box.classList.add('notranslate');
    box.innerHTML = '';
    const add = (tag, text, attrs) => { const el = document.createElement(tag); if (text) el.textContent = text; Object.assign(el, attrs || {}); box.appendChild(el); return el; };
    add('h2', t('title'));
    if (name) {
      add('p', t('in', name));
      add('button', t('out'), { className: 'btn ghost', type: 'button', onclick: async () => { if (confirm(t('outConfirm'))) await leave(); } });
      return;
    }
    add('p', t('intro'));
    if (window.navigator.standalone) add('p', t('home'), { className: 'meta' });
    add('label', t('user'), { htmlFor: 'aName' });
    const n = add('input', '', { type: 'text', id: 'aName', maxLength: 20, autocomplete: 'username' });
    n.setAttribute('autocapitalize', 'none');
    add('label', t('pass'), { htmlFor: 'aPass' });
    const p = add('input', '', { type: 'password', id: 'aPass', maxLength: 72, autocomplete: 'current-password' });
    const msg = () => document.getElementById('aMsg');
    const go = async create => {
      const user = n.value.trim().toLowerCase();
      if (!/^[a-z0-9._]{3,20}$/.test(user) || /^\.|\.$|\.\./.test(user)) { msg().textContent = t('badName'); return; }
      if (p.value.length < 8) { msg().textContent = t('badPass'); return; }
      box.querySelectorAll('button').forEach(b => { b.disabled = true; }); msg().textContent = t('wait');
      try { await enter(user, p.value, create); location.reload(); }
      catch (e) { const k = errKey(e); msg().textContent = t(k) + (k === 'setup' || k === 'fail' ? ' [' + ((e && (e.message || e.code)) || e) + ']' : ''); box.querySelectorAll('button').forEach(b => { b.disabled = false; }); }
    };
    add('button', t('signin'), { className: 'btn', type: 'button', onclick: () => go(false) });
    add('button', t('create'), { className: 'btn ghost', type: 'button', onclick: () => go(true) });
    add('p', t('keep'), { className: 'meta' });
    add('p', '', { id: 'aMsg' });
  }

  // ---- start ----
  stampChanges();
  draw();
  window.addEventListener('langchange', () => { if (!document.getElementById('aName') || !document.getElementById('aName').value) draw(); });
  if (signedIn()) {
    sync();
    setInterval(() => { stampChanges(); if (!document.hidden && stable(snapshot()) !== last) sync(); }, 4000);
    setInterval(() => { if (!document.hidden) sync(); }, 30000);
    document.addEventListener('visibilitychange', () => { sync(); });
  }
  window.TogetherAccount = { sync, merge, snapshot, apply };
})();
