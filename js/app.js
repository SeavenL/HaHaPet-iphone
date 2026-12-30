/* HaHa Baby v3 - Apple HIG Thumb-Friendly iPhone PWA Game Loop */
(function () {
  const D = window.HAHA_DATA;
  const A = window.HAHA_AUDIO;
  const S = window.HAHA_STORAGE;
  const M = window.HAHA_MIC;
  const R = window.HAHA_RENDER;

  const topCanvas = document.getElementById('top-canvas');
  const botScreen = document.getElementById('bot-screen');
  const toastEl = document.getElementById('ui-toast');
  const mutePill = document.getElementById('mute-pill');
  const hingeStatus = document.getElementById('hinge-status');
  const importFile = document.getElementById('import-file');
  const safariTip = document.getElementById('safari-tip');
  const safariTipClose = document.getElementById('safari-tip-close');

  const dockHome = document.getElementById('dock-home');
  const dockPark = document.getElementById('dock-park');
  const dockShop = document.getElementById('dock-shop');
  const dockLamp = document.getElementById('dock-lamp');
  const dockLampIco = document.getElementById('dock-lamp-ico');
  const dockLampLabel = document.getElementById('dock-lamp-label');

  const loaded = S.load();
  const save = loaded.data;

  const st = {
    save,
    ui_mode: 'title',
    scene: 0, // 0 home, 1 park, 2 shop
    frame: 0,
    tod: 0,
    weather: 0,
    weather_timer: 900,
    pet_x: 108,
    pet_dir: 1,
    pet_jump_y: 0,
    pet_jump_vy: 0,
    blink_timer: 0,
    squash_frames: 0,
    squash_sx: 1,
    squash_sy: 1,
    action: null,
    action_timer: 0,
    action_max: 60,
    eat_food: 0,
    eat_style: 0,
    feed_heat: 0, // 0..100, blow to cool hot snacks!
    home_act: 0,
    furn_hl: -1,
    furn_hl_timer: 0,
    visitor: 0,
    visitor_x: 240,
    family_timer: 0,
    park_act: 0,
    prop_anim_id: 0,
    prop_anim_timer: 0,
    shop_tab: 0,
    shop_drop_cat: 0,
    shop_drop_idx: 0,
    shop_drop_y: 44,
    shop_drop_vy: 0,
    shop_drop_timer: 0,
    shop_receipt_timer: 0,
    wardrobe_tab: 0,
    decor_tab: 0,
    growth_tab: 0,
    album_tab: 0,
    album_preview: -1,
    mail_cursor: 0,
    doodle_color: 2,
    doodle_eraser: false,
    gacha_anim: 0,
    gacha_stage: 0,
    gacha_last_name: '',
    candle_stage: 0,
    brush_active: false,
    brush_x: 110,
    brush_y: 128,
    scrub_progress: 0,
    kinder_act: 0,
    kinder_score: 0,
    kinder_best: 0,
    kinder_block_x: 60,
    kinder_block_dir: 2,
    kinder_tower_h: 1,
    kinder_beat_x: 50,
    kinder_beat_dir: 3,
    slide: { phase: 'climb', climb: 0, lane: 1, score: 0, combo: 0, time: 1500, items: [], spawn: 22 },
    seesaw: { angle: 0, target: 0, beat: 128, dir: 3, score: 0, combo: 0, time: 1500, feedback: '', fbTimer: 0 },
    scooter: { y: 0, vy: 0, score: 0, time: 1800, obs: [], coins: [] },
    catchGame: { x: 110, score: 0, time: 1500, items: [], spawn: 20 },
    rps: { p: -1, c: -1, anim: 0, msg: '选一个出拳吧！' },
    dice: { p: 0, c: 0, anim: 0, msg: '摇一摇骰子比大小！' },
    particles: [],
    bubble_text: '',
    bubble_timer: 0,
    hasUnreadMail: false,
    mic_level: 0
  };

  let toastTimer = null;
  let decayAcc = 0;
  let holdBlowTimer = null;

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function showToast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.add('hidden');
    }, ms || 2200);
  }

  function say(text, frames) {
    st.bubble_text = text;
    st.bubble_timer = frames || 150;
  }

  function autoSave(immediate) {
    if (immediate) S.save(save);
    else S.scheduleSave(save, 150);
    updateHinge();
    syncDock();
  }

  function logEvent(code) {
    save.event_log = save.event_log || [];
    save.event_log.unshift({ code, day: save.days_together || 1 });
    if (save.event_log.length > 12) save.event_log.length = 12;
  }

  function burst(x, y, kind, count, color) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 0.8 + Math.random() * 1.8;
      st.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 32 + Math.floor(Math.random() * 22),
        kind, color
      });
    }
    if (st.particles.length > 64) st.particles.splice(0, st.particles.length - 64);
  }

  function bounce(mode) {
    st.squash_frames = 18;
    st.pet_jump_vy = mode === 'big' ? 4.4 : 2.8;
  }

  function updateHinge() {
    const evo = D.EVO_STAGES[D.getEvoStage(save)].name;
    hingeStatus.textContent = '第' + (save.days_together || 1) + '天 · ' + evo;
  }

  function syncDock() {
    dockHome.classList.toggle('active', st.scene === 0 && st.ui_mode !== 'park' && st.ui_mode !== 'shop');
    dockPark.classList.toggle('active', st.scene === 1 || st.ui_mode === 'park' || st.ui_mode === 'kinder' || st.ui_mode === 'slide' || st.ui_mode === 'seesaw' || st.ui_mode === 'scooter' || st.ui_mode === 'catch' || st.ui_mode === 'rps' || st.ui_mode === 'dice');
    dockShop.classList.toggle('active', st.scene === 2 || st.ui_mode === 'shop');
    if (save.lamp_off) {
      dockLampIco.textContent = '💡';
      dockLampLabel.textContent = '开灯';
      dockLamp.classList.add('lamp-on');
    } else {
      dockLampIco.textContent = '🌙';
      dockLampLabel.textContent = '关灯';
      dockLamp.classList.remove('lamp-on');
    }
  }

  function syncUnreadMail() {
    let unread = false;
    for (let i = 0; i < (save.mail_count || 6); i++) {
      if (!((save.mail_read >> i) & 1)) { unread = true; break; }
    }
    st.hasUnreadMail = unread;
  }

  function syncTod() {
    if (save.bg_mode === 1) st.tod = 0;
    else if (save.bg_mode === 2) st.tod = 1;
    else if (save.bg_mode === 3) st.tod = 2;
    else {
      const hr = new Date().getHours();
      st.tod = (hr >= 6 && hr < 17) ? 0 : ((hr >= 17 && hr < 20) ? 1 : 2);
    }
  }

  function syncMusic() {
    if (st.ui_mode === 'bye') return;
    if (save.sleeping) A.playMusic('sleep');
    else if (st.scene === 1 || st.ui_mode === 'slide' || st.ui_mode === 'seesaw' || st.ui_mode === 'scooter' || st.ui_mode === 'catch' || st.ui_mode === 'kinder') A.playMusic('park');
    else if (st.scene === 2) A.playMusic('shop');
    else A.playMusic('home');
  }

  function stopHoldBlow() {
    if (holdBlowTimer) {
      clearInterval(holdBlowTimer);
      holdBlowTimer = null;
    }
    const b = document.querySelector('.hold-blow-btn');
    if (b) b.classList.remove('blowing');
  }

  function updateMicMeter(lv) {
    st.mic_level = lv;
    const bar = document.getElementById('mic-level-fill');
    if (bar) bar.style.width = clamp(lv, 0, 100) + '%';
  }

  function go(mode, keepScene) {
    A.unlock();
    A.playSfx('click');
    A.haptic(10);
    stopHoldBlow();
    if (mode !== 'candle' && mode !== 'bath' && mode !== 'feed') {
      M.stop(); updateMicMeter(0);
    } else if (mode !== st.ui_mode) {
      M.stop(); updateMicMeter(0);
    }
    st.ui_mode = mode;
    if (!keepScene) {
      if (mode === 'park' || mode === 'kinder') st.scene = 1;
      else if (mode === 'shop') st.scene = 2;
      else if (['main', 'feed', 'clean', 'bath', 'wardrobe', 'decor', 'props', 'family', 'mailbox', 'bag'].indexOf(mode) >= 0) st.scene = 0;
    }
    syncDock();
    syncMusic();
    renderUI();
  }

  function addGrowthXp(xp) {
    const before = D.getEvoStage(save);
    save.growth_xp = Math.min(300, (save.growth_xp || 0) + xp);
    const after = D.getEvoStage(save);
    if (after > before) {
      save.coins += 20;
      burst(st.pet_x, 108, 'star', 14, '#FFD166');
      A.playSfx('win');
      showToast('哇！哈哈进化成「' + D.EVO_STAGES[after].name + '」啦！+20币', 3200);
    }
    checkStamps();
  }

  function addSkillXp(which, xp) {
    const key = which === 0 ? 'skill_read_xp' : (which === 1 ? 'skill_sport_xp' : 'skill_art_xp');
    const oldLv = D.getSkillLevel(save[key]);
    save[key] = Math.min(49, (save[key] || 0) + xp);
    const newLv = D.getSkillLevel(save[key]);
    addGrowthXp(xp);
    if (newLv > oldLv) {
      save.coins += 10;
      A.playSfx('wake');
      const nm = which === 0 ? '阅读' : (which === 1 ? '运动' : '艺术');
      showToast(nm + '技能升到 Lv.' + newLv + '！+10币');
    }
  }

  function unlockAlbum(bit) {
    if (!(save.album_mask & (1 << bit))) {
      save.album_mask |= (1 << bit);
      showToast('拍立得解锁：' + D.ALBUM_ITEMS[bit].name + ' 📸');
    }
  }

  function unlockStamp(idx) {
    if (!(save.stamp_mask & (1 << idx))) {
      save.stamp_mask |= (1 << idx);
      save.coins += 5;
      showToast('获得印章「' + D.STAMPS[idx].name + '」+5币');
    }
  }

  function checkStamps() {
    unlockStamp(0);
    if ((save.food_durian + save.food_chocolate + save.food_icecream) >= 5) unlockStamp(1);
    if (save.scooter_plays >= 2) unlockStamp(2);
    if (save.clean_sweeps >= 2) unlockStamp(3);
    if (save.bath_count >= 2) unlockStamp(4);
    if (save.candle_blows >= 1) unlockStamp(5);
    if (save.album_mask & (1 << 2)) unlockStamp(6);
    if (save.skill_art_xp >= 10) unlockStamp(7);
    if (save.gacha_mask !== 0) unlockStamp(8);
    if (D.getSkillLevel(save.skill_read_xp) >= 5) unlockStamp(9);
    if (save.decor_wall || save.decor_rug || save.decor_prop) unlockStamp(10);
    if (save.coins >= 100) { unlockStamp(11); unlockAlbum(3); }
  }

  function completeWish(idx) {
    const bit = 1 << idx;
    if (save.wish_done_mask & bit) return;
    save.wish_done_mask |= bit;
    save.coins += 12;
    save.mood = clamp(save.mood + 10, 0, 100);
    save.affection = clamp(save.affection + 5, 0, 100);
    burst(st.pet_x, 106, 'star', 10, '#FFE066');
    A.playSfx('register');
    showToast('每日愿望达成！+12 金币 ✨');
  }

  function weatherLabel() {
    return ['☀️ 晴天暖阳', '❄️ 轻盈雪花', '🌈 幸运彩虹', '🌧️ 温柔细雨'][st.weather || 0];
  }

  function nextWishText() {
    for (let i = 0; i < D.WISHES.length; i++) {
      if (!((save.wish_done_mask >> i) & 1)) return D.WISHES[i];
    }
    return '今日愿望全达成!';
  }

  function smartLine() {
    if (save.sick) return D.SMART_LINES[15];
    if (save.hunger < 30) return D.SMART_LINES[4];
    if (save.energy < 25 || save.sleeping) return D.SMART_LINES[9];
    if (save.clean < 35 || save.poop_count > 0) return D.SMART_LINES[12];
    if (st.weather === 3) return D.SMART_LINES[16];
    if (st.weather === 1) return D.SMART_LINES[17];
    if (st.weather === 2) return D.SMART_LINES[18];
    return D.SMART_LINES[(Math.floor(st.frame / 240) + (save.days_together || 1)) % D.SMART_LINES.length];
  }

  function applyOfflineDecay() {
    const dt = Math.min(86400, Math.max(0, Math.floor((Date.now() - (save.last_ts || Date.now())) / 1000)));
    const hrs = Math.floor(dt / 3600);
    if (hrs > 0) {
      save.hunger = clamp(save.hunger - hrs * 3, 20, 100);
      save.clean = clamp(save.clean - hrs * 2, 25, 100);
      save.energy = clamp(save.energy + (save.sleeping ? hrs * 8 : -hrs * 2), 20, 100);
      if (hrs >= 6 && save.mail_count < 12) save.mail_count++;
      save.days_together = (save.days_together || 1) + Math.floor(hrs / 24);
    }
    syncUnreadMail();
  }

  // Save canvas PNG directly to iPhone Photos (via Web Share API when supported)
  function shareOrDownloadCanvas(canvas, filename, title) {
    canvas.toBlob(function (blob) {
      if (!blob) { showToast('图片导出失败，请重试~'); return; }
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: title || '哈哈宝贝纪念' })
          .then(function () { showToast('已打开保存/分享面板 📸'); })
          .catch(function () {});
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 300);
      showToast('已下载 PNG 图片，长按可存入相册 📸');
    }, 'image/png');
  }

  // Core Actions
  function coolFoodStep() {
    if (st.feed_heat <= 0) {
      st.feed_heat = 60;
    }
    st.feed_heat = Math.max(0, st.feed_heat - 20);
    A.playSfx('blow');
    burst(173, 126, 'bubble', 4, '#E0F7FA');
    if (st.feed_heat === 0) {
      save.mood = clamp(save.mood + 6, 0, 100);
      save.affection = clamp(save.affection + 2, 0, 100);
      M.stop(); updateMicMeter(0);
      say('呼~ 吹凉啦，刚好入口!');
      showToast('美食吹凉啦！麦克风已自动关闭 😋');
      autoSave();
    }
    renderUI();
  }

  function feed(foodIdx) {
    if (save.sleeping) { A.playSfx('soft_err'); showToast('哈哈正在睡觉呢，先叫醒她吧~'); return; }
    const keys = ['bag_durian', 'bag_choco', 'bag_icecream'];
    if ((save[keys[foodIdx]] || 0) <= 0) {
      A.playSfx('soft_err');
      showToast('库存不足啦，点底栏「超市」去买吧~');
      return;
    }
    save[keys[foodIdx]]--;
    save.pref_food[foodIdx] = (save.pref_food[foodIdx] || 0) + 1;
    st.action = 'eat';
    st.eat_food = foodIdx;
    st.feed_heat = foodIdx === 2 ? 0 : 60; // Durian & Choco steam slightly so kids can blow to cool!
    st.action_max = st.eat_style === 0 ? 110 : 65;
    st.action_timer = st.action_max;
    const hGain = foodIdx === 0 ? 22 : 16;
    const mGain = foodIdx === 1 ? 16 : 12;
    save.hunger = clamp(save.hunger + hGain, 0, 100);
    save.mood = clamp(save.mood + mGain, 0, 100);
    save.affection = clamp(save.affection + 3, 0, 100);
    if (foodIdx === 0) { save.food_durian++; unlockAlbum(0); logEvent(1); A.playVoice('eat_durian'); }
    else if (foodIdx === 1) { save.food_chocolate++; logEvent(2); A.playVoice('eat_choco'); }
    else { save.food_icecream++; logEvent(3); A.playVoice('eat_icecream'); }
    A.playSfx('eat');
    bounce('small');
    burst(st.pet_x, 120, 'heart', 6, '#FF7BA3');
    say(st.eat_style === 0 ? '慢慢吃真香呀~' : '啊呜一大口！');
    completeWish(0);
    addGrowthXp(3);
    autoSave(true);
    renderUI();
  }

  function doScrub(tx, ty) {
    if (st.ui_mode !== 'clean' && st.ui_mode !== 'bath') return;
    st.brush_active = true;
    st.brush_x = tx;
    st.brush_y = ty;
    st.scrub_progress = Math.min(100, st.scrub_progress + 3.5);
    const bar = document.getElementById('scrub-progress-fill');
    if (bar) bar.style.width = st.scrub_progress + '%';
    const pct = document.getElementById('scrub-pct-label');
    if (pct) pct.textContent = Math.round(st.scrub_progress) + '%';
    if (st.frame % 6 === 0) {
      burst(tx, ty, st.ui_mode === 'bath' ? 'bubble' : 'star', 2, '#9BF6FF');
      A.playSfx('bubble');
    }
    if (st.scrub_progress >= 100) {
      st.scrub_progress = 0;
      if (st.ui_mode === 'clean') {
        save.poop_count = 0;
        save.dust_count = 0;
        save.clean = clamp(save.clean + 25, 0, 100);
        save.clean_sweeps = (save.clean_sweeps || 0) + 1;
        save.coins += 4;
        logEvent(5);
        A.playVoice('clean_sparkle');
        showToast('擦得亮晶晶！+4 金币 ✨');
      } else {
        save.clean = clamp(save.clean + 30, 0, 100);
        save.mood = clamp(save.mood + 12, 0, 100);
        save.bath_count = (save.bath_count || 0) + 1;
        save.coins += 5;
        M.stop(); updateMicMeter(0);
        logEvent(4);
        A.playVoice('bath');
        showToast('泡泡澡洗香香！+5 金币 🫧');
      }
      completeWish(2);
      addGrowthXp(4);
      burst(st.pet_x, 120, 'star', 10, '#FFE066');
      autoSave(true);
      renderUI();
    }
  }

  function toggleLamp() {
    save.lamp_off = !save.lamp_off;
    A.playSfx('lamp');
    A.haptic(10);
    showToast(save.lamp_off ? '已关上小台灯 🌙' : '已打开暖黄台灯 💡');
    autoSave(true);
    syncDock();
  }

  function toggleSleep() {
    save.sleeping = !save.sleeping;
    if (save.sleeping) {
      save.lamp_off = true;
      logEvent(14);
      A.playVoice('sleep_snore');
      say('呼噜呼噜，做甜美梦~');
      showToast('哈哈盖好粉色小被子睡觉啦 🌙');
    } else {
      save.lamp_off = false;
      A.playVoice('good_morning');
      say('早上好呀！抱抱~');
      showToast('哈哈睡饱起床啦！');
    }
    syncMusic();
    autoSave(true);
    renderUI();
  }

  function buyItem(cat, idx) {
    const item = D.ITEMS[cat][idx];
    const owned = D.itemOwned(save, cat, idx);
    if (cat !== 0 && owned) {
      if (cat === 1) save.wear_clothes = idx;
      else if (cat === 2) save.wear_shoes = idx;
      else if (cat === 3) save.wear_bag = idx;
      else if (cat === 4) save.acc_equipped = idx + 1;
      else if (cat === 5) { st.prop_anim_id = idx; st.prop_anim_timer = 150; }
      A.playVoice('dress_up');
      A.playSfx('click');
      showToast('已拥有，直接换上啦！');
      autoSave();
      renderUI();
      return;
    }
    if (save.coins < item.price) {
      A.playSfx('soft_err');
      showToast('金币还差一点，去游乐园玩吧~');
      return;
    }
    save.coins -= item.price;
    if (cat === 0) {
      if (idx === 5) { save.bag_durian++; save.bag_choco++; save.bag_icecream++; }
      else save[item.key] = (save[item.key] || 0) + 1;
    } else if (cat === 1) { save.owned_clothes |= (1 << idx); save.wear_clothes = idx; }
    else if (cat === 2) { save.owned_shoes |= (1 << idx); save.wear_shoes = idx; }
    else if (cat === 3) { save.owned_bags |= (1 << idx); save.wear_bag = idx; }
    else if (cat === 4) { save.acc_unlocked |= (1 << (idx + 1)); save.acc_equipped = idx + 1; }
    else if (cat === 5) { save.owned_props |= (1 << idx); }

    st.shop_drop_cat = cat;
    st.shop_drop_idx = idx;
    st.shop_drop_y = 48;
    st.shop_drop_vy = 0;
    st.shop_drop_timer = 90;
    st.shop_receipt_timer = 110;
    logEvent(11);
    addGrowthXp(2);
    A.playSfx('register');
    A.playVoice('shop_buy');
    burst(148, 118, 'star', 8, '#FFD166');
    showToast('叮咚！「' + item.name + '」落进购物车啦！');
    autoSave(true);
    renderUI();
  }

  function spinGacha() {
    if (save.coins < 10) {
      A.playSfx('soft_err');
      showToast('扭蛋一次需要 10 金币哦~');
      return;
    }
    save.coins -= 10;
    st.gacha_anim = 110;
    st.gacha_stage = 0;
    go('gacha');
    A.playSfx('coin');
    setTimeout(function () {
      const idx = Math.floor(Math.random() * D.GACHA_PRIZES.length);
      st.gacha_last_name = D.GACHA_PRIZES[idx];
      st.gacha_stage = 3;
      save.gacha_mask |= (1 << (idx % 6));
      if (idx === 0) save.bag_durian += 2;
      else if (idx === 1) save.bag_choco += 2;
      else if (idx === 2) save.bag_icecream += 2;
      else if (idx === 3) save.owned_clothes |= (1 << 2);
      else if (idx === 4) save.owned_clothes |= (1 << 4);
      else if (idx === 5) save.owned_clothes |= (1 << 5);
      else if (idx === 6) save.owned_bags |= (1 << 3);
      else save.decor_wall_owned |= (1 << 2);
      unlockAlbum(4);
      logEvent(12);
      addGrowthXp(3);
      A.playSfx('win');
      A.playVoice('gift');
      burst(128, 110, 'star', 14, '#FFD166');
      autoSave(true);
      renderUI();
    }, 1100);
  }

  function familyAct(kind) {
    st.family_timer = 180;
    bounce('big');
    if (kind === 0) {
      save.mood = clamp(save.mood + 14, 0, 100);
      logEvent(6);
      A.playVoice('ball_play');
      burst(110, 118, 'star', 8, '#FFD166');
      say('爸爸妈妈一起拍球咯！');
    } else if (kind === 1) {
      save.hunger = clamp(save.hunger + 15, 0, 100);
      save.mood = clamp(save.mood + 15, 0, 100);
      logEvent(7);
      A.playVoice('eat_fav');
      burst(110, 118, 'heart', 8, '#FF7BA3');
      say('全家一起吃甜点好幸福！');
    } else if (kind === 2) {
      unlockAlbum(2);
      logEvent(8);
      A.playVoice('mom_visit');
      burst(110, 100, 'heart', 12, '#FF7BA3');
      showToast('咔嚓！全家福已存入拍立得相册 📸');
    } else {
      save.coins += 15;
      logEvent(9);
      A.playVoice('dad_visit');
      A.playSfx('register');
      showToast('收到爸妈的零花钱 +15 金币 💰');
    }
    addGrowthXp(3);
    autoSave(true);
    renderUI();
  }

  function blowCandleStep() {
    if (st.candle_stage >= 3) return;
    st.candle_stage++;
    A.playSfx('blow');
    burst(128, 66, 'bubble', 6, '#FFF');
    if (st.candle_stage >= 3) {
      save.candle_blows = (save.candle_blows || 0) + 1;
      save.coins += 18;
      save.mood = 100;
      unlockAlbum(6);
      logEvent(10);
      addGrowthXp(5);
      A.playSfx('win');
      A.playVoice('win');
      burst(128, 66, 'star', 18, '#FFD166');
      showToast('蜡烛吹灭啦！愿望实现 +18 金币 🎉');
      M.stop();
      stopHoldBlow();
      autoSave(true);
    }
    renderUI();
  }

  function furnInteract(id) {
    st.furn_hl = id;
    st.furn_hl_timer = 50;
    A.playSfx('click');
    A.haptic(8);
    if (id === 0) {
      st.home_act = 1;
      addSkillXp(0, 3);
      save.pref_read++;
      A.playVoice('study');
      burst(24, 68, 'star', 5, '#FFD166');
      say('哈哈最爱翻绘本啦！');
      showToast('翻看绘本 · 阅读技能 +3 XP 📚');
    } else if (id === 1) {
      st.home_act = 3;
      save.mood = clamp(save.mood + 6, 0, 100);
      burst(222, 86, 'note', 4, '#FF7BA3');
      say('动画片好好看呀！');
    } else if (id === 2) {
      toggleLamp();
      return;
    } else if (id === 3) {
      burst(122, 36, 'heart', 8, '#FF7BA3');
      familyAct(2);
      return;
    } else if (id === 4) {
      go('feed'); return;
    } else if (id === 5) {
      go('doodle'); return;
    } else if (id === 6) {
      go('mailbox'); return;
    }
    autoSave();
    renderUI();
  }

  function startSlide() {
    st.slide = { phase: 'climb', climb: 0, lane: 1, score: 0, combo: 0, time: 1500, items: [], spawn: 20 };
    A.playVoice('park_slide');
    A.playSfx('click');
    go('slide');
  }

  function slideClimbStep() {
    const sg = st.slide;
    if (st.ui_mode !== 'slide' || sg.phase !== 'climb') return;
    sg.climb = Math.min(100, sg.climb + 20);
    A.playSfx('click');
    A.haptic(8);
    burst(128, 130 - sg.climb * 0.85, 'star', 3, '#FFE066');
    if (sg.climb >= 100) {
      sg.phase = 'glide';
      sg.time = 1500;
      sg.spawn = 16;
      sg.items = [];
      A.playSfx('win');
      say('咻——滑滑梯出发咯！');
      renderUI();
    }
  }

  function slideMoveLane(dir) {
    const sg = st.slide;
    if (st.ui_mode !== 'slide' || sg.phase !== 'glide') return;
    sg.lane = clamp(sg.lane + dir, 0, 2);
    A.playSfx('click');
    A.haptic(6);
  }

  function startSeesaw() {
    st.seesaw = { angle: -0.18, target: -0.18, beat: 46, dir: 3.1, score: 0, combo: 0, time: 1500, feedback: '看准金黄区按下！', fbTimer: 90 };
    A.playVoice('park_seesaw');
    A.playSfx('click');
    go('seesaw');
  }

  function seesawPress() {
    const ss = st.seesaw;
    if (st.ui_mode !== 'seesaw') return;
    const dist = Math.abs(ss.beat - 128);
    ss.target = ss.target < 0 ? 0.24 : -0.24;
    if (dist <= 15) {
      ss.combo++;
      const pts = 20 + Math.min(30, ss.combo * 4);
      ss.score += pts;
      save.coins += 2;
      save.mood = clamp(save.mood + 2, 0, 100);
      save.affection = clamp(save.affection + 1, 0, 100);
      ss.feedback = '✨ 完美连击 +' + pts + ' (+2币)';
      ss.fbTimer = 46;
      burst(ss.target < 0 ? 64 : 192, 86, 'heart', 6, '#FF7BA3');
      burst(128, 70, 'star', 5, '#FFD166');
      A.playSfx('win');
      A.haptic(14);
    } else if (dist <= 36) {
      ss.combo++;
      ss.score += 12;
      save.coins += 1;
      save.mood = clamp(save.mood + 1, 0, 100);
      ss.feedback = '🎵 好棒！+12 (+1币)';
      ss.fbTimer = 40;
      burst(ss.target < 0 ? 64 : 192, 92, 'note', 4, '#FFE066');
      A.playSfx('coin');
      A.haptic(8);
    } else {
      ss.combo = 0;
      ss.score += 4;
      ss.feedback = '加油，再踩准一点~';
      ss.fbTimer = 36;
      A.playSfx('pet');
    }
    const scEl = document.getElementById('seesaw-score-val');
    if (scEl) scEl.textContent = ss.score;
    const cbEl = document.getElementById('seesaw-combo-val');
    if (cbEl) cbEl.textContent = ss.combo;
  }

  function startScooter() {
    st.scooter = { y: 0, vy: 0, score: 0, time: 1800, obs: [{ x: 260 }], coins: [{ x: 180, y: 128, taken: false }] };
    save.scooter_plays = (save.scooter_plays || 0) + 1;
    unlockAlbum(1);
    completeWish(1);
    logEvent(13);
    A.playVoice('scooter');
    autoSave();
    go('scooter');
  }

  function startCatch() {
    st.catchGame = { x: 128, score: 0, time: 1500, items: [], spawn: 20 };
    go('catch');
  }

  function kinderAction() {
    if (st.kinder_act === 1) {
      const diff = Math.abs(st.kinder_block_x - 110);
      const gain = diff <= 14 ? 3 : (diff <= 30 ? 2 : 1);
      st.kinder_score += gain * 10;
      st.kinder_tower_h = (st.kinder_tower_h % 6) + 1;
      addSkillXp(2, gain);
      burst(110, 120, 'star', 5 + gain, '#FFD166');
      A.playSfx(gain >= 2 ? 'win' : 'click');
    } else if (st.kinder_act === 2 || st.kinder_act === 3) {
      const diff = Math.abs(st.kinder_beat_x - 128);
      const gain = diff <= 20 ? 3 : (diff <= 42 ? 2 : 1);
      st.kinder_score += gain * 10;
      if (gain === 3) save.coins += 2;
      addSkillXp(1, gain);
      burst(128, 110, 'note', 5, '#FF7BA3');
      A.playSfx(gain >= 2 ? 'win' : 'pet');
    } else if (st.kinder_act === 4) {
      st.kinder_score += 15;
      save.affection = clamp(save.affection + 3, 0, 100);
      save.mood = clamp(save.mood + 5, 0, 100);
      burst(128, 120, 'heart', 6, '#FF7BA3');
      A.playSfx('eat');
    }
    if (st.kinder_score > st.kinder_best) st.kinder_best = st.kinder_score;
    bounce('small');
    logEvent(17);
    autoSave();
    renderUI();
  }

  // Direct Top-Screen Touch Handling (scaled cleanly to 256x192 logical space)
  function canvasPos(ev) {
    const rect = topCanvas.getBoundingClientRect();
    const p = ev.touches ? ev.touches[0] : ev;
    return {
      x: Math.round(((p.clientX - rect.left) / rect.width) * 256),
      y: Math.round(((p.clientY - rect.top) / rect.height) * 192)
    };
  }

  let pointerDown = false;
  topCanvas.addEventListener('pointerdown', function (ev) {
    A.unlock();
    pointerDown = true;
    const pt = canvasPos(ev);
    if (st.ui_mode === 'clean' || st.ui_mode === 'bath') { doScrub(pt.x, pt.y); return; }
    if (st.ui_mode === 'slide') {
      if (st.slide.phase === 'climb') slideClimbStep();
      else st.slide.lane = pt.x < 96 ? 0 : (pt.x > 160 ? 2 : 1);
      return;
    }
    if (st.ui_mode === 'seesaw') { seesawPress(); return; }
    if (st.ui_mode === 'slide' && st.slide.phase === 'glide') {
      const sg = st.slide;
      sg.time--;
      if (--sg.spawn <= 0) {
        sg.spawn = Math.max(16, 30 - Math.floor((1500 - sg.time) / 220));
        const r = Math.random();
        const kind = r < 0.22 ? 'obs' : (r < 0.50 ? 'star' : (r < 0.78 ? 'coin' : 'flower'));
        sg.items.push({ lane: Math.floor(Math.random() * 3), y: 12, vy: 2.3 + Math.random() * 0.9, kind });
      }
      const laneX = [74, 128, 182];
      for (let i = sg.items.length - 1; i >= 0; i--) {
        const it = sg.items[i];
        it.y += it.vy;
        if (it.lane === sg.lane && Math.abs(it.y - 144) < 20) {
          if (it.kind === 'obs') {
            sg.combo = 0;
            sg.score = Math.max(0, sg.score - 5);
            A.playSfx('soft_err');
            burst(laneX[it.lane], it.y, 'steam', 3, '#FFF');
          } else {
            sg.combo++;
            const gain = it.kind === 'star' ? 12 : (it.kind === 'flower' ? 10 : 8);
            sg.score += gain + Math.min(20, sg.combo * 2);
            if (it.kind === 'coin') save.coins += 2;
            else save.coins += 1;
            burst(laneX[it.lane], it.y, it.kind === 'flower' ? 'heart' : 'star', 5, '#FFD166');
            A.playSfx('coin');
          }
          const scEl = document.getElementById('slide-score-val');
          if (scEl) scEl.textContent = sg.score;
          const cbEl = document.getElementById('slide-combo-val');
          if (cbEl) cbEl.textContent = sg.combo;
          sg.items.splice(i, 1);
        } else if (it.y > 196) {
          sg.items.splice(i, 1);
        }
      }
      if (sg.time <= 0) {
        if (sg.score > (save.slide_high_score || 0)) save.slide_high_score = sg.score;
        save.mood = clamp(save.mood + 12, 0, 100);
        addSkillXp(1, 5);
        A.playSfx('win');
        showToast('滑滑梯结算！得分 ' + sg.score + ' · 运动技能 +5 XP 🎉');
        autoSave(true); go('park');
      }
    }

    if (st.ui_mode === 'seesaw') {
      const ss = st.seesaw;
      ss.time--;
      ss.angle += (ss.target - ss.angle) * 0.14;
      ss.beat += ss.dir;
      if (ss.beat >= 216) { ss.beat = 216; ss.dir = -Math.abs(ss.dir); }
      if (ss.beat <= 40) { ss.beat = 40; ss.dir = Math.abs(ss.dir); }
      if (ss.fbTimer > 0) {
        ss.fbTimer--;
        if (ss.fbTimer === 0) ss.feedback = '';
      }
      if (ss.time <= 0) {
        if (ss.score > (save.seesaw_high_score || 0)) save.seesaw_high_score = ss.score;
        save.mood = clamp(save.mood + 12, 0, 100);
        save.affection = clamp(save.affection + 5, 0, 100);
        addGrowthXp(5);
        A.playSfx('win');
        showToast('跷跷板结算！得分 ' + ss.score + ' · 亲密度 +5 🎉');
        autoSave(true); go('park');
      }
    }

    if (st.ui_mode === 'scooter') { if (st.scooter.y <= 2) st.scooter.vy = 5.4; A.playSfx('click'); return; }
    if (st.ui_mode === 'catch') { st.catchGame.x = clamp(pt.x, 24, 232); return; }
    if (st.ui_mode === 'candle') { blowCandleStep(); return; }
    if (st.ui_mode === 'main') {
      // Check pet tap first if close to HaHa center
      if (Math.abs(pt.x - st.pet_x) < 26 && Math.abs(pt.y - 134) < 34) {
        save.pet_count = (save.pet_count || 0) + 1;
        save.mood = clamp(save.mood + 5, 0, 100);
        save.affection = clamp(save.affection + 2, 0, 100);
        if (save.pet_count >= 10) unlockAlbum(7);
        bounce('small');
        burst(st.pet_x, 106, 'heart', 6, '#FF7BA3');
        A.playSfx('pet');
        A.haptic(10);
        if (save.pet_count % 2 === 1) A.playVoice('pet');
        say('摸摸头好舒服呀嘻嘻~');
        addGrowthXp(1);
        autoSave();
        return;
      }
      // Check all 7 clickable furniture hit-boxes directly on top screen!
      for (const f of D.FURNITURE) {
        if (pt.x >= f.x && pt.x <= f.x + f.w && pt.y >= f.y && pt.y <= f.y + f.h) {
          furnInteract(f.id);
          return;
        }
      }
    }
  });

  topCanvas.addEventListener('pointermove', function (ev) {
    if (!pointerDown) return;
    const pt = canvasPos(ev);
    if (st.ui_mode === 'clean' || st.ui_mode === 'bath') doScrub(pt.x, pt.y);
    else if (st.ui_mode === 'catch') st.catchGame.x = clamp(pt.x, 24, 232);
  });

  window.addEventListener('pointerup', function () {
    pointerDown = false;
    st.brush_active = false;
    stopHoldBlow();
  });

  // Doodle Canvas Wiring
  function setupDoodleCanvas() {
    const dc = document.getElementById('doodle-canvas');
    if (!dc) return;
    const dctx = dc.getContext('2d');
    const drawAll = function () {
      dctx.fillStyle = '#FFFCF6';
      dctx.fillRect(0, 0, 24, 16);
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 24; x++) {
          const v = save.doodle[y * 24 + x] || 0;
          if (v > 0) {
            dctx.fillStyle = D.DOODLE_PAL[v];
            dctx.fillRect(x, y, 1, 1);
          }
        }
      }
    };
    drawAll();
    let painting = false;
    const paintAt = function (ev) {
      const r = dc.getBoundingClientRect();
      const gx = Math.floor(((ev.clientX - r.left) / r.width) * 24);
      const gy = Math.floor(((ev.clientY - r.top) / r.height) * 16);
      if (gx >= 0 && gx < 24 && gy >= 0 && gy < 16) {
        save.doodle[gy * 24 + gx] = st.doodle_eraser ? 0 : st.doodle_color;
        drawAll();
        autoSave();
      }
    };
    dc.onpointerdown = function (ev) { painting = true; paintAt(ev); };
    dc.onpointermove = function (ev) { if (painting) paintAt(ev); };
    dc.onpointerup = function () { painting = false; };
    dc.onpointercancel = function () { painting = false; };
  }

  // Reusable Blow Control Panel HTML (iOS de-noised mic + zero-permission hold button)
  function blowPanelHtml(contextLabel, micBtnId, holdBtnId) {
    return '<div class="blow-panel">' +
      '<div class="row-between"><span class="muted-text">🌬️ ' + contextLabel + '</span><span class="badge-pill">' + (M.isActive() ? '麦克风监听中' : '支持吹气或长按') + '</span></div>' +
      (M.isActive() ? '<div class="mic-meter"><i id="mic-level-fill" style="width:' + clamp(st.mic_level, 0, 100) + '%"></i></div>' : '<div class="mic-meter" id="mic-meter-wrap" style="opacity:0.42"><i id="mic-level-fill" style="width:0%"></i></div>') +
      '<div class="btn-grid cols-2">' +
      '<button class="ds-btn row-btn sky" id="' + micBtnId + '"><span class="ico">🎤</span>' + (M.isActive() ? '关闭麦克风' : '开启麦克风吹气') + '</button>' +
      '<button class="hold-blow-btn" id="' + holdBtnId + '">💨 按住呼~吹气</button>' +
      '</div></div>';
  }

  function wireBlowControls(micBtnId, holdBtnId, stepFn) {
    const mb = document.getElementById(micBtnId);
    if (mb) {
      mb.onclick = function () {
        if (M.isActive()) {
          M.stop();
          updateMicMeter(0);
          renderUI();
          return;
        }
        M.start(stepFn, updateMicMeter).then(function (ok) {
          showToast(ok ? '已关闭降噪监听风声，对着话筒轻吹吧！' : '无法使用麦克风，长按「呼~吹气」同样超好用~');
          renderUI();
        });
      };
    }
    const hb = document.getElementById(holdBtnId);
    if (hb) {
      const startHold = function (ev) {
        ev.preventDefault();
        A.unlock();
        hb.classList.add('blowing');
        stepFn();
        updateMicMeter(78);
        stopHoldBlow();
        hb.classList.add('blowing');
        holdBlowTimer = setInterval(function () {
          stepFn();
          updateMicMeter(68 + Math.round(Math.random() * 24));
        }, 280);
      };
      hb.addEventListener('pointerdown', startHold);
      hb.addEventListener('pointerup', function () { stopHoldBlow(); updateMicMeter(0); });
      hb.addEventListener('pointercancel', function () { stopHoldBlow(); updateMicMeter(0); });
      hb.addEventListener('pointerleave', function () { stopHoldBlow(); updateMicMeter(0); });
    }
  }

  // HUD Builders
  function hudHtml() {
    const s = save;
    const bar = function (label, val, col) {
      return '<div class="hud-stat"><div class="hud-label"><span>' + label + '</span><span>' + Math.round(val) + '</span></div>' +
        '<div class="hud-bar"><i style="width:' + clamp(val, 0, 100) + '%;background:' + col + '"></i></div></div>';
    };
    return '<div class="hud-strip">' +
      bar('饱食', s.hunger, '#F59E0B') +
      bar('心情', s.mood, '#F472B6') +
      bar('精力', s.energy, '#60A5FA') +
      bar('清洁', s.clean, '#34D399') +
      '</div>' +
      '<div class="info-row">' +
      '<span class="coin-badge">💰 ' + s.coins + '</span>' +
      '<span class="smart-line">' + smartLine() + '</span>' +
      '</div>';
  }

  function headerHtml(title, backTarget) {
    return '<div class="sub-header"><span class="sub-title">' + title + '</span>' +
      '<button class="back-btn" data-go="' + (backTarget || 'main') + '">← 返回</button></div>';
  }

  function countBits(mask, max) {
    let c = 0;
    for (let i = 0; i < max; i++) if ((mask >> i) & 1) c++;
    return c;
  }

  // Bottom Screen UI Render
  function renderUI() {
    let html = '';

    if (st.ui_mode === 'title') {
      html = '<div class="title-panel">' +
        '<div class="title-logo">哈哈宝贝 HaHa Baby</div>' +
        '<div class="title-sub">v3 圆润绘本插画版 · 真实 28 句原声</div>' +
        '<button class="start-big-btn" id="btn-start-game">▶ 开始陪伴哈哈</button>' +
        '<div class="muted-text">自动双备份存档 · 上屏家具与哈哈都能直接点哦</div>' +
        '</div>';
    } else if (st.ui_mode === 'bye') {
      html = '<div class="title-panel">' +
        '<div class="title-logo">🌙 晚安，哈哈宝贝</div>' +
        '<div class="title-sub">已自动保存 · 下次见！<br>Seaven L 开发 · 爸爸 Seaven &amp; 妈妈 公主</div>' +
        '<button class="start-big-btn" data-go="main">继续陪伴哈哈</button>' +
        '</div>';
    } else if (st.ui_mode === 'main') {
      const mailDot = st.hasUnreadMail ? '<span class="badge-dot"></span>' : '';
      html = hudHtml() +
        '<div class="status-chip-strip">' +
        '<span class="mini-badge">' + weatherLabel() + '</span>' +
        '<span class="mini-badge wish">🌟 愿望：' + nextWishText() + '</span>' +
        '</div>' +
        '<div class="btn-grid">' +
        '<button class="ds-btn peach" data-go="feed"><span class="ico">🍱</span>喂食<small>剩' + (save.bag_durian + save.bag_choco + save.bag_icecream) + '</small></button>' +
        '<button class="ds-btn mint" data-go="clean"><span class="ico">🧹</span>清洁<small>擦脏污</small></button>' +
        '<button class="ds-btn sky" data-go="bath"><span class="ico">🛁</span>洗澡<small>吹泡泡</small></button>' +
        '<button class="ds-btn lav" id="btn-sleep"><span class="ico">' + (save.sleeping ? '☀️' : '🌙') + '</span>' + (save.sleeping ? '叫醒' : '睡觉') + '</button>' +
        '<button class="ds-btn pink" data-go="wardrobe"><span class="ico">👗</span>衣橱<small>换装</small></button>' +
        '<button class="ds-btn gold" data-go="decor"><span class="ico">🏡</span>装修<small>3×3×3</small></button>' +
        '<button class="ds-btn" data-go="family"><span class="ico">👨‍👩‍👧</span>亲子</button>' +
        '<button class="ds-btn" data-go="props"><span class="ico">🎈</span>道具</button>' +
        '<button class="ds-btn" data-go="mailbox"><span class="ico">📮</span>' + mailDot + '信箱</button>' +
        '<button class="ds-btn" data-go="doodle"><span class="ico">🎨</span>涂鸦</button>' +
        '<button class="ds-btn" data-go="album"><span class="ico">📸</span>相册</button>' +
        '<button class="ds-btn" data-go="more"><span class="ico">✨</span>更多</button>' +
        '</div>' +
        '<div class="card center muted-text" style="padding:7px 10px">👆 试试直接点上屏的<strong>书架、电视、台灯、全家福、餐桌、画框、信箱</strong>或摸摸哈哈！</div>';
    } else if (st.ui_mode === 'more') {
      html = headerHtml('✨ 更多功能', 'main') +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn" data-go="bag"><span class="ico">🎒</span>随身背包</button>' +
        '<button class="ds-btn gold" data-go="gacha_menu"><span class="ico">🔮</span>惊喜扭蛋机</button>' +
        '<button class="ds-btn mint" data-go="growth"><span class="ico">🌱</span>成长与12印章</button>' +
        '<button class="ds-btn lav" data-go="wishes"><span class="ico">🌟</span>每日愿望</button>' +
        '<button class="ds-btn peach" id="btn-open-candle"><span class="ico">🕯️</span>许愿吹蜡烛</button>' +
        '<button class="ds-btn sky" data-go="settings"><span class="ico">⚙️</span>设置与备份</button>' +
        '</div>' +
        '<button class="ds-btn row-btn lav" id="btn-open-bye"><span class="ico">🌙</span>休息告别 · 退出谢幕</button>' +
        '<div class="card"><b>💾 自动保存已开启</b><br><span class="muted-text">每次操作及切后台都会自动双备份保存，手动 JSON 导入/导出位于「设置与备份」。</span></div>';
    } else if (st.ui_mode === 'feed') {
      html = headerHtml('🍱 给哈哈喂食', 'main') + hudHtml() +
        '<div class="tabs">' +
        '<button class="tab-btn ' + (st.eat_style === 0 ? 'active' : '') + '" data-eatstyle="0">慢慢吃</button>' +
        '<button class="tab-btn ' + (st.eat_style === 1 ? 'active' : '') + '" data-eatstyle="1">大口吃</button>' +
        '</div>' +
        '<div class="btn-grid">' +
        '<button class="ds-btn gold" data-feed="0"><span class="ico">🥭</span>榴莲<small>有 ' + save.bag_durian + '</small></button>' +
        '<button class="ds-btn peach" data-feed="1"><span class="ico">🍫</span>巧克力<small>有 ' + save.bag_choco + '</small></button>' +
        '<button class="ds-btn pink" data-feed="2"><span class="ico">🍦</span>冰激凌<small>有 ' + save.bag_icecream + '</small></button>' +
        '</div>' +
        blowPanelHtml(st.feed_heat > 0 ? ('美食热腾腾 ' + Math.round(st.feed_heat) + '°，吹一吹更香！') : '吹一吹热腾腾的小零食吧~', 'btn-mic-feed', 'btn-hold-feed');
    } else if (st.ui_mode === 'clean') {
      html = headerHtml('🧹 擦干净脏污', 'main') +
        '<div class="card center">用手指在<strong>上屏画面</strong>左右擦拭！进度：<b id="scrub-pct-label">' + Math.round(st.scrub_progress) + '%</b></div>' +
        '<div class="mic-meter"><i id="scrub-progress-fill" style="width:' + st.scrub_progress + '%"></i></div>' +
        '<button class="ds-btn row-btn mint" id="btn-quick-clean">✨ 一键打扫亮晶晶 (+4币)</button>';
    } else if (st.ui_mode === 'bath') {
      html = headerHtml('🛁 香喷喷泡泡澡', 'main') +
        '<div class="card center">在<strong>上屏</strong>搓泡泡，或用下方吹气！进度：<b id="scrub-pct-label">' + Math.round(st.scrub_progress) + '%</b></div>' +
        '<div class="mic-meter"><i id="scrub-progress-fill" style="width:' + st.scrub_progress + '%"></i></div>' +
        blowPanelHtml('对着麦克风或长按吹出彩虹泡泡', 'btn-mic-bath', 'btn-hold-bath') +
        '<button class="ds-btn row-btn mint" id="btn-quick-bath">🫧 一键洗香香 (+5币)</button>';
    } else if (st.ui_mode === 'park') {
      html = headerHtml('🎡 阳光游乐园', 'main') + hudHtml() +
        '<div class="btn-grid">' +
        '<button class="ds-btn pink" id="btn-slide"><span class="ico">🛝</span>滑滑梯<small>高分' + (save.slide_high_score || 0) + '</small></button>' +
        '<button class="ds-btn gold" id="btn-seesaw"><span class="ico">⚖️</span>跷跷板<small>高分' + (save.seesaw_high_score || 0) + '</small></button>' +
        '<button class="ds-btn sky" id="btn-scooter"><span class="ico">🛴</span>滑板车<small>高分' + save.scooter_high_score + '</small></button>' +
        '<button class="ds-btn mint" id="btn-catch"><span class="ico">🍰</span>接零食<small>高分' + save.catch_high_score + '</small></button>' +
        '<button class="ds-btn lav" data-go="kinder"><span class="ico">🏫</span>幼儿园<small>4个游戏</small></button>' +
        '<button class="ds-btn peach" data-go="rps"><span class="ico">✊</span>猜拳</button>' +
        '<button class="ds-btn gold" data-go="dice"><span class="ico">🎲</span>摇骰子</button>' +
        '</div>' +
        '<div class="status-chip-strip">' +
        '<span class="mini-badge">' + weatherLabel() + '</span>' +
        '<span class="mini-badge wish">🏆 猜拳胜场：' + (save.game_wins || 0) + '</span>' +
        '</div>';
    } else if (st.ui_mode === 'slide') {
      if (st.slide.phase === 'climb') {
        html = headerHtml('🛝 彩虹滑滑梯 · 爬梯子', 'park') +
          '<div class="card center">快快点按或连点大按钮爬到滑梯顶！当前高度：<b>' + Math.round(st.slide.climb) + '%</b></div>' +
          '<button class="start-big-btn" id="btn-slide-climb" style="width:100%;min-height:60px">🪜 点按加速爬梯</button>' +
          '<div class="card center muted-text">最高纪录：<b>' + (save.slide_high_score || 0) + '</b> 分</div>';
      } else {
        html = headerHtml('🛝 彩虹滑滑梯 · 冲刺中', 'park') +
          '<div class="card center">得分：<b id="slide-score-val">' + st.slide.score + '</b> · 连击：<b id="slide-combo-val">' + st.slide.combo + '</b> · 最高：' + (save.slide_high_score || 0) + '</div>' +
          '<div class="btn-grid cols-2">' +
          '<button class="start-big-btn" id="btn-slide-left" style="width:100%;min-height:60px;background:linear-gradient(135deg,#72C2F5,#5599E6)">⬅️ 左滑道</button>' +
          '<button class="start-big-btn" id="btn-slide-right" style="width:100%;min-height:60px;background:linear-gradient(135deg,#FF98BE,#F06292)">右滑道 ➡️</button>' +
          '</div>' +
          '<div class="card center muted-text">接住 ⭐ 🪙 🌸 涨连击，躲开 🚧 小障碍！也可直接点上屏切换滑道。</div>';
      }
    } else if (st.ui_mode === 'seesaw') {
      html = headerHtml('⚖️ 阳光跷跷板', 'park') +
        '<div class="card center">得分：<b id="seesaw-score-val">' + st.seesaw.score + '</b> · 连击：<b id="seesaw-combo-val">' + st.seesaw.combo + '</b> · 最高：' + (save.seesaw_high_score || 0) + '</div>' +
        '<button class="start-big-btn" id="btn-seesaw-press" style="width:100%;min-height:64px">⬇️ 看准金黄区 · 压跷跷板！</button>' +
        '<div class="card center muted-text">绿色 GOOD 弹音符 (+1币)，金黄 PERFECT 高弹连击 (+2币)！</div>';
    } else if (st.ui_mode === 'scooter') {
      html = headerHtml('🛴 滑板车冲刺', 'park') +
        '<div class="card center">分数：<b>' + st.scooter.score + '</b> · 最高：' + save.scooter_high_score + '</div>' +
        '<button class="start-big-btn" id="btn-scooter-jump" style="width:100%">⬆️ 点击跳跃躲障碍</button>';
    } else if (st.ui_mode === 'catch') {
      html = headerHtml('🍰 接零食小游戏', 'park') +
        '<div class="card center">拖动<strong>上屏</strong>或按左右大按钮接零食！得分：<b>' + st.catchGame.score + '</b></div>' +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn row-btn sky" id="btn-catch-l">⬅️ 向左</button>' +
        '<button class="ds-btn row-btn sky" id="btn-catch-r">向右 ➡️</button>' +
        '</div>';
    } else if (st.ui_mode === 'rps') {
      html = headerHtml('✊ 欢乐猜拳', 'park') +
        '<div class="card center"><b>' + st.rps.msg + '</b></div>' +
        '<div class="btn-grid">' +
        '<button class="ds-btn pink" data-rps="0"><span class="ico">✊</span>石头</button>' +
        '<button class="ds-btn gold" data-rps="1"><span class="ico">✌️</span>剪刀</button>' +
        '<button class="ds-btn sky" data-rps="2"><span class="ico">🖐️</span>布</button>' +
        '</div>' +
        '<div class="card row-between"><span class="muted-text">🏆 猜拳累计胜场：<b>' + (save.game_wins || 0) + '</b></span><button class="back-btn" data-go="dice" style="min-width:96px">🎲 去摇骰子</button></div>';
    } else if (st.ui_mode === 'dice') {
      html = headerHtml('🎲 幸运摇骰子', 'park') +
        '<div class="card center"><b>' + st.dice.msg + '</b></div>' +
        '<button class="start-big-btn" id="btn-roll-dice" style="width:100%">🎲 摇骰子比大小 (赢+8币)</button>' +
        '<div class="card row-between"><span class="muted-text">💰 当前金币：<b>' + save.coins + '</b></span><button class="back-btn" data-go="rps" style="min-width:96px">✊ 去猜拳</button></div>';
    } else if (st.ui_mode === 'kinder') {
      html = headerHtml('🏫 向日葵幼儿园', 'park') +
        '<div class="btn-grid cols-2">' +
        D.KINDER_GAMES.map(function (g) {
          return '<button class="ds-btn ' + (st.kinder_act === g.id ? 'active' : '') + '" data-kinder="' + g.id + '"><span class="ico">' + g.ico + '</span>' + g.name + '<small>' + g.desc + '</small></button>';
        }).join('') +
        '</div>' +
        (st.kinder_act > 0 ? '<button class="start-big-btn" id="btn-kinder-act" style="width:100%">✨ 点我踩节拍 / 叠积木</button>' : '');
    } else if (st.ui_mode === 'shop') {
      const cat = st.shop_tab || 0;
      const items = D.ITEMS[cat];
      html = headerHtml('🛒 哈哈便利超市', 'main') + hudHtml() +
        '<div class="tabs">' +
        D.SHOP_CATS.map(function (nm, i) {
          return '<button class="tab-btn ' + (cat === i ? 'active' : '') + '" data-shoptab="' + i + '">' + nm + '</button>';
        }).join('') +
        '</div>' +
        '<div class="btn-grid cols-2">' +
        items.map(function (it, idx) {
          const own = D.itemOwned(save, cat, idx);
          const tag = cat === 0 ? ('有' + own) : (own ? '已有' : ('💰' + it.price));
          return '<button class="ds-btn row-btn" data-buy="' + cat + ':' + idx + '">' +
            '<span class="ico">' + it.ico + '</span>' +
            '<span style="flex:1;text-align:left">' + it.name + '<br><span class="badge-pill ' + (own && cat !== 0 ? 'owned' : '') + '">' + tag + '</span></span>' +
            '</button>';
        }).join('') +
        '</div>';
    } else if (st.ui_mode === 'wardrobe') {
      const wtab = st.wardrobe_tab || 0;
      const mapCat = wtab + 1;
      const list = D.ITEMS[mapCat];
      const wOwned = countBits(save.owned_clothes || 1, 6) + countBits(save.owned_shoes || 1, 4) + countBits(save.owned_bags || 1, 4) + countBits((save.acc_unlocked || 1) >> 1, 4);
      const wPct = Math.round((wOwned / 18) * 100);
      html = headerHtml('👗 哈哈大衣橱', 'main') +
        '<div class="tabs">' +
        ['衣服', '鞋子', '包包', '头饰'].map(function (t, i) {
          return '<button class="tab-btn ' + (wtab === i ? 'active' : '') + '" data-wtab="' + i + '">' + t + '</button>';
        }).join('') +
        '</div>' +
        '<div class="btn-grid cols-2">' +
        list.map(function (it, idx) {
          const own = D.itemOwned(save, mapCat, idx);
          const equipped = (mapCat === 1 && save.wear_clothes === idx) || (mapCat === 2 && save.wear_shoes === idx) || (mapCat === 3 && save.wear_bag === idx) || (mapCat === 4 && save.acc_equipped === idx + 1);
          return '<button class="ds-btn row-btn ' + (equipped ? 'active' : '') + '" data-buy="' + mapCat + ':' + idx + '">' +
            '<span class="ico">' + it.ico + '</span>' +
            '<span style="flex:1;text-align:left">' + it.name + '<br><small>' + (equipped ? '穿戴中' : (own ? '点击换上' : '去买 💰' + it.price)) + '</small></span></button>';
        }).join('') +
        '</div>' +
        '<div class="card progress-wrap">' +
        '<div class="row-between"><b>🎀 衣橱收集进度</b><span class="badge-pill owned">' + wOwned + '/18 · ' + wPct + '%</span></div>' +
        '<div class="progress-bar"><i style="width:' + wPct + '%"></i></div>' +
        '<div class="muted-text">当前搭配：' + D.ITEMS[1][save.wear_clothes || 0].name + ' · ' + D.ITEMS[2][save.wear_shoes || 0].name + ' · ' + D.ITEMS[3][save.wear_bag || 0].name + '</div>' +
        '</div>';
    } else if (st.ui_mode === 'decor') {
      const dtab = st.decor_tab || 0;
      const list = D.DECOR_ITEMS[dtab];
      const ownKey = dtab === 0 ? 'decor_wall_owned' : (dtab === 1 ? 'decor_rug_owned' : 'decor_prop_owned');
      const curKey = dtab === 0 ? 'decor_wall' : (dtab === 1 ? 'decor_rug' : 'decor_prop');
      const ownedTotal = countBits(save.decor_wall_owned || 1, 3) + countBits(save.decor_rug_owned || 1, 3) + countBits(save.decor_prop_owned || 1, 3);
      const dPct = Math.round((ownedTotal / 9) * 100);
      html = headerHtml('🏡 3×3×3 自由装修', 'main') +
        '<div class="tabs">' +
        D.DECOR_CATS.map(function (t, i) {
          return '<button class="tab-btn ' + (dtab === i ? 'active' : '') + '" data-dtab="' + i + '">' + t + '</button>';
        }).join('') +
        '</div>' +
        '<div class="btn-grid">' +
        list.map(function (it, idx) {
          const own = idx === 0 || ((save[ownKey] >> idx) & 1);
          const eq = save[curKey] === idx;
          return '<button class="ds-btn ' + (eq ? 'active' : '') + '" data-decor="' + dtab + ':' + idx + '">' +
            '<span class="ico">' + it.ico + '</span>' + it.name + '<small>' + (eq ? '使用中' : (own ? '已拥有' : '💰' + it.price)) + '</small></button>';
        }).join('') +
        '</div>' +
        '<div class="card progress-wrap">' +
        '<div class="row-between"><b>✨ 装饰收集进度</b><span class="badge-pill owned">' + ownedTotal + '/9 · ' + dPct + '%</span></div>' +
        '<div class="progress-bar"><i style="width:' + dPct + '%"></i></div>' +
        '<div class="muted-text">当前组合：' + D.DECOR_ITEMS[0][save.decor_wall || 0].name + ' + ' + D.DECOR_ITEMS[1][save.decor_rug || 0].name + ' + ' + D.DECOR_ITEMS[2][save.decor_prop || 0].name + '</div>' +
        '</div>' +
        '<div class="preset-row">' +
        D.DECOR_PRESETS.map(function (pr, i) {
          return '<button class="preset-btn" data-preset="' + i + '"><span style="font-size:18px">' + pr.ico + '</span><span>' + pr.name + '</span></button>';
        }).join('') +
        '</div>' +
        '<div class="status-chip-strip">' +
        '<span class="mini-badge">' + weatherLabel() + '</span>' +
        '<span class="mini-badge wish">🌟 愿望：' + nextWishText() + '</span>' +
        '</div>';
    } else if (st.ui_mode === 'props') {
      const pOwned = countBits(save.owned_props || 7, 8);
      const pPct = Math.round((pOwned / 8) * 100);
      html = headerHtml('🎈 8 件趣味道具', 'main') +
        '<div class="btn-grid cols-2">' +
        D.ITEMS[5].map(function (it, idx) {
          const own = D.itemOwned(save, 5, idx);
          return '<button class="ds-btn row-btn" data-prop="' + idx + '">' +
            '<span class="ico">' + it.ico + '</span><span style="flex:1;text-align:left">' + it.name + '<br><small>' + (own ? '点击玩耍' : '💰' + it.price + ' 解锁') + '</small></span></button>';
        }).join('') +
        '</div>' +
        '<div class="card progress-wrap">' +
        '<div class="row-between"><b>🎁 道具收集</b><span class="badge-pill owned">' + pOwned + '/8 · ' + pPct + '%</span></div>' +
        '<div class="progress-bar"><i style="width:' + pPct + '%"></i></div></div>';
    } else if (st.ui_mode === 'bag') {
      html = headerHtml('🎒 随身小背包', 'more') +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn row-btn" data-feed="0"><span class="ico">🥭</span>榴莲 ×' + save.bag_durian + '</button>' +
        '<button class="ds-btn row-btn" data-feed="1"><span class="ico">🍫</span>巧克力 ×' + save.bag_choco + '</button>' +
        '<button class="ds-btn row-btn" data-feed="2"><span class="ico">🍦</span>冰激凌 ×' + save.bag_icecream + '</button>' +
        '<button class="ds-btn row-btn" id="btn-use-med"><span class="ico">🧴</span>小药水 ×' + save.bag_med + '</button>' +
        '<button class="ds-btn row-btn" id="btn-use-ball"><span class="ico">⚽</span>小皮球 ×' + save.bag_toy + '</button>' +
        '</div>';
    } else if (st.ui_mode === 'family') {
      html = headerHtml('👨‍👩‍👧 一家三口亲子时光', 'main') +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn gold" data-fam="0"><span class="ico">⚽</span>拍皮球</button>' +
        '<button class="ds-btn pink" data-fam="1"><span class="ico">🍰</span>吃甜点</button>' +
        '<button class="ds-btn sky" data-fam="2"><span class="ico">📸</span>拍全家福</button>' +
        '<button class="ds-btn mint" data-fam="3"><span class="ico">💰</span>领零花钱</button>' +
        '</div>' +
        '<div class="card center muted-text">爸爸 Seaven 和妈妈 公主 随时陪着哈哈宝贝长大 💖</div>';
    } else if (st.ui_mode === 'mailbox') {
      const m = D.getMail(st.mail_cursor, save);
      const claimed = (save.mail_gift >> st.mail_cursor) & 1;
      html = headerHtml('📮 小信箱 (50模板)', 'main') +
        '<div class="card">' +
        '<div class="row-between"><b>' + m.title + '</b><span class="badge-pill">第' + (st.mail_cursor + 1) + '/' + (save.mail_count || 6) + '封</span></div>' +
        '<div class="mt-4">' + m.b1 + '<br>' + m.b2 + '</div>' +
        '<div class="row mt-4">' +
        (!claimed ? '<button class="ds-btn row-btn gold" id="btn-claim-gift" style="flex:1">🎁 领礼物 (+8币)</button>' : '<span class="badge-pill owned">已领礼物</span>') +
        (m.isCandle ? '<button class="ds-btn row-btn pink" id="btn-open-candle">🕯️ 吹蜡烛</button>' : '') +
        '</div></div>' +
        '<div class="btn-grid cols-3">' +
        '<button class="ds-btn row-btn" id="btn-mail-prev">⬅️ 上封</button>' +
        '<button class="ds-btn row-btn" id="btn-mail-next">下封 ➡️</button>' +
        '<button class="ds-btn row-btn mint" id="btn-mail-new">✨ 新信</button>' +
        '</div>';
      save.mail_read |= (1 << st.mail_cursor);
      syncUnreadMail();
    } else if (st.ui_mode === 'candle') {
      html = headerHtml('🕯️ 许愿大蜡烛 (' + st.candle_stage + '/3)', 'main') +
        '<div class="card center">轻轻对着话筒吹气，或按住大按钮把蜡烛吹灭许个愿吧 ✨</div>' +
        blowPanelHtml('iPhone 已关闭系统降噪，风声更灵敏！', 'btn-mic-candle', 'btn-hold-candle');
    } else if (st.ui_mode === 'gacha_menu' || st.ui_mode === 'gacha') {
      html = headerHtml('🔮 惊喜扭蛋机', 'more') +
        '<div class="card center">每次 <b>10 金币</b>，有机会抽出星空裙、毛衣、小礼服、零食大礼包！</div>' +
        '<button class="start-big-btn" id="btn-spin-gacha" style="width:100%">🎰 扭一颗惊喜蛋 (10币)</button>';
    } else if (st.ui_mode === 'doodle') {
      html = headerHtml('🎨 涂鸦画板', 'main') +
        '<div class="doodle-wrap">' +
        '<canvas id="doodle-canvas" width="24" height="16"></canvas>' +
        '<div class="palette-row">' +
        D.DOODLE_PAL.slice(1).map(function (c, i) {
          const ci = i + 1;
          return '<span class="swatch ' + (!st.doodle_eraser && st.doodle_color === ci ? 'active' : '') + '" data-dcol="' + ci + '" style="background:' + c + '"></span>';
        }).join('') +
        '<button class="back-btn" id="btn-doodle-erase" style="min-width:72px">' + (st.doodle_eraser ? '✏️ 画笔' : '🧽 橡皮') + '</button>' +
        '</div>' +
        '<div class="btn-grid cols-3" style="width:100%">' +
        '<button class="ds-btn row-btn" id="btn-doodle-clear">🗑️ 清空</button>' +
        '<button class="ds-btn row-btn sky" id="btn-doodle-export">💾 保存图片</button>' +
        '<button class="ds-btn row-btn pink" id="btn-doodle-save">🖼️ 挂墙上</button>' +
        '</div></div>';
    } else if (st.ui_mode === 'album' || st.ui_mode === 'album_view') {
      if (st.ui_mode === 'album_view' && st.album_preview >= 0) {
        html = headerHtml('📸 拍立得大图', 'album') +
          '<div class="card center"><b>' + D.ALBUM_ITEMS[st.album_preview].name + '</b><br><span class="muted-text">保存后可存入 iPhone 相册分享给家人 💖</span></div>' +
          '<button class="ds-btn row-btn pink" id="btn-save-polaroid">💾 保存图片到 iPhone 相册</button>';
      } else {
        html = headerHtml('📸 拍立得相册 & 日记', 'main') +
          '<div class="tabs">' +
          '<button class="tab-btn ' + (st.album_tab === 0 ? 'active' : '') + '" data-atab="0">相册(8)</button>' +
          '<button class="tab-btn ' + (st.album_tab === 1 ? 'active' : '') + '" data-atab="1">滚动日记</button>' +
          '</div>' +
          (st.album_tab === 0
            ? '<div class="btn-grid cols-2">' + D.ALBUM_ITEMS.map(function (it, i) {
                const got = (save.album_mask >> i) & 1;
                return '<button class="ds-btn row-btn" data-aprev="' + i + '"><span class="ico">' + (got ? it.ico : '🔒') + '</span><span>' + it.name + '</span></button>';
              }).join('') + '</div>'
            : (save.event_log || []).map(function (ev) {
                return '<div class="log-item"><span>第' + ev.day + '天</span><span>' + (D.EVENT_TEXT[ev.code] || '开心的一天') + '</span></div>';
              }).join(''));
      }
    } else if (st.ui_mode === 'growth') {
      const evo = D.getEvoStage(save);
      html = headerHtml('🌱 成长 · 技能 · 12印章', 'more') +
        '<div class="tabs">' +
        '<button class="tab-btn ' + (st.growth_tab === 0 ? 'active' : '') + '" data-gtab="0">成长与技能</button>' +
        '<button class="tab-btn ' + (st.growth_tab === 1 ? 'active' : '') + '" data-gtab="1">印章墙(12)</button>' +
        '</div>' +
        (st.growth_tab === 0
          ? '<div class="card">阶段：<b>' + D.EVO_STAGES[evo].name + '</b> (' + save.growth_xp + '/' + D.EVO_STAGES[evo].next + ' XP)<br>' +
            '性格：' + D.PERSONALITIES[save.personality || 0] + ' · 情绪：' + D.EMOTIONS[save.emotion_chain || 0] + '</div>' +
            '<div class="card">📚 阅读 Lv.' + D.getSkillLevel(save.skill_read_xp) + ' (' + save.skill_read_xp + ' XP)<br>' +
            '🏃 运动 Lv.' + D.getSkillLevel(save.skill_sport_xp) + ' (' + save.skill_sport_xp + ' XP)<br>' +
            '🎨 艺术 Lv.' + D.getSkillLevel(save.skill_art_xp) + ' (' + save.skill_art_xp + ' XP)</div>'
          : '<div class="stamp-grid">' + D.STAMPS.map(function (sp, i) {
              const got = (save.stamp_mask >> i) & 1;
              return '<div class="stamp-cell ' + (got ? 'got' : '') + '"><span class="st-ico">' + (got ? sp.ico : '▫️') + '</span>' + sp.name + '</div>';
            }).join('') + '</div>');
    } else if (st.ui_mode === 'wishes') {
      const doneCnt = countBits(save.wish_done_mask || 0, 3);
      html = headerHtml('🌟 每日愿望', 'more') +
        D.WISHES.map(function (w, i) {
          const done = (save.wish_done_mask >> i) & 1;
          return '<div class="mail-item ' + (!done ? 'unread' : '') + '"><span>' + (done ? '✅' : '⭐') + ' ' + w + '</span><span class="badge-pill ' + (done ? 'owned' : '') + '">' + (done ? '已完成' : '+12币') + '</span></div>';
        }).join('') +
        '<div class="card progress-wrap">' +
        '<div class="row-between"><b>今日完成度</b><span class="badge-pill owned">' + doneCnt + '/3</span></div>' +
        '<div class="progress-bar"><i style="width:' + Math.round((doneCnt / 3) * 100) + '%"></i></div></div>';
    } else if (st.ui_mode === 'settings') {
      html = headerHtml('⚙️ 设置与存档备份', 'more') +
        '<div class="card">' +
        '<div class="slider-row"><span>🎵 音量</span><input type="range" id="vol-slider" min="0" max="100" value="' + Math.round(A.getVolume() * 100) + '"><span>' + Math.round(A.getVolume() * 100) + '%</span></div>' +
        '<div class="tabs mt-4">' +
        ['自动昼夜', '白天', '黄昏', '夜晚'].map(function (t, i) {
          return '<button class="tab-btn ' + (save.bg_mode === i ? 'active' : '') + '" data-bgm="' + i + '">' + t + '</button>';
        }).join('') +
        '</div></div>' +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn row-btn mint" id="btn-export">📤 导出 JSON</button>' +
        '<button class="ds-btn row-btn sky" id="btn-import">📥 导入 JSON</button>' +
        '</div>' +
        '<div class="btn-grid cols-2">' +
        '<button class="ds-btn row-btn" id="btn-test-voice">🗣️ 试听哈哈原声</button>' +
        '<button class="ds-btn row-btn lav" id="btn-open-bye">🌙 晚安谢幕</button>' +
        '</div>' +
        '<div class="card muted-text center">存档已自动双备份至本机（兼容旧版存档）。</div>';
    }

    botScreen.innerHTML = html;
    bindBotEvents();
    if (st.ui_mode === 'doodle') setupDoodleCanvas();
  }

  function bindBotEvents() {
    const bind = function (sel, fn) {
      botScreen.querySelectorAll(sel).forEach(function (el) { el.onclick = fn.bind(null, el); });
    };
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) startBtn.onclick = function () {
      A.unlock();
      A.playVoice('welcome');
      A.playSfx('win');
      say(D.EVO_STAGES[D.getEvoStage(save)].greet);
      go('main');
    };
    bind('[data-go]', function (el) { go(el.getAttribute('data-go')); });
    bind('[data-feed]', function (el) { feed(parseInt(el.getAttribute('data-feed'), 10)); });
    bind('[data-eatstyle]', function (el) { st.eat_style = parseInt(el.getAttribute('data-eatstyle'), 10); renderUI(); });
    bind('[data-shoptab]', function (el) { st.shop_tab = parseInt(el.getAttribute('data-shoptab'), 10); renderUI(); });
    bind('[data-wtab]', function (el) { st.wardrobe_tab = parseInt(el.getAttribute('data-wtab'), 10); renderUI(); });
    bind('[data-dtab]', function (el) { st.decor_tab = parseInt(el.getAttribute('data-dtab'), 10); renderUI(); });
    bind('[data-atab]', function (el) { st.album_tab = parseInt(el.getAttribute('data-atab'), 10); renderUI(); });
    bind('[data-gtab]', function (el) { st.growth_tab = parseInt(el.getAttribute('data-gtab'), 10); renderUI(); });
    bind('[data-aprev]', function (el) { st.album_preview = parseInt(el.getAttribute('data-aprev'), 10); go('album_view', true); });
    bind('[data-buy]', function (el) {
      const p = el.getAttribute('data-buy').split(':');
      buyItem(parseInt(p[0], 10), parseInt(p[1], 10));
    });
    bind('[data-decor]', function (el) {
      const p = el.getAttribute('data-decor').split(':');
      const cat = parseInt(p[0], 10), idx = parseInt(p[1], 10);
      const it = D.DECOR_ITEMS[cat][idx];
      const ownKey = cat === 0 ? 'decor_wall_owned' : (cat === 1 ? 'decor_rug_owned' : 'decor_prop_owned');
      const curKey = cat === 0 ? 'decor_wall' : (cat === 1 ? 'decor_rug' : 'decor_prop');
      if (idx === 0 || ((save[ownKey] >> idx) & 1)) {
        save[curKey] = idx; A.playSfx('click'); showToast('已换上「' + it.name + '」');
      } else if (save.coins >= it.price) {
        save.coins -= it.price; save[ownKey] |= (1 << idx); save[curKey] = idx; A.playSfx('register'); showToast('解锁并换上「' + it.name + '」!');
      } else { A.playSfx('soft_err'); showToast('金币不够啦~'); }
      checkStamps(); autoSave(true); renderUI();
    });
    bind('[data-preset]', function (el) {
      const pr = D.DECOR_PRESETS[parseInt(el.getAttribute('data-preset'), 10)];
      const needWall = pr.wall === 0 || ((save.decor_wall_owned >> pr.wall) & 1);
      const needRug = pr.rug === 0 || ((save.decor_rug_owned >> pr.rug) & 1);
      const needProp = pr.prop === 0 || ((save.decor_prop_owned >> pr.prop) & 1);
      if (needWall && needRug && needProp) {
        save.decor_wall = pr.wall; save.decor_rug = pr.rug; save.decor_prop = pr.prop;
        A.playSfx('win'); showToast('已一键切换「' + pr.name + '」套装!');
        autoSave(true); renderUI();
      } else {
        A.playSfx('soft_err');
        showToast('「' + pr.name + '」套装还有未解锁装饰哦，点上方卡片解锁~');
      }
    });
    bind('[data-prop]', function (el) {
      const idx = parseInt(el.getAttribute('data-prop'), 10);
      if (D.itemOwned(save, 5, idx)) {
        st.prop_anim_id = idx; st.prop_anim_timer = 150; st.scene = 0; bounce('small'); logEvent(15); A.playSfx('win');
        showToast('正在玩「' + D.ITEMS[5][idx].name + '」!');
        autoSave();
        go('main', true);
      } else { buyItem(5, idx); }
    });
    bind('[data-fam]', function (el) { familyAct(parseInt(el.getAttribute('data-fam'), 10)); });
    bind('[data-kinder]', function (el) { st.kinder_act = parseInt(el.getAttribute('data-kinder'), 10); A.playSfx('click'); renderUI(); });
    bind('[data-rps]', function (el) {
      if (st.rps.anim > 0) return;
      const p = parseInt(el.getAttribute('data-rps'), 10);
      A.playSfx('click');
      st.rps.anim = 22;
      st.rps.msg = '石头剪刀——布！';
      renderUI();
      setTimeout(function () {
        const c = Math.floor(Math.random() * 3);
        const names = ['石头', '剪刀', '布'];
        st.rps.p = p; st.rps.c = c; st.rps.anim = 0;
        if (p === c) {
          st.rps.msg = '🤝 平局！都出了' + names[p];
          A.playSfx('click');
        } else if ((p + 1) % 3 === c) {
          save.coins += 6; save.game_wins++;
          st.rps.msg = '🎉 赢啦！' + names[p] + '赢' + names[c] + ' +6币';
          burst(76, 92, 'star', 10, '#FFD166');
          A.playSfx('win'); A.playVoice('win');
        } else {
          st.rps.msg = '😊 差一点！对手出了' + names[c];
          A.playSfx('soft_err');
        }
        autoSave(); renderUI();
      }, 360);
    });
    bind('[data-dcol]', function (el) { st.doodle_eraser = false; st.doodle_color = parseInt(el.getAttribute('data-dcol'), 10); renderUI(); });
    bind('[data-bgm]', function (el) { save.bg_mode = parseInt(el.getAttribute('data-bgm'), 10); syncTod(); autoSave(); renderUI(); });

    const on = function (id, fn) { const el = document.getElementById(id); if (el) el.onclick = fn; };
    on('btn-sleep', toggleSleep);
    on('btn-quick-clean', function () { st.scrub_progress = 99; doScrub(110, 128); });
    on('btn-quick-bath', function () { st.scrub_progress = 99; doScrub(110, 128); });
    on('btn-slide', startSlide);
    on('btn-slide-climb', slideClimbStep);
    on('btn-slide-left', function () { slideMoveLane(-1); });
    on('btn-slide-right', function () { slideMoveLane(1); });
    on('btn-seesaw', startSeesaw);
    on('btn-seesaw-press', seesawPress);
    on('btn-scooter', startScooter);
    on('btn-scooter-jump', function () { if (st.scooter.y <= 2) st.scooter.vy = 5.4; A.playSfx('click'); });
    on('btn-catch', startCatch);
    on('btn-catch-l', function () { st.catchGame.x = clamp(st.catchGame.x - 28, 24, 232); });
    on('btn-catch-r', function () { st.catchGame.x = clamp(st.catchGame.x + 28, 24, 232); });
    on('btn-kinder-act', kinderAction);
    on('btn-roll-dice', function () {
      if (st.dice.anim > 0) return;
      A.playSfx('click');
      st.dice.anim = 26;
      st.rps.lastBadge = '';
      st.dice.msg = '骰子滚动中...';
      renderUI();
      setTimeout(function () {
        const p = 1 + Math.floor(Math.random() * 6), c = 1 + Math.floor(Math.random() * 6);
        st.dice.p = p; st.dice.c = c; st.dice.anim = 0;
        if (p > c) {
          save.coins += 8;
          st.dice.msg = '🎉 你 ' + p + ' 点 vs 对手 ' + c + ' 点，赢了 +8币！';
          burst(82, 96, 'star', 10, '#FFD166');
          A.playSfx('win');
        } else if (p === c) {
          st.dice.msg = '🤝 都是 ' + p + ' 点，平局！';
          A.playSfx('click');
        } else {
          st.dice.msg = '😊 你 ' + p + ' 点 vs 对手 ' + c + ' 点，下次再来~';
          A.playSfx('soft_err');
        }
        autoSave(); renderUI();
      }, 460);
    });
    on('btn-use-med', function () {
      if (save.bag_med > 0) { save.bag_med--; save.sick = false; save.health = 100; A.playVoice('sick_med'); showToast('喝下小药水，元气满满！'); autoSave(); renderUI(); }
      else { A.playSfx('soft_err'); showToast('没有药水啦，去超市买吧~'); }
    });
    on('btn-use-ball', function () {
      if (save.bag_toy > 0) { save.mood = clamp(save.mood + 12, 0, 100); bounce('big'); A.playVoice('ball_play'); say('一起拍皮球咯！'); autoSave(); }
    });
    on('btn-mail-prev', function () { st.mail_cursor = (st.mail_cursor - 1 + save.mail_count) % save.mail_count; autoSave(); renderUI(); });
    on('btn-mail-next', function () { st.mail_cursor = (st.mail_cursor + 1) % save.mail_count; autoSave(); renderUI(); });
    on('btn-mail-new', function () {
      if (save.mail_count < 50) save.mail_count++;
      st.mail_cursor = save.mail_count - 1;
      showToast('叮咚！收到一封新来信啦 💌');
      autoSave(true); renderUI();
    });
    on('btn-claim-gift', function () {
      save.mail_gift |= (1 << st.mail_cursor);
      save.coins += 8;
      logEvent(16);
      A.playSfx('register');
      A.playVoice('gift');
      showToast('拆开信箱礼物 +8 金币！');
      autoSave(true); renderUI();
    });
    on('btn-open-candle', function () { st.candle_stage = 0; go('candle'); });
    on('btn-spin-gacha', spinGacha);
    on('btn-doodle-erase', function () { st.doodle_eraser = !st.doodle_eraser; renderUI(); });
    on('btn-doodle-clear', function () { save.doodle.fill(0); autoSave(); renderUI(); });
    on('btn-doodle-export', function () {
      const c = R.exportDoodleCanvas(save);
      shareOrDownloadCanvas(c, 'HaHaBaby_Doodle.png', '哈哈宝贝的小涂鸦');
    });
    on('btn-doodle-save', function () {
      save.doodle_saved = true;
      addSkillXp(2, 4);
      unlockAlbum(5);
      A.playSfx('win');
      showToast('涂鸦已挂在卧室墙上啦！艺术技能+4');
      autoSave(true); go('main');
    });
    on('btn-save-polaroid', function () {
      R.render(topCanvas, st);
      shareOrDownloadCanvas(topCanvas, 'HaHaBaby_Polaroid.png', '哈哈宝贝拍立得');
    });
    on('btn-export', function () { S.exportJson(save); showToast('已导出 JSON 备份文件！'); });
    on('btn-import', function () { importFile.click(); });
    on('btn-test-voice', function () { A.playVoice('welcome'); showToast('正在播放哈哈真实原声~'); });
    on('btn-open-bye', function () {
      S.flush(save);
      M.stop();
      updateMicMeter(0);
      A.fadeOutMusic(0.8);
      go('bye');
      setTimeout(function () { A.playVoice('bye'); }, 180);
    });

    // Wire iPhone-friendly Blow Controls wherever present
    if (st.ui_mode === 'feed') wireBlowControls('btn-mic-feed', 'btn-hold-feed', coolFoodStep);
    if (st.ui_mode === 'bath') wireBlowControls('btn-mic-bath', 'btn-hold-bath', function () { doScrub(110, 120); doScrub(118, 114); });
    if (st.ui_mode === 'candle') wireBlowControls('btn-mic-candle', 'btn-hold-candle', blowCandleStep);

    const vs = document.getElementById('vol-slider');
    if (vs) vs.oninput = function () { A.setVolume(vs.value / 100); save.bgm_vol = Number(vs.value); autoSave(); };
  }

  // Top Mute & 4-Slot Large Bottom Dock
  mutePill.onclick = function () {
    A.unlock();
    const nm = !A.isMuted();
    A.setMuted(nm);
    save.muted = nm;
    mutePill.classList.toggle('muted', nm);
    mutePill.textContent = nm ? '✕' : '♪';
    autoSave();
    showToast(nm ? '已静音' : '已开启声音');
  };
  dockHome.onclick = function () { go('main'); };
  dockPark.onclick = function () { go('park'); };
  dockShop.onclick = function () { go('shop'); };
  dockLamp.onclick = function () { A.unlock(); toggleLamp(); };

  importFile.onchange = function (e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    S.importJson(f, function (ok, data) {
      if (ok) { Object.assign(save, data); showToast('存档导入成功！'); updateHinge(); syncDock(); renderUI(); }
      else showToast('存档文件格式无效哦~');
    });
  };

  // Dismissible First-Time Safari Install Tip
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isIos && !isStandalone && !localStorage.getItem('HaHaPet_tip_off')) {
    safariTip.classList.remove('hidden');
  }
  safariTipClose.onclick = function () {
    safariTip.classList.add('hidden');
    try { localStorage.setItem('HaHaPet_tip_off', '1'); } catch (e) {}
  };

  // Auto-save & Audio Recovery on background/pagehide
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      M.stop();
      updateMicMeter(0);
      stopHoldBlow();
      S.flush(save);
      A.suspendForBackground();
    } else {
      A.resumeFromBackground();
      syncTod();
    }
  });
  window.addEventListener('pagehide', function () {
    M.stop();
    stopHoldBlow();
    S.flush(save);
  });

  // Main 60fps loop
  function tick() {
    st.frame++;
    if (st.frame % 300 === 0) syncTod();
    if (st.blink_timer > 0) st.blink_timer--;
    else if (Math.random() < 0.008) st.blink_timer = 12;

    if (st.bubble_timer > 0) st.bubble_timer--;
    if (st.furn_hl_timer > 0) st.furn_hl_timer--;
    if (st.family_timer > 0) st.family_timer--;
    if (st.prop_anim_timer > 0) st.prop_anim_timer--;
    if (st.shop_receipt_timer > 0) st.shop_receipt_timer--;
    if (st.dice && st.dice.anim > 0) st.dice.anim--;
    if (st.rps && st.rps.anim > 0) st.rps.anim--;
    if (st.action_timer > 0) {
      st.action_timer--;
      if (st.action_timer === 0) st.action = null;
    }

    if (--st.weather_timer <= 0) {
      st.weather = Math.floor(Math.random() * 4);
      st.weather_timer = 1200 + Math.floor(Math.random() * 800);
    }

    if (st.pet_jump_y > 0 || st.pet_jump_vy !== 0) {
      st.pet_jump_y += st.pet_jump_vy;
      st.pet_jump_vy -= 0.35;
      if (st.pet_jump_y <= 0) { st.pet_jump_y = 0; st.pet_jump_vy = 0; }
    }
    if (st.squash_frames > 0) {
      st.squash_frames--;
      const t = st.squash_frames / 18;
      st.squash_sx = 1 + Math.sin(t * Math.PI * 2) * 0.09;
      st.squash_sy = 1 - Math.sin(t * Math.PI * 2) * 0.09;
    } else {
      st.squash_sx = 1; st.squash_sy = 1;
    }

    if (st.shop_drop_timer > 0) {
      st.shop_drop_timer--;
      st.shop_drop_vy += 0.38;
      st.shop_drop_y += st.shop_drop_vy;
      if (st.shop_drop_y >= 122) {
        st.shop_drop_y = 122;
        st.shop_drop_vy = -Math.abs(st.shop_drop_vy) * 0.45;
      }
    }

    if (st.ui_mode === 'bye' && st.frame % 20 === 0) {
      st.particles.push({ x: 30 + Math.random() * 196, y: 185, vx: (Math.random() - 0.5) * 0.4, vy: -0.9, life: 95, kind: Math.random() < 0.5 ? 'heart' : 'star', color: Math.random() < 0.5 ? '#FF9AC0' : '#FFE066' });
    }
    if (save.sleeping && st.frame % 48 === 0) {
      st.particles.push({ x: st.pet_x + 14, y: 108, vx: 0.25, vy: -0.5, life: 45, kind: 'zzz' });
    }

    // Gentle autonomous wandering inside rug zone (keeps dining table & mailbox 100% clear!)
    if (st.ui_mode === 'main' && !save.sleeping && !st.action && st.family_timer === 0) {
      if (st.frame % 2 === 0) {
        st.pet_x += st.pet_dir * 0.4;
        if (st.pet_x > 128) st.pet_dir = -1;
        if (st.pet_x < 86) st.pet_dir = 1;
      }
    }

    if (st.ui_mode === 'scooter') {
      const sc = st.scooter;
      sc.time--;
      if (sc.y > 0 || sc.vy !== 0) {
        sc.y += sc.vy; sc.vy -= 0.34;
        if (sc.y <= 0) { sc.y = 0; sc.vy = 0; }
      }
      sc.obs.forEach(function (o) {
        o.x -= 2.4;
        if (o.x < -20) o.x = 260 + Math.random() * 80;
        if (o.x > 40 && o.x < 68 && sc.y < 14) sc.score = Math.max(0, sc.score - 2);
      });
      sc.coins.forEach(function (c) {
        c.x -= 2.4;
        if (c.x < -12) { c.x = 260 + Math.random() * 90; c.taken = false; }
        if (!c.taken && c.x > 38 && c.x < 70 && Math.abs((152 - sc.y - 16) - c.y) < 24) {
          c.taken = true; sc.score += 10; save.coins += 1; A.playSfx('coin');
        }
      });
      if (sc.time <= 0) {
        if (sc.score > save.scooter_high_score) save.scooter_high_score = sc.score;
        addSkillXp(1, 4);
        A.playSfx('win');
        showToast('滑板车结算！得分 ' + sc.score + ' 🎉');
        autoSave(true); go('park');
      }
    }

    if (st.ui_mode === 'catch') {
      const cg = st.catchGame;
      cg.time--;
      if (--cg.spawn <= 0) {
        cg.spawn = 32;
        cg.items.push({ x: 20 + Math.random() * 216, y: 12, vy: 1.6 + Math.random() * 1.1, kind: Math.floor(Math.random() * 3) });
      }
      for (let i = cg.items.length - 1; i >= 0; i--) {
        const it = cg.items[i];
        it.y += it.vy;
        if (Math.abs(it.x - cg.x) < 24 && Math.abs(it.y - 134) < 22) {
          cg.score += 10; save.coins += 1; A.playSfx('coin'); burst(it.x, it.y, 'star', 4, '#FFD166');
          cg.items.splice(i, 1);
        } else if (it.y > 192) cg.items.splice(i, 1);
      }
      if (cg.time <= 0) {
        if (cg.score > save.catch_high_score) save.catch_high_score = cg.score;
        A.playSfx('win');
        showToast('接零食结束！得分 ' + cg.score);
        autoSave(true); go('park');
      }
    }

    if (st.ui_mode === 'kinder') {
      st.kinder_block_x += st.kinder_block_dir;
      if (st.kinder_block_x > 168 || st.kinder_block_x < 52) st.kinder_block_dir *= -1;
      st.kinder_beat_x += st.kinder_beat_dir;
      if (st.kinder_beat_x > 206 || st.kinder_beat_x < 48) st.kinder_beat_dir *= -1;
    }

    for (let i = st.particles.length - 1; i >= 0; i--) {
      const p = st.particles[i];
      p.x += p.vx; p.y += p.vy; p.life--;
      if (p.life <= 0) st.particles.splice(i, 1);
    }

    decayAcc++;
    if (decayAcc >= 2700) {
      decayAcc = 0;
      if (!save.sleeping) {
        save.hunger = clamp(save.hunger - 2, 10, 100);
        save.energy = clamp(save.energy - 1, 10, 100);
        save.clean = clamp(save.clean - 1, 15, 100);
      } else {
        save.energy = clamp(save.energy + 6, 0, 100);
      }
      autoSave();
    }

    R.render(topCanvas, st);
    requestAnimationFrame(tick);
  }

  // Register offline Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  // Boot
  applyOfflineDecay();
  syncTod();
  updateHinge();
  syncDock();
  renderUI();
  tick();
})();
