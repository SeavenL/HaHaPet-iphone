/* HaHa Baby v2 - Automatic Dual-Backup Save System (100% compatible with v9.0 saves) */
window.HAHA_STORAGE = (function () {
  const SAVE_KEY = 'HaHaPet_v9_sav';
  const BAK_KEY = 'HaHaPet_v9_bak';

  let saveTimer = null;
  let pendingData = null;
  let statusResetTimer = null;

  function setStatus(state) {
    const dot = document.getElementById('save-dot');
    const badge = document.getElementById('save-badge');
    if (statusResetTimer) clearTimeout(statusResetTimer);
    if (state === 'saving') {
      if (dot) dot.classList.add('saving');
      if (badge) { badge.textContent = '自动保存中'; badge.classList.add('saving'); }
    } else if (state === 'saved') {
      if (dot) dot.classList.remove('saving');
      if (badge) { badge.textContent = '已保存'; badge.classList.remove('saving'); }
    } else if (state === 'error') {
      if (dot) dot.classList.remove('saving');
      if (badge) { badge.textContent = '待重试'; badge.classList.remove('saving'); }
    }
  }

  function defaultSave() {
    const doodle = new Array(24 * 16).fill(0);
    return {
      version: 9,
      hunger: 82,
      mood: 86,
      energy: 88,
      clean: 85,
      health: 95,
      affection: 30,
      coins: 60,
      care_points: 2,
      growth_xp: 8,
      days_together: 1,
      last_ts: Date.now(),
      sleeping: false,
      forced_rest: false,
      lamp_off: false,
      bg_mode: 0, // 0 auto, 1 day, 2 dusk, 3 night
      bgm_vol: 55,
      sfx_on: true,
      muted: false,
      sick: false,
      poop_count: 0,
      dust_count: 0,
      // Inventory
      bag_durian: 2,
      bag_choco: 2,
      bag_icecream: 2,
      bag_med: 2,
      bag_toy: 1,
      // Stats
      food_durian: 0,
      food_chocolate: 0,
      food_icecream: 0,
      game_wins: 0,
      catch_high_score: 0,
      scooter_high_score: 0,
      slide_high_score: 0,
      seesaw_high_score: 0,
      pet_count: 0,
      candle_blows: 0,
      clean_sweeps: 0,
      bath_count: 0,
      scooter_plays: 0,
      event_count: 0,
      // Wearables & ownership bitmasks
      wear_clothes: 0,
      wear_shoes: 0,
      wear_bag: 0,
      acc_equipped: 0,
      acc_unlocked: 1,
      owned_clothes: 1,
      owned_shoes: 1,
      owned_bags: 1,
      owned_props: 7, // first 3 props unlocked
      // 3x3x3 Decor
      decor_wall: 0,
      decor_rug: 0,
      decor_prop: 0,
      decor_wall_owned: 1,
      decor_rug_owned: 1,
      decor_prop_owned: 1,
      // Skills
      skill_read_xp: 0,
      skill_sport_xp: 0,
      skill_art_xp: 0,
      // Preferences & brain
      pref_food: [1, 1, 1],
      pref_scene: [0, 0, 0],
      pref_scooter: 0,
      pref_read: 0,
      pref_dress: 0,
      personality: 0,
      emotion_chain: 0,
      // Wishes, stamps, gacha, album, mail
      wish_day: 1,
      wish_done_mask: 0,
      stamp_mask: 1, // 初见哈哈
      gacha_mask: 0,
      album_mask: 0,
      mail_count: 6,
      mail_read: 0,
      mail_gift: 0,
      // Doodle frame
      doodle_saved: false,
      doodle,
      // Rolling Event Log (latest 12)
      event_log: [{ code: 16, day: 1 }]
    };
  }

  function checksum(obj) {
    const copy = Object.assign({}, obj);
    delete copy._chk;
    const str = JSON.stringify(copy);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function validate(raw) {
    try {
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (!obj || typeof obj !== 'object') return null;
      if (obj._chk && obj._chk !== checksum(obj)) return null;
      return Object.assign(defaultSave(), obj);
    } catch (e) {
      return null;
    }
  }

  function save(data) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    pendingData = null;
    try {
      setStatus('saving');
      data.last_ts = Date.now();
      const payload = Object.assign({}, data);
      payload._chk = checksum(payload);
      const s = JSON.stringify(payload);
      localStorage.setItem(SAVE_KEY, s);
      localStorage.setItem(BAK_KEY, s);
      statusResetTimer = setTimeout(function () { setStatus('saved'); }, 260);
      return true;
    } catch (e) {
      setStatus('error');
      return false;
    }
  }

  function scheduleSave(data, delayMs) {
    pendingData = data;
    setStatus('saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      if (pendingData) save(pendingData);
    }, delayMs || 150);
  }

  function flush(data) {
    if (pendingData || data) {
      return save(pendingData || data);
    }
    return false;
  }

  function load() {
    let main = validate(localStorage.getItem(SAVE_KEY));
    if (main) return { data: main, recovered: false };
    let bak = validate(localStorage.getItem(BAK_KEY));
    if (bak) {
      save(bak);
      return { data: bak, recovered: true };
    }
    return { data: defaultSave(), recovered: false, isNew: true };
  }

  function exportJson(data) {
    const payload = Object.assign({}, data);
    payload._chk = checksum(payload);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const d = new Date();
    const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    a.download = 'HaHaBaby_v2_backup_' + stamp + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  function importJson(file, cb) {
    const reader = new FileReader();
    reader.onload = function () {
      const parsed = validate(reader.result);
      if (parsed) {
        save(parsed);
        cb(true, parsed);
      } else {
        cb(false, null);
      }
    };
    reader.onerror = function () { cb(false, null); };
    reader.readAsText(file);
  }

  function resetAll() {
    const fresh = defaultSave();
    save(fresh);
    return fresh;
  }

  return { defaultSave, save, scheduleSave, flush, load, exportJson, importJson, resetAll };
})();
