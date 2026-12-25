/* Together: groups, shared scores and shared wallpaper (Supabase). Keys live in config.js. */
(function () {
  const cfg = window.TOGETHER_CONFIG || {};
  const configured = !!(cfg.url && cfg.anonKey);
  let client = null, ready = null;
  const retry = () => { ready = null; };   // try again on the next call instead of staying broken until reload

  function load() {
    if (ready) return ready;
    ready = new Promise((resolve, reject) => {
      if (!configured) { reject(new Error('notconfigured')); return; }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
      s.onload = async () => {
        try {
          client = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'together.auth' } });
          const { data, error } = await client.auth.getSession();
          if (!data.session) {
            // A saved login that could not be refreshed (weak signal as the phone wakes) must not be replaced by a new blank one
            if (error) throw new Error('offline');
            const r = await client.auth.signInAnonymously();
            if (r.error) throw r.error;
          }
          resolve(client);
        } catch (e) { retry(); reject(e); }
      };
      s.onerror = () => { retry(); reject(new Error('offline')); };
      document.head.appendChild(s);
    });
    return ready;
  }

  async function rpc(name, args) {
    const c = await load();
    const r = await c.rpc(name, args || {});
    if (r.error) { const e = new Error(r.error.message || 'error'); throw e; }
    return r.data;
  }

  // map a server error to a translation key
  function errKey(e) {
    const m = (e && e.message) || '';
    if (m.indexOf('notconfigured') >= 0) return 'g.notSetup';
    if (m.indexOf('badnick') >= 0) return 'g.err.nick';
    if (m.indexOf('badname') >= 0) return 'g.err.name';
    if (m.indexOf('taken') >= 0) return 'g.err.taken';
    if (m.indexOf('nogroup') >= 0 || m.indexOf('notmember') >= 0) return 'g.err.nogroup';
    if (m.indexOf('toobig') >= 0) return 'g.err.big';
    if (m.indexOf('slow') >= 0) return 'chat.err.slow';
    if (m.indexOf('nocode') >= 0) return 'rec.err.no';
    if (m.indexOf('samedevice') >= 0) return 'rec.err.same';
    return 'g.err.generic';
  }

  // push this device's finished quiz days to the server (the first score of a day is kept)
  async function syncScores() {
    let days = {};
    try { days = JSON.parse(localStorage.getItem('together.days') || '{}'); } catch (e) {}
    const ks = Object.keys(days).filter(k => days[k] && days[k].done);
    if (!ks.length) return;
    await rpc('submit_scores', {
      p_days: ks.map(Number), p_right: ks.map(k => days[k].right), p_total: ks.map(k => days[k].total)
    });
  }

  // push this device's finished game results (word search, character, crossword); the first result of each counts
  async function syncGames() {
    let a = {};
    try { a = JSON.parse(localStorage.getItem('together.games') || '{}') || {}; } catch (e) {}
    const g = [], k = [], p = [];
    Object.keys(a).forEach(game => Object.keys(a[game]).forEach(key => { g.push(game); k.push(Number(key)); p.push(a[game][key]); }));
    if (!g.length) return;
    await rpc('submit_game_points', { p_games: g, p_keys: k, p_pts: p });
  }

  function streakOf(days, today) {
    const set = new Set(days || []);
    let d = set.has(today) ? today : today - 1, n = 0;
    while (set.has(d)) { n++; d--; }
    return n;
  }

  window.TogetherCloud = {
    configured,
    client: load,
    errKey,
    myGroups: () => rpc('my_groups'),
    createGroup: (name, nick) => rpc('create_group', { p_name: name, p_nick: nick }),
    joinGroup: (code, nick) => rpc('join_group', { p_code: code, p_nick: nick }),
    leaveGroup: code => rpc('leave_group', { p_code: code }),
    newCode: code => rpc('new_code', { p_code: code }),
    removeMember: (code, nick) => rpc('remove_member', { p_code: code, p_nick: nick }),
    board: code => rpc('group_board', { p_code: code }),
    setWallpaper: (code, data) => rpc('set_wallpaper', { p_code: code, p_data: data }),
    getWallpaper: code => rpc('get_wallpaper', { p_code: code }),
    sendMessage: (code, body) => rpc('send_message', { p_code: code, p_body: body }),
    messages: code => rpc('get_messages', { p_code: code }),
    renameGroup: (code, name) => rpc('rename_group', { p_code: code, p_name: name }),
    renameNick: (code, nick) => rpc('rename_nick', { p_code: code, p_nick: nick }),
    editMessage: (code, id, body) => rpc('edit_message', { p_code: code, p_id: id, p_body: body }),
    deleteMessage: (code, id) => rpc('delete_message', { p_code: code, p_id: id }),
    dmSend: (code, nick, body) => rpc('dm_send', { p_code: code, p_nick: nick, p_body: body }),
    dmGet: (code, nick) => rpc('dm_get', { p_code: code, p_nick: nick }),
    dmEdit: (id, body) => rpc('dm_edit', { p_id: id, p_body: body }),
    dmDelete: id => rpc('dm_delete', { p_id: id }),
    dmUnread: () => rpc('dm_unread'),
    makeRecovery: () => rpc('make_recovery'),
    recover: code => rpc('recover', { p_code: code }),
    syncScores,
    syncGames,
    gameBoard: code => rpc('game_board', { p_code: code }),
    submitReads: (kinds, days) => rpc('submit_reads', { p_kinds: kinds, p_days: days }),
    groupReads: code => rpc('group_reads', { p_code: code }),
    sendReminder: (code, nick, kind, day) => rpc('send_reminder', { p_code: code, p_nick: nick, p_kind: kind, p_day: day }),
    myReminders: () => rpc('my_reminders'),
    markRemindersRead: ids => rpc('mark_reminders_read', { p_ids: ids }),
    chatUnread: (codes, seen) => rpc('chat_unread', { p_codes: codes, p_seen: seen }),
    sendGreeting: (code, toNick, occasion, body) => rpc('send_greeting', { p_code: code, p_to_nick: toNick || '', p_occasion: occasion, p_body: body }),
    myGreetings: () => rpc('my_greetings'),
    addSpecialDay: (code, kind, label, month, day, year) => rpc('add_special_day', { p_code: code, p_kind: kind, p_label: label, p_month: month, p_day: day, p_year: year || null }),
    deleteSpecialDay: id => rpc('delete_special_day', { p_id: id }),
    groupSpecialDays: codes => rpc('group_special_days', { p_codes: codes }),
    streakOf
  };
})();
