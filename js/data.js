/* HaHa Baby v9.0 - Authentic Data Tables ported verbatim from source/game.c & pet_ai.c */
window.HAHA_DATA = (function () {
  const MUSIC_FILES = {
    home: 'assets/music/home.wav',
    park: 'assets/music/park.wav',
    shop: 'assets/music/shop.wav',
    sleep: 'assets/music/sleep.wav'
  };

  const VOICE_LIST = [
    'welcome', 'eat_fav', 'pet', 'clean', 'win', 'play_happy', 'tired', 'bye',
    'dad_visit', 'mom_visit', 'sick_med', 'gift', 'park_slide', 'park_seesaw',
    'shop', 'eat_slow', 'study', 'dress_up', 'eat_durian', 'eat_choco',
    'eat_icecream', 'ball_play', 'scooter', 'bath', 'sleep_snore',
    'clean_sparkle', 'shop_buy', 'good_morning'
  ];

  const DOODLE_PAL = [
    '#FFFCF6', // 0 blank
    '#382C3E', // 1 ink
    '#FF6088', // 2 pink
    '#FFC642', // 3 gold
    '#62CE80', // 4 mint
    '#60BAFF', // 5 sky
    '#BA80F6'  // 6 lavender
  ];

  const SHOP_CATS = ['零食', '衣服', '鞋子', '包包', '头饰', '道具'];

  const ITEMS = [
    // 0 snacks
    [
      { name: '榴莲', ico: '🥭', price: 6, key: 'bag_durian' },
      { name: '巧克力', ico: '🍫', price: 5, key: 'bag_choco' },
      { name: '冰激凌', ico: '🍦', price: 5, key: 'bag_icecream' },
      { name: '药水', ico: '🧴', price: 8, key: 'bag_med' },
      { name: '皮球', ico: '⚽', price: 10, key: 'bag_toy' },
      { name: '神秘礼盒', ico: '🎁', price: 12, key: 'gift_box' }
    ],
    // 1 clothes (6)
    [
      { name: '背带裙', ico: '👗', price: 0, color: '#6AA7E8', trim: '#FFF5B8' },
      { name: '蓬蓬裙', ico: '👚', price: 14, color: '#FF9EC2', trim: '#FFE6F0' },
      { name: '星空裙', ico: '🌌', price: 18, color: '#5860C8', trim: '#FFE27A' },
      { name: '运动服', ico: '🧥', price: 16, color: '#5CC792', trim: '#FFFFFF' },
      { name: '毛衣', ico: '🧶', price: 15, color: '#F6C65B', trim: '#FFF5DA' },
      { name: '小礼服', ico: '👑', price: 22, color: '#F472A0', trim: '#FFE9A8' }
    ],
    // 2 shoes (4)
    [
      { name: '小白鞋', ico: '👟', price: 0, color: '#FFFFFF' },
      { name: '红舞鞋', ico: '🩰', price: 10, color: '#E85D75' },
      { name: '运动鞋', ico: '🏃', price: 10, color: '#4A9EE8' },
      { name: '小皮靴', ico: '👢', price: 12, color: '#8A5636' }
    ],
    // 3 bags (4)
    [
      { name: '无背包', ico: '🚫', price: 0, color: null },
      { name: '粉蝶包', ico: '🎀', price: 12, color: '#FF8FB8' },
      { name: '小熊包', ico: '🧸', price: 14, color: '#B87B4A' },
      { name: '星星包', ico: '⭐', price: 16, color: '#F7C948' }
    ],
    // 4 accessories (4)
    [
      { name: '小皇冠', ico: '👑', price: 15 },
      { name: '蓝鸭舌帽', ico: '🧢', price: 10 },
      { name: '蝴蝶结', ico: '🎀', price: 12 },
      { name: '小墨镜', ico: '🕶️', price: 14 }
    ],
    // 5 props (8)
    [
      { name: '泡泡枪', ico: '🫧', price: 0 },
      { name: '仙女棒', ico: '🪄', price: 0 },
      { name: '纸飞机', ico: '✈️', price: 0 },
      { name: '风车', ico: '🎡', price: 10 },
      { name: '八音盒', ico: '🎵', price: 14 },
      { name: '小鼓', ico: '🥁', price: 12 },
      { name: '星星灯', ico: '🌟', price: 15 },
      { name: '贴纸本', ico: '📒', price: 10 }
    ]
  ];

  const DECOR_CATS = ['墙纸', '地毯', '摆件'];
  const DECOR_PRESETS = [
    { name: '奶油暖屋', ico: '🤍', wall: 0, rug: 0, prop: 0, desc: '温柔条纹 + 椭圆软毯 + 元气绿植' },
    { name: '樱花甜心', ico: '🌸', wall: 1, rug: 2, prop: 1, desc: '飘落花瓣 + 爱心粉毯 + 抱抱小熊' },
    { name: '星空梦境', ico: '🌌', wall: 2, rug: 1, prop: 2, desc: '暮蓝星月 + 薄荷格纹 + 仙女串灯' }
  ];
  const DECOR_ITEMS = [
    [
      { name: '奶油条纹', ico: '🤍', price: 0, bg: '#FFF5E8', stripe: '#F7E5D0' },
      { name: '樱花波点', ico: '🌸', price: 15, bg: '#FFEFF4', stripe: '#FFC7D8' },
      { name: '星空浅蓝', ico: '🌌', price: 20, bg: '#3E5F9E', stripe: '#6F95D8' }
    ],
    [
      { name: '奶油椭圆', ico: '🥚', price: 0, bg: '#FFF0DC', rim: '#E8C5A0' },
      { name: '薄荷格纹', ico: '💚', price: 12, bg: '#D6F5E3', rim: '#8AD4AC' },
      { name: '爱心粉毯', ico: '💗', price: 16, bg: '#FFD6E6', rim: '#F29AB8' }
    ],
    [
      { name: '元气绿植', ico: '🪴', price: 0 },
      { name: '抱抱小熊', ico: '🧸', price: 14 },
      { name: '仙女串灯', ico: '✨', price: 18 }
    ]
  ];

  const FURNITURE = [
    { id: 0, name: '书架', ico: '📚', x: 4, y: 34, w: 38, h: 86 },
    { id: 1, name: '电视', ico: '📺', x: 196, y: 74, w: 52, h: 44 },
    { id: 2, name: '台灯', ico: '💡', x: 44, y: 80, w: 26, h: 44 },
    { id: 3, name: '全家福', ico: '🖼️', x: 96, y: 19, w: 52, h: 38 },
    { id: 4, name: '小餐桌', ico: '🍽️', x: 148, y: 122, w: 50, h: 42 },
    { id: 5, name: '涂鸦画框', ico: '🎨', x: 156, y: 20, w: 56, h: 40 },
    { id: 6, name: '小信箱', ico: '📮', x: 212, y: 121, w: 36, h: 48 }
  ];

  const WISHES = [
    '吃口喜欢的零食',
    '去玩一次滑板车',
    '打扫干净或洗澡'
  ];

  const GACHA_PRIZES = [
    '榴莲×2', '巧克力×2', '冰激凌×2', '星空连衣裙',
    '暖黄毛衣', '假日小礼服', '星星双肩包', '星空壁纸套装'
  ];

  const ALBUM_ITEMS = [
    { name: '第一次吃榴莲', ico: '🥭' },
    { name: '第一次滑板车', ico: '🛴' },
    { name: '全家福合影', ico: '👨‍👩‍👧' },
    { name: '攒够100金币', ico: '💰' },
    { name: '第一次扭蛋', ico: '🔮' },
    { name: '第一幅涂鸦画', ico: '🎨' },
    { name: '2027元旦快乐', ico: '🎂' },
    { name: '摸头十次纪念', ico: '💖' }
  ];

  const STAMPS = [
    { name: '初见哈哈', ico: '👶' },
    { name: '小食神', ico: '🍰' },
    { name: '滑板小将', ico: '🛴' },
    { name: '清洁能手', ico: '🧹' },
    { name: '泡泡达人', ico: '🫧' },
    { name: '吹蜡高手', ico: '🕯️' },
    { name: '全家福', ico: '📸' },
    { name: '涂鸦画家', ico: '🎨' },
    { name: '扭蛋欧皇', ico: '🔮' },
    { name: '满级书虫', ico: '📚' },
    { name: '小装修师', ico: '🏡' },
    { name: '百元富翁', ico: '👑' }
  ];

  const EVO_STAGES = [
    { name: '软萌宝宝', next: 50, greet: '要抱抱~ 香香哦！' },
    { name: '元气幼儿', next: 120, greet: '今天想玩大滑梯！' },
    { name: '活力小姑娘', next: 210, greet: '哈哈学会好多新本领啦！' },
    { name: '闪亮小公主', next: 300, greet: '爸爸妈妈今天也要开心哦！' }
  ];

  const PERSONALITIES = ['软萌宝宝', '小吃货', '运动达人', '小书虫', '小潮人'];
  const EMOTIONS = ['开心', '小委屈', '求抱抱', '哄好啦', '超级粘人'];

  const EVENT_TEXT = {
    1: '大口吃了香喷喷榴莲',
    2: '吃了甜甜的巧克力',
    3: '吃了凉凉的冰激凌',
    4: '洗了香喷喷泡泡澡',
    5: '把房间打扫亮晶晶',
    6: '和爸妈一起拍皮球',
    7: '全家一起吃小甜点',
    8: '和爸妈拍了全家福',
    9: '收到爸妈零花钱',
    10: '吹灭了许愿小蜡烛',
    11: '在哈哈超市买了新货',
    12: '扭蛋机抽到小礼物',
    13: '玩滑板车开心飞驰',
    14: '盖小被子香甜睡觉',
    15: '玩了有趣的小道具',
    16: '拆开信箱小礼物',
    17: '幼儿园开心玩耍'
  };

  const MAIL_BASE = [
    { sender: '爸爸', title: '爸爸 Seaven', b1: '今天也要开心哦，', b2: '爸爸最爱哈哈啦！' },
    { sender: '妈妈', title: '妈妈 公主', b1: '早点睡觉长高高，', b2: '留了冰激凌给你！' },
    { sender: '小管家', title: '生活小提醒', b1: '多去玩滑板车呀，', b2: '记得拍全家福哦~' },
    { sender: '全家福', title: '2027 元旦快乐!', b1: '新年快乐许个愿，', b2: '全家幸福在一起！', candle: true },
    { sender: '老师', title: '幼儿园老师来信', b1: '今天积木搭真高，', b2: '老师贴小红花咯！' },
    { sender: '小兔', title: '小兔同学的纸条', b1: '明天带新贴纸本，', b2: '我们一起吹泡泡！' },
    { sender: '小熊', title: '小熊同学的邀请', b1: '一起吃香甜点心，', b2: '一起丢手绢比赛！' },
    { sender: '太阳公公', title: '晴天阳光明信片', b1: '阳光暖暖晒被子，', b2: '记得喝水笑嘻嘻！' },
    { sender: '雨点精灵', title: '雨天温暖小贴士', b1: '听雨声泡个澡吧，', b2: '拿小礼物暖暖心！' },
    { sender: '小雪花', title: '雪天打雪仗啦', b1: '戴好围巾别着凉，', b2: '吹吹蜡烛许心愿！' },
    { sender: '周末信使', title: '周末野餐计划', b1: '周末去游乐园玩，', b2: '带好气球和风车！' },
    { sender: '小星星', title: '闪闪鼓励惊喜信', b1: '哈哈宝贝最棒啦，', b2: '每天都陪你长大！' }
  ];

  const SMART_LINES = [
    '想爸爸Seaven和妈妈公主啦!', '今天也要开开心心长大哦~', '摸摸头好舒服呀嘻嘻!', '最喜欢温暖的小窝啦!',
    '好饿呀，想吃香香的零食~', '肚子咕噜咕噜叫咯!', '能给我吃一块巧克力吗?', '好想尝一口香甜榴莲!',
    '冰激凌凉凉的超级开心!', '好困呀，想盖上粉色小被子!', '呼噜呼噜，做个甜美梦~', '打了个大大的小哈欠!',
    '有点脏脏的，想洗泡泡澡!', '刷刷刷，洗完香喷喷!', '房间干净整洁心情真好!', '肚子有点不舒服要吃药~',
    '下雨啦，听雨声好安心呀!', '下雪啦! 窗台有小雪人哦!', '快看窗外有一道彩虹!', '今天阳光暖暖的真棒!',
    '早上好! 新的一天出发啦!', '午后阳光洒在地板上好美~', '黄昏的天空像橘子汽水!', '夜晚亮起暖黄小台灯好温馨!',
    '新衣服真好看，转个圈圈!', '最喜欢我的可爱小鞋子!', '背上小包包准备出门玩!', '戴上漂亮头饰闪闪发光!',
    '去游乐园玩滑梯和滑板车!', '滑板车冲刺太刺激啦!', '想和小兔小熊去幼儿园玩!', '幼儿园积木搭得越高越棒!',
    '猜拳我一定能赢爸爸一次!', '去小超市挑件漂亮新衣服!', '扭蛋机转转转出大惊喜!', '吹彩虹泡泡满屋子飞呀!',
    '仙女棒一挥闪闪发光!', '纸飞机咻地飞过去咯!', '风车转起来像春天的风!', '八音盒的旋律好温柔呀!',
    '咚咚咚敲小鼓真好玩!', '星星灯照亮整个小房间!', '贴纸本贴满小红花喽!', '快去看看门口小信箱有新信!',
    '爸爸妈妈留了小礼物哦!', '吹灭许愿蜡烛愿望就会实现!', '去涂鸦画板画一幅画挂墙上!', '拍立得相册存了好多回忆!',
    '我已经是爱学习的小书虫啦!', '运动达人今天也要跑跑跳跳!', '哈哈宝贝正在努力长大中!', '2027元旦快乐，全家幸福!'
  ];

  const KINDER_CHARS = [
    { name: '哈哈', color: '#FF9EC2', ico: '👧' },
    { name: '小兔', color: '#FFF0F5', ico: '🐰' },
    { name: '小熊', color: '#C89262', ico: '🐻' },
    { name: '老师', color: '#8ED1B2', ico: '👩‍🏫' }
  ];

  const KINDER_GAMES = [
    { id: 1, name: '叠积木', ico: '🧱', desc: '看准中心落下方块' },
    { id: 2, name: '丢手绢', ico: '🧣', desc: '踩准节拍按按钮' },
    { id: 3, name: ' rhythm舞', ico: '💃', desc: '跟着节拍一起跳' },
    { id: 4, name: '分点心', ico: '🍪', desc: '和小兔小熊分享' }
  ];
  KINDER_GAMES[2].name = '节奏跳舞';

  function getMail(idx, save) {
    if (idx < 12) {
      const m = MAIL_BASE[idx];
      return {
        idx,
        sender: m.sender,
        title: m.title,
        b1: m.b1,
        b2: m.b2,
        isCandle: !!m.candle
      };
    }
    const who = ['爸爸 Seaven', '妈妈 公主', '微笑老师', '小兔同学', '小熊同学', '太阳公公', '小星星', '周末信使'];
    const w = idx % 8;
    const m = Math.floor(idx / 8) % 6;
    const cl = ITEMS[1][(save.wear_clothes || 0) % 6].name;
    const fd = (save.pref_food[0] >= save.pref_food[1]) ? '榴莲' : '巧克力';
    let b2 = '去游乐园冲个高分吧!';
    if (m === 0) b2 = '觉得你的' + cl + '真好看!';
    else if (m === 1) b2 = '记得多吃最爱的' + fd + '~';
    else if (m === 2) b2 = '已陪伴到第' + save.days_together + '天啦!';
    else if (m === 3) b2 = '今天有' + save.coins + '枚小金币咯!';
    else if (m === 4) b2 = '阅读技能越来越棒!';
    return {
      idx,
      sender: who[w].split(' ')[0],
      title: who[w] + '的信 #' + (idx + 1),
      b1: who[w] + '来信 #' + (idx + 1) + '：',
      b2,
      isCandle: (idx % 12 === 3)
    };
  }

  function itemOwned(save, cat, idx) {
    if (cat === 0) {
      if (idx === 0) return save.bag_durian || 0;
      if (idx === 1) return save.bag_choco || 0;
      if (idx === 2) return save.bag_icecream || 0;
      if (idx === 3) return save.bag_med || 0;
      if (idx === 4) return save.bag_toy || 0;
      return 0;
    }
    if (cat === 1) return idx === 0 ? 1 : (((save.owned_clothes || 1) >> idx) & 1);
    if (cat === 2) return idx === 0 ? 1 : (((save.owned_shoes || 1) >> idx) & 1);
    if (cat === 3) return idx === 0 ? 1 : (((save.owned_bags || 1) >> idx) & 1);
    if (cat === 4) return ((save.acc_unlocked || 1) >> (idx + 1)) & 1;
    if (cat === 5) return idx < 3 ? 1 : (((save.owned_props || 7) >> idx) & 1);
    return 0;
  }

  function getEvoStage(save) {
    const xp = save.growth_xp || 0;
    if (xp >= 210) return 3;
    if (xp >= 120) return 2;
    if (xp >= 50) return 1;
    return 0;
  }

  function getSkillLevel(xp) {
    return Math.min(5, 1 + Math.floor((xp || 0) / 10));
  }

  return {
    MUSIC_FILES, VOICE_LIST, DOODLE_PAL,
    SHOP_CATS, ITEMS, DECOR_CATS, DECOR_ITEMS, DECOR_PRESETS,
    FURNITURE, WISHES, GACHA_PRIZES, ALBUM_ITEMS,
    STAMPS, EVO_STAGES, PERSONALITIES, EMOTIONS,
    EVENT_TEXT, MAIL_BASE, SMART_LINES,
    KINDER_CHARS, KINDER_GAMES,
    MAIL_TEMPLATE_COUNT: 50,
    getMail, itemOwned, getEvoStage, getSkillLevel
  };
})();
