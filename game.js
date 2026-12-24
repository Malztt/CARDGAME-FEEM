/* =========================================================
   ไพ่ผสมสิบ (ฉบับคุณยาย) — Solo vs Bot
   3 Real Image Decks + 6 Real Card Backs + Smooth GPU Animations
   Strict ES5 JavaScript for 100% iPad Gen 2 (iOS 9.3.5) compatibility
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- CONSTANTS ---------------- */
  var SUITS = ['S', 'H', 'D', 'C'];
  var SUIT_SYMBOL = {
    S: '\u2660',
    H: '\u2665',
    D: '\u2666',
    C: '\u2663'
  };
  var SUIT_NAMES_TH = {
    S: 'โพดำ \u2660',
    H: 'โพแดง \u2665',
    D: 'ข้าวหลามตัด \u2666',
    C: 'ดอกจิก \u2663'
  };
  var RANK_LABELS = {
    1: 'A', 2: '2', 3: '3', 4: '4', 5: '5',
    6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
    11: 'J', 12: 'Q', 13: 'K'
  };
  /* ---------------- EXTENSIBLE COSMETIC CATALOGS (FREE + SHOP ITEMS) ----------------
     To add new Decks, Backs, or Table Themes in the future:
     just append 1 entry here + add its CSS class (.sprite-<key> / .back-pos-<key> / body.table-<key> + .dot-<key>).
     Side-expand selectors, Shop modal, Profile inventory, and Online lobby update automatically! */
  var DECK_CATALOG = [
    { key: 'deck1', name: 'คลาสสิก', desc: 'ไพ่ขาวเรียบหรู คมชัด', price: 0, badge: '' },
    { key: 'deck2', name: 'การ์ตูน', desc: 'การ์ตูนน่ารัก ตัวเลขใหญ่', price: 0, badge: '' },
    { key: 'deck3', name: 'ดำทอง', desc: 'พื้นดำลายทอง ถนอมสายตา', price: 0, badge: '' },
    { key: 'deck4', name: 'ดาราทอง', desc: 'กรมท่าทอง หรูหราสไตล์ดารา', price: 2000, badge: '' },
    { key: 'deck5', name: 'สีสัน', desc: 'แยก 4 สีตามดอก ดูง่ายมาก', price: 2000, badge: '' },
    { key: 'deck6', name: 'ไทยทองคำ', desc: 'มรกตลายไทย ขุนศึก-ราชินี-พระราชาทรงชฎา', price: 2000, badge: 'ใหม่' },
    { key: 'deck7', name: 'แมวเหมียวพาสเทล', desc: 'แยก 4 สีพาสเทล สดใส แก๊งแมวราชาสุดคิวท์', price: 2000, badge: 'ใหม่' },
    { key: 'deck8', name: 'คริมสันรอยัล', desc: 'แดงกำมะหยี่แชมเปญโกลด์ สง่างามระดับ VIP', price: 2000, badge: 'ใหม่' },
    { key: 'deck9', name: 'หินอ่อนโรสโกลด์', desc: 'ลายหินอ่อนไข่มุก ตัดขอบโรสโกลด์ละมุนตา', price: 2000, badge: 'VIP' },
    { key: 'deck10', name: 'พิกเซลอาร์ต', desc: 'ไพ่พิกเซลย้อนยุคน่ารัก แยก 4 สีสดใส', price: 2000, badge: 'ใหม่' },
    { key: 'deck11', name: 'ตัวต่อเลโก้', desc: 'ไพ่บล็อกตัวต่อ 3 มิติ อัศวิน-ราชินี-ราชา', price: 2000, badge: 'ใหม่' },
    { key: 'deck12', name: 'ริมทะเลซัมเมอร์', desc: 'ไพ่คลื่นทะเลสดใส ธีมพักร้อนสุดชิล', price: 2000, badge: 'ใหม่' },
    { key: 'deck13', name: 'GOT7 อากาเซ่', desc: 'ไพ่คอลเลกชัน GOT7 ครบ 7 เมมเบอร์และลายเซ็นสุดพิเศษ', price: 5000, badge: 'VIP' },
    { key: 'deck14', name: 'Game of Thrones', desc: 'ไพ่มหาศึกชิงบัลลังก์ ครบ 4 ตระกูลใหญ่แห่งเวสเทอรอส', price: 3000, badge: 'VIP' }
  ];

  var BACK_CATALOG = [
    { key: 'red', name: 'แดง', desc: 'ลายหลังไพ่แดงคลาสสิก', price: 0, badge: '' },
    { key: 'blue', name: 'น้ำเงิน', desc: 'ลายหลังไพ่น้ำเงินเรียบหรู', price: 0, badge: '' },
    { key: 'green', name: 'เขียว', desc: 'ลายหลังไพ่เขียวมรกต', price: 0, badge: '' },
    { key: 'gold', name: 'ดำทอง', desc: 'ลายหลังไพ่ดำทองหรูหรา', price: 1000, badge: '' },
    { key: 'sun', name: 'เหลือง', desc: 'ลายหลังไพ่เหลืองสดใส', price: 1000, badge: '' },
    { key: 'purple', name: 'ม่วง', desc: 'ลายหลังไพ่ม่วงลายวิจิตร', price: 1000, badge: '' },
    { key: 'back_thai', name: 'ลายไทยกนกทอง', desc: 'ลายกนกบัวทองบนพื้นเขียวนิล สุดวิจิตร', price: 1000, badge: 'ใหม่' },
    { key: 'back_phoenix', name: 'หงส์เพลิงทอง', desc: 'หงส์คู่ทองคำบนพื้นแดงทับทิม สง่างาม', price: 1000, badge: 'ใหม่' },
    { key: 'back_koi', name: 'ปลาคราฟมงคล', desc: 'ปลาคราฟคู่หยินหยางท่ามกลางดอกบัวทอง', price: 1000, badge: 'ใหม่' },
    { key: 'back_sakura', name: 'ซากุระจันทร์เพ็ญ', desc: 'จันทร์เพ็ญสีทองและกิ่งซากุระยามค่ำคืน', price: 1000, badge: 'ใหม่' },
    { key: 'back_peacock', name: 'นกยูงมรกต', desc: 'แววนกยูงสีครามทองบนพื้นหยกมรกต', price: 1000, badge: 'ใหม่' },
    { key: 'back_dragon', name: 'มังกรทอง VIP', desc: 'มังกรทองคำเปลวบนพื้นนิลดำ หรูหราที่สุด', price: 1000, badge: 'VIP' },
    { key: 'back_brick', name: 'ตัวต่อดำทอง', desc: 'หลังไพ่บล็อกตัวต่อสีดำตัดลายทองหรูหรา', price: 1000, badge: 'ใหม่' },
    { key: 'back_beach', name: 'เข็มทิศริมทะเล', desc: 'คลื่นสีฟ้าเข็มทิศหอยเชลล์และใบมะพร้าว', price: 1000, badge: 'ใหม่' },
    { key: 'back_got7', name: 'อากาเซ่ GOT7', desc: 'หลังไพ่นกอากาเซ่เขียวนีออนและมงกุฎ GOT7', price: 2000, badge: 'VIP' },
    { key: 'back_got', name: 'บัลลังก์เหล็ก GOT', desc: 'หลังไพ่ตราสัญลักษณ์ 7 อาณาจักร Game of Thrones โลหะทองโบราณ', price: 1000, badge: 'VIP' }
  ];

  var TABLE_CATALOG = [
    { key: 'emerald', name: 'เขียวคลาสสิก', desc: 'สักหลาดเขียวต้นตำรับ สบายตา', price: 0, badge: '' },
    { key: 'crimson', name: 'กำมะหยี่แดง', desc: 'โต๊ะกำมะหยี่แดงหรู ขอบทองคลาสสิก', price: 1000, badge: '' },
    { key: 'royal', name: 'น้ำเงิน VIP', desc: 'โต๊ะน้ำเงินรอยัล ขอบทองเรียบหรู', price: 1000, badge: '' },
    { key: 'teak', name: 'ไม้สักทอง', desc: 'โต๊ะไม้สักทองโบราณ สุดคลาสสิก', price: 1000, badge: '' },
    { key: 'purple', name: 'ม่วงอเมทิสต์', desc: 'สักหลาดม่วงกำมะหยี่ ขอบแชมเปญโกลด์', price: 1000, badge: 'ใหม่' },
    { key: 'jade', name: 'หยกโบราณ', desc: 'โต๊ะหยกเขียวอมฟ้า สงบเย็นสบายตา', price: 1000, badge: 'ใหม่' },
    { key: 'midnight', name: 'ดำมิดไนท์ VIP', desc: 'โต๊ะนิลดำสนิท ไพ่เด่นคมชัดระดับคาสิโน', price: 1000, badge: 'VIP' },
    { key: 'sakura', name: 'ไม้ซากุระ', desc: 'โต๊ะไม้โรสวูดชมพูอบอุ่น ขอบโรสโกลด์', price: 1000, badge: 'ใหม่' }
  ];

  var DECK_NAMES = {};
  var DECK_DESCS = {};
  var BACK_NAMES = {};
  var TABLE_THEMES = {};
  (function buildCatalogLookups() {
    var ci;
    for (ci = 0; ci < DECK_CATALOG.length; ci++) {
      DECK_NAMES[DECK_CATALOG[ci].key] = DECK_CATALOG[ci].name;
      DECK_DESCS[DECK_CATALOG[ci].key] = DECK_CATALOG[ci].desc;
    }
    for (ci = 0; ci < BACK_CATALOG.length; ci++) {
      BACK_NAMES[BACK_CATALOG[ci].key] = BACK_CATALOG[ci].name;
    }
    for (ci = 0; ci < TABLE_CATALOG.length; ci++) {
      TABLE_THEMES[TABLE_CATALOG[ci].key] = TABLE_CATALOG[ci];
    }
  })();

  function getCatalogByType(type) {
    if (type === 'deck') { return DECK_CATALOG; }
    if (type === 'back') { return BACK_CATALOG; }
    return TABLE_CATALOG;
  }

  function getCatalogItem(type, key) {
    var list = getCatalogByType(type);
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].key === key) { return list[i]; }
    }
    return null;
  }

  function getOwnedListForType(type) {
    if (type === 'deck') { return state.ownedDecks || []; }
    if (type === 'back') { return state.ownedBacks || []; }
    return state.unlockedThemes || [];
  }

  function isCosmeticOwned(type, key) {
    var item = getCatalogItem(type, key);
    if (!item) { return false; }
    if (!item.price || item.price <= 0) { return true; }
    var list = getOwnedListForType(type);
    return (list.indexOf(key) !== -1);
  }

  function grantCosmetic(type, key) {
    if (type === 'deck') {
      if (!state.ownedDecks) { state.ownedDecks = []; }
      if (state.ownedDecks.indexOf(key) === -1) { state.ownedDecks.push(key); }
    } else if (type === 'back') {
      if (!state.ownedBacks) { state.ownedBacks = []; }
      if (state.ownedBacks.indexOf(key) === -1) { state.ownedBacks.push(key); }
    } else {
      if (!state.unlockedThemes) { state.unlockedThemes = ['emerald']; }
      if (state.unlockedThemes.indexOf(key) === -1) { state.unlockedThemes.push(key); }
    }
  }

  function getOwnedCountByType(type) {
    var list = getCatalogByType(type);
    var cnt = 0;
    var i;
    for (i = 0; i < list.length; i++) {
      if (isCosmeticOwned(type, list[i].key)) { cnt++; }
    }
    return cnt;
  }

  function getUnownedShopCount() {
    var types = ['deck', 'back', 'table'];
    var t, i, cnt = 0;
    for (t = 0; t < types.length; t++) {
      var list = getCatalogByType(types[t]);
      for (i = 0; i < list.length; i++) {
        if (list[i].price > 0 && !isCosmeticOwned(types[t], list[i].key)) { cnt++; }
      }
    }
    return cnt;
  }
  var BET_RATES = {
    low: { key: 'low', label: 'กิน 1฿ / ถก 2฿', kin: 1, thok: 2, tong: 3, flush: 4, court: 5 },
    mid: { key: 'mid', label: 'กิน 5฿ / ถก 10฿', kin: 5, thok: 10, tong: 15, flush: 20, court: 25 },
    high: { key: 'high', label: 'กิน 20฿ / ถก 40฿', kin: 20, thok: 40, tong: 60, flush: 80, court: 100 }
  };
  var KO_START_CHIPS = 500;
  var KO_MIN_STAKE = 1;
  var KO_MULTIPLIER = 5;
  var KO_RUNNERUP_MULTIPLIER = 2;
  var KO_LEVELS = [
    { level: 1, name: 'Lv.1', label: 'กิน 10 / ถก 20 ฿', shortLabel: '10/20฿', kin: 10, thok: 20, tong: 30, flush: 40, court: 50 },
    { level: 2, name: 'Lv.2', label: 'กิน 20 / ถก 40 ฿', shortLabel: '20/40฿', kin: 20, thok: 40, tong: 60, flush: 80, court: 100 },
    { level: 3, name: 'Lv.3', label: 'กิน 30 / ถก 60 ฿', shortLabel: '30/60฿', kin: 30, thok: 60, tong: 90, flush: 120, court: 150 },
    { level: 4, name: 'Lv.4 เดือด!', label: 'กิน 50 / ถก 100 ฿', shortLabel: '50/100฿', kin: 50, thok: 100, tong: 150, flush: 200, court: 250 }
  ];
  var STORAGE_KEY = 'phasomsip_grandma_v6'; // Legacy single-save key (kept untouched as backup!)
  var PROFILES_STORAGE_KEY = 'phasomsip_grandma_profiles_v1';
  var MAX_PROFILES = 6;
  var PROFILE_AVATARS = ['spade', 'heart', 'diamond', 'club', 'king', 'queen', 'star', 'baht'];
  var AVATAR_SYMBOLS = {
    spade: '\u2660',
    heart: '\u2665',
    diamond: '\u2666',
    club: '\u2663',
    king: '\u265A',
    queen: '\u265B',
    star: '\u2605',
    baht: '\u0E3F'
  };
  function normalizeAvatarKey(val) {
    if (val && AVATAR_SYMBOLS[val]) { return val; }
    return 'spade';
  }
  function applyAvatarMedallion(el, avatarKey, sizeClass) {
    if (!el) { return; }
    var key = normalizeAvatarKey(avatarKey);
    el.className = 'avatar-medallion ' + (sizeClass || 'av-sm') + ' av-' + key;
    el.textContent = AVATAR_SYMBOLS[key];
  }

  /* ---------------- PLAYER RANKS & BOT PERSONALITIES ---------------- */

  var SPOKEN_RANKS = {
    1: 'เอซ', 2: 'สอง', 3: 'สาม', 4: 'สี่', 5: 'ห้า',
    6: 'หก', 7: 'เจ็ด', 8: 'แปด', 9: 'เก้า', 10: 'สิบ',
    11: 'แจ็ค', 12: 'แหม่ม', 13: 'คิง'
  };
  var SPOKEN_SUITS = {
    S: 'โพดำ', H: 'โพแดง', D: 'ข้าวหลามตัด', C: 'ดอกจิก'
  };

  function spokenCardName(card) {
    if (!card) { return ''; }
    return (SPOKEN_RANKS[card.rank] || String(card.rank)) + (SPOKEN_SUITS[card.suit] || '');
  }

  var PLAYER_RANKS = [
    { minScore: 0, icon: '\uD83C\uDF31', title: 'มือใหม่หัดจั่ว' },
    { minScore: 3, icon: '\uD83C\uDCCF', title: 'เซียนวงน้ำชา' },
    { minScore: 10, icon: '\u2B50', title: 'ขาใหญ่ประจำซอย' },
    { minScore: 25, icon: '\uD83D\uDC8E', title: 'เจ้าแม่ผสมสิบ' },
    { minScore: 50, icon: '\uD83D\uDC51', title: 'ตำนานโต๊ะเดือด' }
  ];

  var BOT_PERSONALITIES = {
    safe: { key: 'safe', label: 'สายเซฟ', avatar: '\u2663', passMult: 0.35, jackpotBonus: 0.65, pickDelta: 65 },
    bold: { key: 'bold', label: 'สายห้าว', avatar: '\u2665', passMult: 1.40, jackpotBonus: 1.45, pickDelta: 85 },
    sharp: { key: 'sharp', label: 'สายจำไพ่', avatar: '\u2660', passMult: 1.05, jackpotBonus: 1.15, pickDelta: 72 },
    chill: { key: 'chill', label: 'สายชิล', avatar: '\u2666', passMult: 0.85, jackpotBonus: 0.95, pickDelta: 75 }
  };
  var BOT_PERSONALITY_KEYS = ['safe', 'bold', 'sharp', 'chill'];

  function getBotPersonality(botName) {
    if (!botName) { return BOT_PERSONALITIES.chill; }
    var h = 0;
    var i;
    for (i = 0; i < botName.length; i++) {
      h = (h * 31 + botName.charCodeAt(i)) % 997;
    }
    var k = BOT_PERSONALITY_KEYS[h % BOT_PERSONALITY_KEYS.length];
    return BOT_PERSONALITIES[k] || BOT_PERSONALITIES.chill;
  }

  function isTableThemeUnlocked(themeKey) {
    return isCosmeticOwned('table', themeKey);
  }

  function getPlayerRank(wins, trophies, bestNet) {
    var pts = (wins || 0) + (trophies || 0) * 6 + Math.floor(Math.max(0, (bestNet || 0) - 100) / 150);
    var res = PLAYER_RANKS[0];
    var i;
    for (i = 0; i < PLAYER_RANKS.length; i++) {
      if (pts >= PLAYER_RANKS[i].minScore) {
        res = PLAYER_RANKS[i];
      }
    }
    return res;
  }

  function buildDefaultStats() {
    return {
      totalGames: 0,
      losses: 0,
      draws: 0,
      thokWins: 0,
      kinWins: 0,
      flushWins: 0,
      courtWins: 0,
      tongCount: 0,
      winStreak: 0,
      bestStreak: 0
    };
  }

  var GAME_SPEEDS = {
    slow:   { key: 'slow',   mult: 1.45, hudLabel: '\uD83D\uDC22 ช้า',    fullLabel: 'ช้า-สบายตา' },
    normal: { key: 'normal', mult: 1.00, hudLabel: '\u26A1 ปกติ',        fullLabel: 'ปกติ' },
    fast:   { key: 'fast',   mult: 0.55, hudLabel: '\uD83D\uDE80 ไว',    fullLabel: 'ไวทันใจ' }
  };
  var GAME_SPEED_ORDER = ['slow', 'normal', 'fast'];

  function getSpeedMult() {
    var sk = (state.settings && state.settings.gameSpeed && GAME_SPEEDS[state.settings.gameSpeed])
      ? state.settings.gameSpeed
      : 'normal';
    return GAME_SPEEDS[sk].mult;
  }
  var profileStore = {
    activeId: 'p_1',
    profiles: []
  };

  function getBetRate() {
    if (state.ko && state.ko.active) {
      return KO_LEVELS[state.ko.levelIdx] || KO_LEVELS[0];
    }
    return BET_RATES[state.settings.bet] || BET_RATES.low;
  }

  /* ---------------- STATE ---------------- */
  var state = {
    screen: 'title', // 'title' | 'lobby' | 'rules' | 'game'
    hasSave: false,
    startingMoney: 100,
    pickedStartCash: 100,
    playerScore: 100,
    playerDebt: 0,
    botScore: 100,
    bots: [],          // Array of bot objects for 1..3 bots: { index, name, score, hand, discard, speech }
    activeBotIdx: 0,
    drawnBotIdx: 0,
    totalWins: 0,
    trophies: 0,       // Knockout mode championships won!
    bestNetWorth: 100,
    unlockedThemes: ['emerald'],
    ownedDecks: [],
    ownedBacks: [],
    redeemedCodes: [],
    openCosmeticDrawer: null, // null | 'deck' | 'back' | 'table'
    shopTab: 'deck',          // 'deck' | 'back' | 'table'
    stats: buildDefaultStats(),
    roundNum: 1,
    nextStarter: 'player', // 'player' | 'bot_0' | 'bot_1' | 'bot_2' — winner of previous round goes first next round
    ko: {
      active: false,
      buyIn: 100,
      prizePool: 400,
      roundNum: 1,
      levelIdx: 0,
      eliminated: [],
      savedWallet: null,
      finished: false,
      playerPlace: 0
    },
    deck: [],
    jokerCard: null,
    jokerRank: null,
    deadRank: null,
    playerHand: [],
    manualPairs: [],   // Explicit pairs in playerHand: [ [idA, idB], ... ]
    botHand: [],
    playerDiscard: [], // Right pile (Player discards here)
    botDiscard: [],    // Left pile (Last bot's discard; Player can pick up)
    turnKnockBlocked: false,  // True when turn card came from discard pile or player chose to Pass knock
    pickedCardId: null,       // Card ID picked from left discard this turn (cannot re-discard same card)
    drawWinQueue: [],         // Priority-sorted simultaneous win candidates on current drawn card
    roundMemory: { picks: {}, keeps: {} }, // Strictly visible table actions in current round (picks & face-up keeps ONLY — never knows silent passes!)
    drawnCard: null,   // Face-up card currently in center spotlight
    drawnOwner: null,  // 'player' or 'bot'
    lastAcquireSource: null, // 'draw' | 'pick'
    phase: 'INIT',     // DEALING, PLAYER_CHOOSE, PLAYER_CAN_THOK, PLAYER_CAN_KNOCK_PICK, PLAYER_CAN_STEAL_KIN, PLAYER_DISCARD, BOT_TURN, ROUND_END
    busy: false,
    selectedIndex: -1,
    newlyAddedId: null,
    timers: [],
    rotateDismissed: false,
    stageScale: 1,
    stageOffsetX: 0,
    stageOffsetY: 0,
    settings: {
      sound: true,
      voice: true,             // Thai Web Speech voice callouts (toggleable)
      tableTheme: 'emerald',   // 'emerald' | 'crimson' | 'royal' | 'teak'
      deck: 'deck1',           // 'deck1' | 'deck2' | 'deck3' | 'deck4' | 'deck5'
      back: 'red',             // 'red' | 'blue' | 'green' | 'gold' | 'sun' | 'purple'
      mode: 'easy',            // 'easy' | 'normal' | 'master' | 'knockout'
      bet: 'low',              // 'low' (1/2) | 'mid' (5/10) | 'high' (20/40)
      botCount: 1,             // 1 | 2 | 3 bots (2..4 players total)
      koStake: 100,            // Custom wager for Knockout Mode (wins 3x!)
      seniorMode: false        // Elderly/Senior Mode: giant cards & fonts, zero clutter
    }
  };

  /* ---------------- DOM REFERENCES ---------------- */
  var dom = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheDom() {
    dom.viewportWrap = $('viewport-wrap');
    dom.stage = $('stage');
    dom.fxLayer = $('fx-layer');
    dom.rotateOverlay = $('rotate-overlay');
    dom.btnDismissRotate = $('btn-dismiss-rotate');

    // Title, Lobby & Pre-game Rules Screen
    dom.titleScreen = $('title-screen');
    dom.titleLogoFan = $('title-logo-fan');
    dom.titleLogoHeading = $('title-logo-heading');
    dom.titleContinuePanel = $('title-continue-panel');
    dom.titleFirstPanel = $('title-first-panel');
    dom.titleWealthIcon = $('title-wealth-icon');
    dom.titleCashVal = $('title-cash-val');
    dom.titleDebtWrap = $('title-debt-wrap');
    dom.titleDebtVal = $('title-debt-val');
    dom.titleWinsVal = $('title-wins-val');
    dom.titleBestVal = $('title-best-val');
    dom.btnContinueGame = $('btn-continue-game');
    dom.btnOpenNewGame = $('btn-open-newgame');
    dom.btnFirstStart = $('btn-first-start');

    dom.newgameOverlay = $('newgame-overlay');
    dom.btnCancelNewGame = $('btn-cancel-newgame');
    dom.btnConfirmNewGame = $('btn-confirm-newgame');

    dom.lobbyScreen = $('lobby-screen');
    dom.rulesScreen = $('rules-screen');
    dom.gameScreen = $('game-screen');
    dom.lobbyScorePill = $('lobby-score-pill');
    dom.lobbyWealthIcon = $('lobby-wealth-icon');
    dom.lobbyCashVal = $('lobby-cash-val');
    dom.lobbyDebtPill = $('lobby-debt-pill');
    dom.lobbyWinsVal = $('lobby-wins-val');
    dom.lobbyBestVal = $('lobby-best-val');
    dom.previewCardBack = $('preview-card-back');
    dom.previewCard1 = $('preview-card-1');
    dom.previewCard2 = $('preview-card-2');
    dom.previewCard3 = $('preview-card-3');
    dom.lobbyPreviewTitle = $('lobby-preview-title');
    dom.lobbyPreviewDesc = $('lobby-preview-desc');
    dom.btnLobbyTitle = $('btn-lobby-title');
    dom.btnToRules = $('btn-to-rules');
    dom.rulesSelectionSummary = $('rules-selection-summary');
    dom.rulesMoneyHeading = $('rules-money-heading');
    dom.rulesTagCourt = $('rules-tag-court');
    dom.rulesTagFlush = $('rules-tag-flush');
    dom.rulesTagTong = $('rules-tag-tong');
    dom.rulesTagThok = $('rules-tag-thok');
    dom.rulesTagKin = $('rules-tag-kin');
    dom.rulesP2Court = $('rules-p2-court');
    dom.rulesP2Flush = $('rules-p2-flush');
    dom.rulesP2ThokKin = $('rules-p2-thokkin');
    dom.rulesP2Tong = $('rules-p2-tong');
    dom.rulesDemoThok = $('rules-demo-thok');
    dom.btnRulesPrev = $('btn-rules-prev');
    dom.btnRulesNext = $('btn-rules-next');
    dom.rulesPageIndicator = $('rules-page-indicator');
    dom.btnRulesBack = $('btn-rules-back');
    dom.btnStartGame = $('btn-start-game');

    // Top HUD & Left Cash Mats
    dom.hudBotLabel = $('hud-bot-label');
    dom.hudBotUnit = $('hud-bot-unit');
    dom.botScore = $('bot-score');
    dom.playerScore = $('player-score');
    dom.hudPlayerWealthIcon = $('hud-player-wealth-icon');
    dom.hudDebtTag = $('hud-debt-tag');
    dom.botChipDelta = $('bot-chip-delta');
    dom.playerChipDelta = $('player-chip-delta');
    dom.botMoneyPile = $('bot-money-pile');
    dom.botMatOwner = $('bot-mat-owner');
    dom.botMatAmount = $('bot-mat-amount');
    dom.botCashVisual = $('bot-cash-visual');
    dom.playerMoneyPile = $('player-money-pile');
    dom.playerMatAmount = $('player-mat-amount');
    dom.playerDebtBanner = $('player-debt-banner');
    dom.playerCashVisual = $('player-cash-visual');
    dom.roundNum = $('round-num');
    dom.hudJoker = $('hud-joker');
    dom.hudDead = $('hud-dead');
    dom.hudDeck = $('hud-deck');

    dom.btnFullscreen = $('btn-fullscreen');
    dom.btnTitleFullscreen = $('btn-title-fullscreen');
    dom.btnTitleSenior = $('btn-title-senior');
    dom.titleSeniorStatus = $('title-senior-status');
    dom.btnLobbyFullscreen = $('btn-lobby-fullscreen');
    dom.btnLobbySenior = $('btn-lobby-senior');
    dom.btnLobbyRules = $('btn-lobby-rules');
    dom.btnSound = $('btn-sound');
    dom.btnVoice = $('btn-voice');
    dom.btnRules = $('btn-rules');
    dom.btnHome = $('btn-home');
    dom.titleRankBadge = $('title-rank-badge');
    dom.titleStreakBadge = $('title-streak-badge');
    dom.tensionBadge = $('tension-badge');
    dom.centerZone = $('center-zone');
    dom.profileStatsStrip = $('profile-stats-strip');
    dom.themeBuyOverlay = $('theme-buy-overlay');
    dom.themeBuyPreview = $('theme-buy-preview');
    dom.themeBuyTitle = $('theme-buy-title');
    dom.themeBuyDesc = $('theme-buy-desc');
    dom.btnThemeBuyCancel = $('btn-theme-buy-cancel');
    dom.btnThemeBuyConfirm = $('btn-theme-buy-confirm');

    // Shop & Side-Expand Cosmetic Drawers
    dom.btnLobbyShop = $('btn-lobby-shop');
    dom.lobbyShopBadge = $('lobby-shop-badge');
    dom.btnLobbyStats = $('btn-lobby-stats');
    dom.btnStudioShop = $('btn-studio-shop');
    dom.lobbySpeedChoices = $('lobby-speed-choices');
    dom.btnSpeed = $('btn-speed');
    dom.soloTurnBanner = $('solo-turn-banner');

    dom.btnProfileOpenAnalytics = $('btn-profile-open-analytics');
    dom.analyticsOverlay = $('analytics-overlay');
    dom.btnCloseAnalytics = $('btn-close-analytics');
    dom.analyticsTabs = $('analytics-tabs');
    dom.analyticsPanelStats = $('analytics-panel-stats');
    dom.analyticsPanelTransfer = $('analytics-panel-transfer');
    dom.anAvatar = $('an-avatar');
    dom.anName = $('an-name');
    dom.anRank = $('an-rank');
    dom.anStreakLine = $('an-streak-line');
    dom.anWinrate = $('an-winrate');
    dom.anGamesSub = $('an-games-sub');
    dom.anCash = $('an-cash');
    dom.anBestSub = $('an-best-sub');
    dom.anTrophies = $('an-trophies');
    dom.anItemsSub = $('an-items-sub');
    dom.anHandGrid = $('an-hand-grid');
    dom.transferIdleBox = $('transfer-idle-box');
    dom.btnCreateTransfer = $('btn-create-transfer');
    dom.transferActiveBox = $('transfer-active-box');
    dom.transferCodeDisplay = $('transfer-code-display');
    dom.transferActiveMeta = $('transfer-active-meta');
    dom.btnCopySaveCode = $('btn-copy-save-code');
    dom.btnCancelTransfer = $('btn-cancel-transfer');
    dom.transferClaimInput = $('transfer-claim-input');
    dom.btnClaimTransfer = $('btn-claim-transfer');
    dom.saveImportStatus = $('save-import-status');
    dom.fanRowDeck = $('fan-row-deck');
    dom.fanTriggerDeck = $('fan-trigger-deck');
    dom.fanThumbDeck = $('fan-thumb-deck');
    dom.fanValDeck = $('fan-val-deck');
    dom.fanCountDeck = $('fan-count-deck');
    dom.fanTrayDeck = $('fan-tray-deck');

    dom.fanRowBack = $('fan-row-back');
    dom.fanTriggerBack = $('fan-trigger-back');
    dom.fanThumbBack = $('fan-thumb-back');
    dom.fanValBack = $('fan-val-back');
    dom.fanCountBack = $('fan-count-back');
    dom.fanTrayBack = $('fan-tray-back');

    dom.fanRowTable = $('fan-row-table');
    dom.fanTriggerTable = $('fan-trigger-table');
    dom.fanThumbTable = $('fan-thumb-table');
    dom.fanValTable = $('fan-val-table');
    dom.fanCountTable = $('fan-count-table');
    dom.fanTrayTable = $('fan-tray-table');

    dom.shopOverlay = $('shop-overlay');
    dom.btnCloseShop = $('btn-close-shop');
    dom.shopWalletVal = $('shop-wallet-val');
    dom.shopTabsWrap = $('shop-tabs');
    dom.shopGrid = $('shop-grid');

    // Table
    dom.botHand = $('bot-hand');
    dom.botSpeech = $('bot-speech');
    dom.multiBotsRow = $('multi-bots-row');

    dom.leftZone = $('left-zone');
    dom.leftZoneTitle = $('left-zone-title');
    dom.botDiscardSlot = $('bot-discard-slot');
    dom.botDiscardHint = $('bot-discard-hint');
    dom.botDiscardCount = $('bot-discard-count');

    dom.drawPileSlot = $('draw-pile-slot');
    dom.drawPileHint = $('draw-pile-hint');
    dom.drawPileCount = $('draw-pile-count');

    dom.jokerCardSlot = $('joker-card-slot');
    dom.deadCardNote = $('dead-card-note');

    dom.drawnSpotlight = $('drawn-spotlight');
    dom.drawnSpotlightTitle = $('drawn-spotlight-title');
    dom.drawnCardSlot = $('drawn-card-slot');
    dom.drawnSpotlightSub = $('drawn-spotlight-sub');

    dom.rightZone = $('right-zone');
    dom.playerDiscardSlot = $('player-discard-slot');
    dom.playerDiscardHint = $('player-discard-hint');
    dom.playerDiscardCount = $('player-discard-count');

    // Action Bar & Player Hand
    dom.statusBanner = $('status-banner');
    dom.btnKnockThok = $('btn-knock-thok');
    dom.btnKnockKin = $('btn-knock-kin');
    dom.btnPassKin = $('btn-pass-kin');
    dom.btnKeepDrawn = $('btn-keep-drawn');
    dom.btnDiscardDrawn = $('btn-discard-drawn');
    dom.btnDiscardSelected = $('btn-discard-selected');
    dom.btnSortHand = $('btn-sort-hand');

    dom.playerArea = $('player-area');
    dom.playerHand = $('player-hand');
    dom.dragToast = $('drag-toast');

    // Overlays
    dom.resultOverlay = $('result-overlay');
    dom.resultBadge = $('result-badge');
    dom.resultTitle = $('result-title');
    dom.resultDesc = $('result-desc');
    dom.resultWinnerLabel = $('result-winner-label');
    dom.resultWinnerCards = $('result-winner-cards');
    dom.resultOtherLabel = $('result-other-label');
    dom.resultOtherCards = $('result-other-cards');
    dom.resultPlayerIcon = $('result-player-icon');
    dom.resultPlayerScore = $('result-player-score');
    dom.resultDebtNote = $('result-debt-note');
    dom.resultBotHeaderText = $('result-bot-header-text');
    dom.resultBotScore = $('result-bot-score');
    dom.resultMultiBotsSummary = $('result-multi-bots-summary');
    dom.resultBotNote = $('result-bot-note');
    dom.btnBorrowInResult = $('btn-borrow-in-result');
    dom.btnNextRound = $('btn-next-round');
    dom.btnResultLobby = $('btn-result-lobby');

    // Epic Opening Tong Showcase Overlay
    dom.tongOverlay = $('tong-overlay');
    dom.tongModal = $('tong-modal');
    dom.tongFxBurst = $('tong-fx-burst');
    dom.tongCrownPill = $('tong-crown-pill');
    dom.tongTitle = $('tong-title');
    dom.tongSubtitle = $('tong-subtitle');
    dom.tongCardsFan = $('tong-cards-fan');
    dom.tongPayoutPill = $('tong-payout-pill');
    dom.btnTongContinue = $('btn-tong-continue');

    dom.borrowOverlay = $('borrow-overlay');
    dom.borrowNoteImg = $('borrow-note-img');
    dom.borrowModalDesc = $('borrow-modal-desc');
    dom.borrowPresetRow = $('borrow-preset-row');
    dom.btnBorrowMinus = $('btn-borrow-minus');
    dom.btnBorrowPlus = $('btn-borrow-plus');
    dom.borrowAmountVal = $('borrow-amount-val');
    dom.borrowAmountSlider = $('borrow-amount-slider');
    dom.btnBorrowHome = $('btn-borrow-home');
    dom.btnConfirmBorrow = $('btn-confirm-borrow');
    dom.secretCodeOverlay = $('secret-code-overlay');
    dom.secretCodeInput = $('secret-code-input');
    dom.secretCodeMsg = $('secret-code-msg');
    dom.btnSecretCodeClose = $('btn-secret-code-close');
    dom.btnSecretCodeSubmit = $('btn-secret-code-submit');

    dom.rulesOverlay = $('rules-overlay');
    dom.btnCloseRules = $('btn-close-rules');
    dom.btnOkRules = $('btn-ok-rules');

    dom.fullscreenOverlay = $('fullscreen-overlay');
    dom.btnCloseFsGuide = $('btn-close-fs-guide');

    // Knockout mode (โหมดโต๊ะเดือดคัดออก) DOM elements
    dom.titleTrophyWrap = $('title-trophy-wrap');
    dom.titleTrophyVal = $('title-trophy-val');
    dom.lobbyTrophySep = $('lobby-trophy-sep');
    dom.lobbyTrophyWrap = $('lobby-trophy-wrap');
    dom.lobbyTrophyVal = $('lobby-trophy-val');
    dom.modeCardKnockout = $('mode-card-knockout');
    dom.lobbyKoTrophyPill = $('lobby-ko-trophy-pill');
    dom.lobbyBotcountBlock = $('lobby-botcount-block');
    dom.lobbyBetBlock = $('lobby-bet-block');
    dom.lobbyKoInfo = $('lobby-ko-info');
    dom.koLobbyPrize = $('ko-lobby-prize');
    dom.koLobbyNote = $('ko-lobby-note');
    dom.koStakeInput = $('ko-stake-input');
    dom.btnKoQ100 = $('btn-ko-q100');
    dom.btnKoQHalf = $('btn-ko-qhalf');
    dom.btnKoQAll = $('btn-ko-qall');
    dom.koHudPill = $('ko-hud-pill');
    dom.koResultBanner = $('ko-result-banner');
    dom.koExitOverlay = $('ko-exit-overlay');
    dom.koExitDesc = $('ko-exit-desc');
    dom.btnKoExitCancel = $('btn-ko-exit-cancel');
    dom.btnKoExitConfirm = $('btn-ko-exit-confirm');

    // Local Multi-Player Profile DOM elements
    dom.btnTitleProfile = $('btn-title-profile');
    dom.titleProfileAvatar = $('title-profile-avatar');
    dom.titleProfileName = $('title-profile-name');
    dom.btnLobbyProfile = $('btn-lobby-profile');
    dom.lobbyProfileAvatar = $('lobby-profile-avatar');
    dom.lobbyProfileName = $('lobby-profile-name');
    dom.profileOverlay = $('profile-overlay');
    dom.profileModalHeading = $('profile-modal-heading');
    dom.btnCloseProfile = $('btn-close-profile');
    dom.profileListView = $('profile-list-view');
    dom.profileCardsGrid = $('profile-cards-grid');
    dom.profileFormView = $('profile-form-view');
    dom.profileNameInput = $('profile-name-input');
    dom.btnProfileSeniorOpt = $('btn-profile-senior-opt');
    dom.btnProfileFormBack = $('btn-profile-form-back');
    dom.btnProfileDelete = $('btn-profile-delete');
    dom.btnProfileSave = $('btn-profile-save');
  }

  /* ---------------- MULTI-PLAYER LOCAL STORAGE (Non-Destructive Migration, Safe for iOS 9) ---------------- */
  function buildDefaultProfileData(startCash, seniorModeOn) {
    var cash = (typeof startCash === 'number' && startCash > 0) ? startCash : 100;
    return {
      hasSave: (typeof startCash === 'number' && startCash > 0),
      startingMoney: cash,
      playerScore: cash,
      playerDebt: 0,
      botScore: cash,
      botsMeta: [],
      totalWins: 0,
      trophies: 0,
      bestNetWorth: cash,
      unlockedThemes: ['emerald'],
      ownedDecks: [],
      ownedBacks: [],
      stats: buildDefaultStats(),
      roundNum: 1,
      nextStarter: 'player',
      settings: {
        sound: true,
        voice: true,
        gameSpeed: 'normal',
        tableTheme: 'emerald',
        deck: 'deck1',
        back: 'red',
        mode: 'easy',
        bet: 'low',
        botCount: 1,
        koStake: Math.min(cash, 100),
        seniorMode: !!seniorModeOn
      }
    };
  }

  function extractCurrentStatePayload() {
    var sw = (state.ko && state.ko.active && state.ko.savedWallet) ? state.ko.savedWallet : null;
    var botsSource = sw ? sw.bots : state.bots;
    var botsMeta = [];
    var bi;
    for (bi = 0; bi < botsSource.length; bi++) {
      botsMeta.push({ name: botsSource[bi].name, score: botsSource[bi].score });
    }
    var savePlayerScore = sw ? sw.playerScore : state.playerScore;
    var savePlayerDebt = sw ? sw.playerDebt : state.playerDebt;
    var saveBotScore = sw ? sw.botScore : state.botScore;
    var saveRoundNum = sw ? sw.roundNum : state.roundNum;
    var saveNextStarter = sw ? sw.nextStarter : state.nextStarter;
    var saveSettings = {
      sound: state.settings.sound,
      voice: state.settings.voice !== false,
      gameSpeed: (state.settings.gameSpeed && GAME_SPEEDS[state.settings.gameSpeed]) ? state.settings.gameSpeed : 'normal',
      tableTheme: state.settings.tableTheme || 'emerald',
      deck: state.settings.deck,
      back: state.settings.back,
      mode: state.settings.mode,
      bet: sw ? sw.bet : state.settings.bet,
      botCount: sw ? sw.botCount : state.settings.botCount,
      koStake: state.settings.koStake,
      seniorMode: !!state.settings.seniorMode
    };
    var st = state.stats || buildDefaultStats();
    return {
      hasSave: state.hasSave,
      startingMoney: state.startingMoney,
      playerScore: savePlayerScore,
      playerDebt: savePlayerDebt,
      botScore: saveBotScore,
      botsMeta: botsMeta,
      totalWins: state.totalWins,
      trophies: state.trophies,
      bestNetWorth: Math.max(state.bestNetWorth, savePlayerScore - savePlayerDebt),
      unlockedThemes: (state.unlockedThemes && state.unlockedThemes.length > 0) ? state.unlockedThemes.slice() : ['emerald'],
      ownedDecks: (state.ownedDecks && state.ownedDecks.length > 0) ? state.ownedDecks.slice() : [],
      ownedBacks: (state.ownedBacks && state.ownedBacks.length > 0) ? state.ownedBacks.slice() : [],
      redeemedCodes: (state.redeemedCodes && state.redeemedCodes.length > 0) ? state.redeemedCodes.slice() : [],
      stats: {
        totalGames: Math.max(st.totalGames || 0, state.totalWins || 0),
        losses: st.losses || 0,
        draws: st.draws || 0,
        thokWins: st.thokWins || 0,
        kinWins: st.kinWins || 0,
        flushWins: st.flushWins || 0,
        courtWins: st.courtWins || 0,
        tongCount: st.tongCount || 0,
        winStreak: st.winStreak || 0,
        bestStreak: st.bestStreak || 0
      },
      roundNum: saveRoundNum,
      nextStarter: saveNextStarter,
      settings: saveSettings
    };
  }

  function applyProfileDataToState(parsed) {
    // Reset all per-profile fields cleanly first so zero fields ever leak across profiles!
    state.hasSave = false;
    lastDisplayedPlayerCash = null;
    state.startingMoney = 100;
    state.pickedStartCash = 100;
    state.playerScore = 100;
    state.playerDebt = 0;
    state.botScore = 100;
    state.bots = [];
    state.totalWins = 0;
    state.trophies = 0;
    state.bestNetWorth = 100;
    state.unlockedThemes = ['emerald'];
    state.ownedDecks = [];
    state.ownedBacks = [];
    state.redeemedCodes = [];
    state.stats = buildDefaultStats();
    state.roundNum = 1;
    state.nextStarter = 'player';
    state.settings = {
      sound: true,
      voice: true,
      gameSpeed: 'normal',
      tableTheme: 'emerald',
      deck: 'deck1',
      back: 'red',
      mode: 'easy',
      bet: 'low',
      botCount: 1,
      koStake: 100,
      seniorMode: false
    };

    if (!parsed) { return; }
    if (parsed.hasSave) { state.hasSave = true; }
    if (typeof parsed.startingMoney === 'number' && parsed.startingMoney > 0) {
      state.startingMoney = parsed.startingMoney;
      state.pickedStartCash = parsed.startingMoney;
    }
    if (typeof parsed.playerScore === 'number') { state.playerScore = Math.max(0, parsed.playerScore); }
    if (typeof parsed.playerDebt === 'number') { state.playerDebt = Math.max(0, parsed.playerDebt); }
    if (typeof parsed.botScore === 'number') { state.botScore = Math.max(0, parsed.botScore); }
    if (typeof parsed.totalWins === 'number') { state.totalWins = Math.max(0, parsed.totalWins); }
    if (typeof parsed.trophies === 'number') { state.trophies = Math.max(0, parsed.trophies); }
    if (typeof parsed.bestNetWorth === 'number') {
      state.bestNetWorth = Math.max(parsed.bestNetWorth, state.playerScore - state.playerDebt);
    } else {
      state.bestNetWorth = Math.max(state.startingMoney, state.playerScore - state.playerDebt);
    }
    if (typeof parsed.roundNum === 'number' && parsed.roundNum >= 1) { state.roundNum = parsed.roundNum; }
    if (parsed.nextStarter === 'player' || parsed.nextStarter === 'bot' ||
      parsed.nextStarter === 'bot_0' || parsed.nextStarter === 'bot_1' || parsed.nextStarter === 'bot_2') {
      state.nextStarter = parsed.nextStarter;
    }
    if (parsed.unlockedThemes && parsed.unlockedThemes.length > 0) {
      state.unlockedThemes = parsed.unlockedThemes.slice();
    }
    if (state.unlockedThemes.indexOf('emerald') === -1) {
      state.unlockedThemes.push('emerald');
    }
    if (parsed.ownedDecks && parsed.ownedDecks.length > 0) {
      state.ownedDecks = parsed.ownedDecks.slice();
    }
    if (parsed.ownedBacks && parsed.ownedBacks.length > 0) {
      state.ownedBacks = parsed.ownedBacks.slice();
    }
    if (parsed.redeemedCodes && parsed.redeemedCodes.length > 0) {
      state.redeemedCodes = parsed.redeemedCodes.slice();
    }
    if (parsed.stats) {
      var parsedWins = Math.max(0, state.totalWins || 0);
      var parsedGames = Math.max(0, parsed.stats.totalGames || 0);
      state.stats = {
        totalGames: Math.max(parsedGames, parsedWins),
        losses: Math.max(0, parsed.stats.losses || 0),
        draws: Math.max(0, parsed.stats.draws || 0),
        thokWins: Math.max(0, parsed.stats.thokWins || 0),
        kinWins: Math.max(0, parsed.stats.kinWins || 0),
        flushWins: Math.max(0, parsed.stats.flushWins || 0),
        courtWins: Math.max(0, parsed.stats.courtWins || 0),
        tongCount: Math.max(0, parsed.stats.tongCount || 0),
        winStreak: Math.max(0, parsed.stats.winStreak || 0),
        bestStreak: Math.max(0, parsed.stats.bestStreak || 0)
      };
    }
    if (parsed.settings) {
      if (typeof parsed.settings.sound === 'boolean') { state.settings.sound = parsed.settings.sound; }
      if (typeof parsed.settings.voice === 'boolean') { state.settings.voice = parsed.settings.voice; }
      if (parsed.settings.gameSpeed && GAME_SPEEDS[parsed.settings.gameSpeed]) {
        state.settings.gameSpeed = parsed.settings.gameSpeed;
      }
      if (parsed.settings.tableTheme && TABLE_THEMES[parsed.settings.tableTheme] && isCosmeticOwned('table', parsed.settings.tableTheme)) {
        state.settings.tableTheme = parsed.settings.tableTheme;
      }
      if (parsed.settings.deck && isCosmeticOwned('deck', parsed.settings.deck)) {
        state.settings.deck = parsed.settings.deck;
      }
      if (parsed.settings.back && isCosmeticOwned('back', parsed.settings.back)) {
        state.settings.back = parsed.settings.back;
      }
      if (parsed.settings.mode === 'easy' || parsed.settings.mode === 'normal' ||
        parsed.settings.mode === 'master' || parsed.settings.mode === 'knockout') {
        state.settings.mode = parsed.settings.mode;
      }
      if (parsed.settings.bet && BET_RATES[parsed.settings.bet]) { state.settings.bet = parsed.settings.bet; }
      if (parsed.settings.botCount === 1 || parsed.settings.botCount === 2 || parsed.settings.botCount === 3) {
        state.settings.botCount = parsed.settings.botCount;
      }
      if (typeof parsed.settings.koStake === 'number' && parsed.settings.koStake >= KO_MIN_STAKE) {
        state.settings.koStake = Math.floor(parsed.settings.koStake);
      }
      if (typeof parsed.settings.seniorMode === 'boolean') {
        state.settings.seniorMode = parsed.settings.seniorMode;
      }
    }
    if (parsed.botsMeta && parsed.botsMeta.length > 0) {
      state.bots = [];
      var bm;
      for (bm = 0; bm < parsed.botsMeta.length; bm++) {
        var meta = parsed.botsMeta[bm];
        if (meta && meta.name && typeof meta.score === 'number') {
          state.bots.push({
            index: bm,
            name: meta.name,
            score: Math.max(0, meta.score),
            hand: [],
            discard: [],
            speech: ''
          });
        }
      }
    }
  }

  function getActiveProfile() {
    var i;
    for (i = 0; i < profileStore.profiles.length; i++) {
      if (profileStore.profiles[i].id === profileStore.activeId) {
        return profileStore.profiles[i];
      }
    }
    if (profileStore.profiles.length > 0) {
      profileStore.activeId = profileStore.profiles[0].id;
      return profileStore.profiles[0];
    }
    return null;
  }

  function writeProfileStore() {
    try {
      window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profileStore));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function loadSavedData() {
    try {
      var rawStore = window.localStorage.getItem(PROFILES_STORAGE_KEY);
      if (rawStore) {
        var parsedStore = JSON.parse(rawStore);
        if (parsedStore && parsedStore.profiles && parsedStore.profiles.length > 0) {
          profileStore.activeId = parsedStore.activeId || parsedStore.profiles[0].id;
          profileStore.profiles = parsedStore.profiles;
          var act = getActiveProfile();
          applyProfileDataToState(act ? act.data : null);
          return;
        }
      }

      // First run after upgrade: NON-DESTRUCTIVE migration from legacy STORAGE_KEY (never deletes legacy key!)
      var legacyData = null;
      var rawLegacy = window.localStorage.getItem(STORAGE_KEY);
      if (rawLegacy) {
        try {
          legacyData = JSON.parse(rawLegacy);
        } catch (eLegacy) {
          legacyData = null;
        }
      }
      var firstData = legacyData || buildDefaultProfileData();
      profileStore.activeId = 'p_1';
      profileStore.profiles = [{
        id: 'p_1',
        name: 'ผู้เล่น 1',
        avatar: PROFILE_AVATARS[0],
        data: firstData
      }];
      writeProfileStore();
      applyProfileDataToState(firstData);
    } catch (e) {
      profileStore.activeId = 'p_1';
      profileStore.profiles = [{
        id: 'p_1',
        name: 'ผู้เล่น 1',
        avatar: PROFILE_AVATARS[0],
        data: buildDefaultProfileData()
      }];
      applyProfileDataToState(null);
    }
  }

  function saveData() {
    var payload = extractCurrentStatePayload();
    var act = getActiveProfile();
    if (act) {
      act.data = payload;
    } else {
      profileStore.activeId = 'p_1';
      profileStore.profiles = [{
        id: 'p_1',
        name: 'ผู้เล่น 1',
        avatar: PROFILE_AVATARS[0],
        data: payload
      }];
    }
    writeProfileStore();
  }

  /* ---------------- AUDIO (Web Audio API + Studio MP3 Buffer Voice Engine, Unlocked on Gesture) ---------------- */
  var audioCtx = null;
  var audioUnlocked = false;
  var voiceBufferCache = {};
  var voiceCurrentSrc = null;
  var voiceAudioEl = null;
  var voiceQueue = [];
  var voicePlaySeq = 0;

  function unlockAudio() {
    audioUnlocked = true;
    ensureAudio();
  }

  function ensureAudio() {
    if (!state.settings.sound || !audioUnlocked) { return null; }
    try {
      if (!audioCtx) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          audioCtx = new Ctx();
        }
      }
      if (audioCtx && audioCtx.state === 'suspended' && audioCtx.resume) {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type, volume, delay) {
    var ctx = ensureAudio();
    if (!ctx) { return; }
    try {
      var start = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(volume || 0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (e) {
      // Ignore audio errors
    }
  }

  function sfxCard() {
    playTone(320, 0.055, 'triangle', 0.1, 0);
    playTone(470, 0.045, 'sine', 0.07, 0.025);
  }

  function sfxDeal() {
    playTone(260, 0.04, 'triangle', 0.07, 0);
  }

  function sfxSelect() {
    playTone(540, 0.04, 'sine', 0.08, 0);
  }

  function sfxPair() {
    playTone(587.33, 0.09, 'triangle', 0.13, 0);
    playTone(880, 0.14, 'triangle', 0.14, 0.07);
  }

  function sfxInvalid() {
    playTone(210, 0.09, 'sawtooth', 0.09, 0);
    playTone(170, 0.12, 'sawtooth', 0.08, 0.08);
  }

  function sfxCoinClink() {
    playTone(1568, 0.08, 'sine', 0.12, 0);
    playTone(2349, 0.11, 'sine', 0.1, 0.045);
    playTone(3136, 0.14, 'triangle', 0.08, 0.09);
  }

  function sfxAlert() {
    playTone(660, 0.11, 'triangle', 0.14, 0);
    playTone(880, 0.16, 'triangle', 0.14, 0.11);
  }

  function sfxWin() {
    playTone(523.25, 0.14, 'triangle', 0.15, 0);
    playTone(659.25, 0.14, 'triangle', 0.15, 0.12);
    playTone(783.99, 0.16, 'triangle', 0.16, 0.24);
    playTone(1046.5, 0.32, 'triangle', 0.18, 0.36);
  }

  function sfxTongFanfare(isPlayerWin) {
    if (isPlayerWin) {
      // Grand royal ascending brass/chime arpeggio + sparkle overtones
      playTone(261.63, 0.28, 'triangle', 0.16, 0);
      playTone(523.25, 0.14, 'triangle', 0.18, 0);
      playTone(659.25, 0.14, 'triangle', 0.18, 0.09);
      playTone(783.99, 0.15, 'triangle', 0.19, 0.18);
      playTone(1046.5, 0.20, 'triangle', 0.20, 0.27);
      playTone(1318.5, 0.20, 'sine', 0.17, 0.37);
      playTone(1567.98, 0.42, 'triangle', 0.21, 0.47);
      playTone(2093.0, 0.35, 'sine', 0.12, 0.52);
      playTone(2637.0, 0.26, 'sine', 0.10, 0.62);
      schedule(sfxCoinClink, 360);
      schedule(sfxCoinClink, 620);
    } else {
      // Dramatic gong/bell impact for Bot Tong
      playTone(220.0, 0.36, 'sawtooth', 0.11, 0);
      playTone(329.63, 0.24, 'triangle', 0.16, 0);
      playTone(440.0, 0.22, 'triangle', 0.17, 0.12);
      playTone(554.37, 0.28, 'triangle', 0.17, 0.24);
      playTone(659.25, 0.42, 'triangle', 0.18, 0.36);
      schedule(sfxCoinClink, 380);
    }
  }

  function sfxLose() {
    playTone(440, 0.16, 'sine', 0.12, 0);
    playTone(370, 0.18, 'sine', 0.12, 0.16);
    playTone(311, 0.28, 'sine', 0.12, 0.34);
  }

  function sfxTension() {
    playTone(392, 0.08, 'sine', 0.09, 0);
    playTone(523.25, 0.11, 'triangle', 0.11, 0.07);
  }

  function sfxGrandFanfare(theme, isPlayerWin) {
    if (theme === 'tong') {
      sfxTongFanfare(isPlayerWin);
      return;
    }
    if (theme === 'flush') {
      // Crystalline sapphire harp cascade (4x Flush)
      playTone(523.25, 0.15, 'sine', 0.16, 0);
      playTone(659.25, 0.15, 'sine', 0.16, 0.07);
      playTone(783.99, 0.16, 'sine', 0.17, 0.14);
      playTone(1046.5, 0.22, 'triangle', 0.19, 0.22);
      playTone(1318.5, 0.26, 'sine', 0.17, 0.32);
      playTone(1567.98, 0.42, 'triangle', 0.20, 0.42);
      schedule(sfxCoinClink, 360);
      schedule(sfxCoinClink, 580);
      return;
    }
    if (theme === 'court' || theme === 'champion') {
      // Imperial 5x / Champion royal trumpet chord progression
      playTone(261.63, 0.32, 'triangle', 0.18, 0);
      playTone(523.25, 0.16, 'triangle', 0.19, 0);
      playTone(659.25, 0.16, 'triangle', 0.19, 0.09);
      playTone(783.99, 0.18, 'triangle', 0.20, 0.18);
      playTone(1046.5, 0.24, 'triangle', 0.22, 0.27);
      playTone(1318.5, 0.22, 'triangle', 0.20, 0.38);
      playTone(1567.98, 0.26, 'triangle', 0.22, 0.48);
      playTone(2093.0, 0.55, 'triangle', 0.22, 0.58);
      schedule(sfxCoinClink, 340);
      schedule(sfxCoinClink, 540);
      schedule(sfxCoinClink, 760);
      return;
    }
    if (isPlayerWin) { sfxWin(); } else { sfxLose(); }
  }

  /* ---------------- BRIGHT THAI STUDIO MP3 VOICE ENGINE (Web Audio API Buffer + HTML5 Fallback, Zero Robotic TTS) ---------------- */
  function stopVoicePlayback() {
    voicePlaySeq += 1;
    voiceQueue = [];
    if (voiceCurrentSrc) {
      try {
        voiceCurrentSrc.onended = null;
        voiceCurrentSrc.stop(0);
      } catch (e0) { /* ignore */ }
      voiceCurrentSrc = null;
    }
    if (voiceAudioEl) {
      try {
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.pause();
      } catch (e1) { /* ignore */ }
    }
  }

  function loadVoiceBuffer(ctx, key, cb) {
    if (voiceBufferCache[key]) {
      cb(voiceBufferCache[key]);
      return;
    }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'assets/voice/' + key + '.mp3?v=465', true);
    xhr.responseType = 'arraybuffer';
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response) {
        try {
          ctx.decodeAudioData(xhr.response, function (decoded) {
            voiceBufferCache[key] = decoded;
            cb(decoded);
          }, function () {
            cb(null);
          });
        } catch (eDec) {
          cb(null);
        }
      } else {
        cb(null);
      }
    };
    xhr.onerror = function () { cb(null); };
    try { xhr.send(null); } catch (eS) { cb(null); }
  }

  function playVoiceClips(keys, fallbackText, mood) {
    if (!state.settings.sound || state.settings.voice === false) { return; }
    if (!keys || keys.length === 0) { return; }

    stopVoicePlayback();
    var mySeq = voicePlaySeq;
    voiceQueue = keys.slice();
    var rateVal = (mood === 'excited') ? 1.15 : ((mood === 'oops') ? 1.06 : 1.12);

    function playNextHtml5(key) {
      if (typeof window.Audio !== 'function') { return; }
      try {
        if (!voiceAudioEl) { voiceAudioEl = new window.Audio(); }
        voiceAudioEl.volume = 0.96;
        voiceAudioEl.onended = function () {
          if (mySeq === voicePlaySeq && voiceQueue.length > 0) { playNext(); }
        };
        voiceAudioEl.onloadedmetadata = function () {
          try {
            if ('preservesPitch' in voiceAudioEl) { voiceAudioEl.preservesPitch = false; }
            if ('webkitPreservesPitch' in voiceAudioEl) { voiceAudioEl.webkitPreservesPitch = false; }
            voiceAudioEl.playbackRate = rateVal;
          } catch (eR) { /* ignore */ }
        };
        voiceAudioEl.src = 'assets/voice/' + key + '.mp3?v=465';
        var pr = voiceAudioEl.play();
        if (pr && pr.catch) { pr.catch(function () { }); }
      } catch (eH) { /* ignore */ }
    }

    function playNext() {
      if (mySeq !== voicePlaySeq || voiceQueue.length === 0) { return; }
      var key = voiceQueue.shift();
      var ctx = ensureAudio();
      if (ctx && typeof ctx.decodeAudioData === 'function') {
        loadVoiceBuffer(ctx, key, function (buf) {
          if (mySeq !== voicePlaySeq) { return; }
          if (!buf) {
            playNextHtml5(key);
            return;
          }
          try {
            var src = ctx.createBufferSource();
            var gain = ctx.createGain();
            src.buffer = buf;
            src.playbackRate.value = rateVal;
            gain.gain.value = 1.0;
            src.connect(gain);
            gain.connect(ctx.destination);
            voiceCurrentSrc = src;
            src.onended = function () {
              if (voiceCurrentSrc === src) { voiceCurrentSrc = null; }
              if (mySeq === voicePlaySeq && voiceQueue.length > 0) {
                playNext();
              }
            };
            src.start(0);
          } catch (ePlay) {
            playNextHtml5(key);
          }
        });
      } else {
        playNextHtml5(key);
      }
    }

    playNext();
  }

  function speakThai() {
    // Deprecated: All voices now play bright studio MP3 clips via playVoiceClips (never robotic device TTS!)
  }

  /* ---------------- TIMERS, TURN ALERT & TAB FLASH ---------------- */
  var BASE_DOC_TITLE = 'ไพ่ผสมสิบ (ฉบับคุณยาย)';
  var tabFlashTimer = null;
  var tabFlashFlip = false;
  var soloTurnBannerTimer = null;

  function clearPlayerTurnTitle() {
    if (tabFlashTimer) {
      window.clearInterval(tabFlashTimer);
      tabFlashTimer = null;
    }
    tabFlashFlip = false;
    try { document.title = BASE_DOC_TITLE; } catch (eT) { /* ignore */ }
  }

  function sfxTurnChime() {
    if (!state.settings.sound) { return; }
    playTone(587.33, 0.09, 'sine', 0.11, 0);
    playTone(880.00, 0.14, 'triangle', 0.11, 0.08);
  }

  function sfxDramaticPeek() {
    if (!state.settings.sound) { return; }
    playTone(440.00, 0.16, 'sine', 0.08, 0);
    playTone(554.37, 0.18, 'sine', 0.09, 0.10);
    playTone(659.25, 0.22, 'triangle', 0.10, 0.20);
    playTone(880.00, 0.28, 'triangle', 0.11, 0.34);
  }

  function notifyPlayerTurn(modeTag) {
    sfxTurnChime();
    // Flash browser tab title so player notices immediately even if on another tab!
    clearPlayerTurnTitle();
    try { document.title = '\u2B50 ตาคุณแล้ว! — ไพ่ผสมสิบ'; } catch (eT1) { /* ignore */ }
    tabFlashFlip = true;
    tabFlashTimer = window.setInterval(function () {
      tabFlashFlip = !tabFlashFlip;
      try {
        document.title = tabFlashFlip ? '\u2B50 ตาคุณแล้ว! — ไพ่ผสมสิบ' : BASE_DOC_TITLE;
      } catch (eT2) { /* ignore */ }
    }, 950);

    // Show crisp floating "⭐ ตาคุณแล้ว!" banner in Solo Mode too!
    if (modeTag === 'solo' && dom.soloTurnBanner) {
      if (soloTurnBannerTimer) { window.clearTimeout(soloTurnBannerTimer); }
      dom.soloTurnBanner.className = 'mp-turn-banner hidden';
      var _sf = dom.soloTurnBanner.offsetWidth;
      void _sf;
      dom.soloTurnBanner.className = 'mp-turn-banner';
      soloTurnBannerTimer = window.setTimeout(function () {
        if (dom.soloTurnBanner) { dom.soloTurnBanner.className = 'mp-turn-banner hidden'; }
        soloTurnBannerTimer = null;
      }, 1450);
    }
  }

  function schedule(fn, ms, rawMs) {
    var delay = ms;
    if (!rawMs && typeof ms === 'number' && ms > 60) {
      delay = Math.max(80, Math.round(ms * getSpeedMult()));
    }
    var id = window.setTimeout(function () {
      var idx = state.timers.indexOf(id);
      if (idx !== -1) { state.timers.splice(idx, 1); }
      fn();
    }, delay);
    state.timers.push(id);
    return id;
  }

  function clearAllTimers() {
    var i;
    for (i = 0; i < state.timers.length; i++) {
      window.clearTimeout(state.timers[i]);
    }
    state.timers = [];
    state.busy = false;
    cancelActiveDrag();
    clearPlayerTurnTitle();
    if (dom.fxLayer) {
      dom.fxLayer.innerHTML = '';
    }
  }

  /* ---------------- CARD & RULE ENGINE ---------------- */
  function createDeck() {
    var deck = [];
    var s, r;
    for (s = 0; s < SUITS.length; s++) {
      for (r = 1; r <= 13; r++) {
        deck.push({
          id: SUITS[s] + '_' + r,
          suit: SUITS[s],
          rank: r
        });
      }
    }
    return deck;
  }

  function shuffleDeck(deck) {
    var i, j, tmp;
    for (i = deck.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      tmp = deck[i];
      deck[i] = deck[j];
      deck[j] = tmp;
    }
    return deck;
  }

  function cardColor(card) {
    return (card.suit === 'H' || card.suit === 'D') ? 'red' : 'black';
  }

  function cardText(card) {
    return RANK_LABELS[card.rank] + SUIT_SYMBOL[card.suit];
  }

  function getDeadRank(jokerRank) {
    if (jokerRank >= 1 && jokerRank <= 9 && jokerRank !== 5) {
      return 10 - jokerRank;
    }
    return null;
  }

  function isJoker(card, jokerRank) {
    var jr = (typeof jokerRank === 'number') ? jokerRank : state.jokerRank;
    return card.rank === jr;
  }

  function isDead(card, deadRank) {
    var dr = (arguments.length >= 2) ? deadRank : state.deadRank;
    return dr !== null && card.rank === dr;
  }

  function getRankStrength(rank) {
    // Card strength for opening ตอง tiebreak: K (13) > Q (12) > J (11) > 10 > 9 > ... > 2 > A (1)
    return rank;
  }

  function findOpeningTong(hand5) {
    if (!hand5 || hand5.length < 3) { return null; }
    var counts = {};
    var i, r;
    for (i = 0; i < hand5.length; i++) {
      r = hand5[i].rank;
      counts[r] = (counts[r] || 0) + 1;
    }
    for (r in counts) {
      if (counts.hasOwnProperty(r) && counts[r] >= 3) {
        var rankNum = parseInt(r, 10);
        var matchedCards = [];
        for (i = 0; i < hand5.length; i++) {
          if (hand5[i].rank === rankNum) {
            matchedCards.push(hand5[i]);
          }
        }
        return {
          type: 'tong',
          rank: rankNum,
          strength: getRankStrength(rankNum),
          label: 'ตอง ' + RANK_LABELS[rankNum],
          cards: matchedCards.slice(0, 3)
        };
      }
    }
    return null;
  }

  function checkOpeningTong() {
    var bc = getBotCount();
    var candidates = [];
    var plTong = findOpeningTong(state.playerHand);
    if (plTong) {
      candidates.push({ key: 'player', name: 'คุณ', tong: plTong });
    }
    var b;
    for (b = 0; b < bc; b++) {
      var bt = findOpeningTong(state.bots[b].hand);
      if (bt) {
        candidates.push({ key: 'bot_' + b, name: state.bots[b].name, tong: bt });
      }
    }
    if (candidates.length === 0) { return null; }
    candidates.sort(function (a, b2) {
      return b2.tong.strength - a.tong.strength;
    });
    return {
      winner: candidates[0],
      all: candidates
    };
  }

  function canPairStandard(a, b, jokerRank, deadRank) {
    if (isDead(a, deadRank) || isDead(b, deadRank)) {
      return false;
    }
    if (isJoker(a, jokerRank) || isJoker(b, jokerRank)) {
      return true;
    }
    if (a.rank <= 9 && b.rank <= 9) {
      return (a.rank + b.rank) === 10;
    }
    if (a.rank >= 10 && b.rank >= 10) {
      return a.rank === b.rank;
    }
    return false;
  }

  function findThreePairs(cards, pairFn, jokerRank, deadRank) {
    var used = [false, false, false, false, false, false];
    var result = [];

    function backtrack(pairsFound) {
      if (pairsFound === 3) {
        return true;
      }
      var first = -1;
      var i;
      for (i = 0; i < 6; i++) {
        if (!used[i]) {
          first = i;
          break;
        }
      }
      if (first === -1) { return false; }

      used[first] = true;
      for (i = first + 1; i < 6; i++) {
        if (!used[i] && pairFn(cards[first], cards[i], jokerRank, deadRank)) {
          used[i] = true;
          result.push([cards[first], cards[i]]);
          if (backtrack(pairsFound + 1)) {
            return true;
          }
          result.pop();
          used[i] = false;
        }
      }
      used[first] = false;
      return false;
    }

    if (backtrack(0)) {
      return result;
    }
    return null;
  }

  function getFlushSuit(cards, jokerRank) {
    if (!cards || cards.length !== 6) { return null; }
    var targetSuit = null;
    var i;
    for (i = 0; i < 6; i++) {
      if (isJoker(cards[i], jokerRank)) { continue; }
      if (targetSuit === null) {
        targetSuit = cards[i].suit;
      } else if (cards[i].suit !== targetSuit) {
        return null;
      }
    }
    return targetSuit || cards[0].suit;
  }

  function evaluateWin(cards, jokerRank, deadRank) {
    if (!cards || cards.length !== 6) {
      return null;
    }
    var jr = (typeof jokerRank === 'number') ? jokerRank : state.jokerRank;
    var dr = (arguments.length >= 3) ? deadRank : state.deadRank;

    var i;
    for (i = 0; i < 6; i++) {
      if (isDead(cards[i], dr)) {
        return null;
      }
    }

    var stdPairs = findThreePairs(cards, canPairStandard, jr, dr);

    // #1 Highest Jackpot (5x): All 6 cards are Court cards (ไพ่ขอบ: K, Q, J — or 10, J, Q, K in 4-player!)
    var minCourtRank = (getBotCount() >= 3) ? 10 : 11;
    var allCourt = true;
    for (i = 0; i < 6; i++) {
      if (!isJoker(cards[i], jr) && cards[i].rank < minCourtRank) {
        allCourt = false;
        break;
      }
    }
    if (allCourt) {
      return {
        type: 'special_kqj',
        isCourtWin: true,
        label: (minCourtRank === 10)
          ? 'ไพ่ขอบ 10, J, Q, K ครบทั้งมือ (5 เท่า!)'
          : 'ไพ่ขอบ K, Q, J ครบทั้งมือ (5 เท่า!)',
        pairs: stdPairs || null,
        cards: cards.slice()
      };
    }

    // #2 Second Jackpot (4x): All 6 cards of the SAME SUIT/SYMBOL (สัญลักษณ์/ดอกเดียวกันทั้งมือ = 4 เท่า!)
    var flushSuit = getFlushSuit(cards, jr);
    if (flushSuit) {
      return {
        type: 'special_flush',
        isFlush: true,
        suit: flushSuit,
        label: 'ดอกเดียวกันทั้งมือ (' + (SUIT_NAMES_TH[flushSuit] || flushSuit) + ') 4 เท่า!',
        pairs: stdPairs || null,
        cards: cards.slice()
      };
    }

    // #3 Standard Win (ถก 2x / กิน 1x): 3 standard pairs
    if (stdPairs) {
      return {
        type: 'pairs',
        label: 'จับคู่ครบ 3 คู่',
        pairs: stdPairs
      };
    }

    return null;
  }

  function findBestPartialPairs(cards, jokerRank, deadRank) {
    var n = cards.length;
    var used = [];
    var i;
    for (i = 0; i < n; i++) { used.push(false); }

    var bestPairs = [];
    var current = [];

    function search(startIdx) {
      if (current.length > bestPairs.length) {
        bestPairs = current.slice();
      }
      if (bestPairs.length >= Math.floor(n / 2)) {
        return;
      }
      var a, b;
      for (a = startIdx; a < n; a++) {
        if (used[a]) { continue; }
        for (b = a + 1; b < n; b++) {
          if (used[b]) { continue; }
          if (canPairStandard(cards[a], cards[b], jokerRank, deadRank)) {
            used[a] = true;
            used[b] = true;
            current.push([a, b]);
            search(a + 1);
            current.pop();
            used[a] = false;
            used[b] = false;
          }
        }
      }
    }

    search(0);
    return bestPairs;
  }

  /* ---------------- BOT AI (3-TIER FAIR AI: EASY / PROMOTED NORMAL / HUMAN-LIKE MASTER) ---------------- */
  function resetRoundMemory() {
    state.roundMemory = { picks: {}, keeps: {} };
  }

  function recordPublicAction(actorKey, kind, card) {
    if (!actorKey || !kind || !card) { return; }
    if (kind !== 'pick' && kind !== 'keep') { return; }
    if (!state.roundMemory) { resetRoundMemory(); }
    var bucket = (kind === 'pick') ? state.roundMemory.picks : state.roundMemory.keeps;
    if (!bucket[actorKey]) { bucket[actorKey] = []; }
    bucket[actorKey].push({ rank: card.rank, suit: card.suit });
  }

  function isTrueMasterAI() {
    if (state.settings.mode === 'master') { return true; }
    if (state.settings.mode === 'knockout' && state.ko && state.ko.active && state.ko.levelIdx >= 2) {
      return true;
    }
    return false;
  }

  function pickBotRoundTempo(personality) {
    // In True Master AI, completely unlock from fixed personality so every bot can freely shift gears round-to-round!
    var r = Math.random();
    if (isTrueMasterAI()) {
      return (r < 0.25) ? 'sniper' : ((r < 0.65) ? 'balanced' : 'hunter');
    }
    var pKey = personality ? personality.key : 'chill';
    if (pKey === 'safe') {
      return (r < 0.55) ? 'sniper' : ((r < 0.90) ? 'balanced' : 'hunter');
    }
    if (pKey === 'bold') {
      return (r < 0.55) ? 'hunter' : ((r < 0.88) ? 'balanced' : 'sniper');
    }
    if (pKey === 'sharp') {
      return (r < 0.35) ? 'sniper' : ((r < 0.72) ? 'balanced' : 'hunter');
    }
    return (r < 0.30) ? 'sniper' : ((r < 0.70) ? 'balanced' : 'hunter');
  }

  function getRightNeighborKey(botObj) {
    // Counter-clockwise order: player -> bot_0 -> bot_1 -> ... -> bot_(bc-1) -> player
    if (!botObj || typeof botObj.index !== 'number') { return 'player'; }
    var bc = getBotCount();
    if (botObj.index >= bc - 1) { return 'player'; }
    return 'bot_' + (botObj.index + 1);
  }

  function getPublicDiscardPile(actorKey) {
    // 100% FAIR: Only reads publicly visible face-up discard piles on the table!
    if (actorKey === 'player') { return state.playerDiscard || []; }
    if (actorKey && actorKey.indexOf('bot_') === 0) {
      var idx = parseInt(actorKey.slice(4), 10);
      if (state.bots[idx]) { return state.bots[idx].discard || []; }
    }
    return [];
  }

  function estimateOpponentProfile(targetKey) {
    // 100% REAL-TABLE FAIR: Infers opponent intent STRICTLY from visible picks, face-up keeps, and discards.
    // NEVER peeks at hidden hands, undealt deck, or whether an opponent silently passed a win!
    var mem = state.roundMemory || { picks: {}, keeps: {} };
    var picks = mem.picks[targetKey] || [];
    var keeps = mem.keeps[targetKey] || [];
    var discards = getPublicDiscardPile(targetKey);
    var jr = state.jokerRank;
    var minCourtRank = (getBotCount() >= 3) ? 10 : 11;

    var acquired = [];
    var suitAcq = { S: 0, H: 0, D: 0, C: 0 };
    var suitDisc = { S: 0, H: 0, D: 0, C: 0 };
    var discardedRanks = {};
    var acqCourt = 0;
    var discCourt = 0;
    var acqNonJoker = 0;
    var i, c;

    for (i = 0; i < picks.length; i++) {
      c = picks[i];
      acquired.push(c);
      if (c.rank !== jr) {
        acqNonJoker++;
        suitAcq[c.suit] = (suitAcq[c.suit] || 0) + 1;
        if (c.rank >= minCourtRank) { acqCourt++; }
      }
    }
    for (i = 0; i < keeps.length; i++) {
      c = keeps[i];
      acquired.push(c);
      if (c.rank !== jr) {
        acqNonJoker++;
        suitAcq[c.suit] = (suitAcq[c.suit] || 0) + 1;
        if (c.rank >= minCourtRank) { acqCourt++; }
      }
    }
    for (i = 0; i < discards.length; i++) {
      c = discards[i];
      discardedRanks[c.rank] = (discardedRanks[c.rank] || 0) + 1;
      suitDisc[c.suit] = (suitDisc[c.suit] || 0) + 1;
      if (c.rank >= minCourtRank) { discCourt++; }
    }

    // Detect suspected Flush suit (picked/kept cards concentrate in 1 suit AND they avoid discarding that suit)
    var suits = ['S', 'H', 'D', 'C'];
    var suspectedSuit = null;
    var bestSuitScore = 0;
    for (i = 0; i < suits.length; i++) {
      var sk = suits[i];
      var sScore = (suitAcq[sk] * 2.2) - (suitDisc[sk] * 1.1);
      if (discards.length >= 3 && suitDisc[sk] === 0) { sScore += 1.0; }
      if (sScore > bestSuitScore) {
        bestSuitScore = sScore;
        suspectedSuit = sk;
      }
    }
    var suitConfidence = 0;
    if (suspectedSuit && bestSuitScore >= 2.0) {
      suitConfidence = Math.min(1, (bestSuitScore - 1.0) / 4.2);
    }

    // Detect suspected 5x Court chase (acquiring court cards while dumping low cards)
    var lowDiscards = Math.max(0, discards.length - discCourt);
    var courtSignal = (acqCourt * 2.2) - (discCourt * 1.4) + (lowDiscards >= 3 && discCourt === 0 ? 1.1 : 0);
    var courtConfidence = 0;
    if (courtSignal >= 2.0) {
      courtConfidence = Math.min(1, (courtSignal - 1.0) / 4.0);
    }

    // Overall threat (0..1): strictly from visible table tells (clearly building a Flush/Court, or repeated picks/keeps)
    // Never knows when an opponent silently passed!
    var threat = 0;
    if (picks.length >= 2) { threat += (picks.length - 1) * 0.22; }
    else if (picks.length === 1) { threat += 0.10; }
    if (keeps.length >= 3) { threat += 0.18; }
    else if (keeps.length === 2) { threat += 0.08; }
    if (suitConfidence >= 0.55) { threat += 0.28 + (suitConfidence - 0.55) * 0.35; }
    if (courtConfidence >= 0.55) { threat += 0.28 + (courtConfidence - 0.55) * 0.35; }
    if (state.deck.length <= 12 && (picks.length >= 1 || keeps.length >= 2)) { threat += 0.14; }
    if (threat > 1) { threat = 1; }

    return {
      suspectedSuit: suspectedSuit,
      suitConfidence: suitConfidence,
      courtConfidence: courtConfidence,
      discardedRanks: discardedRanks,
      acquired: acquired,
      threat: threat
    };
  }

  function getMaxTableThreat(excludeKey) {
    var maxT = 0;
    var bc = getBotCount();
    var p, i;
    if (excludeKey !== 'player') {
      p = estimateOpponentProfile('player');
      if (p.threat > maxT) { maxT = p.threat; }
    }
    for (i = 0; i < bc; i++) {
      var k = 'bot_' + i;
      if (k === excludeKey) { continue; }
      p = estimateOpponentProfile(k);
      if (p.threat > maxT) { maxT = p.threat; }
    }
    return maxT;
  }

  function evaluateDefensiveDiscardScore(card, botObj, seenInfo, skipDefense) {
    // Higher score = SAFER card to discard; negative score = DANGEROUS (feeds right neighbor)!
    // Tuned as smart tie-breaker & close-choice steering (capped so Master NEVER breaks its own pairs or 4-5 Flush/Court!)
    if (!card || skipDefense) { return 0; }
    var jr = state.jokerRank;
    var dr = state.deadRank;
    if (isDead(card, dr) || isJoker(card, jr)) { return 0; }

    var minCourtRank = (getBotCount() >= 3) ? 10 : 11;
    var rightKey = getRightNeighborKey(botObj);
    var rightProf = estimateOpponentProfile(rightKey);
    var adj = 0;
    var i;

    // 1. Avoid feeding right neighbor's suspected Flush suit
    if (rightProf.suspectedSuit && rightProf.suitConfidence >= 0.45 && card.suit === rightProf.suspectedSuit) {
      adj -= Math.round(7 + rightProf.suitConfidence * 11);
    }

    // 2. Avoid feeding right neighbor's suspected 5x Court hand
    if (rightProf.courtConfidence >= 0.45 && card.rank >= minCourtRank) {
      adj -= Math.round(8 + rightProf.courtConfidence * 11);
    }

    // 3. Avoid feeding the exact 10-partner of a card right neighbor publicly picked or kept
    var partnerRank = (card.rank <= 9) ? (10 - card.rank) : card.rank;
    for (i = 0; i < rightProf.acquired.length; i++) {
      var acq = rightProf.acquired[i];
      if (acq.rank === partnerRank) {
        adj -= 9;
        break;
      }
    }

    // 4. Safe "ตามหลัง" discard: right neighbor already dumped this exact rank publicly
    if (rightProf.discardedRanks[card.rank]) {
      adj += 9;
    }

    // 5. Safe "ไพ่ตัน" discard: partner is Dead Rank or 3+ copies are already visible on table
    if (partnerRank === dr) {
      adj += 7;
    } else if (seenInfo && seenInfo.rankSeen) {
      var gonePartners = seenInfo.rankSeen[partnerRank] || 0;
      if (gonePartners >= 3) { adj += 8; }
      else if (gonePartners === 2) { adj += 3; }
    }

    if (adj > 20) { adj = 20; }
    if (adj < -24) { adj = -24; }
    return adj;
  }

  function computeExactNextDrawEV(cards, bestPairs, courtReady, maxSuitReady, bestSuitKey, bestSuitCount, jokerCount, minCourtRank, seenInfo, ownRankCount) {
    // 100% FAIR closed-form O(1) exact unseen winning-card EV (uses ONLY public discards + joker + bot's own 5 cards!)
    var jr = state.jokerRank;
    var dr = state.deadRank;
    var rankSeen = seenInfo ? seenInfo.rankSeen : {};

    var liveJokers = Math.max(0, 4 - ((rankSeen[jr] || 0) + (ownRankCount[jr] || 0)));
    var evScore = 0;

    // 1. Exact 5x Court unseen outs (when all 5 cards are court/joker)
    var courtOuts = 0;
    var rRank;
    if (courtReady >= 5) {
      for (rRank = minCourtRank; rRank <= 13; rRank++) {
        if (rRank === jr) { continue; }
        courtOuts += Math.max(0, 4 - ((rankSeen[rRank] || 0) + (ownRankCount[rRank] || 0)));
      }
      courtOuts += liveJokers;
      evScore += courtOuts * 22; // 5x multiplier weight!
    }

    // 2. Exact 4x Flush unseen outs (when all 5 cards are same suit/joker)
    var flushOuts = 0;
    if (maxSuitReady >= 5) {
      flushOuts = countLiveFlushOuts(bestSuitKey, bestSuitCount, seenInfo, liveJokers);
      if (courtReady >= 5) {
        // Avoid double-counting unseen court cards of bestSuitKey + jokers
        var overlapCourtInSuit = 0;
        var cardSeenMap = (seenInfo && seenInfo.cardSeen) ? seenInfo.cardSeen : {};
        var ownCardMap = {};
        var ci;
        for (ci = 0; ci < cards.length; ci++) {
          ownCardMap[cards[ci].rank + '_' + cards[ci].suit] = true;
        }
        for (rRank = minCourtRank; rRank <= 13; rRank++) {
          if (rRank === jr || rRank === dr) { continue; }
          var ck = rRank + '_' + bestSuitKey;
          if (!cardSeenMap[ck] && !ownCardMap[ck]) {
            overlapCourtInSuit++;
          }
        }
        flushOuts = Math.max(0, flushOuts - liveJokers - overlapCourtInSuit);
      }
      evScore += flushOuts * 16; // 4x multiplier weight!
    }

    // 3. Exact 2x Pair unseen outs (when 2 pairs are ready)
    if (bestPairs.length === 2) {
      var pairedMap = {};
      var i;
      for (i = 0; i < bestPairs.length; i++) {
        pairedMap[bestPairs[i][0]] = true;
        pairedMap[bestPairs[i][1]] = true;
      }
      for (i = 0; i < cards.length; i++) {
        if (!pairedMap[i]) {
          var lo = cards[i];
          if (isJoker(lo, jr)) {
            // Leftover Joker pairs with almost any unseen non-dead card!
            evScore += 110;
          } else {
            var nr = (lo.rank <= 9) ? (10 - lo.rank) : lo.rank;
            var liveP = Math.max(0, 4 - ((rankSeen[nr] || 0) + (ownRankCount[nr] || 0)));
            var pairOuts = liveP + ((courtReady < 5 && maxSuitReady < 5) ? liveJokers : 0);
            evScore += pairOuts * 9;
            if (liveP === 0 && courtReady < 5 && maxSuitReady < 5) {
              evScore -= 38; // Severe penalty for dead wait when no 4x/5x backup!
            }
          }
          break;
        }
      }
    }

    return evScore;
  }

  function countLiveFlushOuts(bestSuitKey, bestSuitCount, seenInfo, liveJokers) {
    var jr = state.jokerRank;
    var dr = state.deadRank;
    var suitSeen = (seenInfo && seenInfo.suitSeen) ? seenInfo.suitSeen : {};
    var cardSeen = (seenInfo && seenInfo.cardSeen) ? seenInfo.cardSeen : {};
    var totalNonJokerInSuit = (jr !== null) ? 12 : 13;
    var jokerOfSuitSeen = (jr !== null && cardSeen[jr + '_' + bestSuitKey]) ? 1 : 0;
    var nonJokerSuitSeen = Math.max(0, (suitSeen[bestSuitKey] || 0) - jokerOfSuitSeen);
    var deadInSuitUnseen = (dr !== null && dr !== jr && !cardSeen[dr + '_' + bestSuitKey]) ? 1 : 0;
    var nonJokerLiveSuit = Math.max(0, totalNonJokerInSuit - nonJokerSuitSeen - bestSuitCount - deadInSuitUnseen);
    return nonJokerLiveSuit + liveJokers;
  }

  function getVisibleDiscardedCounts() {
    // 100% FAIR: Only counts publicly visible cards (discards + face-up joker) — NEVER peeks at player hand or deck!
    var rankSeen = {};
    var suitSeen = { S: 0, H: 0, D: 0, C: 0 };
    var cardSeen = {};
    function countCard(c) {
      if (!c) { return; }
      rankSeen[c.rank] = (rankSeen[c.rank] || 0) + 1;
      suitSeen[c.suit] = (suitSeen[c.suit] || 0) + 1;
      cardSeen[c.rank + '_' + c.suit] = true;
    }
    var i, b;
    countCard(state.jokerCard);
    for (i = 0; i < state.playerDiscard.length; i++) { countCard(state.playerDiscard[i]); }
    for (b = 0; b < state.bots.length; b++) {
      var bd = state.bots[b].discard || [];
      for (i = 0; i < bd.length; i++) { countCard(bd[i]); }
    }
    return { rankSeen: rankSeen, suitSeen: suitSeen, cardSeen: cardSeen };
  }

  function scoreFiveCardHand(cards, botObj, cachedSeenInfo) {
    var jr = state.jokerRank;
    var dr = state.deadRank;
    var mode = state.settings.mode;
    var trueMaster = isTrueMasterAI();
    var personality = botObj ? getBotPersonality(botObj.name) : BOT_PERSONALITIES.chill;
    // Promoted Old Master AI -> Normal Mode! Both Normal, Master, Knockout, and 'sharp' bots count public discards fairly!
    var useCardCount = (mode === 'normal' || mode === 'master' || mode === 'knockout' || personality.key === 'sharp');
    var seenInfo = useCardCount ? (cachedSeenInfo || getVisibleDiscardedCounts()) : null;
    var score = 0;
    var i;
    var deadCount = 0;
    var jokerCount = 0;
    var courtReady = 0;
    var suitCounts = { S: 0, H: 0, D: 0, C: 0 };
    var ownRankCount = {};

    var minCourtRank = (getBotCount() >= 3) ? 10 : 11;
    for (i = 0; i < cards.length; i++) {
      ownRankCount[cards[i].rank] = (ownRankCount[cards[i].rank] || 0) + 1;
      if (isDead(cards[i], dr)) { deadCount++; }
      if (isJoker(cards[i], jr)) {
        jokerCount++;
        courtReady++;
      } else {
        if (cards[i].rank >= minCourtRank) { courtReady++; }
        suitCounts[cards[i].suit] = (suitCounts[cards[i].suit] || 0) + 1;
      }
    }
    var bestSuitKey = 'S';
    var bestSuitCount = suitCounts.S;
    if (suitCounts.H > bestSuitCount) { bestSuitKey = 'H'; bestSuitCount = suitCounts.H; }
    if (suitCounts.D > bestSuitCount) { bestSuitKey = 'D'; bestSuitCount = suitCounts.D; }
    if (suitCounts.C > bestSuitCount) { bestSuitKey = 'C'; bestSuitCount = suitCounts.C; }
    var maxSuitReady = bestSuitCount + jokerCount;

    score -= deadCount * 125;
    var bestPairs = findBestPartialPairs(cards, jr, dr);
    score += bestPairs.length * 100;
    score += jokerCount * 48;

    var outs = 0;
    var liveJokersGlobal = (useCardCount && seenInfo)
      ? Math.max(0, 4 - ((seenInfo.rankSeen[jr] || 0) + (ownRankCount[jr] || 0)))
      : 2;

    if (deadCount === 0) {
      if (trueMaster && seenInfo) {
        // Grandmaster Exact Unseen Win-Out EV (100% fair: counts exact unseen 5x/4x/2x outs!)
        score += computeExactNextDrawEV(cards, bestPairs, courtReady, maxSuitReady, bestSuitKey, bestSuitCount, jokerCount, minCourtRank, seenInfo, ownRankCount);
        if (bestPairs.length === 2) { score += 55; }
        else {
          for (i = 0; i < cards.length; i++) {
            if (isJoker(cards[i], jr)) { continue; }
            var nrM = (cards[i].rank <= 9) ? (10 - cards[i].rank) : cards[i].rank;
            var livePM = Math.max(0, 4 - ((seenInfo.rankSeen[nrM] || 0) + (ownRankCount[nrM] || 0)));
            score += livePM * 3.5;
          }
        }
      } else if (bestPairs.length === 2) {
        score += 62;
        var pairedMap = {};
        for (i = 0; i < bestPairs.length; i++) {
          pairedMap[bestPairs[i][0]] = true;
          pairedMap[bestPairs[i][1]] = true;
        }
        for (i = 0; i < cards.length; i++) {
          if (!pairedMap[i]) {
            var leftover = cards[i];
            if (isJoker(leftover, jr)) {
              outs += 30;
            } else if (useCardCount && seenInfo) {
              var needRank = (leftover.rank <= 9) ? (10 - leftover.rank) : leftover.rank;
              var alreadyGone = (seenInfo.rankSeen[needRank] || 0) + (ownRankCount[needRank] || 0);
              var livePartners = Math.max(0, 4 - alreadyGone);
              outs += livePartners * 2 + liveJokersGlobal;
              if (livePartners === 0) { score -= 28; } // Avoid dead wait!
            } else if (leftover.rank <= 9 && leftover.rank !== 5) {
              outs += 4;
            } else {
              outs += 3;
            }
          }
        }
      } else if (useCardCount && seenInfo) {
        // Also prefer holding cards whose partners are still live in the deck!
        for (i = 0; i < cards.length; i++) {
          if (isJoker(cards[i], jr)) { continue; }
          var nr = (cards[i].rank <= 9) ? (10 - cards[i].rank) : cards[i].rank;
          var liveP = Math.max(0, 4 - ((seenInfo.rankSeen[nr] || 0) + (ownRankCount[nr] || 0)));
          score += liveP * 2.5;
        }
      }

      var isChaserMode = (mode === 'normal' || mode === 'master' || mode === 'knockout');
      var earlyDeck = (state.deck.length >= 12);
      var jpMult;
      if (trueMaster) {
        // Unlocked from fixed personality: smart Grandmaster tempo (even sniper values rich 4x/5x!)
        var mTempo = (botObj && botObj.roundTempo) ? botObj.roundTempo : 'balanced';
        jpMult = (mTempo === 'hunter') ? 1.48 : ((mTempo === 'sniper') ? 1.05 : 1.25);
      } else {
        jpMult = isChaserMode ? personality.jackpotBonus : 0.6;
      }

      var courtLiveBonus = 1;
      if (trueMaster && seenInfo) {
        var rRank, remCourt = 0;
        for (rRank = minCourtRank; rRank <= 13; rRank++) {
          if (rRank === jr) { continue; }
          remCourt += Math.max(0, 4 - ((seenInfo.rankSeen[rRank] || 0) + (ownRankCount[rRank] || 0)));
        }
        remCourt += liveJokersGlobal;
        courtLiveBonus = (remCourt >= 8) ? 1.24 : (remCourt >= 5 ? 0.96 : 0.52);
      }
      if (courtReady >= 5) { score += Math.round((isChaserMode ? 280 : 120) * jpMult * courtLiveBonus); }
      else if (courtReady >= 4) { score += Math.round((isChaserMode ? (trueMaster ? 132 : 102) : 55) * jpMult * courtLiveBonus); }
      else if (isChaserMode && earlyDeck && courtReady === 3 && bestPairs.length < 2) { score += Math.round((trueMaster ? 38 : 28) * jpMult * courtLiveBonus); }

      var suitLiveBonus = 1;
      if (useCardCount && seenInfo) {
        var remainingSuit = Math.max(0, 13 - (seenInfo.suitSeen[bestSuitKey] || 0) - bestSuitCount);
        suitLiveBonus = (remainingSuit >= 5) ? 1.22 : (remainingSuit >= 3 ? 0.92 : 0.45);
      }
      if (maxSuitReady >= 5) { score += Math.round((isChaserMode ? 245 : 100) * jpMult * suitLiveBonus); }
      else if (maxSuitReady >= 4) { score += Math.round((isChaserMode ? (trueMaster ? 112 : 88) : 45) * jpMult * suitLiveBonus); }
      else if (isChaserMode && earlyDeck && maxSuitReady === 3 && bestPairs.length < 2) { score += Math.round((trueMaster ? 30 : 22) * jpMult * suitLiveBonus); }
    }

    score += outs * 5;
    return score;
  }

  function shouldBotPassForJackpot(bot, flipped, winInfo, isDrawer) {
    // Only in Normal, Master, or Knockout Mode: Bots sometimes Pass on ordinary 1x/2x wins to chase 5x/4x/2x!
    var mode = state.settings.mode;
    if (mode !== 'normal' && mode !== 'master' && mode !== 'knockout') { return null; }
    if (!bot || !winInfo || winInfo.isCourtWin || winInfo.isFlush) { return null; }

    var bc = getBotCount();
    var isMulti = (bc >= 2);
    var deckLeft = state.deck.length;
    var minDeckCutoff = isMulti ? 8 : 10;
    if (deckLeft < minDeckCutoff) { return null; }

    var trueMaster = isTrueMasterAI();
    var personality = getBotPersonality(bot.name);
    var pMult = trueMaster ? 1.0 : (personality.passMult || 1);
    if (mode === 'normal' || (mode === 'knockout' && !trueMaster)) {
      pMult *= 1.08; // Promoted old Master sharpness in Normal Mode
    }

    var jr = state.jokerRank;
    var dr = state.deadRank;
    var minCourtRank = (bc >= 3) ? 10 : 11;
    var checkCards = isDrawer ? bot.hand.concat([flipped]) : bot.hand;
    var deadCnt = 0;
    var jokerCnt = 0;
    var courtReady = 0;
    var suitCnt = { S: 0, H: 0, D: 0, C: 0 };
    var ownRankCount = {};
    var i;
    for (i = 0; i < checkCards.length; i++) {
      ownRankCount[checkCards[i].rank] = (ownRankCount[checkCards[i].rank] || 0) + 1;
      if (isDead(checkCards[i], dr)) { deadCnt++; }
      if (isJoker(checkCards[i], jr)) {
        jokerCnt++;
        courtReady++;
      } else {
        if (checkCards[i].rank >= minCourtRank) { courtReady++; }
        suitCnt[checkCards[i].suit] = (suitCnt[checkCards[i].suit] || 0) + 1;
      }
    }
    if (deadCnt > 0) { return null; }

    var bestSuitKey = 'S';
    var bestSuitCnt = suitCnt.S;
    if (suitCnt.H > bestSuitCnt) { bestSuitKey = 'H'; bestSuitCnt = suitCnt.H; }
    if (suitCnt.D > bestSuitCnt) { bestSuitKey = 'D'; bestSuitCnt = suitCnt.D; }
    if (suitCnt.C > bestSuitCnt) { bestSuitKey = 'C'; bestSuitCnt = suitCnt.C; }
    var maxSuitReady = bestSuitCnt + jokerCnt;

    if (trueMaster) {
      // True Human-Like Fair Master AI: weighs live unseen outs + table threat + per-round tempo + natural human variance!
      var seenInfo = getVisibleDiscardedCounts();
      var liveJokers = Math.max(0, 4 - ((seenInfo.rankSeen[jr] || 0) + (ownRankCount[jr] || 0)));
      var liveSuitOuts = countLiveFlushOuts(bestSuitKey, bestSuitCnt, seenInfo, liveJokers);
      var rRank, liveCourtOuts = liveJokers;
      for (rRank = minCourtRank; rRank <= 13; rRank++) {
        if (rRank === jr) { continue; }
        liveCourtOuts += Math.max(0, 4 - ((seenInfo.rankSeen[rRank] || 0) + (ownRankCount[rRank] || 0)));
      }

      var selfKey = 'bot_' + (typeof bot.index === 'number' ? bot.index : 0);
      var maxThreat = getMaxTableThreat(selfKey);
      var tempo = bot.roundTempo || 'balanced';
      if (tempo === 'sniper') { pMult *= 0.82; }
      else if (tempo === 'hunter') { pMult *= 1.38; }
      else { pMult *= 1.14; }

      // Cut-off instinct: if an opponent shows strong 4x/5x tells, take the guaranteed win to stop them!
      // (~12% human greed slip: occasionally pushes anyway like a real player)
      var humanGreedSlip = (Math.random() < 0.12);
      var threatCut = 1.0;
      if (maxThreat >= 0.55 && !humanGreedSlip) {
        threatCut = 0.25;
      } else if (maxThreat >= 0.35 && !humanGreedSlip) {
        threatCut = 0.72;
      }

      // 1. Smart 5x Court chase (EV-driven by exact unseen court outs!)
      if (liveCourtOuts >= 4 || humanGreedSlip) {
        var courtOutFactor = (liveCourtOuts >= 9) ? 1.25 : ((liveCourtOuts >= 6) ? 1.05 : 0.55);
        if (!isDrawer) {
          // 5-ready Court vs 1x Kin is massive EV: even under threat, fight for 5x if outs are rich!
          var courtThreat5 = (liveCourtOuts >= 8 && maxThreat < 0.90) ? Math.max(0.62, threatCut) : threatCut;
          if (courtReady >= 5 && Math.random() < Math.min(0.96, (isMulti ? 0.90 : 0.88) * pMult * courtOutFactor * courtThreat5)) {
            return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
          }
          if (courtReady === 4 && deckLeft >= (isMulti ? 10 : 14) && Math.random() < Math.min(0.90, (isMulti ? 0.72 : 0.66) * pMult * courtOutFactor * threatCut)) {
            return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
          }
        } else {
          if (courtReady >= 5 && liveCourtOuts >= 7 && deckLeft >= 12 && Math.random() < Math.min(0.78, (isMulti ? 0.50 : 0.54) * pMult * courtOutFactor * threatCut)) {
            return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
          }
        }
      }

      // 2. Smart 4x Flush chase (EV-driven by exact unseen suit outs!)
      if (liveSuitOuts >= 4 || humanGreedSlip) {
        var suitOutFactor = (liveSuitOuts >= 7) ? 1.24 : ((liveSuitOuts >= 5) ? 1.02 : 0.52);
        if (!isDrawer) {
          var suitThreat5 = (liveSuitOuts >= 7 && maxThreat < 0.90) ? Math.max(0.58, threatCut) : threatCut;
          if (maxSuitReady >= 5 && Math.random() < Math.min(0.95, (isMulti ? 0.88 : 0.85) * pMult * suitOutFactor * suitThreat5)) {
            return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
          }
          if (maxSuitReady === 4 && deckLeft >= (isMulti ? 10 : 14) && Math.random() < Math.min(0.88, (isMulti ? 0.68 : 0.60) * pMult * suitOutFactor * threatCut)) {
            return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
          }
        } else {
          if (maxSuitReady >= 5 && liveSuitOuts >= 6 && deckLeft >= 12 && Math.random() < Math.min(0.72, (isMulti ? 0.42 : 0.46) * pMult * suitOutFactor * threatCut)) {
            return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
          }
        }
      }

      // 3. Smart 1x Kin -> 2x Thok pass when table is calm & hand is strong
      if (!isDrawer && maxThreat < 0.45) {
        if (isMulti && deckLeft >= 13) {
          var smartThokChance = Math.min(0.85, ((jokerCnt > 0) ? 0.62 : 0.40) * pMult);
          if (Math.random() < smartThokChance) {
            return { pass: true, reason: 'ถก 2 เท่า' };
          }
        } else if (!isMulti && deckLeft >= 20 && jokerCnt > 0) {
          if (Math.random() < Math.min(0.65, 0.42 * pMult)) {
            return { pass: true, reason: 'ถก 2 เท่า' };
          }
        }
      }

      return null;
    }

    // Normal Mode (Promoted Old Master AI): classic jackpot chaser
    // 1. Chase 5x Court (ไพ่ขอบ 5 เท่า)
    if (!isDrawer) {
      if (courtReady >= 5 && Math.random() < Math.min(0.95, (isMulti ? 0.85 : 0.80) * pMult)) {
        return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
      }
      if (courtReady === 4 && deckLeft >= (isMulti ? 12 : 16) && Math.random() < Math.min(0.90, (isMulti ? 0.68 : 0.58) * pMult)) {
        return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
      }
    } else {
      if (courtReady >= 5 && Math.random() < Math.min(0.75, (isMulti ? 0.40 : 0.45) * pMult)) {
        return { pass: true, reason: 'ไพ่ขอบ 5 เท่า' };
      }
    }

    // 2. Chase 4x Flush (ดอกล้วน 4 เท่า)
    if (!isDrawer) {
      if (maxSuitReady >= 5 && Math.random() < Math.min(0.92, (isMulti ? 0.80 : 0.75) * pMult)) {
        return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
      }
      if (maxSuitReady === 4 && deckLeft >= (isMulti ? 12 : 16) && Math.random() < Math.min(0.85, (isMulti ? 0.60 : 0.50) * pMult)) {
        return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
      }
    } else {
      if (maxSuitReady >= 5 && Math.random() < Math.min(0.68, (isMulti ? 0.32 : 0.38) * pMult)) {
        return { pass: true, reason: 'ดอกล้วน 4 เท่า' };
      }
    }

    // 3. Pass ordinary 1x Kin early in the round to chase 2x Thok
    if (!isDrawer) {
      if (isMulti && deckLeft >= 14) {
        var thokPassChance = Math.min(0.85, ((jokerCnt > 0) ? 0.55 : 0.38) * pMult);
        if (Math.random() < thokPassChance) {
          return { pass: true, reason: 'ถก 2 เท่า' };
        }
      } else if (!isMulti && deckLeft >= 24 && jokerCnt > 0) {
        if (Math.random() < Math.min(0.55, 0.25 * pMult)) {
          return { pass: true, reason: 'ถก 2 เท่า' };
        }
      }
    }

    return null;
  }

  function chooseBotDiscardIndex(hand6, preferLastOnTie, excludeCardId, botObj, isEvalOnly) {
    var bestIdx = -1;
    var bestScore = -999999;
    var i, j, sub, sc;
    var trueMaster = isTrueMasterAI();
    var seenInfo = (trueMaster || state.settings.mode === 'normal' || state.settings.mode === 'knockout')
      ? getVisibleDiscardedCounts()
      : null;
    // Human-like imperfection (~15% per turn): occasionally focuses only on own hand and forgets to block!
    var humanSlip = (!isEvalOnly && trueMaster && Math.random() < 0.15);

    for (i = 0; i < hand6.length; i++) {
      if (excludeCardId && hand6[i] && hand6[i].id === excludeCardId) {
        continue;
      }
      sub = [];
      for (j = 0; j < hand6.length; j++) {
        if (j !== i) { sub.push(hand6[j]); }
      }
      sc = scoreFiveCardHand(sub, botObj, seenInfo);
      if (isDead(hand6[i])) { sc += 55; }
      if (isJoker(hand6[i])) { sc -= (trueMaster ? 46 : 38); }
      if (trueMaster) {
        sc += evaluateDefensiveDiscardScore(hand6[i], botObj, seenInfo, humanSlip);
        // Gentle close-call human judgment jitter (±3..7 pts triangular) so close 50/50 choices feel organic, never robotic
        if (!isEvalOnly && !isDead(hand6[i]) && !isJoker(hand6[i])) {
          sc += (Math.random() - Math.random()) * 7;
        }
      }
      if (preferLastOnTie && i === hand6.length - 1) {
        sc += 0.6;
      } else if (!isEvalOnly) {
        sc += Math.random() * 0.5;
      }

      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = i;
      }
    }
    return (bestIdx === -1) ? 0 : bestIdx;
  }

  function shouldBotPickDiscard(topCard, handOverride, botObj) {
    if (!topCard) { return false; }
    if (isDead(topCard)) { return false; }
    // Rule: Nobody can pick up or win from another player's discarded Joker!
    if (isJoker(topCard)) { return false; }
    // Rule: Cannot knock from a discard pile; if deck is empty, picking cannot lead to a win.
    if (state.deck.length === 0) { return false; }

    var hand = handOverride || state.botHand;
    var test6 = hand.concat([topCard]);
    var trueMaster = isTrueMasterAI();
    var seenInfo = (trueMaster || state.settings.mode === 'normal' || state.settings.mode === 'knockout')
      ? getVisibleDiscardedCounts()
      : null;

    var currentScore = scoreFiveCardHand(hand, botObj, seenInfo);
    var bestDiscardIdx = chooseBotDiscardIndex(test6, false, topCard.id, botObj, true);
    if (bestDiscardIdx === test6.length - 1) { return false; }

    var next5 = [];
    var i;
    for (i = 0; i < test6.length; i++) {
      if (i !== bestDiscardIdx) { next5.push(test6[i]); }
    }
    var personality = botObj ? getBotPersonality(botObj.name) : BOT_PERSONALITIES.chill;
    var reqDelta;
    if (trueMaster) {
      var tempo = (botObj && botObj.roundTempo) ? botObj.roundTempo : 'balanced';
      reqDelta = (tempo === 'sniper') ? 76 : ((tempo === 'hunter') ? 86 : 80);
      // Slight human variance on borderline pick decisions (±4..7 pts)
      reqDelta += (Math.random() - Math.random()) * 7;
    } else if (state.settings.mode === 'normal' || state.settings.mode === 'knockout') {
      // Promoted Old Master pick sharpness
      reqDelta = Math.round(((personality.pickDelta || 75) + 68) / 2);
    } else {
      reqDelta = personality.pickDelta || 75;
    }
    return (scoreFiveCardHand(next5, botObj, seenInfo) >= currentScore + reqDelta);
  }

  /* ---------------- MULTI-BOT ROSTER HELPERS (36 NORMAL + 16 EXCLUSIVE MASTER CHARACTERS) ---------------- */
  var BOT_NAME_POOL = [
    'บอทคุณยาย', 'บอทคุณตา', 'บอทป้าแจ่ม', 'บอทลุงสมชาย',
    'บอทป้าศรี', 'บอทลุงเปี๊ยก', 'บอทอาแปะ', 'บอทเจ๊หมวย',
    'บอทน้าต้อย', 'บอทป้าแมว', 'บอทลุงดำ', 'บอทยายสำรวย',
    'บอทตาชม', 'บอทพี่อ้วน', 'บอทน้าแดง', 'บอทอาซิ้ม',
    'บอทเจ๊ง้อ', 'บอทลุงตุ๋ย', 'บอทป้าติ๋ม', 'บอทเฮียฮ้อ',
    'บอทอาม่า', 'บอทลุงช้าง', 'บอทป้าอ้อย', 'บอทพี่กบ',
    'บอทน้าหมู', 'บอทยายละมัย', 'บอทตาอิน', 'บอทเจ๊หงส์',
    'บอทลุงหนวด', 'บอทป้าเพ็ญ', 'บอทเฮียตี๋', 'บอทพี่บอย',
    'บอทลุงเสือ', 'บอทน้าเล็ก', 'บอทเจ๊แต๋ว', 'บอทลุงหมึก'
  ];

  var MASTER_BOT_NAME_POOL = [
    'เซียนเก๋า', 'เซียนใหญ่', 'เซียนป้อม', 'เซียนตึ๋ง',
    'เซียนอ๊อด', 'เซียนหน่อง', 'เซียนติ๋ว', 'เซียนแหม่ม',
    'เซียนแป้ง', 'เซียนนก', 'เซียนเคี้ยง', 'เซียนโหน่ง',
    'เซียนหน่อย', 'เซียนเจี๊ยบ', 'เซียนจ้อย', 'เซียนยอด'
  ];

  function getActiveBotNamePool() {
    return (state.settings && state.settings.mode === 'master') ? MASTER_BOT_NAME_POOL : BOT_NAME_POOL;
  }

  function getBotEventVoiceKeys(winnerName, eventSuffixKey) {
    var mIdx = MASTER_BOT_NAME_POOL.indexOf(winnerName);
    if (mIdx !== -1) {
      return ['master_name_' + mIdx, eventSuffixKey];
    }
    var idx = BOT_NAME_POOL.indexOf(winnerName);
    if (idx !== -1) {
      return ['bot_name_' + idx, eventSuffixKey];
    }
    return ['opp_prefix', eventSuffixKey];
  }

  function getBotCount() {
    var c = state.settings.botCount;
    return (c === 2 || c === 3) ? c : 1;
  }

  function randomBotBankroll() {
    // Random bot starting bankroll strictly between 100 - 500 Baht
    var minAmt = 100;
    var maxAmt = 500;
    var amt = minAmt + Math.floor(Math.random() * (maxAmt - minAmt + 1));
    return Math.max(minAmt, Math.min(maxAmt, amt));
  }

  function pickFreshBotName(excludeMap) {
    var pool = getActiveBotNamePool();
    var available = [];
    var i;
    for (i = 0; i < pool.length; i++) {
      if (!excludeMap || !excludeMap[pool[i]]) {
        available.push(pool[i]);
      }
    }
    if (available.length === 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  function ensureBotsArray(resetCash) {
    var count = getBotCount();
    var pool = getActiveBotNamePool();
    var i;
    var usedNames = {};
    var poolMismatch = false;
    for (i = 0; i < state.bots.length; i++) {
      if (state.bots[i] && pool.indexOf(state.bots[i].name) === -1) {
        poolMismatch = true;
        break;
      }
    }
    if (resetCash || state.bots.length !== count || poolMismatch) {
      var prev = state.bots;
      state.bots = [];
      for (i = 0; i < count; i++) {
        var keepPrev = (!resetCash && prev[i] && prev[i].name && typeof prev[i].score === 'number');
        var keepPrevName = (keepPrev && pool.indexOf(prev[i].name) !== -1 && !usedNames[prev[i].name]);
        var nameVal;
        var scoreVal;
        if (keepPrevName) {
          nameVal = prev[i].name;
          scoreVal = (i === 0 && prev.length === 1) ? state.botScore : prev[i].score;
        } else if (keepPrev) {
          nameVal = pickFreshBotName(usedNames);
          scoreVal = (i === 0 && prev.length === 1) ? state.botScore : prev[i].score;
        } else {
          nameVal = pickFreshBotName(usedNames);
          scoreVal = randomBotBankroll();
        }
        usedNames[nameVal] = true;
        state.bots.push({
          index: i,
          name: nameVal,
          score: scoreVal,
          hand: [],
          discard: [],
          speech: ''
        });
      }
      state.botScore = state.bots[0].score;
    } else {
      state.bots[0].score = state.botScore;
    }
    state.botHand = state.bots[0].hand;
    state.botDiscard = state.bots[count - 1].discard;
  }

  function getBotTargetRect(botIdx) {
    if (getBotCount() === 1) {
      return getStageRect(dom.botHand);
    }
    var panel = dom.multiBotsRow ? dom.multiBotsRow.querySelector('[data-bot-idx="' + botIdx + '"]') : null;
    return getStageRect(panel || dom.multiBotsRow);
  }

  function getBotDiscardTargetRect(botIdx) {
    var bc = getBotCount();
    if (botIdx === bc - 1) {
      return getStageRect(dom.botDiscardSlot);
    }
    var panel = dom.multiBotsRow ? dom.multiBotsRow.querySelector('[data-bot-idx="' + botIdx + '"]') : null;
    var slot = panel ? panel.querySelector('.solo-bot-discard-slot') : null;
    if (slot) {
      return getStageRect(slot);
    }
    var ref = getStageRect(panel || dom.multiBotsRow);
    var w = 48;
    var h = 68;
    return {
      left: ref.left + ref.width - w - 12,
      top: ref.top + (ref.height - h) / 2 + 6,
      width: w,
      height: h
    };
  }

  function getBotCardsOriginRect(botIdx) {
    var panel = dom.multiBotsRow ? dom.multiBotsRow.querySelector('[data-bot-idx="' + botIdx + '"]') : null;
    var cards = panel ? panel.querySelector('.mp-opp-cards') : null;
    var ref = getStageRect(cards || panel || dom.multiBotsRow);
    var w = 52;
    var h = 72;
    return {
      left: ref.left + (ref.width - w) / 2,
      top: ref.top + (ref.height - h) / 2,
      width: w,
      height: h
    };
  }

  function setSingleBotSpeech(botIdx, text) {
    if (state.bots[botIdx]) {
      state.bots[botIdx].speech = text || '';
    }
    if (getBotCount() === 1) {
      showBotSpeech(text);
    } else {
      renderBotHand();
    }
  }

  /* ---------------- REAL SPRITE CARD BUILDER ---------------- */
  function getFaceSpritePosition(card) {
    var col = card.rank - 1; // 0..12
    var row = SUITS.indexOf(card.suit); // 0..3
    var xPct = (col / 12) * 100;
    var yPct = (row / 3) * 100;
    return xPct.toFixed(4) + '% ' + yPct.toFixed(4) + '%';
  }

  function createSpriteFaceDiv(card, sizeClass, extraClasses) {
    var div = document.createElement('div');
    div.className = 'card sprite-face sprite-' + state.settings.deck + sizeClass + (extraClasses || '');
    div.style.backgroundPosition = getFaceSpritePosition(card);
    return div;
  }

  function createSpriteBackDiv(sizeClass) {
    var div = document.createElement('div');
    div.className = 'card sprite-back back-pos-' + state.settings.back + sizeClass;
    return div;
  }

  function createCardElement(card, options) {
    var opts = options || {};
    var sizeClass = opts.size ? (' card-' + opts.size) : '';
    var wrap = document.createElement('div');
    wrap.className = 'card-wrap' +
      (opts.selectable ? ' selectable' : '') +
      (opts.selected ? ' selected' : '') +
      (opts.newlyAdded ? ' newly-added' : '') +
      (opts.arriveAnim ? ' arrive-anim' : '') +
      (opts.hiddenSlot ? ' hidden-slot' : '');

    if (card && card.id) {
      wrap.setAttribute('data-card-id', card.id);
    }

    if (opts.faceDown) {
      wrap.appendChild(createSpriteBackDiv(sizeClass));
      return wrap;
    }

    // All modes show Joker/Dead badges & V-pair helpers!
    var helperEnabled = true;
    var cardIsJoker = !opts.hideBadges && (helperEnabled || opts.forceJokerHighlight) && state.jokerRank !== null && isJoker(card);
    var cardIsDead = !opts.hideBadges && helperEnabled && state.deadRank !== null && isDead(card);

    if (cardIsJoker && opts.showTopBadge) {
      var jBadge = document.createElement('div');
      jBadge.className = 'card-badge badge-joker';
      jBadge.textContent = '\u2605 โจ๊ก';
      wrap.appendChild(jBadge);
    } else if (cardIsDead && opts.showTopBadge) {
      var dBadge = document.createElement('div');
      dBadge.className = 'card-badge badge-dead';
      dBadge.textContent = '\u2715 ไพ่ขี้';
      wrap.appendChild(dBadge);
    }

    var extra = (cardIsJoker ? ' is-joker' : '') + (cardIsDead ? ' is-dead' : '');
    wrap.appendChild(createSpriteFaceDiv(card, sizeClass, extra));

    if (opts.pairBarClass !== undefined) {
      var bar = document.createElement('div');
      bar.className = 'pair-bar' + (opts.pairBarClass ? (' ' + opts.pairBarClass) : '');
      wrap.appendChild(bar);
    }

    return wrap;
  }

  /* ---------------- GPU CARD FLIGHT & 3D FLIP ENGINE ---------------- */
  function getStageRect(el) {
    if (!el) {
      return { left: 458, top: 240, width: 108, height: 153 };
    }
    var r = el.getBoundingClientRect();
    var sc = state.stageScale || 1;
    var stageRect = dom.stage.getBoundingClientRect();
    return {
      left: (r.left - stageRect.left) / sc,
      top: (r.top - stageRect.top) / sc,
      width: r.width / sc,
      height: r.height / sc
    };
  }

  function flyCard(card, fromRect, toRect, opts, onDone) {
    var options = opts || {};
    var baseDuration = options.duration || 360;
    var dramaticPeek = !!options.dramaticPeek;
    var duration = Math.round(baseDuration * getSpeedMult() * (state.settings.seniorMode ? 1.15 : 1));
    if (dramaticPeek) {
      duration = Math.max(880, Math.round(duration * 1.65));
      sfxDramaticPeek();
    }
    var flipToFace = !!options.flipToFace;
    var faceDown = !!options.faceDown;
    var fadeOut = !!options.fadeOut;
    var startTilt = options.startTilt || 0;
    var endTilt = options.endTilt || 0;

    var mover = document.createElement('div');
    mover.className = 'fx-card-mover' + (dramaticPeek ? ' is-dramatic-peek' : '');
    mover.style.width = toRect.width + 'px';
    mover.style.height = toRect.height + 'px';

    var scaleX = fromRect.width / (toRect.width || 1);
    var scaleY = fromRect.height / (toRect.height || 1);
    var startCenterX = fromRect.left + (fromRect.width - toRect.width) / 2;
    var startCenterY = fromRect.top + (fromRect.height - toRect.height) / 2;

    var initTransform = 'translate3d(' + startCenterX.toFixed(1) + 'px, ' + startCenterY.toFixed(1) + 'px, 0) scale(' + scaleX.toFixed(3) + ',' + scaleY.toFixed(3) + ') rotate(' + startTilt + 'deg)';
    mover.style.webkitTransform = initTransform;
    mover.style.transform = initTransform;

    var flipInner = null;
    var helperEnabled = true;
    if (flipToFace && card) {
      var scene = document.createElement('div');
      scene.className = 'fx-flip-scene';
      flipInner = document.createElement('div');
      flipInner.className = 'fx-flip-inner';

      var backSide = document.createElement('div');
      backSide.className = 'fx-flip-face';
      backSide.appendChild(createSpriteBackDiv(''));

      var frontSide = document.createElement('div');
      frontSide.className = 'fx-flip-face fx-flip-front';
      var extra = (helperEnabled && state.jokerRank !== null && isJoker(card) ? ' is-joker' : '') + (helperEnabled && state.deadRank !== null && isDead(card) ? ' is-dead' : '');
      frontSide.appendChild(createSpriteFaceDiv(card, '', extra));

      flipInner.appendChild(backSide);
      flipInner.appendChild(frontSide);
      scene.appendChild(flipInner);
      mover.appendChild(scene);
    } else if (faceDown || !card) {
      var bDiv = createSpriteBackDiv('');
      bDiv.style.width = '100%';
      bDiv.style.height = '100%';
      mover.appendChild(bDiv);
    } else {
      var fExtra = (helperEnabled && state.jokerRank !== null && isJoker(card) ? ' is-joker' : '') + (helperEnabled && state.deadRank !== null && isDead(card) ? ' is-dead' : '');
      var fDiv = createSpriteFaceDiv(card, '', fExtra);
      fDiv.style.width = '100%';
      fDiv.style.height = '100%';
      mover.appendChild(fDiv);
    }

    dom.fxLayer.appendChild(mover);

    // Force reflow before starting smooth GPU transition
    var _force = mover.offsetWidth;
    void _force;

    var transCss = '-webkit-transform ' + duration + 'ms cubic-bezier(0.2, 0.9, 0.28, 1)' + (fadeOut ? (', opacity ' + duration + 'ms ease-in') : '');
    var transStd = 'transform ' + duration + 'ms cubic-bezier(0.2, 0.9, 0.28, 1)' + (fadeOut ? (', opacity ' + duration + 'ms ease-in') : '');
    mover.style.webkitTransition = transCss;
    mover.style.transition = transStd;

    var endTransform = 'translate3d(' + toRect.left.toFixed(1) + 'px, ' + toRect.top.toFixed(1) + 'px, 0) scale(1,1) rotate(' + endTilt + 'deg)';
    mover.style.webkitTransform = endTransform;
    mover.style.transform = endTransform;
    if (fadeOut) {
      mover.style.opacity = '0.18';
    }

    if (flipInner) {
      if (dramaticPeek) {
        flipInner.style.webkitTransitionDuration = Math.round(duration * 0.52) + 'ms';
        flipInner.style.transitionDuration = Math.round(duration * 0.52) + 'ms';
      }
      schedule(function () {
        flipInner.className = 'fx-flip-inner is-flipped';
      }, Math.floor(duration * (dramaticPeek ? 0.36 : 0.18)), true);
    }

    schedule(function () {
      if (mover.parentNode) {
        mover.parentNode.removeChild(mover);
      }
      if (onDone) { onDone(); }
    }, duration + 30, true);
  }

  /* ---------------- EXACT THAI BAHT BREAKDOWN, CASH MATS & FLYING PAYMENT ---------------- */
  function breakdownBaht(totalAmount) {
    var result = {
      n1000: 0, n500: 0, n100: 0, n50: 0, n20: 0,
      c10: 0, c5: 0, c2: 0, c1: 0
    };
    if (totalAmount <= 0) { return result; }
    var rem = Math.floor(totalAmount);

    // Pure exact Thai currency breakdown: every displayed bill & coin sums to totalAmount!
    result.n1000 = Math.floor(rem / 1000); rem %= 1000;
    result.n500 = Math.floor(rem / 500); rem %= 500;
    result.n100 = Math.floor(rem / 100); rem %= 100;
    result.n50 = Math.floor(rem / 50); rem %= 50;
    result.n20 = Math.floor(rem / 20); rem %= 20;
    result.c10 = Math.floor(rem / 10); rem %= 10;
    result.c5 = Math.floor(rem / 5); rem %= 5;
    result.c2 = Math.floor(rem / 2); rem %= 2;
    result.c1 = rem;

    return result;
  }

  function renderCashMat(container, amount, isBot) {
    if (!container) { return; }
    container.innerHTML = '';

    if (amount <= 0) {
      container.innerHTML = '<div class="cash-empty-note">' + (amount < 0 ? ('ติดลบ ' + amount + ' ฿') : 'หมดตัว! (0 ฿)') + '</div>';
      return;
    }

    var b = breakdownBaht(amount);
    var noteItems = [];
    var coinItems = [];

    function pushExact(arr, count, file) {
      var k;
      for (k = 0; k < count; k++) {
        arr.push(file);
      }
    }

    // Push EVERY single banknote and coin — exact 1-to-1 match with total Baht!
    pushExact(noteItems, b.n1000, 'note_1000.png');
    pushExact(noteItems, b.n500, 'note_500.png');
    pushExact(noteItems, b.n100, 'note_100.png');
    pushExact(noteItems, b.n50, 'note_50.png');
    pushExact(noteItems, b.n20, 'note_20.png');

    pushExact(coinItems, b.c10, 'coin_10.png');
    pushExact(coinItems, b.c5, 'coin_5.png');
    pushExact(coinItems, b.c2, 'coin_2.png');
    pushExact(coinItems, b.c1, 'coin_1.png');

    var i, img, leftPx, topPx, rot, stepX, stepY;
    if (isBot) {
      // Compact exact display inside 220x70px top-left bot mat
      stepX = (noteItems.length > 4) ? Math.max(8, Math.floor(56 / (noteItems.length - 1))) : 16;
      for (i = 0; i < noteItems.length; i++) {
        img = document.createElement('img');
        img.src = 'assets/money/' + noteItems[i];
        img.alt = '';
        img.className = 'cash-piece cash-note-img';
        leftPx = 2 + i * stepX;
        topPx = 10 + (i % 2) * 8;
        rot = -4 + (i % 4) * 2.5;
        img.style.left = leftPx + 'px';
        img.style.top = topPx + 'px';
        img.style.webkitTransform = 'rotate(' + rot + 'deg)';
        img.style.transform = 'rotate(' + rot + 'deg)';
        container.appendChild(img);
      }
      for (i = 0; i < coinItems.length; i++) {
        img = document.createElement('img');
        img.src = 'assets/money/' + coinItems[i];
        img.alt = '';
        img.className = 'cash-piece cash-coin-img';
        leftPx = 132 + (i % 3) * 28;
        topPx = 6 + Math.floor(i / 3) * 28;
        img.style.left = leftPx + 'px';
        img.style.top = topPx + 'px';
        container.appendChild(img);
      }
    } else {
      // Spacious exact display inside bottom-left player mat (adjusts vertically if debt banner is visible)
      // Notes fanned clearly in top section so EVERY note is individually countable!
      var hasDebt = (state.playerDebt > 0);
      var nCount = noteItems.length;
      stepX = (nCount <= 1) ? 0 : Math.min(26, Math.floor(78 / (nCount - 1)));
      stepY = (nCount <= 1) ? 0 : Math.min(hasDebt ? 14 : 18, Math.floor((hasDebt ? 36 : 54) / (nCount - 1)));
      for (i = 0; i < nCount; i++) {
        img = document.createElement('img');
        img.src = 'assets/money/' + noteItems[i];
        img.alt = '';
        img.className = 'cash-piece cash-note-img';
        leftPx = 4 + i * stepX;
        topPx = (hasDebt ? 4 : 6) + i * stepY;
        rot = -5 + (i % 4) * 3;
        img.style.left = leftPx + 'px';
        img.style.top = topPx + 'px';
        img.style.webkitTransform = 'rotate(' + rot + 'deg)';
        img.style.transform = 'rotate(' + rot + 'deg)';
        container.appendChild(img);
      }
      // Coins neatly lined up along the bottom row — max 5 coins fits in 1 row!
      var cCount = coinItems.length;
      var cStep = (cCount <= 4) ? 38 : 32;
      var coinTop = hasDebt ? 98 : 120;
      for (i = 0; i < cCount; i++) {
        img = document.createElement('img');
        img.src = 'assets/money/' + coinItems[i];
        img.alt = '';
        img.className = 'cash-piece cash-coin-img';
        leftPx = 4 + i * cStep;
        topPx = coinTop;
        img.style.left = leftPx + 'px';
        img.style.top = topPx + 'px';
        container.appendChild(img);
      }
    }
  }

  function bounceCashMat(matEl) {
    if (!matEl) { return; }
    matEl.className = matEl.className.replace(' cash-bounce', '');
    var _f = matEl.offsetWidth;
    void _f;
    matEl.className += ' cash-bounce';
    schedule(function () {
      matEl.className = matEl.className.replace(' cash-bounce', '');
    }, 450);
  }

  function getFlyingMoneyPieces(amount) {
    var pieces = [];
    var rem = amount;
    while (rem >= 100 && pieces.length < 4) { pieces.push({ src: 'assets/money/note_100.png', w: 112 }); rem -= 100; }
    while (rem >= 50 && pieces.length < 4) { pieces.push({ src: 'assets/money/note_50.png', w: 112 }); rem -= 50; }
    while (rem >= 20 && pieces.length < 4) { pieces.push({ src: 'assets/money/note_20.png', w: 112 }); rem -= 20; }
    while (rem >= 10 && pieces.length < 5) { pieces.push({ src: 'assets/money/coin_10.png', w: 50 }); rem -= 10; }
    while (rem >= 5 && pieces.length < 5) { pieces.push({ src: 'assets/money/coin_5.png', w: 48 }); rem -= 5; }
    while (rem >= 2 && pieces.length < 5) { pieces.push({ src: 'assets/money/coin_2.png', w: 46 }); rem -= 2; }
    while (rem >= 1 && pieces.length < 5) { pieces.push({ src: 'assets/money/coin_1.png', w: 44 }); rem -= 1; }
    if (pieces.length === 0) {
      pieces.push({ src: 'assets/money/coin_1.png', w: 46 });
    }
    return pieces;
  }

  function flyMoneyBetweenRects(fromRect, toRect, amount, toBounceEl, onDone) {
    var pieces = getFlyingMoneyPieces(amount);
    var i;
    var stagger = 110;
    var dur = 640;
    for (i = 0; i < pieces.length; i++) {
      (function (idx, piece) {
        schedule(function () {
          sfxCoinClink();
          var mover = document.createElement('div');
          mover.className = 'fx-money-mover';
          mover.style.width = piece.w + 'px';
          var img = document.createElement('img');
          img.src = piece.src;
          img.alt = '';
          mover.appendChild(img);

          var sx = fromRect.left + fromRect.width / 2 - piece.w / 2 + (idx - 0.5) * 16;
          var sy = fromRect.top + fromRect.height / 2 - 22;
          var ex = toRect.left + toRect.width / 2 - piece.w / 2 + (idx - 0.5) * 14;
          var ey = toRect.top + toRect.height / 2 - 20;

          var initTr = 'translate3d(' + sx.toFixed(1) + 'px, ' + sy.toFixed(1) + 'px, 0) scale(0.75) rotate(-18deg)';
          mover.style.webkitTransform = initTr;
          mover.style.transform = initTr;
          dom.fxLayer.appendChild(mover);

          var _f = mover.offsetWidth;
          void _f;

          mover.style.webkitTransition = '-webkit-transform ' + dur + 'ms cubic-bezier(0.22, 0.9, 0.3, 1)';
          mover.style.transition = 'transform ' + dur + 'ms cubic-bezier(0.22, 0.9, 0.3, 1)';
          var endTr = 'translate3d(' + ex.toFixed(1) + 'px, ' + ey.toFixed(1) + 'px, 0) scale(1.12) rotate(14deg)';
          mover.style.webkitTransform = endTr;
          mover.style.transform = endTr;

          schedule(function () {
            if (mover.parentNode) { mover.parentNode.removeChild(mover); }
            if (idx === pieces.length - 1) {
              if (toBounceEl) { bounceCashMat(toBounceEl); }
              if (onDone) { onDone(); }
            }
          }, dur + 30);
        }, idx * stagger);
      })(i, pieces[i]);
    }
  }

  function flyMoneyPayment(fromWho, toWho, amount, onDone) {
    var fromEl = (fromWho === 'bot') ? dom.botMoneyPile : dom.playerMoneyPile;
    var toEl = (toWho === 'bot') ? dom.botMoneyPile : dom.playerMoneyPile;
    flyMoneyBetweenRects(getStageRect(fromEl), getStageRect(toEl), amount, toEl, onDone);
  }

  function flyMultiBotMoney(winnerKey, eachAmount, onDone) {
    var bc = getBotCount();
    var plRect = getStageRect(dom.playerMoneyPile);
    if (bc === 1) {
      var fromS = (winnerKey === 'player') ? 'bot' : 'player';
      var toS = (winnerKey === 'player') ? 'player' : 'bot';
      flyMoneyPayment(fromS, toS, eachAmount, onDone);
      return;
    }
    var i;
    if (winnerKey === 'player') {
      for (i = 0; i < bc; i++) {
        (function (bi, isLast) {
          var bRect = getBotTargetRect(bi);
          schedule(function () {
            flyMoneyBetweenRects(bRect, plRect, eachAmount, isLast ? dom.playerMoneyPile : null, isLast ? onDone : null);
          }, bi * 95);
        })(i, i === bc - 1);
      }
    } else {
      var wIdx = parseBotKeyIndex(winnerKey);
      if (wIdx < 0 || wIdx >= bc) { wIdx = 0; }
      var winRect = getBotTargetRect(wIdx);
      flyMoneyBetweenRects(plRect, winRect, eachAmount, null, onDone);
    }
  }

  var lastDisplayedPlayerCash = null;
  function animateCashRoll(el, fromVal, toVal, suffix) {
    if (!el || fromVal === toVal) { return; }
    var steps = 10;
    var step = 0;
    var flashCls = (toVal > fromVal) ? ' cash-flash-up' : ' cash-flash-down';
    el.className = el.className.replace(' cash-flash-up', '').replace(' cash-flash-down', '') + flashCls;
    function tick() {
      step++;
      var val = (step >= steps) ? toVal : Math.round(fromVal + (toVal - fromVal) * (step / steps));
      el.textContent = String(val) + (suffix || '');
      if (step < steps) {
        schedule(tick, 38);
      } else {
        schedule(function () {
          el.className = el.className.replace(' cash-flash-up', '').replace(' cash-flash-down', '');
        }, 380);
      }
    }
    tick();
  }

  /* ---------------- WEALTH TIER, DEBT & BORROW HELPERS ---------------- */
  function getNetWorth() {
    return state.playerScore - state.playerDebt;
  }

  function getWealthIcon(netWorth) {
    if (netWorth >= 1000) { return 'assets/money/chest.png'; }
    if (netWorth >= 500) { return 'assets/money/cashstack.png'; }
    if (netWorth >= 200) { return 'assets/money/sack.png'; }
    return 'assets/money/pouch.png';
  }

  var selectedBorrowAmount = 100;
  var pendingBorrowIncrementRound = false;

  function formatBahtNumber(n) {
    var s = String(Math.max(0, Math.floor(n || 0)));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function setBorrowModalAmount(amt) {
    var v = parseInt(amt, 10);
    if (isNaN(v)) { v = 100; }
    v = Math.round(v / 100) * 100;
    if (v < 100) { v = 100; }
    if (v > 1000) { v = 1000; }
    selectedBorrowAmount = v;

    var fmt = formatBahtNumber(v);
    if (dom.borrowAmountVal) { dom.borrowAmountVal.textContent = fmt + ' ฿'; }
    if (dom.borrowAmountSlider) { dom.borrowAmountSlider.value = String(v); }
    if (dom.btnBorrowMinus) { dom.btnBorrowMinus.disabled = (v <= 100); }
    if (dom.btnBorrowPlus) { dom.btnBorrowPlus.disabled = (v >= 1000); }
    if (dom.btnConfirmBorrow) { dom.btnConfirmBorrow.textContent = 'ยืมเงิน +' + fmt + ' ฿ เล่นต่อ'; }
    if (dom.borrowNoteImg) {
      dom.borrowNoteImg.src = (v >= 1000)
        ? 'assets/money/note_1000.png'
        : ((v >= 500) ? 'assets/money/note_500.png' : 'assets/money/note_100.png');
    }
    if (dom.borrowPresetRow) {
      var btns = dom.borrowPresetRow.querySelectorAll('.borrow-preset-btn');
      var i;
      for (i = 0; i < btns.length; i++) {
        var bVal = parseInt(btns[i].getAttribute('data-loan'), 10);
        btns[i].className = 'borrow-preset-btn' + (bVal === v ? ' active' : '');
      }
    }
  }

  function openBorrowModal(incrementRound) {
    pendingBorrowIncrementRound = !!incrementRound;
    setBorrowModalAmount(selectedBorrowAmount || 100);
    dom.resultOverlay.className = 'overlay hidden';
    renderHud();
    dom.borrowOverlay.className = 'overlay';
  }

  /* ---------------- SECRET REDEEM CODES (ONE-TIME USE PER PROFILE, TAP LOGO 5x) ---------------- */
  var SECRET_REDEEM_CODES = {
    'FEEM1000':    { amount: 1000, clearDebt: false, label: '+1,000 ฿' },
    'FEEM2000':    { amount: 2000, clearDebt: false, label: '+2,000 ฿' },
    'GRANDMA5555': { amount: 5555, clearDebt: false, label: '+5,555 ฿' }
  };

  var logoTapCount = 0;
  var logoTapTimer = null;

  function showSecretCodeMessage(text, isOk) {
    if (!dom.secretCodeMsg) { return; }
    if (!text) {
      dom.secretCodeMsg.className = 'secret-code-msg hidden';
      dom.secretCodeMsg.textContent = '';
      return;
    }
    dom.secretCodeMsg.className = 'secret-code-msg ' + (isOk ? 'ok' : 'err');
    dom.secretCodeMsg.textContent = text;
  }

  function openSecretCodeModal() {
    if (!dom.secretCodeOverlay) { return; }
    if (dom.secretCodeInput) { dom.secretCodeInput.value = ''; }
    showSecretCodeMessage('', false);
    dom.secretCodeOverlay.className = 'overlay';
    if (dom.secretCodeInput) {
      window.setTimeout(function () {
        try { dom.secretCodeInput.focus(); } catch (e) { }
      }, 60);
    }
  }

  function onTitleLogoSecretTap() {
    logoTapCount += 1;
    if (logoTapTimer) { window.clearTimeout(logoTapTimer); }
    if (logoTapCount >= 5) {
      logoTapCount = 0;
      logoTapTimer = null;
      unlockAudio();
      sfxCoinClink();
      openSecretCodeModal();
      return;
    }
    logoTapTimer = window.setTimeout(function () {
      logoTapCount = 0;
      logoTapTimer = null;
    }, 2500);
  }

  function submitSecretRedeemCode() {
    unlockAudio();
    var raw = dom.secretCodeInput ? dom.secretCodeInput.value : '';
    var code = String(raw || '').replace(/\s+/g, '').toUpperCase();
    if (!code) {
      sfxInvalid();
      showSecretCodeMessage('กรุณาพิมพ์โค้ดก่อนครับ', false);
      return;
    }
    var reward = SECRET_REDEEM_CODES[code];
    if (!reward) {
      sfxInvalid();
      showSecretCodeMessage('ไม่พบโค้ดนี้ หรือพิมพ์ไม่ถูกต้อง', false);
      return;
    }
    if (!state.redeemedCodes) { state.redeemedCodes = []; }
    if (state.redeemedCodes.indexOf(code) !== -1) {
      sfxInvalid();
      showSecretCodeMessage('โค้ดนี้ถูกใช้งานไปแล้ว! (ใช้ได้ครั้งเดียว)', false);
      return;
    }

    state.redeemedCodes.push(code);
    state.hasSave = true;
    state.playerScore = Math.max(0, (state.playerScore || 0) + reward.amount);
    if (reward.clearDebt) {
      state.playerDebt = 0;
    }
    var curNet = getNetWorth();
    if (curNet > state.bestNetWorth) {
      state.bestNetWorth = curNet;
    }
    lastDisplayedPlayerCash = state.playerScore;
    saveData();
    syncTitleUI();
    syncLobbyUI();
    renderHud();
    sfxWin();
    sfxCoinClink();
    if (dom.secretCodeInput) { dom.secretCodeInput.value = ''; }
    showSecretCodeMessage('\uD83C\uDF89 รับเงิน ' + reward.label + ' สำเร็จ! (ยอดเงินตอนนี้ ' + formatBahtNumber(state.playerScore) + ' ฿)', true);
  }

  function borrowLoan(amount) {
    var loan = parseInt(amount, 10);
    if (isNaN(loan) || loan < 100) { loan = 100; }
    if (loan > 1000) { loan = 1000; }
    state.playerScore += loan;
    state.playerDebt += loan;
    saveData();
    sfxCoinClink();
    renderHud();
    bounceCashMat(dom.playerMoneyPile);
    showDragToast('ยืมเงินทุน +' + formatBahtNumber(loan) + ' ฿ แล้ว (หนี้ค้างรวม ' + formatBahtNumber(state.playerDebt) + ' ฿ — หักคืนตอนชนะ)', 'normal');
  }

  function startFreshSave(startCash) {
    var cash = startCash || 100;
    state.hasSave = true;
    state.startingMoney = cash;
    state.pickedStartCash = cash;
    state.playerScore = cash;
    state.playerDebt = 0;
    state.botScore = cash;
    ensureBotsArray(true);
    state.totalWins = 0;
    state.trophies = 0;
    state.bestNetWorth = cash;
    state.stats = buildDefaultStats();
    // Reset ALL purchased shop items back to starter set!
    state.ownedDecks = [];
    state.ownedBacks = [];
    state.unlockedThemes = ['emerald'];
    state.openCosmeticDrawer = null;
    if (!isCosmeticOwned('deck', state.settings.deck)) { state.settings.deck = 'deck1'; }
    if (!isCosmeticOwned('back', state.settings.back)) { state.settings.back = 'red'; }
    state.settings.tableTheme = 'emerald';
    state.roundNum = 1;
    state.nextStarter = 'player';
    saveData();
    syncBankrollCardsUI();
    showLobby();
  }

  function syncBankrollCardsUI() {
    var cards = document.querySelectorAll('.bankroll-card[data-startcash]');
    var i;
    for (i = 0; i < cards.length; i++) {
      var val = parseInt(cards[i].getAttribute('data-startcash'), 10);
      if (val === state.pickedStartCash) {
        cards[i].className = 'bankroll-card active';
      } else {
        cards[i].className = 'bankroll-card';
      }
    }
  }

  function syncSeniorModeUI() {
    var on = !!state.settings.seniorMode;
    var theme = (state.settings.tableTheme && TABLE_THEMES[state.settings.tableTheme]) ? state.settings.tableTheme : 'emerald';
    document.body.className = 'deck-' + state.settings.deck + ' back-' + state.settings.back + ' table-' + theme + (on ? ' senior-mode' : '');
    if (dom.btnTitleSenior) {
      dom.btnTitleSenior.className = 'hud-btn title-senior-btn' + (on ? ' senior-on' : '');
      if (dom.titleSeniorStatus) {
        dom.titleSeniorStatus.textContent = on ? 'เปิดอยู่' : 'ปิด';
      }
    }
    if (dom.btnLobbySenior) {
      dom.btnLobbySenior.className = 'hud-btn lobby-back-btn senior-toggle-btn' + (on ? ' senior-on' : '');
      dom.btnLobbySenior.textContent = on ? '\uD83D\uDC53 ผู้สูงวัย: เปิด' : '\uD83D\uDC53 ผู้สูงวัย';
    }
    var mpSeniorBtn = $('mp-btn-senior');
    if (mpSeniorBtn) {
      mpSeniorBtn.className = 'hud-btn lobby-back-btn senior-toggle-btn' + (on ? ' senior-on' : '');
      mpSeniorBtn.textContent = on ? '\uD83D\uDC53 ผู้สูงวัย: เปิด' : '\uD83D\uDC53 ผู้สูงวัย';
    }
  }

  function syncProfileHeaderBadges() {
    var act = getActiveProfile();
    var av = normalizeAvatarKey(act ? act.avatar : PROFILE_AVATARS[0]);
    var nm = act ? act.name : 'ผู้เล่น 1';
    applyAvatarMedallion(dom.titleProfileAvatar, av, 'av-md');
    if (dom.titleProfileName) { dom.titleProfileName.textContent = nm; }
    applyAvatarMedallion(dom.lobbyProfileAvatar, av, 'av-xs');
    if (dom.lobbyProfileName) { dom.lobbyProfileName.textContent = nm; }
  }

  /* ---------------- LOCAL PROFILE SWITCHER & MANAGER ---------------- */
  var profileFormState = {
    mode: 'add', // 'add' | 'edit'
    editingId: null,
    avatar: PROFILE_AVATARS[0],
    startCash: 100,
    seniorMode: false,
    confirmDelete: false
  };

  function closeProfileModal() {
    if (dom.profileOverlay) {
      dom.profileOverlay.className = 'overlay hidden';
    }
    profileFormState.confirmDelete = false;
  }

  function showProfileListView() {
    profileFormState.confirmDelete = false;
    if (dom.profileModalHeading) {
      dom.profileModalHeading.textContent = '\uD83D\uDC65 เลือกผู้เล่น (เครื่องนี้)';
    }
    if (dom.profileListView) { dom.profileListView.className = ''; }
    if (dom.profileFormView) { dom.profileFormView.className = 'hidden'; }
    renderProfileCards();
  }

  function openProfileModal() {
    unlockAudio();
    sfxSelect();
    saveData();
    showProfileListView();
    if (dom.profileOverlay) {
      dom.profileOverlay.className = 'overlay';
    }
  }

  function switchActiveProfile(profileId) {
    var i, target = null;
    for (i = 0; i < profileStore.profiles.length; i++) {
      if (profileStore.profiles[i].id === profileId) {
        target = profileStore.profiles[i];
        break;
      }
    }
    if (!target) { return; }
    if (profileStore.activeId === profileId) {
      closeProfileModal();
      return;
    }
    saveData();
    profileStore.activeId = profileId;
    writeProfileStore();
    applyProfileDataToState(target.data);
    closeProfileModal();
    syncTitleUI();
    syncLobbyUI();
    fitStage();
    if (state.screen === 'lobby' && !state.hasSave) {
      showTitleScreen();
    }
    showDragToast('สลับเป็น ' + target.name + ' แล้ว!', 'ok');
  }

  function syncProfileFormUI() {
    var avBtns = document.querySelectorAll('#profile-avatar-choices .avatar-opt');
    var i;
    for (i = 0; i < avBtns.length; i++) {
      avBtns[i].className = 'avatar-opt' + (avBtns[i].getAttribute('data-avatar') === profileFormState.avatar ? ' active' : '');
    }
    if (dom.btnProfileSeniorOpt) {
      dom.btnProfileSeniorOpt.className = 'profile-senior-toggle' + (profileFormState.seniorMode ? ' is-on' : '');
      dom.btnProfileSeniorOpt.innerHTML = '\uD83D\uDC53 โหมดผู้สูงวัย (ไพ่และตัวหนังสือใหญ่พิเศษ): <strong>' + (profileFormState.seniorMode ? 'เปิด' : 'ปิด') + '</strong>';
    }
    if (dom.btnProfileDelete) {
      if (profileFormState.mode === 'edit' && profileStore.profiles.length > 1) {
        dom.btnProfileDelete.className = 'btn btn-danger';
        dom.btnProfileDelete.textContent = profileFormState.confirmDelete ? 'ยืนยันลบโปรไฟล์นี้?' : 'ลบโปรไฟล์';
      } else {
        dom.btnProfileDelete.className = 'btn btn-danger hidden';
      }
    }
  }

  function openProfileForm(mode, profileId) {
    profileFormState.mode = mode;
    profileFormState.editingId = profileId || null;
    profileFormState.confirmDelete = false;

    if (mode === 'edit') {
      var i, p = null;
      for (i = 0; i < profileStore.profiles.length; i++) {
        if (profileStore.profiles[i].id === profileId) { p = profileStore.profiles[i]; break; }
      }
      if (!p) { showProfileListView(); return; }
      if (dom.profileModalHeading) { dom.profileModalHeading.textContent = 'แก้ไขโปรไฟล์'; }
      if (dom.profileNameInput) { dom.profileNameInput.value = p.name; }
      profileFormState.avatar = normalizeAvatarKey(p.avatar);
      profileFormState.seniorMode = !!(p.data && p.data.settings && p.data.settings.seniorMode);
      if (dom.btnProfileSave) { dom.btnProfileSave.textContent = 'บันทึก'; }
    } else {
      var usedAv = {};
      var j;
      for (j = 0; j < profileStore.profiles.length; j++) {
        usedAv[normalizeAvatarKey(profileStore.profiles[j].avatar)] = true;
      }
      var pickedAv = PROFILE_AVATARS[0];
      for (j = 0; j < PROFILE_AVATARS.length; j++) {
        if (!usedAv[PROFILE_AVATARS[j]]) { pickedAv = PROFILE_AVATARS[j]; break; }
      }
      if (dom.profileModalHeading) { dom.profileModalHeading.textContent = 'เพิ่มผู้เล่นใหม่'; }
      if (dom.profileNameInput) { dom.profileNameInput.value = 'ผู้เล่น ' + (profileStore.profiles.length + 1); }
      profileFormState.avatar = pickedAv;
      profileFormState.seniorMode = false;
      if (dom.btnProfileSave) { dom.btnProfileSave.textContent = 'สร้างโปรไฟล์'; }
    }

    if (dom.profileListView) { dom.profileListView.className = 'hidden'; }
    if (dom.profileFormView) { dom.profileFormView.className = ''; }
    syncProfileFormUI();
  }

  function renderProfileStatsStrip() {
    if (!dom.profileStatsStrip) { return; }
    var rk = getPlayerRank(state.totalWins, state.trophies, state.bestNetWorth);
    var st = state.stats || buildDefaultStats();
    var act = getActiveProfile();
    var nm = act ? act.name : 'ผู้เล่น 1';
    dom.profileStatsStrip.innerHTML =
      '<span class="pstat-chip">' + rk.icon + ' <strong>' + nm + '</strong> (' + rk.title + ')</span>' +
      '<span class="pstat-chip">ถก <strong>' + (st.thokWins || 0) + '</strong></span>' +
      '<span class="pstat-chip">ดอกล้วน <strong>' + (st.flushWins || 0) + '</strong></span>' +
      '<span class="pstat-chip">ไพ่ขอบ <strong>' + (st.courtWins || 0) + '</strong></span>' +
      '<span class="pstat-chip">ตอง <strong>' + (st.tongCount || 0) + '</strong></span>' +
      '<span class="pstat-chip">\uD83D\uDD25 ชนะรวดสูงสุด <strong>' + (st.bestStreak || 0) + '</strong></span>';
  }

  function renderProfileCards() {
    renderProfileStatsStrip();
    if (!dom.profileCardsGrid) { return; }
    dom.profileCardsGrid.innerHTML = '';
    var i;
    for (i = 0; i < profileStore.profiles.length; i++) {
      (function (prof) {
        var isAct = (prof.id === profileStore.activeId);
        var d = prof.data || buildDefaultProfileData();
        var cash = (typeof d.playerScore === 'number') ? d.playerScore : 100;
        var wins = (typeof d.totalWins === 'number') ? d.totalWins : 0;
        var trophies = (typeof d.trophies === 'number') ? d.trophies : 0;
        var isSenior = !!(d.settings && d.settings.seniorMode);

        var card = document.createElement('div');
        card.className = 'profile-slot-card' + (isAct ? ' is-active' : '');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        if (isAct) {
          var actTag = document.createElement('span');
          actTag.className = 'profile-active-tag';
          actTag.textContent = 'กำลังเล่น';
          card.appendChild(actTag);
        }

        var editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'profile-edit-btn';
        editBtn.textContent = 'แก้ไข';
        editBtn.onclick = function (e) {
          if (e && e.stopPropagation) { e.stopPropagation(); }
          unlockAudio();
          sfxSelect();
          openProfileForm('edit', prof.id);
        };
        card.appendChild(editBtn);

        var av = document.createElement('div');
        applyAvatarMedallion(av, prof.avatar, 'av-lg');
        card.appendChild(av);

        var nm = document.createElement('div');
        nm.className = 'profile-card-name';
        nm.textContent = prof.name;
        card.appendChild(nm);

        var cashEl = document.createElement('div');
        cashEl.className = 'profile-card-cash';
        cashEl.textContent = d.hasSave ? (cash + ' ฿') : 'ยังไม่เริ่มเล่น';
        card.appendChild(cashEl);

        var rkP = getPlayerRank(wins, trophies, d.bestNetWorth || cash);
        var metaParts = [rkP.icon + ' ' + rkP.title, 'ชนะ ' + wins + ' ตา'];
        if (trophies > 0) { metaParts.push('\uD83C\uDFC6 ' + trophies); }
        if (isSenior) { metaParts.push('\uD83D\uDC53 ผู้สูงวัย'); }
        var metaEl = document.createElement('div');
        metaEl.className = 'profile-card-meta';
        metaEl.textContent = metaParts.join(' \u2022 ');
        card.appendChild(metaEl);

        card.onclick = function () {
          unlockAudio();
          sfxSelect();
          switchActiveProfile(prof.id);
        };
        dom.profileCardsGrid.appendChild(card);
      })(profileStore.profiles[i]);
    }

    if (profileStore.profiles.length < MAX_PROFILES) {
      var addCard = document.createElement('div');
      addCard.className = 'profile-slot-card is-add-card';
      addCard.setAttribute('role', 'button');
      addCard.setAttribute('tabindex', '0');
      var plus = document.createElement('div');
      plus.className = 'profile-add-plus';
      plus.textContent = '+';
      var lbl = document.createElement('div');
      lbl.className = 'profile-add-label';
      lbl.textContent = 'เพิ่มผู้เล่นใหม่';
      addCard.appendChild(plus);
      addCard.appendChild(lbl);
      addCard.onclick = function () {
        unlockAudio();
        sfxSelect();
        openProfileForm('add');
      };
      dom.profileCardsGrid.appendChild(addCard);
    }
  }

  function saveProfileForm() {
    var rawName = dom.profileNameInput ? dom.profileNameInput.value : '';
    var cleanName = rawName.replace(/^\s+|\s+$/g, '');
    if (!cleanName) {
      sfxInvalid();
      showDragToast('กรุณาใส่ชื่อผู้เล่นครับ!', 'error');
      return;
    }
    if (cleanName.length > 14) { cleanName = cleanName.slice(0, 14); }

    if (profileFormState.mode === 'edit') {
      var i, p = null;
      for (i = 0; i < profileStore.profiles.length; i++) {
        if (profileStore.profiles[i].id === profileFormState.editingId) { p = profileStore.profiles[i]; break; }
      }
      if (!p) { showProfileListView(); return; }
      p.name = cleanName;
      p.avatar = profileFormState.avatar;
      if (!p.data) { p.data = buildDefaultProfileData(); }
      if (!p.data.settings) { p.data.settings = buildDefaultProfileData().settings; }
      p.data.settings.seniorMode = !!profileFormState.seniorMode;

      if (p.id === profileStore.activeId) {
        state.settings.seniorMode = !!profileFormState.seniorMode;
        saveData();
        syncTitleUI();
        syncLobbyUI();
        fitStage();
      } else {
        writeProfileStore();
      }
      sfxSelect();
      showDragToast('บันทึกโปรไฟล์ ' + p.name + ' แล้ว!', 'ok');
      showProfileListView();
    } else {
      if (profileStore.profiles.length >= MAX_PROFILES) {
        sfxInvalid();
        showDragToast('เพิ่มได้สูงสุด ' + MAX_PROFILES + ' คนครับ!', 'error');
        return;
      }
      saveData();
      var newId = 'p_' + String(Date.now()) + '_' + Math.floor(Math.random() * 1000);
      var newData = buildDefaultProfileData(null, profileFormState.seniorMode);
      var newProf = {
        id: newId,
        name: cleanName,
        avatar: profileFormState.avatar,
        data: newData
      };
      profileStore.profiles.push(newProf);
      profileStore.activeId = newId;
      writeProfileStore();
      applyProfileDataToState(newData);
      closeProfileModal();
      showTitleScreen();
      syncLobbyUI();
      fitStage();
      sfxWin();
      showDragToast('สร้างโปรไฟล์ ' + newProf.name + ' แล้ว — เลือกเงินตั้งต้นเริ่มเล่นได้เลย!', 'ok');
    }
  }

  function deleteEditingProfile() {
    if (profileStore.profiles.length <= 1) { return; }
    if (!profileFormState.confirmDelete) {
      profileFormState.confirmDelete = true;
      sfxAlert();
      syncProfileFormUI();
      return;
    }
    var idx = -1;
    var i;
    for (i = 0; i < profileStore.profiles.length; i++) {
      if (profileStore.profiles[i].id === profileFormState.editingId) { idx = i; break; }
    }
    if (idx === -1) { showProfileListView(); return; }
    var removed = profileStore.profiles.splice(idx, 1)[0];
    var wasActive = (removed.id === profileStore.activeId);
    if (wasActive) {
      profileStore.activeId = profileStore.profiles[0].id;
      applyProfileDataToState(profileStore.profiles[0].data);
    }
    writeProfileStore();
    syncTitleUI();
    syncLobbyUI();
    fitStage();
    sfxSelect();
    showDragToast('ลบโปรไฟล์ ' + removed.name + ' แล้ว', 'normal');
    showProfileListView();
  }

  function syncTitleUI() {
    syncSeniorModeUI();
    syncProfileHeaderBadges();
    syncBankrollCardsUI();
    var rk = getPlayerRank(state.totalWins, state.trophies, state.bestNetWorth);
    if (dom.titleRankBadge) {
      dom.titleRankBadge.textContent = rk.icon + ' ยศ: ' + rk.title;
    }
    if (dom.titleStreakBadge) {
      var curStreak = (state.stats && state.stats.winStreak) ? state.stats.winStreak : 0;
      if (curStreak >= 2) {
        dom.titleStreakBadge.textContent = '\uD83D\uDD25 ชนะรวด ' + curStreak + ' ตา!';
        dom.titleStreakBadge.className = 'streak-badge-pill';
      } else {
        dom.titleStreakBadge.className = 'streak-badge-pill hidden';
      }
    }
    if (state.hasSave) {
      dom.titleContinuePanel.className = 'title-panel';
      dom.titleFirstPanel.className = 'title-panel hidden';
      var net = getNetWorth();
      if (net > state.bestNetWorth) { state.bestNetWorth = net; }
      dom.titleWealthIcon.src = getWealthIcon(net);
      dom.titleCashVal.textContent = state.playerScore + ' ฿';
      if (state.playerDebt > 0) {
        dom.titleDebtWrap.className = 'save-stat';
        dom.titleDebtVal.textContent = state.playerDebt + ' ฿';
      } else {
        dom.titleDebtWrap.className = 'save-stat hidden';
      }
      dom.titleWinsVal.textContent = state.totalWins + ' ตา';
      dom.titleBestVal.textContent = state.bestNetWorth + ' ฿';
      if (dom.titleTrophyWrap && dom.titleTrophyVal) {
        if (state.trophies > 0) {
          dom.titleTrophyWrap.className = 'save-stat';
          dom.titleTrophyVal.textContent = '\uD83C\uDFC6 ' + state.trophies;
        } else {
          dom.titleTrophyWrap.className = 'save-stat hidden';
        }
      }
    } else {
      dom.titleContinuePanel.className = 'title-panel hidden';
      dom.titleFirstPanel.className = 'title-panel';
    }
  }

  function exitKnockoutMode(silent) {
    if (!state.ko || !state.ko.active) { return; }
    var sw = state.ko.savedWallet;
    if (sw) {
      state.playerScore = sw.playerScore;
      lastDisplayedPlayerCash = null;
      state.playerDebt = sw.playerDebt;
      state.botScore = sw.botScore;
      state.roundNum = sw.roundNum;
      state.nextStarter = sw.nextStarter;
      state.settings.botCount = sw.botCount;
      state.settings.bet = sw.bet;
      state.bots = [];
      var i;
      for (i = 0; i < sw.bots.length; i++) {
        state.bots.push({
          index: i,
          name: sw.bots[i].name,
          score: sw.bots[i].score,
          hand: [],
          discard: [],
          speech: ''
        });
      }
    }
    state.ko.active = false;
    state.ko.savedWallet = null;
    state.ko.finished = false;
    state.ko.eliminated = [];
    state.ko.playerPlace = 0;
    ensureBotsArray(false);
    if (!silent) {
      saveData();
    }
  }

  function getParsedKoStake() {
    var raw = dom.koStakeInput ? dom.koStakeInput.value : String(state.settings.koStake || 100);
    var n = parseInt(String(raw).replace(/[^0-9]/g, ''), 10);
    if (isNaN(n) || n < 0) { return 0; }
    return n;
  }

  function syncKoStakeControls(updateInputValue) {
    var cash = state.playerScore;
    if (updateInputValue && dom.koStakeInput) {
      var defStake = state.settings.koStake || 100;
      if (cash > 0 && defStake > cash) { defStake = cash; }
      if (defStake < KO_MIN_STAKE) { defStake = Math.min(cash, 100); }
      dom.koStakeInput.value = cash > 0 ? String(defStake) : '0';
      dom.koStakeInput.max = String(Math.max(0, cash));
    }

    var stake = getParsedKoStake();
    var valid = (cash >= KO_MIN_STAKE && stake >= KO_MIN_STAKE && stake <= cash);
    var prize = valid ? (stake * KO_MULTIPLIER) : 0;

    if (dom.koLobbyPrize) {
      dom.koLobbyPrize.textContent = valid
        ? ('ชนะรับ 5× (+' + prize + ' ฿)')
        : 'ชนะรับ 5 เท่า';
    }
    if (dom.koLobbyNote) {
      if (cash <= 0) {
        dom.koLobbyNote.className = 'ko-info-note is-warn';
        dom.koLobbyNote.textContent = '\u26A0\uFE0F ไม่มีเงิน (0 ฿) — เก็บเงินโหมดปกติก่อน';
      } else if (stake < KO_MIN_STAKE) {
        dom.koLobbyNote.className = 'ko-info-note is-warn';
        dom.koLobbyNote.textContent = '\u26A0\uFE0F กรอกเงิน 1 – ' + cash + ' ฿';
      } else if (stake > cash) {
        dom.koLobbyNote.className = 'ko-info-note is-warn';
        dom.koLobbyNote.textContent = '\u26A0\uFE0F เงินไม่พอ (มีอยู่ ' + cash + ' ฿)';
      } else {
        dom.koLobbyNote.className = 'ko-info-note';
        dom.koLobbyNote.textContent = 'ทุนโต๊ะคนละ 500 ฿ \u2022 ที่ 1 รับ 5× \u2022 ที่ 2 รับ 2×';
      }
    }
    if (dom.btnToRules && state.settings.mode === 'knockout') {
      if (valid) {
        dom.btnToRules.disabled = false;
        dom.btnToRules.textContent = '\uD83D\uDD25 เดิมพัน ' + stake + ' ฿ \u2192';
        dom.btnToRules.className = 'btn btn-ko-fire btn-xl btn-studio-next pulse-btn';
      } else {
        dom.btnToRules.disabled = true;
        dom.btnToRules.textContent = (cash <= 0)
          ? 'ไม่มีเงิน (0 ฿)'
          : ((stake > cash) ? 'เงินไม่พอ' : 'กรอกเงินเดิมพัน');
        dom.btnToRules.className = 'btn btn-secondary btn-xl btn-studio-next btn-ko-locked';
      }
    }
  }

  function startKnockoutMatch(overrideStake) {
    unlockAudio();
    var availableCash = (state.ko && state.ko.active && state.ko.savedWallet)
      ? state.ko.savedWallet.playerScore
      : state.playerScore;

    var stake = (typeof overrideStake === 'number') ? Math.floor(overrideStake) : getParsedKoStake();
    if (availableCash < KO_MIN_STAKE) {
      sfxInvalid();
      showDragToast('ไม่มีเงินเข้าโต๊ะเดือด (0 ฿) — ไปเล่นโหมดปกติเก็บเงินก่อนนะ!', 'error');
      return;
    }
    if (stake < KO_MIN_STAKE || stake > availableCash) {
      sfxInvalid();
      showDragToast('กรุณาลงเดิมพันระหว่าง 1 – ' + availableCash + ' ฿ ครับ!', 'error');
      return;
    }

    sfxSelect();
    if (state.ko && state.ko.active) {
      exitKnockoutMode(true);
    }

    state.settings.koStake = stake;
    var buyIn = stake;
    var prizePool = stake * KO_MULTIPLIER;
    state.playerScore -= buyIn;

    var savedBots = [];
    var i;
    for (i = 0; i < state.bots.length; i++) {
      savedBots.push({ name: state.bots[i].name, score: state.bots[i].score });
    }
    state.ko.savedWallet = {
      playerScore: state.playerScore,
      playerDebt: state.playerDebt,
      botScore: state.botScore,
      bots: savedBots,
      roundNum: state.roundNum,
      nextStarter: state.nextStarter,
      botCount: state.settings.botCount,
      bet: state.settings.bet
    };

    state.ko.active = true;
    state.ko.buyIn = buyIn;
    state.ko.prizePool = prizePool;
    state.ko.roundNum = 1;
    state.ko.levelIdx = 0;
    state.ko.eliminated = [];
    state.ko.finished = false;
    state.ko.playerPlace = 0;

    // Setup fresh 4-player Knockout table (all 4 start equal at 300 Baht, no debt!)
    state.playerScore = KO_START_CHIPS;
    lastDisplayedPlayerCash = null;
    state.playerDebt = 0;
    state.roundNum = 1;
    state.nextStarter = 'player';
    state.settings.botCount = 3;

    var usedNames = {};
    state.bots = [];
    for (i = 0; i < 3; i++) {
      var bn = pickFreshBotName(usedNames);
      usedNames[bn] = true;
      state.bots.push({
        index: i,
        name: bn,
        score: KO_START_CHIPS,
        hand: [],
        discard: [],
        speech: ''
      });
    }
    state.botScore = state.bots[0].score;
    state.botHand = state.bots[0].hand;
    state.botDiscard = state.bots[2].discard;

    saveData();

    state.screen = 'game';
    dom.titleScreen.className = 'hidden';
    dom.lobbyScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = '';
    startNewRound(false);

    showDragToast('\uD83D\uDD25 โต๊ะเดือดคัดออก! เดิมพัน ' + buyIn + ' ฿ • ที่ 1 รับ 5× (+' + prizePool + ' ฿) • ที่ 2 รับ 2× (+' + (buyIn * KO_RUNNERUP_MULTIPLIER) + ' ฿)!', 'ok');
  }

  function showTitleScreen() {
    clearAllTimers();
    exitKnockoutMode(false);
    state.screen = 'title';
    dom.newgameOverlay.className = 'overlay hidden';
    dom.resultOverlay.className = 'overlay hidden';
    dom.borrowOverlay.className = 'overlay hidden';
    dom.rulesScreen.className = 'hidden';
    dom.rulesOverlay.className = 'overlay hidden';
    if (dom.tongOverlay) { dom.tongOverlay.className = 'overlay hidden'; }
    if (dom.koExitOverlay) { dom.koExitOverlay.className = 'overlay hidden'; }
    if (dom.themeBuyOverlay) { dom.themeBuyOverlay.className = 'overlay hidden'; }
    if (dom.profileOverlay) { dom.profileOverlay.className = 'overlay hidden'; }
    dom.lobbyScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = 'hidden';
    dom.titleScreen.className = '';
    syncTitleUI();
  }

  /* ---------------- LOBBY & NAVIGATION FLOW ---------------- */
  function syncLobbyUI() {
    var isKoActive = !!(state.ko && state.ko.active);
    var rate = getBetRate();
    var walletCash = (isKoActive && state.ko.savedWallet) ? state.ko.savedWallet.playerScore : state.playerScore;
    var walletDebt = (isKoActive && state.ko.savedWallet) ? state.ko.savedWallet.playerDebt : state.playerDebt;
    var net = walletCash - walletDebt;
    if (!isKoActive && net > state.bestNetWorth) {
      state.bestNetWorth = net;
    }
    var iconSrc = getWealthIcon(net);
    syncSeniorModeUI();
    syncProfileHeaderBadges();
    var soundOn = !!state.settings.sound;
    var voiceOn = (state.settings.voice !== false);
    if (dom.btnSound) {
      dom.btnSound.className = 'hud-btn ' + (soundOn ? 'is-audio-on' : 'is-audio-off');
      dom.btnSound.textContent = soundOn ? '\uD83D\uDD0A เสียง: เปิด' : '\uD83D\uDD07 เสียง: ปิด';
    }
    if (dom.btnVoice) {
      dom.btnVoice.className = 'hud-btn ' + (voiceOn ? 'is-audio-on' : 'is-audio-off');
      dom.btnVoice.textContent = voiceOn ? '\uD83C\uDF99\uFE0F พากย์: เปิด' : '\uD83D\uDD15 พากย์: ปิด';
    }
    if (dom.lobbyWealthIcon) { dom.lobbyWealthIcon.src = iconSrc; }

    dom.lobbyCashVal.textContent = walletCash + ' ฿';
    if (walletDebt > 0) {
      dom.lobbyDebtPill.textContent = 'หนี้ ' + walletDebt + '฿';
      dom.lobbyDebtPill.className = 'wallet-debt-pill';
    } else {
      dom.lobbyDebtPill.className = 'wallet-debt-pill hidden';
    }
    dom.lobbyWinsVal.textContent = state.totalWins + ' ตา';
    dom.lobbyBestVal.textContent = state.bestNetWorth + ' ฿';
    if (dom.lobbyTrophyWrap && dom.lobbyTrophyVal && dom.lobbyTrophySep) {
      if (state.trophies > 0) {
        dom.lobbyTrophySep.className = 'wallet-divider';
        dom.lobbyTrophyWrap.className = 'wallet-stat';
        dom.lobbyTrophyVal.textContent = '\uD83C\uDFC6 ' + state.trophies;
      } else {
        dom.lobbyTrophySep.className = 'wallet-divider hidden';
        dom.lobbyTrophyWrap.className = 'wallet-stat hidden';
      }
    }
    if (dom.lobbyKoTrophyPill) {
      dom.lobbyKoTrophyPill.textContent = '\uD83C\uDFC6 ' + state.trophies;
    }

    // Ensure active deck / back / table are valid & owned
    if (!isCosmeticOwned('deck', state.settings.deck)) { state.settings.deck = 'deck1'; }
    if (!isCosmeticOwned('back', state.settings.back)) { state.settings.back = 'red'; }
    var curTheme = state.settings.tableTheme || 'emerald';
    if (!isCosmeticOwned('table', curTheme)) {
      curTheme = 'emerald';
      state.settings.tableTheme = 'emerald';
    }

    // Update Shop button badge count
    if (dom.lobbyShopBadge) {
      var unownedCnt = getUnownedShopCount();
      if (unownedCnt > 0) {
        dom.lobbyShopBadge.textContent = String(unownedCnt);
        dom.lobbyShopBadge.className = 'shop-count-badge';
      } else {
        dom.lobbyShopBadge.className = 'shop-count-badge hidden';
      }
    }

    syncSpeedUI();

    // Render Tap-to-Fan Side-Expanding Cosmetic Drawers (Decks / Backs / Tables)
    renderCosmeticFanDrawers();

    var i;

    // Lobby mode cards (easy / normal / knockout)
    var isKoMode = (state.settings.mode === 'knockout');
    var modeCards = document.querySelectorAll('#lobby-mode-choices .mode-card');
    for (i = 0; i < modeCards.length; i++) {
      if (modeCards[i].getAttribute('data-mode') === state.settings.mode) {
        modeCards[i].className = 'mode-card active';
      } else {
        modeCards[i].className = 'mode-card';
      }
    }
    if (dom.modeCardKnockout) {
      dom.modeCardKnockout.className = 'mode-card mode-card-knockout' + (isKoMode ? ' active' : '');
    }
    if (dom.lobbyBotcountBlock && dom.lobbyBetBlock && dom.lobbyKoInfo) {
      if (isKoMode) {
        dom.lobbyBotcountBlock.className = 'studio-setting-block hidden';
        dom.lobbyBetBlock.className = 'studio-setting-block hidden';
        dom.lobbyKoInfo.className = 'ko-lobby-info';
        if (!isKoActive) {
          syncKoStakeControls(true);
        }
      } else {
        dom.lobbyBotcountBlock.className = 'studio-setting-block';
        dom.lobbyBetBlock.className = 'studio-setting-block';
        dom.lobbyKoInfo.className = 'ko-lobby-info hidden';
        if (dom.btnToRules) {
          dom.btnToRules.disabled = false;
          dom.btnToRules.textContent = 'เริ่มเล่น! \u2192';
          dom.btnToRules.className = 'btn btn-gold btn-xl btn-studio-next pulse-btn';
        }
      }
    }

    // Lobby 3 bet rate cards
    var betCards = document.querySelectorAll('#lobby-bet-choices .bet-card');
    for (i = 0; i < betCards.length; i++) {
      if (betCards[i].getAttribute('data-bet') === state.settings.bet) {
        betCards[i].className = 'bet-card active';
      } else {
        betCards[i].className = 'bet-card';
      }
    }

    // Lobby bot count pills (1..3 bots)
    var botPills = document.querySelectorAll('#lobby-botcount-choices .mp-pill');
    var curBotCount = getBotCount();
    for (i = 0; i < botPills.length; i++) {
      var bc = parseInt(botPills[i].getAttribute('data-botcount'), 10);
      botPills[i].className = 'mp-pill' + (bc === curBotCount ? ' active' : '');
    }

    var deckLabel = DECK_NAMES[state.settings.deck] || DECK_NAMES.deck1;
    var deckDesc = DECK_DESCS[state.settings.deck] || DECK_DESCS.deck1;
    if (dom.previewCardBack) {
      dom.previewCardBack.className = 'card card-studio-hero sprite-back back-pos-' + state.settings.back;
    }
    if (dom.previewCard1) {
      dom.previewCard1.className = 'card card-studio-hero sprite-face sprite-' + state.settings.deck;
      dom.previewCard2.className = 'card card-studio-hero sprite-face sprite-' + state.settings.deck;
      dom.previewCard3.className = 'card card-studio-hero sprite-face sprite-' + state.settings.deck;
    }
    if (dom.lobbyPreviewTitle) { dom.lobbyPreviewTitle.textContent = deckLabel; }
    if (dom.lobbyPreviewDesc) { dom.lobbyPreviewDesc.textContent = deckDesc; }

    var modeLabel = (state.settings.mode === 'easy')
      ? 'โหมดง่าย'
      : ((state.settings.mode === 'master')
        ? 'โหมดเซียน'
        : ((state.settings.mode === 'knockout') ? 'โหมดโต๊ะเดือดคัดออก' : 'โหมดปกติ'));
    var botLabel = curBotCount + ' บอท';
    dom.rulesSelectionSummary.textContent = deckLabel + ' \u2022 ' + botLabel + ' \u2022 ' + modeLabel + ' \u2022 ' + rate.label;

    if (dom.rulesMoneyHeading) {
      dom.rulesMoneyHeading.textContent = 'อัตราจ่าย (เงินคุณ ' + state.playerScore + ' ฿)';
      if (dom.rulesTagCourt) { dom.rulesTagCourt.textContent = 'ไพ่ขอบ 5× (+' + rate.court + ' ฿)'; }
      if (dom.rulesTagFlush) { dom.rulesTagFlush.textContent = 'ดอกล้วน 4× (+' + rate.flush + ' ฿)'; }
      if (dom.rulesTagTong) { dom.rulesTagTong.textContent = 'โบนัสตอง 3× (+' + rate.tong + ' ฿)'; }
      dom.rulesTagThok.textContent = 'ถก 2× (+' + rate.thok + ' ฿)';
      dom.rulesTagKin.textContent = 'กิน 1× (+' + rate.kin + ' ฿)';
    }
    if (dom.rulesP2Court) { dom.rulesP2Court.textContent = '5× (+' + rate.court + ' ฿)'; }
    if (dom.rulesP2Flush) { dom.rulesP2Flush.textContent = '4× (+' + rate.flush + ' ฿)'; }
    if (dom.rulesP2ThokKin) { dom.rulesP2ThokKin.textContent = 'ถก +' + rate.thok + ' / กิน +' + rate.kin + ' ฿'; }
    if (dom.rulesP2Tong) { dom.rulesP2Tong.textContent = '3× (+' + rate.tong + ' ฿/คน)'; }
    if (dom.rulesDemoThok) { dom.rulesDemoThok.textContent = 'ถก! (+' + (rate.thok * curBotCount) + ' ฿)'; }
  }

  var currentRulesPage = 1;
  var TOTAL_RULES_PAGES = 4;

  function parseRuleCardToken(token) {
    if (token === 'BACK') { return { back: true }; }
    var parts = token.split(':');
    var code = parts[0];
    var flag = parts[1] || '';
    var suit = code.charAt(code.length - 1);
    var rankStr = code.slice(0, code.length - 1);
    var rankMap = { A: 1, '1': 1, J: 11, Q: 12, K: 13 };
    var rank = rankMap[rankStr] || parseInt(rankStr, 10) || 1;
    return { back: false, card: { rank: rank, suit: suit }, flag: flag };
  }

  function populateRulesVisuals() {
    var containers = document.querySelectorAll('#rules-screen [data-rule-cards]');
    var i, j;
    for (i = 0; i < containers.length; i++) {
      var box = containers[i];
      var tokens = (box.getAttribute('data-rule-cards') || '').split(',');
      box.innerHTML = '';
      for (j = 0; j < tokens.length; j++) {
        var tok = tokens[j].replace(/^\s+|\s+$/g, '');
        if (!tok) { continue; }
        var info = parseRuleCardToken(tok);
        if (info.back) {
          box.appendChild(createSpriteBackDiv(' card-rule'));
        } else {
          var extra = (info.flag === 'joker') ? ' is-joker' : ((info.flag === 'dead') ? ' is-dead' : '');
          box.appendChild(createSpriteFaceDiv(info.card, ' card-rule', extra));
        }
      }
    }
  }

  function showRulesPage(pageNum) {
    var p = parseInt(pageNum, 10) || 1;
    if (p < 1) { p = 1; }
    if (p > TOTAL_RULES_PAGES) { p = TOTAL_RULES_PAGES; }
    currentRulesPage = p;
    var i;
    for (i = 1; i <= TOTAL_RULES_PAGES; i++) {
      var pageEl = $('rules-page-' + i);
      if (pageEl) {
        pageEl.className = (i === p) ? 'rules-page' : 'rules-page hidden';
      }
    }
    var tabs = document.querySelectorAll('#rules-tabs-bar .rules-tab-btn');
    for (i = 0; i < tabs.length; i++) {
      var tp = parseInt(tabs[i].getAttribute('data-rules-page'), 10);
      tabs[i].className = 'rules-tab-btn' + (tp === p ? ' active' : '');
    }
    if (dom.rulesPageIndicator) {
      dom.rulesPageIndicator.textContent = p + ' / ' + TOTAL_RULES_PAGES;
    }
    if (dom.btnRulesPrev) {
      dom.btnRulesPrev.disabled = (p <= 1);
      dom.btnRulesPrev.style.opacity = (p <= 1) ? '0.45' : '1';
    }
    if (dom.btnRulesNext) {
      dom.btnRulesNext.disabled = (p >= TOTAL_RULES_PAGES);
      dom.btnRulesNext.style.opacity = (p >= TOTAL_RULES_PAGES) ? '0.45' : '1';
    }
  }

  function showLobby() {
    clearAllTimers();
    exitKnockoutMode(false);
    state.screen = 'lobby';
    dom.newgameOverlay.className = 'overlay hidden';
    dom.resultOverlay.className = 'overlay hidden';
    dom.borrowOverlay.className = 'overlay hidden';
    dom.rulesScreen.className = 'hidden';
    dom.rulesOverlay.className = 'overlay hidden';
    if (dom.tongOverlay) { dom.tongOverlay.className = 'overlay hidden'; }
    if (dom.koExitOverlay) { dom.koExitOverlay.className = 'overlay hidden'; }
    if (dom.themeBuyOverlay) { dom.themeBuyOverlay.className = 'overlay hidden'; }
    if (dom.profileOverlay) { dom.profileOverlay.className = 'overlay hidden'; }
    dom.titleScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = 'hidden';
    dom.lobbyScreen.className = '';
    syncLobbyUI();
  }

  var rulesReturnScreen = 'lobby';

  function showRulesScreen(fromScreen) {
    unlockAudio();
    sfxSelect();
    rulesReturnScreen = (fromScreen === 'game') ? 'game' : 'lobby';
    syncLobbyUI();
    populateRulesVisuals();
    showRulesPage(1);
    if (dom.btnRulesBack) {
      dom.btnRulesBack.textContent = (rulesReturnScreen === 'game') ? '\u2190 กลับไปเล่นต่อ' : '\u2190 กลับ';
    }
    if (dom.btnStartGame) {
      var koInvalid = (state.settings.mode === 'knockout' && (state.playerScore < KO_MIN_STAKE || getParsedKoStake() < KO_MIN_STAKE || getParsedKoStake() > state.playerScore));
      if (rulesReturnScreen === 'game' || koInvalid) {
        dom.btnStartGame.className = 'btn btn-gold btn-large pulse-btn hidden';
      } else {
        dom.btnStartGame.className = 'btn btn-gold btn-large pulse-btn';
      }
    }
    // Render as full-stage overlay so active game table underneath stays intact (never breaks getStageRect)
    dom.rulesScreen.className = 'rules-as-overlay';
  }

  function closeRulesScreen() {
    dom.rulesScreen.className = 'hidden';
  }

  function enterGameFromRules() {
    unlockAudio();
    sfxSelect();
    if (state.settings.mode === 'knockout') {
      closeRulesScreen();
      startKnockoutMatch();
      return;
    }
    state.screen = 'game';
    dom.titleScreen.className = 'hidden';
    dom.lobbyScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = '';
    startNewRound(false);
  }

  /* ---------------- MANUAL PAIR HELPERS & TOAST ---------------- */
  var toastTimer = null;

  function showDragToast(text, kind) {
    if (!dom.dragToast) { return; }
    if (toastTimer) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
    dom.dragToast.className = 'hidden';
    var _f = dom.dragToast.offsetWidth;
    void _f;
    dom.dragToast.textContent = text;
    dom.dragToast.className = kind === 'error' ? 'toast-error' : (kind === 'ok' ? 'toast-ok' : '');
    toastTimer = window.setTimeout(function () {
      dom.dragToast.className = 'hidden';
      toastTimer = null;
    }, 1700);
  }

  function getHandCardById(cardId) {
    var i;
    for (i = 0; i < state.playerHand.length; i++) {
      if (state.playerHand[i].id === cardId) {
        return state.playerHand[i];
      }
    }
    return null;
  }

  function getHandIndexById(cardId) {
    var i;
    for (i = 0; i < state.playerHand.length; i++) {
      if (state.playerHand[i].id === cardId) {
        return i;
      }
    }
    return -1;
  }

  function findPairIndexByCardId(cardId) {
    var i;
    for (i = 0; i < state.manualPairs.length; i++) {
      if (state.manualPairs[i][0] === cardId || state.manualPairs[i][1] === cardId) {
        return i;
      }
    }
    return -1;
  }

  function getPartnerCardId(cardId) {
    var pIdx = findPairIndexByCardId(cardId);
    if (pIdx === -1) { return null; }
    var pair = state.manualPairs[pIdx];
    return pair[0] === cardId ? pair[1] : pair[0];
  }

  function removePairForCard(cardId) {
    var pIdx = findPairIndexByCardId(cardId);
    if (pIdx === -1) { return false; }
    state.manualPairs.splice(pIdx, 1);
    return true;
  }

  function sanitizeManualPairs() {
    var clean = [];
    var used = {};
    var i;
    for (i = 0; i < state.manualPairs.length; i++) {
      var idA = state.manualPairs[i][0];
      var idB = state.manualPairs[i][1];
      if (!idA || !idB || idA === idB || used[idA] || used[idB]) { continue; }
      var cA = getHandCardById(idA);
      var cB = getHandCardById(idB);
      if (cA && cB && canPairStandard(cA, cB, state.jokerRank, state.deadRank)) {
        clean.push([idA, idB]);
        used[idA] = true;
        used[idB] = true;
      }
    }
    state.manualPairs = clean;
  }

  function autoPopulateEasyPairs() {
    // Keep Joker cards free (never auto-paired) so player can save or manually drag them onto any card
    var nonJokers = [];
    var i;
    for (i = 0; i < state.playerHand.length; i++) {
      if (!isJoker(state.playerHand[i], state.jokerRank)) {
        nonJokers.push(state.playerHand[i]);
      }
    }
    var pairsIdx = findBestPartialPairs(nonJokers, state.jokerRank, state.deadRank);
    var list = [];
    for (i = 0; i < pairsIdx.length; i++) {
      list.push([
        nonJokers[pairsIdx[i][0]].id,
        nonJokers[pairsIdx[i][1]].id
      ]);
    }
    state.manualPairs = list;
  }

  function snapshotHandPositions() {
    var map = {};
    var nodes = dom.playerHand.querySelectorAll('.card-wrap');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var cid = nodes[i].getAttribute('data-card-id');
      if (cid) {
        var r = nodes[i].getBoundingClientRect();
        map[cid] = { left: r.left, top: r.top };
      }
    }
    return map;
  }

  function playHandFlip(oldMap) {
    if (!oldMap) { return; }
    var sc = state.stageScale || 1;
    var nodes = dom.playerHand.querySelectorAll('.card-wrap');
    var i;
    for (i = 0; i < nodes.length; i++) {
      (function (node) {
        var id = node.getAttribute('data-card-id');
        if (!id || !oldMap[id]) { return; }
        var r = node.getBoundingClientRect();
        var dx = (oldMap[id].left - r.left) / sc;
        var dy = (oldMap[id].top - r.top) / sc;
        if (Math.abs(dx) < 2 && Math.abs(dy) < 2) { return; }

        node.style.webkitTransition = 'none';
        node.style.transition = 'none';
        node.style.webkitTransform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
        node.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
        var _f = node.offsetWidth;
        void _f;
        node.style.webkitTransition = '-webkit-transform 0.34s cubic-bezier(0.22, 1.15, 0.36, 1)';
        node.style.transition = 'transform 0.34s cubic-bezier(0.22, 1.15, 0.36, 1)';
        node.style.webkitTransform = '';
        node.style.transform = '';
        schedule(function () {
          node.style.webkitTransition = '';
          node.style.transition = '';
        }, 360);
      })(nodes[i]);
    }
  }

  function pairTwoCardsInHand(dragId, targetId) {
    var cDrag = getHandCardById(dragId);
    var cTarget = getHandCardById(targetId);
    if (!cDrag || !cTarget) { return false; }

    var oldMap = snapshotHandPositions();
    removePairForCard(dragId);
    removePairForCard(targetId);
    state.manualPairs.push([targetId, dragId]);

    // Move dragCard right next to targetCard in state.playerHand
    var dIdx = getHandIndexById(dragId);
    var cardObj = state.playerHand.splice(dIdx, 1)[0];
    var tIdx = getHandIndexById(targetId);
    state.playerHand.splice(tIdx + 1, 0, cardObj);

    state.selectedIndex = -1;
    sfxPair();
    showDragToast('จับคู่ ' + cardText(cTarget) + ' + ' + cardText(cDrag) + ' สำเร็จ!', 'ok');
    renderPlayerHand();
    renderTableCenter();
    renderActionButtons();
    playHandFlip(oldMap);
    checkAutoKnockAfterPair();
    return true;
  }

  function checkAutoKnockAfterPair() {
    if (state.busy || state.playerHand.length !== 6) { return; }
    // Rule: Cannot knock if card came from a discard pile, self-discarded rank, or player chose to Pass!
    if (state.turnKnockBlocked || state.lastAcquireSource === 'pick') { return; }
    sanitizeManualPairs();
    var winInfo = evaluateWin(state.playerHand);
    if (!winInfo) { return; }

    // Offer knock button (never force-knock so player can always choose "ผ่าน" to chase bigger payouts!)
    if (state.phase === 'PLAYER_DISCARD' && state.lastAcquireSource === 'draw') {
      state.phase = 'PLAYER_CAN_THOK';
      setStatus('ไพ่ครบ ' + winInfo.label + '! กด "ถก!" หรือ "ผ่าน (เล่นต่อ)" เพื่อลุ้นเงินที่มากกว่า', true);
      renderActionButtons();
    }
  }

  function splitPairByIndex(pairIdx) {
    if (state.busy || pairIdx < 0 || pairIdx >= state.manualPairs.length) { return; }
    unlockAudio();
    var oldMap = snapshotHandPositions();
    state.manualPairs.splice(pairIdx, 1);
    state.selectedIndex = -1;
    sfxSelect();
    showDragToast('แตกคู่เรียบร้อย!', 'normal');
    renderPlayerHand();
    renderTableCenter();
    renderActionButtons();
    playHandFlip(oldMap);
  }

  /* ---------------- RENDER UI ---------------- */
  function setStatus(text, isWinAlert) {
    dom.statusBanner.textContent = text;
    dom.statusBanner.className = isWinAlert ? 'status-banner alert-win' : 'status-banner';
  }

  function showBotSpeech(text) {
    if (!text) {
      dom.botSpeech.className = 'speech-bubble hidden';
      dom.botSpeech.textContent = '';
    } else {
      // Re-trigger pop animation cleanly
      dom.botSpeech.className = 'speech-bubble hidden';
      var _f = dom.botSpeech.offsetWidth;
      void _f;
      dom.botSpeech.textContent = text;
      dom.botSpeech.className = 'speech-bubble';
    }
  }

  function renderHud() {
    var iconSrc = getWealthIcon(getNetWorth());
    var bc = getBotCount();
    var bot0Name = (state.bots[0] && state.bots[0].name) ? state.bots[0].name : 'บอท';
    if (bc === 1) {
      if (dom.hudBotLabel) { dom.hudBotLabel.textContent = bot0Name; }
      dom.botScore.textContent = String(state.botScore);
      if (dom.hudBotUnit) { dom.hudBotUnit.textContent = '฿'; }
    } else {
      if (dom.hudBotLabel) { dom.hudBotLabel.textContent = 'วง'; }
      dom.botScore.textContent = String(bc + 1);
      if (dom.hudBotUnit) { dom.hudBotUnit.textContent = 'คน'; }
    }
    if (lastDisplayedPlayerCash !== null && lastDisplayedPlayerCash !== state.playerScore && state.screen === 'game') {
      animateCashRoll(dom.playerScore, lastDisplayedPlayerCash, state.playerScore, '');
      animateCashRoll(dom.playerMatAmount, lastDisplayedPlayerCash, state.playerScore, ' ฿');
    } else {
      dom.playerScore.textContent = String(state.playerScore);
      dom.playerMatAmount.textContent = state.playerScore + ' ฿';
    }
    lastDisplayedPlayerCash = state.playerScore;
    if (dom.hudPlayerWealthIcon) { dom.hudPlayerWealthIcon.src = iconSrc; }

    if (state.playerDebt > 0) {
      dom.hudDebtTag.textContent = 'หนี้ ' + state.playerDebt + '฿';
      dom.hudDebtTag.className = 'hud-debt-tag';
      dom.playerDebtBanner.textContent = 'ติดหนี้: ' + state.playerDebt + ' ฿ (หักตอนชนะ)';
      dom.playerDebtBanner.className = 'debt-banner';
    } else {
      dom.hudDebtTag.className = 'hud-debt-tag hidden';
      dom.playerDebtBanner.className = 'debt-banner hidden';
    }

    var bot0Pers = getBotPersonality(bot0Name);
    var bot0BadgeLabel = isTrueMasterAI() ? 'เซียนไพ่' : bot0Pers.label;
    if (dom.botMatOwner) { dom.botMatOwner.textContent = bot0Name + ' • ' + bot0BadgeLabel; }
    dom.botMatAmount.textContent = state.botScore + ' ฿';
    if (bc === 1) {
      renderCashMat(dom.botCashVisual, state.botScore, true);
    }
    renderCashMat(dom.playerCashVisual, state.playerScore, false);
    dom.roundNum.textContent = String(state.roundNum);
    dom.hudJoker.textContent = state.jokerRank !== null ? RANK_LABELS[state.jokerRank] : '-';
    dom.hudDead.textContent = state.deadRank !== null ? RANK_LABELS[state.deadRank] : 'ไม่มี';
    dom.hudDeck.textContent = String(state.deck.length);

    if (dom.koHudPill) {
      if (state.ko && state.ko.active) {
        var koLv = KO_LEVELS[state.ko.levelIdx] || KO_LEVELS[0];
        var isFinal = (bc === 1);
        dom.koHudPill.className = 'ko-hud-pill' + (isFinal ? ' ko-final' : '');
        dom.koHudPill.textContent = isFinal
          ? ('\uD83C\uDFC6 ชิง 1v1 • ' + koLv.name + ' (' + koLv.shortLabel + ') • ชิง ' + state.ko.prizePool + '฿')
          : ('\uD83D\uDD25 ' + koLv.name + ' (' + koLv.shortLabel + ') • ชิง ' + state.ko.prizePool + '฿');
      } else {
        dom.koHudPill.className = 'ko-hud-pill hidden';
      }
    }
  }

  function renderBotHand(hiddenCount) {
    var bc = getBotCount();
    if (bc === 1) {
      dom.botMoneyPile.className = 'cash-mat bot-cash-mat';
      dom.botHand.className = 'hand-row bot-hand-row';
      if (dom.multiBotsRow) { dom.multiBotsRow.className = 'multi-bots-row hidden'; }
      dom.botHand.innerHTML = '';
      var i;
      for (i = 0; i < state.botHand.length; i++) {
        var isHidden = (typeof hiddenCount === 'number' && i >= hiddenCount);
        var el = createCardElement(state.botHand[i], {
          size: 'sm',
          faceDown: (state.phase !== 'ROUND_END'),
          hiddenSlot: isHidden
        });
        dom.botHand.appendChild(el);
      }
      return;
    }

    // Multi-bot mode (2 or 3 bots in counter-clockwise visual order: Leftmost = last bot -> Rightmost = bot 0)
    dom.botMoneyPile.className = 'cash-mat bot-cash-mat hidden';
    dom.botHand.className = 'hand-row bot-hand-row hidden';
    dom.botSpeech.className = 'speech-bubble hidden';
    if (!dom.multiBotsRow) { return; }
    dom.multiBotsRow.className = 'multi-bots-row';
    dom.multiBotsRow.innerHTML = '';

    var b, c;
    for (b = bc - 1; b >= 0; b--) {
      var bot = state.bots[b];
      if (!bot) { continue; }
      var panel = document.createElement('div');
      var isLeftmost = (b === bc - 1);
      var isActive = (state.phase === 'BOT_TURN' && state.activeBotIdx === b);
      panel.className = 'solo-bot-panel' + (isActive ? ' active-turn' : '') + (isLeftmost ? ' is-leftmost' : '');
      panel.setAttribute('data-bot-idx', String(b));

      var mainCol = document.createElement('div');
      mainCol.className = 'solo-bot-main';

      var hdr = document.createElement('div');
      hdr.className = 'mp-opp-header';
      var cashEl = document.createElement('span');
      cashEl.className = 'mp-opp-cash';
      cashEl.textContent = bot.score + ' ฿';
      hdr.appendChild(cashEl);

      var pers = getBotPersonality(bot.name);
      var nm = document.createElement('span');
      nm.className = 'mp-opp-name';
      nm.textContent = bot.name + (b === bc - 1 ? ' (ซ้าย)' : '');
      hdr.appendChild(nm);
      var styleTag = document.createElement('span');
      if (isTrueMasterAI()) {
        styleTag.className = 'bot-style-tag bot-style-master';
        styleTag.textContent = '\u265A เซียนไพ่';
      } else {
        styleTag.className = 'bot-style-tag bot-style-' + pers.key;
        styleTag.textContent = pers.avatar + ' ' + pers.label;
      }
      hdr.appendChild(styleTag);
      mainCol.appendChild(hdr);

      var mid = document.createElement('div');
      mid.className = 'mp-opp-mid';
      var cardsWrap = document.createElement('div');
      cardsWrap.className = 'mp-opp-cards';
      var showCount = (typeof hiddenCount === 'number') ? Math.min(hiddenCount, bot.hand.length) : bot.hand.length;
      for (c = 0; c < showCount; c++) {
        var mb = document.createElement('div');
        mb.className = 'mp-mini-back sprite-back back-pos-' + state.settings.back;
        cardsWrap.appendChild(mb);
      }
      mid.appendChild(cardsWrap);

      var sp = document.createElement('div');
      sp.className = 'solo-bot-speech' + (bot.speech ? '' : (isActive ? '' : ' is-idle'));
      sp.textContent = bot.speech || (isActive ? 'กำลังเล่น...' : 'รอตาเล่น');
      mid.appendChild(sp);
      mainCol.appendChild(mid);

      panel.appendChild(mainCol);

      if (!isLeftmost) {
        var discCol = document.createElement('div');
        discCol.className = 'solo-bot-discard-col';

        var discLbl = document.createElement('div');
        discLbl.className = 'solo-bot-discard-label';
        discLbl.textContent = bot.discard.length > 0 ? ('ทิ้ง (' + bot.discard.length + ')') : 'ทิ้ง';
        discCol.appendChild(discLbl);

        var discSlot = document.createElement('div');
        discSlot.className = 'solo-bot-discard-slot' + (bot.discard.length > 0 ? ' has-card' : '');
        if (bot.discard.length > 0) {
          var topDisc = bot.discard[bot.discard.length - 1];
          var discExtra = (state.jokerRank !== null && isJoker(topDisc) ? ' is-joker' : '') +
            (state.deadRank !== null && isDead(topDisc) ? ' is-dead' : '') +
            (bot.discard.length > 1 ? ' has-stack' : '');
          discSlot.appendChild(createSpriteFaceDiv(topDisc, ' card-mini-discard', discExtra));
        } else {
          var emp = document.createElement('span');
          emp.className = 'solo-bot-discard-empty';
          emp.textContent = 'ว่าง';
          discSlot.appendChild(emp);
        }
        discCol.appendChild(discSlot);
        panel.appendChild(discCol);
      }

      dom.multiBotsRow.appendChild(panel);
    }
  }

  function getPlayerTensionState() {
    if (!state.playerHand || state.playerHand.length !== 5) { return null; }
    var jr = state.jokerRank;
    var dr = state.deadRank;
    var i;
    var jokerCnt = 0;
    var courtCnt = 0;
    var suitCnt = { S: 0, H: 0, D: 0, C: 0 };
    var minCourtRank = (getBotCount() >= 3) ? 10 : 11;
    for (i = 0; i < 5; i++) {
      if (isDead(state.playerHand[i], dr)) { return null; }
      if (isJoker(state.playerHand[i], jr)) {
        jokerCnt++;
        courtCnt++;
      } else {
        if (state.playerHand[i].rank >= minCourtRank) { courtCnt++; }
        suitCnt[state.playerHand[i].suit] = (suitCnt[state.playerHand[i].suit] || 0) + 1;
      }
    }
    var maxSuit = Math.max(suitCnt.S, suitCnt.H, suitCnt.D, suitCnt.C) + jokerCnt;
    if (courtCnt >= 5) {
      return { label: '\uD83D\uDD25 รอไพ่ขอบ 5 เท่า! อีกใบเดียว', isJackpot: true };
    }
    if (maxSuit >= 5) {
      return { label: '\uD83D\uDC8E รอดอกล้วน 4 เท่า! อีกใบเดียว', isJackpot: true };
    }
    var pairs = findBestPartialPairs(state.playerHand, jr, dr);
    if (pairs.length >= 2) {
      return { label: '\uD83D\uDD25 ลุ้นน็อค! อีกใบเดียว', isJackpot: false };
    }
    return null;
  }

  function renderTableCenter(hideJoker) {
    // 1. Left pile: Left neighbor bot's discard
    var bc = getBotCount();
    if (dom.leftZoneTitle) {
      dom.leftZoneTitle.textContent = (bc > 1 && state.bots[bc - 1])
        ? ('กองทิ้ง ' + state.bots[bc - 1].name)
        : 'กองทิ้งซ้าย';
    }
    dom.botDiscardSlot.innerHTML = '';
    var topBot = state.botDiscard.length > 0 ? state.botDiscard[state.botDiscard.length - 1] : null;
    var leftIsOtherJoker = (topBot && isJoker(topBot));
    var canPickLeft = (!state.busy && state.phase === 'PLAYER_CHOOSE' && !!topBot && !leftIsOtherJoker);
    if (topBot) {
      var leftEl = createCardElement(topBot, { size: 'md', showTopBadge: true });
      if (canPickLeft) {
        leftEl.className += ' draggable';
        attachLeftDiscardDragStart(leftEl, topBot);
      }
      dom.botDiscardSlot.appendChild(leftEl);
    } else {
      dom.botDiscardSlot.innerHTML = '<div class="empty-slot-label">ว่าง</div>';
    }
    dom.botDiscardCount.textContent = state.botDiscard.length + ' ใบ';
    dom.leftZone.className = 'table-zone' + (canPickLeft ? ' can-pick' : '');
    dom.botDiscardSlot.className = 'pile-slot' + (canPickLeft ? ' glow-action drag-source-slot' : '');
    if (leftIsOtherJoker && !state.busy && state.phase === 'PLAYER_CHOOSE') {
      dom.botDiscardHint.textContent = 'โจ๊กห้ามเก็บ';
      dom.botDiscardHint.className = 'zone-hint';
    } else {
      dom.botDiscardHint.textContent = 'ลากเข้ามือ';
      dom.botDiscardHint.className = 'zone-hint' + (canPickLeft ? '' : ' hidden');
    }

    // 2. Draw pile
    dom.drawPileSlot.innerHTML = '';
    var canDraw = (!state.busy && state.phase === 'PLAYER_CHOOSE' && state.deck.length > 0);
    if (state.deck.length > 0) {
      if (state.deck.length > 1) {
        var stackBg = document.createElement('div');
        stackBg.className = 'deck-stack-bg';
        dom.drawPileSlot.appendChild(stackBg);
      }
      dom.drawPileSlot.appendChild(createCardElement(null, { size: 'md', faceDown: true }));
    } else {
      dom.drawPileSlot.innerHTML = '<div class="empty-slot-label">หมดกอง</div>';
    }
    dom.drawPileCount.textContent = state.deck.length + ' ใบ';
    dom.drawPileSlot.className = 'pile-slot' + (canDraw ? ' glow-action' : '');
    dom.drawPileHint.className = 'zone-hint' + (canDraw ? '' : ' hidden');

    // 2b. 1-Card-Away Tension Indicator (จังหวะลุ้นน็อค!)
    var tensionInfo = getPlayerTensionState();
    if (dom.tensionBadge && dom.centerZone) {
      if (tensionInfo && state.phase === 'PLAYER_CHOOSE' && !state.busy && state.deck.length > 0) {
        dom.tensionBadge.textContent = tensionInfo.label;
        dom.tensionBadge.className = 'tension-badge' + (tensionInfo.isJackpot ? ' is-jackpot-wait' : '');
        dom.centerZone.className = 'table-zone is-tension';
      } else {
        dom.tensionBadge.className = 'tension-badge hidden';
        dom.centerZone.className = 'table-zone';
      }
    }

    // 3. Joker indicator card (always highlight gold border as table reference)
    dom.jokerCardSlot.innerHTML = '';
    if (state.jokerCard && !hideJoker) {
      dom.jokerCardSlot.appendChild(createCardElement(state.jokerCard, {
        size: 'md',
        showTopBadge: false,
        hideBadges: false,
        forceJokerHighlight: true
      }));
    }
    if (state.deadRank !== null) {
      dom.deadCardNote.textContent = 'ไพ่ขี้: ' + RANK_LABELS[state.deadRank];
      dom.deadCardNote.className = 'dead-note';
    } else {
      dom.deadCardNote.textContent = 'ไม่มีไพ่ขี้';
      dom.deadCardNote.className = 'dead-note no-dead';
    }

    // 4. Drawn spotlight (pops up larger & draggable when player is deciding Keep/Discard or Knock!)
    var isSpotlightPop = (!state.busy && (state.phase === 'PLAYER_DECIDE_DRAWN' || state.phase === 'PLAYER_CAN_THOK' || state.phase === 'PLAYER_CAN_STEAL_KIN'));
    var canDragDrawn = (!state.busy && (state.phase === 'PLAYER_DECIDE_DRAWN' || state.phase === 'PLAYER_CAN_THOK') && !!state.drawnCard);
    if (state.drawnCard) {
      dom.drawnSpotlight.className = 'center-pile-col';
      dom.drawnCardSlot.className = 'pile-slot spotlight-slot' + (isSpotlightPop ? ' spotlight-pop' : '');
      dom.drawnCardSlot.innerHTML = '';
      if (!state.drawnCardHidden) {
        var drawnEl = createCardElement(state.drawnCard, {
          size: 'md',
          showTopBadge: true
        });
        if (canDragDrawn) {
          drawnEl.className += ' draggable';
          attachDrawnCardDragStart(drawnEl, state.drawnCard);
        } else if (!state.busy && state.phase === 'PLAYER_CAN_STEAL_KIN') {
          drawnEl.style.cursor = 'pointer';
          drawnEl.onclick = onPlayerKnockKin;
        }
        dom.drawnCardSlot.appendChild(drawnEl);
      }
      if (state.drawnOwner === 'player') {
        dom.drawnSpotlightTitle.textContent = 'คุณจั่วได้ใบนี้';
        if (state.phase === 'PLAYER_CAN_THOK') {
          dom.drawnSpotlightSub.textContent = 'น็อคชนะแล้ว! แตะใบนี้หรือกด "ถก!"';
        } else {
          dom.drawnSpotlightSub.textContent = isSpotlightPop ? 'ลากเก็บ/ทิ้ง หรือกดปุ่ม' : 'เปิดให้เห็นทุกคน';
        }
      } else {
        var dBot = state.bots[state.drawnBotIdx || 0];
        dom.drawnSpotlightTitle.textContent = (dBot ? dBot.name : 'บอท') + ' เปิดไพ่จั่ว';
        dom.drawnSpotlightSub.textContent = isSpotlightPop ? 'แตะใบนี้หรือกด "กิน!" เลย!' : 'เปิดให้เห็นทุกคน';
      }
    } else {
      dom.drawnSpotlight.className = 'center-pile-col';
      dom.drawnCardSlot.className = 'pile-slot spotlight-slot is-empty';
      dom.drawnCardSlot.innerHTML = '<div class="empty-slot-label">รอเปิดจั่ว</div>';
      dom.drawnSpotlightTitle.textContent = 'ช่องเปิดจั่ว';
      dom.drawnSpotlightSub.textContent = '\u00A0';
    }

    // 5. Right pile: Player's discard
    dom.playerDiscardSlot.innerHTML = '';
    var isHandDiscardAllowed = (state.phase === 'PLAYER_DISCARD' || state.phase === 'PLAYER_CAN_KNOCK_PICK' || (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard));
    var canDiscardFromHand = (!state.busy && isHandDiscardAllowed && state.selectedIndex !== -1);
    var canDiscardDrawn = (!state.busy && (state.phase === 'PLAYER_DECIDE_DRAWN' || state.phase === 'PLAYER_CAN_THOK') && !!state.drawnCard);
    var isDiscardPhase = (!state.busy && isHandDiscardAllowed);
    var canDiscard = (canDiscardFromHand || canDiscardDrawn);
    if (state.playerDiscard.length > 0) {
      var topPlayer = state.playerDiscard[state.playerDiscard.length - 1];
      dom.playerDiscardSlot.appendChild(createCardElement(topPlayer, { size: 'md', showTopBadge: false }));
    } else {
      dom.playerDiscardSlot.innerHTML = '<div class="empty-slot-label">ลากมาทิ้ง</div>';
    }
    dom.playerDiscardCount.textContent = state.playerDiscard.length + ' ใบ';
    dom.rightZone.className = 'table-zone' + (canDiscard ? ' can-discard' : (isDiscardPhase ? ' discard-ready' : ''));
    dom.playerDiscardSlot.className = 'pile-slot' + (canDiscard ? ' glow-action' : '');
    dom.playerDiscardHint.className = 'zone-hint' + ((canDiscard || isDiscardPhase) ? '' : ' hidden');
    if (canDiscardDrawn) {
      dom.playerDiscardHint.textContent = 'ลากหรือแตะทิ้งใบที่จั่ว';
    } else if (canDiscardFromHand) {
      dom.playerDiscardHint.textContent = 'แตะเพื่อทิ้งไพ่ที่เลือก';
    } else if (isDiscardPhase) {
      dom.playerDiscardHint.textContent = 'ลากไพ่มาทิ้งที่นี่ได้';
    }
  }

  function renderPlayerHand(hiddenFromIndex, hideCardId) {
    cancelActiveDrag();
    dom.playerHand.innerHTML = '';
    sanitizeManualPairs();

    var canSelect = (!state.busy && (state.phase === 'PLAYER_DISCARD' || state.phase === 'PLAYER_CAN_KNOCK_PICK' || (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)));
    var canDrag = (!state.busy && state.phase !== 'DEALING' && state.phase !== 'ROUND_END' && state.phase !== 'BOT_TURN' && state.phase !== 'RESOLVING_PLAYER_DRAW' && state.playerHand.length > 0);
    var isEasy = true;

    // Special 6-card win bar highlight (all modes when knock is legal this turn)
    var specialWin = (isEasy && state.playerHand.length === 6 && !state.turnKnockBlocked) ? evaluateWin(state.playerHand) : null;
    var isSpecialSet = (specialWin && !specialWin.pairs);

    function buildSingleHandCard(cardIndex, pairIdx) {
      var card = state.playerHand[cardIndex];
      var isHidden = (typeof hiddenFromIndex === 'number' && cardIndex >= hiddenFromIndex) || (hideCardId && card.id === hideCardId);
      var barClass = '';
      if (pairIdx !== -1) {
        barClass = 'pair-bar-' + (pairIdx % 3);
      } else if (isSpecialSet) {
        barClass = 'pair-bar-special';
      }

      var el = createCardElement(card, {
        selectable: canSelect,
        selected: (cardIndex === state.selectedIndex),
        newlyAdded: (card.id === state.newlyAddedId && cardIndex !== state.selectedIndex),
        showTopBadge: true,
        hiddenSlot: isHidden,
        pairBarClass: barClass
      });

      if (canDrag) {
        el.className += ' draggable';
        attachCardDragStart(el, cardIndex, card.id);
      } else if (canSelect) {
        el.onclick = function () {
          onPlayerCardTap(cardIndex);
        };
      }
      return el;
    }

    var renderedIds = {};
    var idx;
    for (idx = 0; idx < state.playerHand.length; idx++) {
      var card = state.playerHand[idx];
      if (renderedIds[card.id]) { continue; }

      var pIdx = (state.phase === 'DEALING') ? -1 : findPairIndexByCardId(card.id);
      if (pIdx !== -1) {
        var partnerId = getPartnerCardId(card.id);
        var partnerIdx = getHandIndexById(partnerId);
        if (partnerIdx !== -1 && !renderedIds[partnerId]) {
          renderedIds[card.id] = true;
          renderedIds[partnerId] = true;

          var grp = document.createElement('div');
          grp.className = 'hand-pair-group pair-group-' + (pIdx % 3);
          var leftCardEl = buildSingleHandCard(idx, pIdx);
          var rightCardEl = buildSingleHandCard(partnerIdx, pIdx);
          leftCardEl.className += ' v-left';
          rightCardEl.className += ' v-right';
          grp.appendChild(leftCardEl);
          grp.appendChild(rightCardEl);

          // Color-coded Split Pair pill cleanly centered at the V base
          if (canDrag) {
            (function (pairIndex) {
              var baseBar = document.createElement('div');
              baseBar.className = 'pair-v-base';
              var splitBtn = document.createElement('button');
              splitBtn.type = 'button';
              splitBtn.className = 'btn-split-pair';
              splitBtn.textContent = 'แยกคู่';
              splitBtn.onmousedown = function (e) { e.stopPropagation(); };
              splitBtn.ontouchstart = function (e) { e.stopPropagation(); };
              splitBtn.onclick = function (e) {
                e.stopPropagation();
                splitPairByIndex(pairIndex);
              };
              baseBar.appendChild(splitBtn);
              grp.appendChild(baseBar);
            })(pIdx);
          }

          dom.playerHand.appendChild(grp);
          continue;
        }
      }

      renderedIds[card.id] = true;
      dom.playerHand.appendChild(buildSingleHandCard(idx, -1));
    }
  }

  /* ---------------- TOUCH + MOUSE DRAG ENGINE (iOS 9 GPU OPTIMIZED) ---------------- */
  var drag = {
    tracking: false,
    active: false,
    touchId: null,
    source: 'hand', // 'hand' | 'drawn' | 'left_discard'
    cardId: null,
    cardObj: null,
    cardIndex: -1,
    node: null,
    startX: 0,
    startY: 0,
    lastDx: 0,
    lastDy: 0,
    wasPaired: false,
    partnerId: null,
    partnerRect: null,
    selfRect: null,
    cardRects: [],
    rightDiscardRect: null,
    playerAreaRect: null,
    hoverTargetId: null,
    hoverOverDiscard: false,
    hoverOverHand: false
  };

  function getPointerXY(e, targetTouchId) {
    var i;
    if (typeof targetTouchId === 'number') {
      if (e.touches && e.touches.length > 0) {
        for (i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === targetTouchId) {
            return { x: e.touches[i].clientX, y: e.touches[i].clientY };
          }
        }
      }
      if (e.changedTouches && e.changedTouches.length > 0) {
        for (i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === targetTouchId) {
            return { x: e.changedTouches[i].clientX, y: e.changedTouches[i].clientY };
          }
        }
      }
      return null;
    }
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    if (e.changedTouches && e.changedTouches.length > 0) {
      return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  }

  function hasTouchWithId(touchList, targetTouchId) {
    if (!touchList) { return false; }
    var i;
    for (i = 0; i < touchList.length; i++) {
      if (touchList[i].identifier === targetTouchId) { return true; }
    }
    return false;
  }

  var lastTouchTime = 0;

  function cacheHandRectsForDrag(excludeCardId) {
    drag.cardRects = [];
    drag.selfRect = null;
    drag.partnerRect = null;
    var nodes = dom.playerHand.querySelectorAll('.card-wrap');
    var i, r, cid;
    for (i = 0; i < nodes.length; i++) {
      cid = nodes[i].getAttribute('data-card-id');
      if (!cid) { continue; }
      r = getStageRect(nodes[i]);
      var entry = {
        id: cid,
        left: r.left,
        top: r.top,
        right: r.left + r.width,
        bottom: r.top + r.height,
        width: r.width,
        height: r.height,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        node: nodes[i]
      };
      drag.cardRects.push(entry);
      if (cid === excludeCardId) { drag.selfRect = entry; }
      if (cid === drag.partnerId) { drag.partnerRect = entry; }
    }
  }

  function cacheRightDiscardRect() {
    // Tightly match the actual right discard slot so dragging nearby never accidentally discards!
    var rr = getStageRect(dom.playerDiscardSlot);
    drag.rightDiscardRect = {
      left: rr.left - 8,
      top: rr.top - 8,
      right: rr.left + rr.width + 8,
      bottom: rr.top + rr.height + 8
    };
  }

  function attachLeftDiscardDragStart(el, cardObj) {
    function onStart(e) {
      if (state.busy || state.phase !== 'PLAYER_CHOOSE' || state.botDiscard.length === 0) { return; }
      if (isJoker(cardObj)) {
        unlockAudio();
        sfxInvalid();
        showDragToast('ห้ามเก็บหรือชนะด้วยไพ่โจ๊กของคนอื่น!', 'error');
        return;
      }
      if (e.type === 'mousedown') {
        if (e.button !== 0) { return; }
        if (Date.now() - lastTouchTime < 500) { return; }
      }
      if (e.type === 'touchstart') {
        lastTouchTime = Date.now();
        if (drag.tracking || (e.touches && e.touches.length > 1)) { return; }
      }

      unlockAudio();
      var tId = (e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0].identifier : null;
      var pt = getPointerXY(e, tId);
      if (!pt) { return; }
      drag.tracking = true;
      drag.active = false;
      drag.touchId = tId;
      drag.source = 'left_discard';
      drag.cardId = cardObj.id;
      drag.cardObj = cardObj;
      drag.cardIndex = -1;
      drag.node = el;
      drag.startX = pt.x;
      drag.startY = pt.y;
      drag.lastDx = 0;
      drag.lastDy = 0;
      drag.partnerId = null;
      drag.wasPaired = false;
      drag.hoverTargetId = null;
      drag.hoverOverDiscard = false;
      drag.hoverOverHand = false;
      drag.rightDiscardRect = null;

      cacheHandRectsForDrag(null);
      var sr = getStageRect(el);
      drag.selfRect = {
        id: cardObj.id,
        left: sr.left,
        top: sr.top,
        right: sr.left + sr.width,
        bottom: sr.top + sr.height,
        width: sr.width,
        height: sr.height,
        cx: sr.left + sr.width / 2,
        cy: sr.top + sr.height / 2,
        node: el
      };

      var pr = getStageRect(dom.playerArea);
      drag.playerAreaRect = {
        left: pr.left,
        top: pr.top - 32,
        right: pr.left + pr.width,
        bottom: pr.top + pr.height
      };

      if (e.type === 'mousedown') {
        e.preventDefault();
      }
    }

    el.addEventListener('mousedown', onStart, false);
    el.addEventListener('touchstart', onStart, false);
  }

  function attachDrawnCardDragStart(el, cardObj) {
    function onStart(e) {
      if (state.busy || !state.drawnCard) { return; }
      if (e.type === 'mousedown') {
        if (e.button !== 0) { return; }
        if (Date.now() - lastTouchTime < 500) { return; }
      }
      if (e.type === 'touchstart') {
        lastTouchTime = Date.now();
        if (drag.tracking || (e.touches && e.touches.length > 1)) { return; }
      }

      unlockAudio();
      var tId = (e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0].identifier : null;
      var pt = getPointerXY(e, tId);
      if (!pt) { return; }
      drag.tracking = true;
      drag.active = false;
      drag.touchId = tId;
      drag.source = 'drawn';
      drag.cardId = cardObj.id;
      drag.cardObj = cardObj;
      drag.cardIndex = -1;
      drag.node = el;
      drag.startX = pt.x;
      drag.startY = pt.y;
      drag.lastDx = 0;
      drag.lastDy = 0;
      drag.partnerId = null;
      drag.wasPaired = false;
      drag.hoverTargetId = null;
      drag.hoverOverDiscard = false;
      drag.hoverOverHand = false;

      cacheHandRectsForDrag(null);
      var sr = getStageRect(el);
      drag.selfRect = {
        id: cardObj.id,
        left: sr.left,
        top: sr.top,
        right: sr.left + sr.width,
        bottom: sr.top + sr.height,
        cx: sr.left + sr.width / 2,
        cy: sr.top + sr.height / 2,
        node: el
      };
      cacheRightDiscardRect();

      var pr = getStageRect(dom.playerArea);
      drag.playerAreaRect = {
        left: pr.left,
        top: pr.top - 24,
        right: pr.left + pr.width,
        bottom: pr.top + pr.height
      };

      if (e.type === 'mousedown') {
        e.preventDefault();
      }
    }

    el.addEventListener('mousedown', onStart, false);
    el.addEventListener('touchstart', onStart, false);
  }

  function attachCardDragStart(el, cardIndex, cardId) {
    function onStart(e) {
      if (state.busy || state.phase === 'BOT_TURN' || state.phase === 'RESOLVING_PLAYER_DRAW' || state.phase === 'DEALING' || state.phase === 'ROUND_END') { return; }
      if (e.type === 'mousedown') {
        if (e.button !== 0) { return; }
        if (Date.now() - lastTouchTime < 500) { return; }
      }
      if (e.type === 'touchstart') {
        lastTouchTime = Date.now();
        if (drag.tracking || (e.touches && e.touches.length > 1)) { return; }
      }

      unlockAudio();
      var tId = (e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0].identifier : null;
      var pt = getPointerXY(e, tId);
      if (!pt) { return; }
      drag.tracking = true;
      drag.active = false;
      drag.touchId = tId;
      drag.source = 'hand';
      drag.cardId = cardId;
      drag.cardObj = getHandCardById(cardId);
      drag.cardIndex = cardIndex;
      drag.node = el;
      drag.startX = pt.x;
      drag.startY = pt.y;
      drag.lastDx = 0;
      drag.lastDy = 0;
      drag.partnerId = getPartnerCardId(cardId);
      drag.wasPaired = (drag.partnerId !== null);
      drag.hoverTargetId = null;
      drag.hoverOverDiscard = false;
      drag.hoverOverHand = false;
      drag.playerAreaRect = null;

      // Pre-cache all hand card rects ONCE (zero layout reads during move!)
      cacheHandRectsForDrag(cardId);

      if (state.phase === 'PLAYER_DISCARD' || state.phase === 'PLAYER_CAN_KNOCK_PICK' || (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)) {
        cacheRightDiscardRect();
      } else {
        drag.rightDiscardRect = null;
      }

      if (e.type === 'mousedown') {
        e.preventDefault();
      }
    }

    el.addEventListener('mousedown', onStart, false);
    el.addEventListener('touchstart', onStart, false);
  }

  function cancelActiveDrag() {
    if (!drag.tracking && !drag.active && !drag.node) { return; }
    clearDragHighlights();
    if (drag.node) {
      drag.node.className = drag.node.className.replace(' is-dragging', '');
      drag.node.style.webkitTransform = '';
      drag.node.style.transform = '';
    }
    drag.tracking = false;
    drag.active = false;
    drag.touchId = null;
    drag.node = null;
    drag.cardId = null;
    drag.cardObj = null;
    drag.hoverTargetId = null;
  }

  function clearDragHighlights() {
    var i;
    for (i = 0; i < drag.cardRects.length; i++) {
      var n = drag.cardRects[i].node;
      if (n) {
        n.className = n.className.replace(' drop-valid', '').replace(' drop-invalid', '');
      }
    }
    if (drag.hoverOverDiscard) {
      var isDiscardReady = (drag.rightDiscardRect !== null);
      dom.rightZone.className = 'table-zone' + (isDiscardReady ? ' discard-ready' : '');
      dom.playerDiscardSlot.className = 'pile-slot';
      if (isDiscardReady) {
        dom.playerDiscardHint.textContent = 'ลากไพ่มาทิ้งที่นี่ได้';
        dom.playerDiscardHint.className = 'zone-hint';
      } else {
        dom.playerDiscardHint.className = 'zone-hint hidden';
      }
      drag.hoverOverDiscard = false;
    }
    if (drag.hoverOverHand && dom.playerArea) {
      dom.playerArea.className = '';
      drag.hoverOverHand = false;
    }
    if (dom.leftZone && dom.leftZone.className.indexOf('is-dragging-source') !== -1) {
      dom.leftZone.className = dom.leftZone.className.replace(' is-dragging-source', '');
    }
  }

  function onGlobalDragMove(e) {
    if (!drag.tracking || !drag.selfRect) { return; }
    var pt = (typeof drag.touchId === 'number') ? getPointerXY(e, drag.touchId) : getPointerXY(e);
    if (!pt) { return; }
    var sc = state.stageScale || 1;
    var dx = (pt.x - drag.startX) / sc;
    var dy = (pt.y - drag.startY) / sc;

    if (!drag.active) {
      if (Math.sqrt(dx * dx + dy * dy) < 12) {
        return;
      }
      drag.active = true;
      if (state.selectedIndex !== -1) {
        state.selectedIndex = -1;
        renderActionButtons();
      }
      if (drag.node.className.indexOf('is-dragging') === -1) {
        drag.node.className = drag.node.className.replace(' selected', '') + ' is-dragging';
      }
      if (drag.source === 'left_discard' && dom.leftZone && dom.leftZone.className.indexOf('is-dragging-source') === -1) {
        dom.leftZone.className += ' is-dragging-source';
      }
      // Immediately highlight Right Discard Zone as a clear drop target if discard is allowed!
      if (drag.rightDiscardRect) {
        dom.rightZone.className = 'table-zone discard-ready';
        dom.playerDiscardHint.textContent = 'ลากมาวางทิ้งที่นี่';
        dom.playerDiscardHint.className = 'zone-hint';
      }
    }

    if (e.cancelable) {
      e.preventDefault();
    }

    drag.lastDx = dx;
    drag.lastDy = dy;

    var curCx = drag.selfRect.cx + dx;
    var curCy = drag.selfRect.cy + dy;

    clearDragHighlights();
    drag.hoverTargetId = null;

    // 1. Check drop over Right Discard Zone (generous target!)
    var overDiscard = (drag.rightDiscardRect &&
      curCx >= drag.rightDiscardRect.left && curCx <= drag.rightDiscardRect.right &&
      curCy >= drag.rightDiscardRect.top && curCy <= drag.rightDiscardRect.bottom);

    var dragScale = overDiscard ? 0.94 : 1.06;
    var parentScale = (drag.source === 'drawn') ? 1.1 : 1;
    var tr = 'translate3d(' + (dx / parentScale).toFixed(1) + 'px, ' + (dy / parentScale).toFixed(1) + 'px, 0) scale(' + dragScale + ') rotate(2deg)';
    drag.node.style.webkitTransform = tr;
    drag.node.style.transform = tr;

    if (overDiscard) {
      drag.hoverOverDiscard = true;
      if (drag.source === 'hand' && state.pickedCardId && drag.cardId === state.pickedCardId) {
        dom.rightZone.className = 'table-zone';
        dom.playerDiscardSlot.className = 'pile-slot';
        dom.playerDiscardHint.textContent = 'ห้ามทิ้งใบที่เพิ่งเก็บ!';
        dom.playerDiscardHint.className = 'zone-hint';
      } else {
        dom.rightZone.className = 'table-zone can-discard discard-hover';
        dom.playerDiscardSlot.className = 'pile-slot glow-action';
        dom.playerDiscardHint.textContent = 'ปล่อยเพื่อทิ้งใบนี้!';
        dom.playerDiscardHint.className = 'zone-hint';
      }
      return;
    }

    // 2. Check overlap with a card in hand to Pair!
    var bestTarget = null;
    var bestDist = 99999;
    var i, rec;
    for (i = 0; i < drag.cardRects.length; i++) {
      rec = drag.cardRects[i];
      if (rec.id === drag.cardId) { continue; }
      if (curCx >= rec.left - 8 && curCx <= rec.right + 8 &&
        curCy >= rec.top - 18 && curCy <= rec.bottom + 18) {
        var dist = Math.abs(curCx - rec.cx);
        if (dist < bestDist) {
          bestDist = dist;
          bestTarget = rec;
        }
      }
    }

    if (bestTarget && bestTarget.id !== drag.partnerId) {
      drag.hoverTargetId = bestTarget.id;
      var cDrag = drag.cardObj || getHandCardById(drag.cardId);
      var cTarget = getHandCardById(bestTarget.id);
      if (cDrag && cTarget && canPairStandard(cDrag, cTarget, state.jokerRank, state.deadRank)) {
        bestTarget.node.className += ' drop-valid';
      } else if (drag.source === 'hand') {
        bestTarget.node.className += ' drop-invalid';
      }
    }

    // 3. If dragging drawn spotlight card or left discard card down over Player Hand area -> highlight keep zone!
    if ((drag.source === 'drawn' || drag.source === 'left_discard') && drag.playerAreaRect &&
      curCx >= drag.playerAreaRect.left && curCx <= drag.playerAreaRect.right &&
      curCy >= drag.playerAreaRect.top && curCy <= drag.playerAreaRect.bottom) {
      drag.hoverOverHand = true;
      if (dom.playerArea) { dom.playerArea.className = 'keep-hover'; }
    }
  }

  function onGlobalDragEnd(e) {
    if (!drag.tracking) { return; }
    // Never commit a drop/discard if the OS interrupted the touch (touchcancel)!
    if (e.type === 'touchcancel') {
      lastTouchTime = Date.now();
      cancelActiveDrag();
      return;
    }
    // Ignore touchend from any secondary/palm finger while primary finger is still dragging!
    if (e.type === 'touchend' && typeof drag.touchId === 'number') {
      if (!hasTouchWithId(e.changedTouches, drag.touchId)) {
        return;
      }
    }
    var wasActive = drag.active;
    var source = drag.source;
    var cardId = drag.cardId;
    var cardObj = drag.cardObj;
    var cardIndex = drag.cardIndex;
    var hoverTargetId = drag.hoverTargetId;
    var hoverOverDiscard = drag.hoverOverDiscard;
    var hoverOverHand = drag.hoverOverHand;
    var wasPaired = drag.wasPaired;
    var partnerRect = drag.partnerRect;
    var selfRect = drag.selfRect;
    var dx = drag.lastDx;
    var dy = drag.lastDy;
    var dragNode = drag.node;

    clearDragHighlights();
    drag.tracking = false;
    drag.active = false;
    drag.touchId = null;
    drag.node = null;

    if (e.type === 'touchend' || e.type === 'touchcancel') {
      lastTouchTime = Date.now();
    }

    // === LEFT DISCARD CARD DROP (DRAG INTO HAND TO PICK UP!) ===
    if (source === 'left_discard') {
      if (!wasActive) {
        if (e.type === 'touchend' && e.cancelable) { e.preventDefault(); }
        showDragToast('ลากไพ่จากกองซ้ายลงมาในมือเพื่อเก็บ!', 'normal');
        return;
      }
      if (hoverOverHand || hoverTargetId) {
        var leftPairTarget = null;
        if (hoverTargetId && cardObj) {
          var ltCard = getHandCardById(hoverTargetId);
          if (ltCard && canPairStandard(cardObj, ltCard, state.jokerRank, state.deadRank)) {
            leftPairTarget = hoverTargetId;
          }
        }
        var leftFromRect = {
          left: selfRect.left + dx,
          top: selfRect.top + dy,
          width: selfRect.width || 100,
          height: selfRect.height || 140
        };
        onPickLeftDiscard(leftFromRect, leftPairTarget);
        return;
      }
      // Dropped outside hand -> snap cleanly back into left discard pile
      if (dragNode) {
        dragNode.className = dragNode.className.replace(' is-dragging', '');
        dragNode.style.webkitTransform = '';
        dragNode.style.transform = '';
      }
      renderTableCenter();
      return;
    }

    // === DRAWN SPOTLIGHT CARD DROP ===
    if (source === 'drawn') {
      if (!wasActive) {
        // Short tap on winning spotlight card -> knock immediately!
        if (state.phase === 'PLAYER_CAN_THOK') {
          if (e.type === 'touchend' && e.cancelable) { e.preventDefault(); }
          onPlayerKnockThok();
        }
        return;
      }
      var drawnFromRect = {
        left: selfRect.left + dx,
        top: selfRect.top + dy,
        width: 108,
        height: 153
      };
      if (hoverOverDiscard) {
        onDiscardDrawnCard(drawnFromRect);
        return;
      }
      if (hoverOverHand || hoverTargetId) {
        var pairTarget = null;
        if (hoverTargetId && cardObj) {
          var tCard = getHandCardById(hoverTargetId);
          if (tCard && canPairStandard(cardObj, tCard, state.jokerRank, state.deadRank)) {
            pairTarget = hoverTargetId;
          }
        }
        onKeepDrawnCard(drawnFromRect, pairTarget);
        return;
      }
      // Dropped nowhere valid -> snap cleanly back into spotlight
      if (dragNode) {
        dragNode.className = dragNode.className.replace(' is-dragging', '');
        dragNode.style.webkitTransform = '';
        dragNode.style.transform = '';
      }
      renderTableCenter();
      return;
    }

    // === HAND CARD TAP / DROP ===
    if (!wasActive) {
      // Short Tap (<12px) -> treat as normal tap to select/discard!
      if (e.type === 'touchend' && e.cancelable) {
        e.preventDefault();
      }
      onPlayerCardTap(cardIndex);
      return;
    }

    // Outcome 1: Dropped onto Right Discard Zone during discard phase!
    if (hoverOverDiscard) {
      if (state.pickedCardId && cardId === state.pickedCardId) {
        if (dragNode) {
          dragNode.className = dragNode.className.replace(' is-dragging', '');
          dragNode.style.webkitTransform = '';
          dragNode.style.transform = '';
        }
        sfxInvalid();
        showDragToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'error');
        renderPlayerHand();
        renderTableCenter();
        renderActionButtons();
        return;
      }
      var fromRect = {
        left: selfRect.left + dx,
        top: selfRect.top + dy,
        width: selfRect.width || 116,
        height: selfRect.height || 164
      };
      state.selectedIndex = getHandIndexById(cardId);
      discardSelectedPlayerCard(fromRect);
      return;
    }

    // Outcome 2: Dropped onto another card -> attempt Pair!
    if (hoverTargetId) {
      var cDrag = getHandCardById(cardId);
      var cTarget = getHandCardById(hoverTargetId);
      if (cDrag && cTarget && canPairStandard(cDrag, cTarget, state.jokerRank, state.deadRank)) {
        pairTwoCardsInHand(cardId, hoverTargetId);
        return;
      } else {
        // Invalid pair -> snap back + shake target + explain why
        if (dragNode) {
          dragNode.className = dragNode.className.replace(' is-dragging', '');
          dragNode.style.webkitTransform = '';
          dragNode.style.transform = '';
        }
        sfxInvalid();
        if (cDrag && cTarget && (isDead(cDrag) || isDead(cTarget))) {
          showDragToast('ไพ่ขี้ห้ามจับคู่กับใบใดเลย!', 'error');
        } else {
          showDragToast('จับคู่ไม่ได้ (ต้องรวมได้ 10 หรือหน้าเดียวกัน 10/J/Q/K)', 'error');
        }
        var targetNode = dom.playerHand.querySelector('[data-card-id="' + hoverTargetId + '"]');
        if (targetNode) {
          targetNode.className += ' shake-anim';
          schedule(function () {
            if (targetNode) {
              targetNode.className = targetNode.className.replace(' shake-anim', '');
            }
          }, 380);
        }
        return;
      }
    }

    // Outcome 3: Dropped into open space -> Break Pair (if dragged away from partner) OR Reorder!
    var curCx = selfRect.cx + dx;
    var curCy = selfRect.cy + dy;
    var oldMap = snapshotHandPositions();

    var didSplit = false;
    if (wasPaired && partnerRect) {
      var distFromPartner = Math.sqrt(Math.pow(curCx - partnerRect.cx, 2) + Math.pow(curCy - partnerRect.cy, 2));
      if (distFromPartner > 78) {
        removePairForCard(cardId);
        didSplit = true;
      }
    }

    // Reorder horizontally in visual DOM order if card is unpaired (or just split from pair)
    var currentIdx = getHandIndexById(cardId);
    if (currentIdx !== -1 && (didSplit || !wasPaired)) {
      var movedCard = state.playerHand[currentIdx];
      var visualOthers = [];
      var insertAt = 0;
      var i, r, cObj;
      for (i = 0; i < drag.cardRects.length; i++) {
        r = drag.cardRects[i];
        if (r.id === cardId) { continue; }
        cObj = getHandCardById(r.id);
        if (cObj) {
          visualOthers.push(cObj);
          if (curCx > r.cx) {
            insertAt = visualOthers.length;
          }
        }
      }
      visualOthers.splice(insertAt, 0, movedCard);
      // Defensive: include any hand card that was absent from visual rects
      for (i = 0; i < state.playerHand.length; i++) {
        if (visualOthers.indexOf(state.playerHand[i]) === -1) {
          visualOthers.push(state.playerHand[i]);
        }
      }
      state.playerHand = visualOthers;
    }

    if (didSplit) {
      sfxSelect();
      showDragToast('แตกคู่แล้ว!', 'normal');
    }

    renderPlayerHand();
    renderTableCenter();
    renderActionButtons();
    playHandFlip(oldMap);
  }

  function renderActionButtons() {
    var rate = getBetRate();
    var showThok = (!state.busy && state.phase === 'PLAYER_CAN_THOK');
    var showKin = (!state.busy && state.phase === 'PLAYER_CAN_STEAL_KIN');
    var showThokDrawnPass = (showThok && !!state.drawnCard);
    var showPassBtn = (!state.busy && (state.phase === 'PLAYER_CAN_STEAL_KIN' || (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)));
    var isWinPrompt = (showThok || showKin);
    var showKeepDiscardDrawn = (!state.busy && !!state.drawnCard && (state.phase === 'PLAYER_DECIDE_DRAWN' || showThokDrawnPass));

    var bcThok = getBotCount();
    var previewWin = null;
    if (showThok) {
      previewWin = evaluateWin(state.drawnCard ? state.playerHand.concat([state.drawnCard]) : state.playerHand);
    } else if (showKin) {
      previewWin = evaluateWin(state.drawnCard ? state.playerHand.concat([state.drawnCard]) : state.playerHand);
    }
    var isPreviewCourt = !!(previewWin && previewWin.isCourtWin);
    var isPreviewFlush = !!(previewWin && previewWin.isFlush);
    var thokPayout = (isPreviewCourt ? rate.court : (isPreviewFlush ? rate.flush : rate.thok)) * bcThok;
    var kinPayout = (isPreviewCourt ? rate.court : (isPreviewFlush ? rate.flush : rate.kin)) * bcThok;

    dom.btnKnockThok.textContent = (isPreviewCourt ? 'ถก! ไพ่ขอบ (+' : (isPreviewFlush ? 'ถก! ดอกล้วน (+' : 'ถก! (+')) + thokPayout + ' ฿)';
    dom.btnKnockKin.textContent = (isPreviewCourt ? 'กิน! ไพ่ขอบ (+' : (isPreviewFlush ? 'กิน! ดอกล้วน (+' : 'กิน! (+')) + kinPayout + ' ฿)';
    dom.btnPassKin.textContent = (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard) ? 'ผ่าน (ทิ้งเล่นต่อ)' : 'ผ่าน (ลุ้นต่อ)';

    dom.btnKnockThok.className = 'btn btn-gold pulse-btn' + (showThok ? '' : ' hidden');
    dom.btnKnockKin.className = 'btn btn-emerald pulse-btn' + (showKin ? '' : ' hidden');
    dom.btnPassKin.className = 'btn btn-secondary' + (showPassBtn ? '' : ' hidden');
    dom.btnKeepDrawn.className = 'btn ' + (showThokDrawnPass ? 'btn-secondary' : 'btn-emerald') + (showKeepDiscardDrawn ? '' : ' hidden');
    dom.btnDiscardDrawn.className = 'btn btn-danger' + (showKeepDiscardDrawn ? '' : ' hidden');

    if (showKeepDiscardDrawn && state.drawnCard) {
      if (showThokDrawnPass) {
        dom.btnKeepDrawn.textContent = 'เก็บเล่นต่อ';
        dom.btnDiscardDrawn.textContent = 'ผ่าน / ทิ้ง';
      } else {
        dom.btnKeepDrawn.textContent = 'เก็บ ' + cardText(state.drawnCard);
        dom.btnDiscardDrawn.textContent = 'ทิ้ง ' + cardText(state.drawnCard);
      }
    }

    var showDiscardBtn = (!state.busy && state.selectedIndex !== -1 && (state.phase === 'PLAYER_DISCARD' || (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)));
    var isPickedLocked = (showDiscardBtn && state.playerHand[state.selectedIndex] && state.pickedCardId && state.playerHand[state.selectedIndex].id === state.pickedCardId);
    dom.btnDiscardSelected.className = 'btn ' + (isPickedLocked ? 'btn-secondary btn-ko-locked' : 'btn-danger') + (showDiscardBtn ? '' : ' hidden');
    if (showDiscardBtn && state.playerHand[state.selectedIndex]) {
      dom.btnDiscardSelected.textContent = isPickedLocked
        ? 'ห้ามทิ้งใบที่เพิ่งเก็บ'
        : ('ทิ้ง ' + cardText(state.playerHand[state.selectedIndex]));
    }
    var showSortBtn = !isWinPrompt;
    dom.btnSortHand.className = 'btn btn-subtle' + (showSortBtn ? '' : ' hidden');
    dom.btnSortHand.textContent = 'เรียงคู่';
  }

  function renderAll() {
    renderHud();
    renderBotHand();
    renderTableCenter();
    renderPlayerHand();
    renderActionButtons();
  }

  /* ---------------- SMOOTH FLIP HAND SORTING ---------------- */
  function sortPlayerHand(silent, animateFlip) {
    if (state.playerHand.length === 0) { return; }
    if (!silent) {
      unlockAudio();
      sfxSelect();
    }

    var oldMap = animateFlip ? snapshotHandPositions() : null;
    var selectedId = (state.selectedIndex !== -1 && state.playerHand[state.selectedIndex]) ? state.playerHand[state.selectedIndex].id : null;

    // All modes get V-pair helper sorting!
    autoPopulateEasyPairs();

    var used = {};
    var sorted = [];
    var i;
    for (i = 0; i < state.manualPairs.length; i++) {
      var cA = getHandCardById(state.manualPairs[i][0]);
      var cB = getHandCardById(state.manualPairs[i][1]);
      if (cA && cB) {
        sorted.push(cA);
        sorted.push(cB);
        used[cA.id] = true;
        used[cB.id] = true;
      }
    }

    var rest = [];
    for (i = 0; i < state.playerHand.length; i++) {
      if (!used[state.playerHand[i].id]) {
        rest.push(state.playerHand[i]);
      }
    }

    rest.sort(function (c1, c2) {
      var d1 = isDead(c1) ? 2 : (isJoker(c1) ? 0 : 1);
      var d2 = isDead(c2) ? 2 : (isJoker(c2) ? 0 : 1);
      if (d1 !== d2) { return d1 - d2; }
      if (c1.rank !== c2.rank) { return c1.rank - c2.rank; }
      return SUITS.indexOf(c1.suit) - SUITS.indexOf(c2.suit);
    });

    state.playerHand = sorted.concat(rest);
    state.selectedIndex = -1;
    if (selectedId) {
      for (i = 0; i < state.playerHand.length; i++) {
        if (state.playerHand[i].id === selectedId) {
          state.selectedIndex = i;
          break;
        }
      }
    }

    renderPlayerHand();
    renderActionButtons();

    if (animateFlip) {
      playHandFlip(oldMap);
    }
  }

  /* ---------------- ROUND LIFECYCLE + STAGGERED DEAL ANIMATION ---------------- */
  function startNewRound(incrementRound) {
    clearAllTimers();
    var isKo = !!(state.ko && state.ko.active);
    var koToasts = [];

    if (isKo) {
      if (incrementRound) {
        state.ko.roundNum += 1;
        state.roundNum = state.ko.roundNum;
        var nextLvIdx = Math.min(KO_LEVELS.length - 1, Math.floor((state.ko.roundNum - 1) / 3));
        if (nextLvIdx > state.ko.levelIdx) {
          state.ko.levelIdx = nextLvIdx;
          var upLv = KO_LEVELS[nextLvIdx];
          koToasts.push('\uD83D\uDD25 อัปเรทเดือด! ' + upLv.name + ' (' + upLv.label + ')');
        }
      }

      // Filter out any eliminated bots (score <= 0) — they stay OUT in Knockout Mode!
      var prevCount = state.bots.length;
      var starterBotName = null;
      if (state.nextStarter !== 'player') {
        var oldStarterIdx = parseBotKeyIndex(state.nextStarter);
        if (oldStarterIdx >= 0 && state.bots[oldStarterIdx]) {
          starterBotName = state.bots[oldStarterIdx].name;
        }
      }

      var aliveBots = [];
      var k;
      for (k = 0; k < state.bots.length; k++) {
        if (state.bots[k].score > 0) {
          state.bots[k].index = aliveBots.length;
          state.bots[k].hand = [];
          state.bots[k].discard = [];
          state.bots[k].skipThokOnce = false;
          state.bots[k].speech = '';
          aliveBots.push(state.bots[k]);
        }
      }

      if (aliveBots.length === 0 || state.playerScore <= 0) {
        // Safety guard: should already be finished in endRoundWin
        showLobby();
        return;
      }

      state.bots = aliveBots;
      state.settings.botCount = aliveBots.length;
      state.botScore = state.bots[0].score;
      state.botHand = state.bots[0].hand;
      state.botDiscard = state.bots[aliveBots.length - 1].discard;

      // Remap nextStarter cleanly after removing eliminated bots
      if (starterBotName) {
        var remapped = -1;
        for (k = 0; k < state.bots.length; k++) {
          if (state.bots[k].name === starterBotName) {
            remapped = k;
            break;
          }
        }
        state.nextStarter = (remapped >= 0) ? ('bot_' + remapped) : 'player';
      }

      if (aliveBots.length < prevCount) {
        if (aliveBots.length === 1) {
          koToasts.push('\uD83C\uDFC6 รอบชิง 1v1 กับ ' + state.bots[0].name + '! การันตีที่ 2 รับ 2× (+' + ((state.ko.buyIn || 0) * KO_RUNNERUP_MULTIPLIER) + ' ฿) — ชนะรับ 5× (+' + state.ko.prizePool + ' ฿)!');
        } else if (aliveBots.length === 2) {
          koToasts.push('เหลือ 3 คน! ไพ่ 10 กลับเป็นไพ่ธรรมดา');
        }
      }

      var bc = getBotCount();
      var botSwapped = false;
      var swapNotices = [];
    } else {
      // If Player has 0 Baht cash on table, prompt to borrow 100-1,000 Baht first!
      if (state.playerScore <= 0) {
        openBorrowModal(incrementRound);
        return;
      }

      // Ensure 1..3 bots exist; if ANY bot ran out of cash (0 ฿), swap in a brand-new bot with a fresh name & random 100-500 Baht bankroll!
      ensureBotsArray(false);
      var bc = getBotCount();
      var botSwapped = false;
      var swapNotices = [];
      var activeNames = {};
      var bIdx;
      for (bIdx = 0; bIdx < bc; bIdx++) {
        activeNames[state.bots[bIdx].name] = true;
      }
      for (bIdx = 0; bIdx < bc; bIdx++) {
        state.bots[bIdx].hand = [];
        state.bots[bIdx].discard = [];
        state.bots[bIdx].skipThokOnce = false;
        state.bots[bIdx].speech = '';
        if (state.bots[bIdx].score <= 0) {
          var oldName = state.bots[bIdx].name;
          var newName = pickFreshBotName(activeNames);
          var newBankroll = randomBotBankroll();
          activeNames[newName] = true;
          state.bots[bIdx].name = newName;
          state.bots[bIdx].score = newBankroll;
          state.bots[bIdx].speech = 'มานั่งแทน ' + oldName + ' (พกมา ' + newBankroll + ' ฿)';
          swapNotices.push(oldName + ' หมดตัว! ' + newName + ' นั่งแทน (' + newBankroll + ' ฿)');
          botSwapped = true;
        }
      }
      state.botScore = state.bots[0].score;

      if (incrementRound) {
        state.roundNum += 1;
        saveData();
      } else if (botSwapped) {
        saveData();
      }
    }

    dom.resultOverlay.className = 'overlay hidden';
    dom.borrowOverlay.className = 'overlay hidden';
    dom.rulesScreen.className = 'hidden';
    if (dom.tongOverlay) { dom.tongOverlay.className = 'overlay hidden'; }
    dom.playerChipDelta.className = 'chip-delta hidden';
    dom.botChipDelta.className = 'chip-delta hidden';
    showBotSpeech(botSwapped ? swapNotices[0] : '');
    if (koToasts.length > 0) {
      showDragToast(koToasts.join(' • '), 'ok');
    } else if (botSwapped) {
      showDragToast(swapNotices.join(' • '), 'ok');
    }

    state.deck = shuffleDeck(createDeck());
    resetRoundMemory();
    state.playerHand = [];
    state.manualPairs = [];
    state.playerDiscard = [];
    state.turnKnockBlocked = false;
    state.pickedCardId = null;
    state.drawWinQueue = [];
    state.botHand = state.bots[0].hand;
    state.botDiscard = state.bots[bc - 1].discard;
    state.activeBotIdx = 0;
    state.drawnBotIdx = 0;
    state.drawnCard = null;
    state.drawnOwner = null;
    state.lastAcquireSource = null;
    state.drawnCardHidden = false;
    state.selectedIndex = -1;
    state.newlyAddedId = null;
    state.phase = 'DEALING';
    state.busy = true;

    for (bIdx = 0; bIdx < bc; bIdx++) {
      state.bots[bIdx].roundTempo = pickBotRoundTempo(getBotPersonality(state.bots[bIdx].name));
    }

    var i;
    for (i = 0; i < 5; i++) {
      state.playerHand.push(state.deck.pop());
      for (bIdx = 0; bIdx < bc; bIdx++) {
        state.bots[bIdx].hand.push(state.deck.pop());
      }
    }

    state.jokerCard = state.deck.pop();
    state.jokerRank = state.jokerCard.rank;
    state.deadRank = getDeadRank(state.jokerRank);

    // Pre-sort player's initial hand so cards deal straight into clean order
    sortPlayerHand(true, false);

    // Render target slots invisibly so we can fly real cards directly into each slot!
    renderHud();
    renderBotHand(0);
    renderTableCenter(true);
    renderPlayerHand(0);
    renderActionButtons();
    setStatus('กำลังแจกไพ่ตาที่ ' + state.roundNum + (bc > 1 ? (' (วง ' + (bc + 1) + ' คน)') : '') + '...', false);

    var deckRect = getStageRect(dom.drawPileSlot);
    var botNodes = dom.botHand.querySelectorAll('.card-wrap');
    var playerNodes = dom.playerHand.querySelectorAll('.card-wrap');

    var stepDelay = 125;
    for (i = 0; i < 5; i++) {
      (function (idx) {
        // Deal to Bot(s)
        schedule(function () {
          sfxDeal();
          if (bc === 1) {
            var targetBotEl = botNodes[idx];
            var toRect = getStageRect(targetBotEl);
            flyCard(state.botHand[idx], deckRect, toRect, {
              duration: 460,
              faceDown: true,
              startTilt: -6,
              endTilt: 0
            }, function () {
              if (targetBotEl) {
                targetBotEl.className = targetBotEl.className.replace(' hidden-slot', '');
              }
            });
          } else {
            var bi;
            for (bi = 0; bi < bc; bi++) {
              (function (botI) {
                var panelRect = getBotTargetRect(botI);
                var toB = { left: panelRect.left + 20 + idx * 18, top: panelRect.top + 38, width: 42, height: 60 };
                flyCard(state.bots[botI].hand[idx], deckRect, toB, {
                  duration: 380,
                  faceDown: true,
                  startTilt: -5,
                  endTilt: 0
                }, function () {
                  if (botI === bc - 1) {
                    renderBotHand(idx + 1);
                  }
                });
              })(bi);
            }
          }
        }, idx * stepDelay * 2);

        // Deal to Player (flips face-up in flight!)
        schedule(function () {
          sfxDeal();
          var targetPlEl = playerNodes[idx];
          var toRect = getStageRect(targetPlEl);
          flyCard(state.playerHand[idx], deckRect, toRect, {
            duration: 520,
            flipToFace: true,
            startTilt: 6,
            endTilt: 0
          }, function () {
            if (targetPlEl) {
              targetPlEl.className = targetPlEl.className.replace(' hidden-slot', '');
            }
          });
        }, idx * stepDelay * 2 + stepDelay);
      })(i);
    }

    // Finally deal & flip the Joker indicator card!
    schedule(function () {
      sfxCard();
      var jokerRect = getStageRect(dom.jokerCardSlot);
      flyCard(state.jokerCard, deckRect, jokerRect, {
        duration: 620,
        flipToFace: true,
        startTilt: -8,
        endTilt: 0
      }, function () {
        state.busy = false;
        // Rule: Opening 3-of-a-kind (ตอง) on the deal pays an IMMEDIATE 3x BONUS from everyone,
        // and the round CONTINUES normally (NOT a knock win)!
        var tongCheck = checkOpeningTong();
        if (tongCheck) {
          awardOpeningTongBonus(tongCheck, startRoundFirstTurn);
          return;
        }
        startRoundFirstTurn();
      });
    }, 5 * stepDelay * 2 + 180);
  }

  var tongContinueCallback = null;

  function spawnTongSparkBurst(isPlayerWin) {
    if (!dom.tongFxBurst) { return; }
    dom.tongFxBurst.innerHTML = '';
    var glyphs = isPlayerWin ? ['\u2605', '\u2726', '\u0E3F', '\u2728', '\u2605', '\u0E3F'] : ['\u2605', '\u2726', '\u0E3F', '\u2736'];
    var count = 24;
    var k;
    for (k = 0; k < count; k++) {
      var sp = document.createElement('span');
      var glyph = glyphs[k % glyphs.length];
      sp.className = 'tong-spark' + (glyph === '\u0E3F' ? ' spark-coin' : '') + (!isPlayerWin && k % 2 === 1 ? ' spark-red' : '');
      sp.textContent = glyph;
      sp.style.webkitTransform = 'translate3d(0, 0, 0) scale(0.4)';
      sp.style.transform = 'translate3d(0, 0, 0) scale(0.4)';
      dom.tongFxBurst.appendChild(sp);

      (function (el, idx) {
        var angle = (Math.PI * 2 * idx) / count + (Math.random() * 0.26 - 0.13);
        var dist = 210 + Math.random() * 190;
        var tx = Math.cos(angle) * dist;
        var ty = Math.sin(angle) * dist * 0.78;
        var rot = Math.round((Math.random() * 320) - 160);
        schedule(function () {
          var tf = 'translate3d(' + tx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px, 0) scale(1.25) rotate(' + rot + 'deg)';
          el.style.webkitTransform = tf;
          el.style.transform = tf;
          el.style.opacity = '0';
        }, 35 + (idx % 6) * 28);
      })(sp, k);
    }
  }

  function closeTongCelebration() {
    if (dom.tongOverlay) {
      dom.tongOverlay.className = 'overlay hidden';
    }
    if (dom.tongFxBurst) {
      dom.tongFxBurst.innerHTML = '';
    }
    dom.playerChipDelta.className = 'chip-delta hidden';
    dom.botChipDelta.className = 'chip-delta hidden';
    var cb = tongContinueCallback;
    tongContinueCallback = null;
    if (cb) { cb(); }
  }

  function showTongCelebration(opts, onDone) {
    if (!dom.tongOverlay || !dom.tongModal || !dom.tongCardsFan) {
      if (onDone) { onDone(); }
      return;
    }
    var isPl = !!opts.isPlayerWin;
    var theme = opts.theme || 'tong';
    var themeCls = (theme === 'flush') ? ' theme-flush'
      : ((theme === 'court') ? ' theme-court'
        : ((theme === 'champion') ? ' theme-champion' : ''));
    dom.tongModal.className = 'tong-modal' + themeCls + ((!isPl && theme === 'tong') ? ' is-bot-tong' : '');
    if (dom.tongCrownPill) {
      dom.tongCrownPill.textContent = opts.crownText || (isPl
        ? '\uD83D\uDC51 โบนัสตอง 3 เท่า! \uD83D\uDC51'
        : '\uD83D\uDD25 โบนัสตอง 3 เท่า! \uD83D\uDD25');
    }
    if (dom.tongTitle) {
      dom.tongTitle.textContent = opts.titleText || 'โบนัสตอง!';
    }
    if (dom.tongSubtitle) {
      dom.tongSubtitle.textContent = opts.subText || '';
    }
    if (dom.tongPayoutPill) {
      dom.tongPayoutPill.textContent = opts.payoutText || '';
    }
    if (dom.btnTongContinue) {
      dom.btnTongContinue.textContent = opts.btnText || 'รับทราบ';
    }

    // Build fanned hero cards (3 cards for Tong, 6 cards for 4x Flush / 5x Court, or giant Trophy for Champion!)
    dom.tongCardsFan.innerHTML = '';
    var cards = opts.cards || [];
    if (opts.showTrophy) {
      dom.tongCardsFan.className = 'tong-cards-fan';
      var trophyEl = document.createElement('div');
      trophyEl.className = 'tong-trophy-hero';
      trophyEl.textContent = '\uD83C\uDFC6';
      dom.tongCardsFan.appendChild(trophyEl);
    } else {
      var isSix = (cards.length > 3);
      dom.tongCardsFan.className = 'tong-cards-fan' + (isSix ? ' is-six-cards' : '');
      var ci;
      for (ci = 0; ci < cards.length; ci++) {
        var slot = document.createElement('div');
        slot.className = 'tong-fan-item ' + (isSix ? ('tong-six-' + ci) : ('tong-pos-' + ci));
        var cardDiv = createSpriteFaceDiv(cards[ci], ' card-tong-hero', '');
        slot.appendChild(cardDiv);
        dom.tongCardsFan.appendChild(slot);
      }
    }

    // Re-trigger entrance animation cleanly
    dom.tongOverlay.className = 'overlay hidden';
    var _rf = dom.tongOverlay.offsetWidth;
    void _rf;
    dom.tongOverlay.className = 'overlay';

    sfxGrandFanfare(theme, isPl);
    var voiceMood = opts.voiceMood || (isPl ? 'excited' : 'oops');
    if (opts.voiceKeys && opts.voiceKeys.length > 0) {
      playVoiceClips(opts.voiceKeys, opts.voiceText, voiceMood);
    } else if (opts.voiceKey) {
      playVoiceClips([opts.voiceKey], opts.voiceText, voiceMood);
    } else if (opts.voiceText) {
      speakThai(opts.voiceText, voiceMood);
    }
    spawnTongSparkBurst(isPl || theme === 'champion');
    if (!opts.showTrophy) {
      var cardDelayCount = Math.min(cards.length, 6);
      var k;
      for (k = 0; k < cardDelayCount; k++) {
        schedule(sfxCard, 80 + k * 90);
      }
    }

    tongContinueCallback = onDone;
  }

  function recordNewThemeUnlocks(prevRoyal, prevTeak) {
    var newly = [];
    if (!prevRoyal && isTableThemeUnlocked('royal')) {
      newly.push('พื้นโต๊ะ น้ำเงิน VIP');
    }
    if (!prevTeak && isTableThemeUnlocked('teak')) {
      newly.push('พื้นโต๊ะ ไม้สักทอง');
    }
    if (newly.length > 0) {
      schedule(function () {
        showDragToast('\uD83C\uDF89 ปลดล็อกใหม่! ' + newly.join(' & ') + ' (เปลี่ยนได้ที่หน้าตั้งค่า)', 'ok');
      }, 900);
    }
  }

  function awardOpeningTongBonus(tongCheck, onComplete) {
    var tw = tongCheck.winner;
    var rate = getBetRate();
    var bc = getBotCount();
    var bonusEach = rate.tong;
    var compareSuffix = '';
    var compareHeadline = '';
    if (tongCheck.all.length > 1) {
      var others = [];
      var ti;
      for (ti = 1; ti < tongCheck.all.length; ti++) {
        others.push(tongCheck.all[ti].name + ' (' + tongCheck.all[ti].tong.label + ')');
      }
      compareSuffix = ' ใหญ่กว่า ' + others.join(', ');
      compareHeadline = '\u2694\uFE0F ชนะเทียบไพ่! ใหญ่กว่า ' + others.join(', ');
    }

    var totalWon = 0;
    var i;
    var debtCleared = false;
    var playerPaid = 0;
    var bot0Delta = 0;
    var isPlayerWinner = (tw.key === 'player');

    if (isPlayerWinner) {
      if (!state.stats) { state.stats = buildDefaultStats(); }
      state.stats.tongCount = (state.stats.tongCount || 0) + 1;
      for (i = 0; i < bc; i++) {
        var bPay = Math.min(state.bots[i].score, bonusEach);
        state.bots[i].score -= bPay;
        totalWon += bPay;
        if (i === 0) { bot0Delta = -bPay; }
      }
      state.botScore = state.bots[0].score;
      var cashAfterDebt = totalWon;
      if (!state.ko.active && state.playerDebt > 0 && cashAfterDebt > 0) {
        var repaid = Math.min(state.playerDebt, cashAfterDebt);
        state.playerDebt -= repaid;
        cashAfterDebt -= repaid;
        if (state.playerDebt === 0) { debtCleared = true; }
      }
      state.playerScore += cashAfterDebt;
      if (!state.ko.active) {
        var curNet = getNetWorth();
        if (curNet > state.bestNetWorth) { state.bestNetWorth = curNet; }
      }

      showChipDelta(totalWon, bot0Delta, 'โบนัสตอง +' + totalWon + ' ฿');
      setStatus('โบนัสตอง! คุณเปิดได้ ' + tw.tong.label + compareSuffix + ' รับ +' + totalWon + ' ฿ จากทุกคน! (เล่นตานี้ต่อได้เลย)', true);
    } else {
      var winBotIdx = parseBotKeyIndex(tw.key);
      if (winBotIdx < 0 || winBotIdx >= bc) { winBotIdx = 0; }
      var winBot = state.bots[winBotIdx];
      playerPaid = Math.min(state.playerScore, bonusEach);
      state.playerScore -= playerPaid;
      totalWon += playerPaid;
      for (i = 0; i < bc; i++) {
        if (i === winBotIdx) { continue; }
        var obPay = Math.min(state.bots[i].score, bonusEach);
        state.bots[i].score -= obPay;
        totalWon += obPay;
        if (i === 0) { bot0Delta = -obPay; }
      }
      winBot.score += totalWon;
      if (winBotIdx === 0) { bot0Delta = totalWon; }
      state.botScore = state.bots[0].score;

      showChipDelta(-playerPaid, bot0Delta, 'เสียโบนัสตอง -' + playerPaid + ' ฿');
      setSingleBotSpeech(winBotIdx, 'โบนัส' + tw.tong.label + '! +' + totalWon + ' ฿');
      setStatus('โบนัสตอง! ' + winBot.name + ' เปิดได้ ' + tw.tong.label + compareSuffix + ' รับ +' + totalWon + ' ฿ จากทุกคน! (เล่นตานี้ต่อ)', true);
    }

    saveData();
    renderAll();

    // Check if Knockout Mode ends immediately from this Opening Tong bonus!
    var koEndedFromTong = false;
    if (state.ko && state.ko.active) {
      var aliveAfterTong = 0;
      for (i = 0; i < bc; i++) {
        if (state.bots[i].score > 0) { aliveAfterTong++; }
      }
      if (state.playerScore <= 0 || aliveAfterTong === 0) {
        koEndedFromTong = true;
      }
    }

    var afterShowcase = function () {
      if (koEndedFromTong) {
        finishKnockoutFromTong(tw.key, tw.tong.label);
        return;
      }
      if (totalWon > 0) {
        state.busy = true;
        flyMultiBotMoney(isPlayerWinner ? 'player' : tw.key, bonusEach, function () {
          state.busy = false;
          schedule(onComplete, 420);
        });
      } else {
        bounceCashMat(dom.playerMoneyPile);
        if (onComplete) { onComplete(); }
      }
    };

    state.busy = true;
    showTongCelebration({
      theme: 'tong',
      isPlayerWin: isPlayerWinner,
      voiceKeys: isPlayerWinner ? ['tong'] : getBotEventVoiceKeys(tw.name, 'bot_tong'),
      voiceMood: isPlayerWinner ? 'excited' : 'oops',
      voiceText: isPlayerWinner ? 'เย้! ตองสามเท่า!' : (tw.name + ' ได้ตองสามเท่า'),
      titleText: (isPlayerWinner ? 'คุณเปิดได้ ' : (tw.name + ' เปิดได้ ')) + tw.tong.label + '!',
      subText: compareHeadline || (isPlayerWinner
        ? ('รับโบนัส 3 เท่าจากทุกคนทันที' + (debtCleared ? ' • ปลดหนี้หมดแล้ว!' : ' แล้วเล่นตานี้ต่อ!'))
        : ('ทุกคนจ่ายโบนัส 3 เท่าให้ ' + tw.name + ' แล้วเล่นตานี้ต่อ!')),
      payoutText: isPlayerWinner
        ? ('รับโบนัส +' + totalWon + ' ฿' + (bc > 1 ? (' (' + bonusEach + ' ฿ × ' + bc + ' คน)') : ''))
        : ('คุณจ่าย -' + playerPaid + ' ฿ • ' + tw.name + ' รับ +' + totalWon + ' ฿'),
      btnText: koEndedFromTong ? 'ดูสรุปผลโต๊ะเดือด \u2192' : 'รับทราบ',
      cards: tw.tong.cards || []
    }, function () {
      state.busy = false;
      afterShowcase();
    });
  }

  function startRoundFirstTurn() {
    var bc = getBotCount();
    if (state.nextStarter === 'player') {
      enterPlayerChoosePhase(true);
    } else {
      var starterIdx = 0;
      if (state.nextStarter === 'bot_1' && bc >= 2) { starterIdx = 1; }
      else if (state.nextStarter === 'bot_2' && bc >= 3) { starterIdx = 2; }
      state.phase = 'BOT_TURN';
      state.activeBotIdx = starterIdx;
      var starterBot = state.bots[starterIdx];
      setSingleBotSpeech(starterIdx, starterBot.name + ' ชนะตาที่แล้ว ขอเริ่มก่อน!');
      setStatus('ตาที่ ' + state.roundNum + ': ' + starterBot.name + ' เริ่มเล่นก่อน (ผู้ชนะตาที่แล้ว)...', false);
      renderAll();
      schedule(function () { runBotTurn(starterIdx); }, 1050);
    }
  }

  function getWinPayoutAmount(winInfo, isDrawer) {
    var rate = getBetRate();
    var bc = getBotCount();
    var perPerson = winInfo.isCourtWin
      ? rate.court
      : (winInfo.isFlush ? rate.flush : (isDrawer ? rate.thok : rate.kin));
    // Every win (กิน, ถก, ตอง, ดอกล้วน 4x, ไพ่ขอบ 5x) collects perPerson from EVERY other player at the table!
    return perPerson * bc;
  }

  function buildDrawWinCandidates(drawerKey, flipped) {
    var bc = getBotCount();
    var drawnIsJoker = isJoker(flipped);
    var seats = ['player'];
    var i;
    for (i = 0; i < bc; i++) { seats.push('bot_' + i); }
    var totalSeats = seats.length;
    var drawerPos = seats.indexOf(drawerKey);
    if (drawerPos === -1) { drawerPos = 0; }

    var candidates = [];
    // Walk counter-clockwise starting AFTER drawer (step 1..totalSeats-1), then drawer last (step totalSeats)
    var step;
    for (step = 1; step <= totalSeats; step++) {
      var pos = (drawerPos + step) % totalSeats;
      var key = seats[pos];
      var isDrawer = (key === drawerKey);

      // Rule: Nobody else can win from another player's drawn Joker!
      if (drawnIsJoker && !isDrawer) { continue; }

      var hand = (key === 'player') ? state.playerHand : state.bots[parseBotKeyIndex(key)].hand;
      var winInfo = evaluateWin(hand.concat([flipped]));
      if (winInfo) {
        candidates.push({
          key: key,
          isDrawer: isDrawer,
          botIdx: parseBotKeyIndex(key),
          winInfo: winInfo,
          payout: getWinPayoutAmount(winInfo, isDrawer),
          ccwOrder: step
        });
      }
    }

    // Rule: Multiple winners on same drawn card -> whoever gets MORE MONEY wins priority!
    // If tied on exact same money -> whoever comes FIRST in counter-clockwise order wins!
    candidates.sort(function (a, b) {
      if (b.payout !== a.payout) { return b.payout - a.payout; }
      return a.ccwOrder - b.ccwOrder;
    });
    return candidates;
  }

  function resolveNextDrawWinCandidate(drawerKey, flipped, fallbackFn) {
    if (!state.drawWinQueue || state.drawWinQueue.length === 0) {
      fallbackFn();
      return;
    }
    var cand = state.drawWinQueue.shift();
    var bc = getBotCount();
    var drawerIsPlayer = (drawerKey === 'player');
    var drawerIdx = parseBotKeyIndex(drawerKey);

    if (cand.key === 'player') {
      if (cand.isDrawer) {
        var hasWaitingStealer = (state.drawWinQueue.length > 0);
        schedule(function () {
          state.busy = false;
          state.phase = 'PLAYER_CAN_THOK';
          var warnTail = hasWaitingStealer ? ' (ระวัง! มีคนรอกินถ้าคุณผ่าน)' : '';
          setStatus('จั่วได้ ' + cardText(flipped) + (isJoker(flipped) ? ' (ไพ่โจ๊ก! คนอื่นกินไม่ได้)' : '') + ' — ' + cand.winInfo.label + '! กด "ถก! (+' + cand.payout + ' ฿)" เลย!' + warnTail, true);
          sfxAlert();
          if (cand.winInfo.isCourtWin) {
            playVoiceClips(['court'], 'โอ้โห! ไพ่ขอบห้าเท่า ถกเลยจ้า!', 'excited');
          } else if (cand.winInfo.isFlush) {
            playVoiceClips(['flush'], 'ว้าว! ดอกล้วนสี่เท่า ถกเลยจ้า!', 'excited');
          } else {
            playVoiceClips(['can_thok'], 'ถกได้เลยจ้า!', 'excited');
          }
          renderAll();
        }, 650);
      } else {
        var openerBot = state.bots[drawerIdx];
        schedule(function () {
          state.phase = 'PLAYER_CAN_STEAL_KIN';
          setStatus('ไพ่ ' + cardText(flipped) + ' ที่ ' + (openerBot ? openerBot.name : 'บอท') + ' เปิดทำให้คุณชนะ (' + cand.winInfo.label + ' +' + cand.payout + ' ฿) กด "กิน" ได้ก่อน!', true);
          sfxAlert();
          playVoiceClips(['can_kin'], 'กินได้เลยจ้า!', 'excited');
          renderAll();
        }, 700);
      }
      return;
    }

    // Candidate is a Bot! Check if Normal/Master Mode bot decides to PASS on a 1x/2x win to chase 4x/5x!
    var candBot = state.bots[cand.botIdx];
    var passDecision = shouldBotPassForJackpot(candBot, flipped, cand.winInfo, cand.isDrawer);
    if (passDecision && passDecision.pass) {
      setSingleBotSpeech(cand.botIdx, 'ผ่าน');
      if (cand.isDrawer) {
        candBot.skipThokOnce = true;
      }
      resolveNextDrawWinCandidate(drawerKey, flipped, fallbackFn);
      return;
    }

    if (cand.isDrawer) {
      state.drawWinQueue = [];
      schedule(function () { continueBotAfterDraw(cand.botIdx); }, bc > 1 ? 1150 : 1300);
      return;
    }

    if (drawerIsPlayer) {
      var kinBot = state.bots[cand.botIdx];
      state.busy = true;
      state.drawWinQueue = [];
      if (dom.drawnSpotlightSub) {
        dom.drawnSpotlightSub.textContent = kinBot.name + ' กำลังกด "กิน"!';
      }
      schedule(function () {
        setSingleBotSpeech(cand.botIdx, kinBot.name + ' กด กิน! จากไพ่ที่คุณเปิด');
        setStatus(kinBot.name + ' กด "กิน" (' + cand.winInfo.label + ' +' + cand.payout + ' ฿) จากไพ่ ' + cardText(flipped) + ' ที่คุณเปิด!', true);
        sfxAlert();
        schedule(function () {
          var fromSpot = getStageRect(dom.drawnCardSlot);
          var toBot = getBotTargetRect(cand.botIdx);
          state.drawnCard = null;
          renderTableCenter();
          flyCard(flipped, fromSpot, { left: toBot.left + toBot.width / 2 - 39, top: toBot.top + 8, width: 78, height: 110 }, {
            duration: 540
          }, function () {
            state.busy = false;
            kinBot.hand.push(flipped);
            endRoundWin('bot_' + cand.botIdx, 'kin', cand.winInfo, kinBot.name + ' กด "กิน" จากไพ่ ' + cardText(flipped) + ' ที่คุณเปิดจั่วกลางโต๊ะ', 'player');
          });
        }, 1050);
      }, 280);
    } else {
      state.drawWinQueue = [];
      scheduleBotStealKin(cand.botIdx, drawerIdx, flipped, cand.winInfo);
    }
  }

  function enterPlayerChoosePhase(isRoundStart) {
    state.busy = false;
    state.phase = 'PLAYER_CHOOSE';
    state.drawnCard = null;
    state.drawnOwner = null;
    state.lastAcquireSource = null;
    state.turnKnockBlocked = false;
    state.pickedCardId = null;
    state.drawnCardHidden = false;
    state.selectedIndex = -1;
    state.newlyAddedId = null;

    var topLeft = state.botDiscard.length > 0 ? state.botDiscard[state.botDiscard.length - 1] : null;
    // Rule: Cannot knock from a discard pile, so if center deck is empty, round ends in a Draw!
    if (state.deck.length === 0) {
      endRoundDraw();
      return;
    }

    if (topLeft && !isJoker(topLeft)) {
      setStatus('ตาคุณ — แตะกองจั่ว หรือลากกองทิ้งซ้าย', false);
    } else if (topLeft && isJoker(topLeft)) {
      setStatus('ตาคุณ — แตะกองจั่ว (โจ๊กซ้ายห้ามเก็บ)', false);
    } else if (isRoundStart && state.roundNum > 1) {
      setStatus('ตาที่ ' + state.roundNum + ': คุณเริ่มก่อน — แตะกองจั่ว', false);
    } else {
      setStatus('ตาคุณ — แตะกองจั่วเพื่อเปิดไพ่', false);
    }
    renderAll();
    notifyPlayerTurn('solo');
  }

  /* ---------------- PLAYER ACTIONS (WITH SMOOTH FLIGHT & FLIP) ---------------- */
  function onPickLeftDiscard(overrideFromRect, pairWithCardId) {
    if (state.busy || state.phase !== 'PLAYER_CHOOSE') { return; }
    clearPlayerTurnTitle();
    if (state.botDiscard.length === 0) { return; }
    var topCard = state.botDiscard[state.botDiscard.length - 1];
    if (isJoker(topCard)) {
      unlockAudio();
      sfxInvalid();
      showDragToast('ห้ามเก็บหรือชนะด้วยไพ่โจ๊กของคนอื่น!', 'error');
      return;
    }

    unlockAudio();
    sfxCard();
    showBotSpeech('');
    state.busy = true;

    var fromRect = overrideFromRect || getStageRect(dom.botDiscardSlot);
    var picked = state.botDiscard.pop();
    recordPublicAction('player', 'pick', picked);
    state.lastAcquireSource = 'pick';
    state.turnKnockBlocked = true; // Rule: Cannot knock from a discard pile!
    state.pickedCardId = picked.id; // Rule: Cannot discard the exact card picked from discard pile on the same turn!
    state.playerHand.push(picked);
    state.newlyAddedId = picked.id;
    state.selectedIndex = -1;

    renderHud();
    renderTableCenter();
    renderPlayerHand(null, picked.id);
    renderActionButtons();

    var targetNode = dom.playerHand.querySelector('[data-card-id="' + picked.id + '"]');
    var toRect = getStageRect(targetNode);

    flyCard(picked, fromRect, toRect, {
      duration: overrideFromRect ? 240 : 560,
      startTilt: -6,
      endTilt: 0
    }, function () {
      state.busy = false;
      state.phase = 'PLAYER_DISCARD';
      if (pairWithCardId) {
        pairTwoCardsInHand(picked.id, pairWithCardId);
      }
      if (evaluateWin(state.playerHand)) {
        setStatus('เก็บ ' + cardText(picked) + ' แล้ว (ห้ามน็อคกองทิ้ง) — เลือกทิ้ง 1 ใบ', false);
        showDragToast('ห้ามน็อคจากกองทิ้ง กรุณาทิ้ง 1 ใบ', 'error');
      } else {
        setStatus('เก็บ ' + cardText(picked) + ' แล้ว — เลือกทิ้ง 1 ใบ', false);
      }
      renderAll();
    });
  }

  function onDrawCenterDeck() {
    if (state.busy || state.phase !== 'PLAYER_CHOOSE') { return; }
    if (state.deck.length === 0) { return; }

    unlockAudio();
    clearPlayerTurnTitle();
    if (getPlayerTensionState()) {
      sfxTension();
    } else {
      sfxCard();
    }
    showBotSpeech('');
    state.busy = true;

    var deckRect = getStageRect(dom.drawPileSlot);
    var flipped = state.deck.pop();
    state.drawnCard = flipped;
    state.drawnOwner = 'player';
    state.lastAcquireSource = 'draw';
    state.drawnCardHidden = true;
    state.phase = 'RESOLVING_PLAYER_DRAW';
    var peekWinCheck = evaluateWin(state.playerHand.concat([flipped]), state.jokerRank, state.deadRank, getBotCount() + 1);
    var isDramaticDraw = !!(peekWinCheck || isJoker(flipped));
    setStatus(isDramaticDraw ? '\u2728 กำลังแง้มไพ่ลุ้น...' : ('คุณเปิดไพ่จั่ว: ' + cardText(flipped) + ' (เปิดให้เห็นทุกคน)'), false);
    renderAll();

    var spotlightRect = getStageRect(dom.drawnCardSlot);

    // Fly & 3D Flip drawn card slowly from deck to center spotlight (with Dramatic Slow-Mo Peek on Win/Joker!)
    flyCard(flipped, deckRect, spotlightRect, {
      duration: 600,
      flipToFace: true,
      dramaticPeek: isDramaticDraw,
      startTilt: -5,
      endTilt: 0
    }, function () {
      state.drawnCardHidden = false;
      renderTableCenter();

      // Bright studio Thai neural voice callout for EVERY card the player draws!
      var cardKey = String(flipped.rank) + flipped.suit;
      var cardSpoken = spokenCardName(flipped);
      if (isJoker(flipped)) {
        playVoiceClips(['joker_prefix', cardKey], 'ว้าว! โจ๊ก! ' + cardSpoken + '!', 'excited');
      } else if (isDead(flipped)) {
        playVoiceClips(['dead_prefix', cardKey], 'อุ๊ย ไพ่ขี้! ' + cardSpoken, 'oops');
      } else {
        playVoiceClips([cardKey], cardSpoken + '!', 'cheerful');
      }

      // Evaluate ALL simultaneous win candidates (both Bots' กิน and Player's ถก):
      // Highest payout wins priority; ties break by counter-clockwise order!
      state.drawWinQueue = buildDrawWinCandidates('player', flipped);
      resolveNextDrawWinCandidate('player', flipped, function () {
        // No winner claimed -> Pop up drawn card and let Player choose "เก็บเข้ามือ" or "ทิ้งใบนี้เลย"!
        schedule(function () {
          state.busy = false;
          state.phase = 'PLAYER_DECIDE_DRAWN';
          if (isDead(flipped)) {
            setStatus('จั่วได้ ' + cardText(flipped) + ' (ไพ่ขี้!) — แนะนำทิ้งเลย', false);
          } else if (isJoker(flipped)) {
            setStatus('จั่วได้ ' + cardText(flipped) + ' (ไพ่โจ๊ก!) — เก็บ หรือ ทิ้ง?', false);
          } else {
            setStatus('จั่วได้ ' + cardText(flipped) + ' — เก็บ หรือ ทิ้ง?', false);
          }
          renderAll();
        }, 650);
      });
    });
  }

  function onKeepDrawnCard(overrideFromRect, pairWithCardId, passKnock) {
    if (state.busy || !state.drawnCard) { return; }
    if (state.phase !== 'PLAYER_DECIDE_DRAWN' && state.phase !== 'PLAYER_CAN_THOK') { return; }
    unlockAudio();
    // If Player passed on ถก while another Bot had a valid กิน waiting on this drawn card, that Bot claims it!
    if (passKnock && state.phase === 'PLAYER_CAN_THOK' && state.drawWinQueue && state.drawWinQueue.length > 0) {
      sfxSelect();
      state.phase = 'RESOLVING_PLAYER_DRAW';
      renderActionButtons();
      resolveNextDrawWinCandidate('player', state.drawnCard, function () { });
      return;
    }
    state.drawWinQueue = [];
    sfxCard();
    var wasThok = (state.phase === 'PLAYER_CAN_THOK' && !passKnock);
    if (passKnock) {
      state.turnKnockBlocked = true;
    }
    state.busy = true;
    var kept = state.drawnCard;
    recordPublicAction('player', 'keep', kept);
    flySpotlightToPlayerHand(kept, function () {
      state.busy = false;
      var thokWin = (wasThok && !state.turnKnockBlocked) ? evaluateWin(state.playerHand) : null;
      if (thokWin) {
        state.phase = 'PLAYER_CAN_THOK';
        if (pairWithCardId) {
          pairTwoCardsInHand(kept.id, pairWithCardId);
        }
        setStatus('เก็บ ' + cardText(kept) + ' เข้ามือแล้ว (' + thokWin.label + ') — กด "ถก!" เพื่อน็อค หรือ "ผ่าน (ทิ้งเล่นต่อ)" เพื่อลุ้นเพิ่ม', true);
        renderAll();
        return;
      }
      state.phase = 'PLAYER_DISCARD';
      if (pairWithCardId) {
        pairTwoCardsInHand(kept.id, pairWithCardId);
      }
      if (passKnock) {
        setStatus('ผ่านแล้ว — เก็บ ' + cardText(kept) + ' เลือกทิ้ง 1 ใบ', false);
      } else {
        setStatus('เก็บ ' + cardText(kept) + ' แล้ว — เลือกทิ้ง 1 ใบ', false);
      }
      renderAll();
    }, overrideFromRect);
  }

  function onDiscardDrawnCard(overrideFromRect) {
    if (state.busy || !state.drawnCard) { return; }
    if (state.phase !== 'PLAYER_DECIDE_DRAWN' && state.phase !== 'PLAYER_CAN_THOK') { return; }
    unlockAudio();
    // If Player passed on ถก by discarding while another Bot had a valid กิน waiting on this drawn card, that Bot claims it!
    if (state.phase === 'PLAYER_CAN_THOK' && state.drawWinQueue && state.drawWinQueue.length > 0) {
      sfxSelect();
      state.phase = 'RESOLVING_PLAYER_DRAW';
      renderActionButtons();
      resolveNextDrawWinCandidate('player', state.drawnCard, function () { });
      return;
    }
    state.drawWinQueue = [];
    sfxCard();
    state.busy = true;

    var cardObj = state.drawnCard;
    var fromRect = overrideFromRect || getStageRect(dom.drawnCardSlot);
    var toRect = getStageRect(dom.playerDiscardSlot);

    state.drawnCard = null;
    state.drawnOwner = null;
    renderTableCenter();
    renderActionButtons();

    flyCard(cardObj, fromRect, toRect, {
      duration: overrideFromRect ? 260 : 560,
      startTilt: -4,
      endTilt: 2
    }, function () {
      state.playerDiscard.push(cardObj);
      state.turnKnockBlocked = false;
      state.pickedCardId = null;
      state.busy = false;
      state.phase = 'BOT_TURN';
      state.activeBotIdx = 0;
      var firstBotName = state.bots[0] ? state.bots[0].name : 'บอท';
      setStatus('คุณทิ้ง ' + cardText(cardObj) + ' • ตา ' + firstBotName, false);
      renderAll();
      schedule(function () { runBotTurn(0); }, 1250);
    });
  }

  function flySpotlightToPlayerHand(card, onDone, overrideFromRect) {
    var fromRect = overrideFromRect || getStageRect(dom.drawnCardSlot);
    state.drawnCard = null;
    state.drawnOwner = null;
    state.playerHand.push(card);
    state.newlyAddedId = card.id;

    renderTableCenter();
    renderPlayerHand(null, card.id);

    var targetNode = dom.playerHand.querySelector('[data-card-id="' + card.id + '"]');
    var toRect = getStageRect(targetNode);

    flyCard(card, fromRect, toRect, {
      duration: overrideFromRect ? 280 : 540,
      startTilt: 4,
      endTilt: 0
    }, onDone);
  }

  function onPlayerCardTap(index) {
    if (state.busy) { return; }
    if (state.phase !== 'PLAYER_DISCARD' && state.phase !== 'PLAYER_CAN_KNOCK_PICK' && !(state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)) {
      return;
    }
    unlockAudio();
    if (state.selectedIndex === index) {
      discardSelectedPlayerCard();
    } else {
      sfxSelect();
      state.selectedIndex = index;
      renderPlayerHand();
      renderTableCenter();
      renderActionButtons();
    }
  }

  function onRightDiscardSlotTap() {
    if (state.busy || drag.tracking || drag.active) { return; }
    if ((state.phase === 'PLAYER_DECIDE_DRAWN' || state.phase === 'PLAYER_CAN_THOK') && state.drawnCard) {
      onDiscardDrawnCard();
      return;
    }
    discardSelectedPlayerCard();
  }

  function discardSelectedPlayerCard(overrideFromRect) {
    if (state.busy) { return; }
    if (state.selectedIndex === -1 || !state.playerHand[state.selectedIndex]) {
      return;
    }
    if (state.phase !== 'PLAYER_DISCARD' && state.phase !== 'PLAYER_CAN_KNOCK_PICK' && !(state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard)) {
      return;
    }

    var cardObj = state.playerHand[state.selectedIndex];
    if (state.pickedCardId && cardObj.id === state.pickedCardId) {
      unlockAudio();
      sfxInvalid();
      showDragToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'error');
      return;
    }

    unlockAudio();
    sfxCard();
    state.busy = true;

    var cardNode = dom.playerHand.querySelector('[data-card-id="' + cardObj.id + '"]');
    var fromRect = overrideFromRect || getStageRect(cardNode);
    var toRect = getStageRect(dom.playerDiscardSlot);

    removePairForCard(cardObj.id);
    state.playerHand.splice(state.selectedIndex, 1);
    state.selectedIndex = -1;
    state.newlyAddedId = null;
    state.pickedCardId = null;
    state.drawnCard = null;
    state.drawnOwner = null;

    renderPlayerHand();
    renderActionButtons();

    flyCard(cardObj, fromRect, toRect, {
      duration: overrideFromRect ? 240 : 560,
      startTilt: -4,
      endTilt: 2
    }, function () {
      state.playerDiscard.push(cardObj);
      state.turnKnockBlocked = false;
      state.pickedCardId = null;
      state.busy = false;
      state.phase = 'BOT_TURN';
      state.activeBotIdx = 0;
      var nextBName = state.bots[0] ? state.bots[0].name : 'บอท';
      setStatus('คุณทิ้ง ' + cardText(cardObj) + ' • ตา ' + nextBName, false);
      renderAll();
      schedule(function () { runBotTurn(0); }, 1250);
    });
  }

  function onPlayerKnockThok() {
    if (state.busy || state.phase !== 'PLAYER_CAN_THOK' || state.turnKnockBlocked) { return; }
    unlockAudio();
    state.drawWinQueue = [];
    if (state.drawnCard) {
      var winningCard = state.drawnCard;
      var testHand = state.playerHand.concat([winningCard]);
      var winInfo = evaluateWin(testHand);
      if (!winInfo) { return; }
      state.busy = true;
      flySpotlightToPlayerHand(winningCard, function () {
        state.busy = false;
        endRoundWin('player', 'thok', winInfo, 'คุณเปิดไพ่จั่วเองแล้วน็อคชนะทันที (ถก)', null);
      });
      return;
    }
    var winInfoExisting = evaluateWin(state.playerHand);
    if (!winInfoExisting) { return; }
    endRoundWin('player', 'thok', winInfoExisting, 'คุณเปิดไพ่จั่วเองแล้วน็อคชนะทันที (ถก)', null);
  }

  function onPlayerKnockKin() {
    if (state.busy) { return; }
    unlockAudio();
    // Rule: Can ONLY "กิน" from a deck-drawn card shown in center spotlight (never from a discard pile)!
    if (state.phase === 'PLAYER_CAN_STEAL_KIN' && state.drawnCard) {
      var stolen = state.drawnCard;
      var testHand = state.playerHand.concat([stolen]);
      var winInfo2 = evaluateWin(testHand);
      if (!winInfo2) { return; }
      state.drawWinQueue = [];
      var openerIdx = state.drawnBotIdx || 0;
      var openerName = state.bots[openerIdx] ? state.bots[openerIdx].name : 'บอท';
      state.busy = true;
      flySpotlightToPlayerHand(stolen, function () {
        state.busy = false;
        endRoundWin('player', 'kin', winInfo2, 'คุณกด "กิน" จากไพ่ ' + cardText(stolen) + ' ที่ ' + openerName + ' เปิดจั่วกลางโต๊ะ', 'bot_' + openerIdx);
      });
    }
  }

  function onPlayerPassKin() {
    if (state.busy) { return; }
    unlockAudio();
    sfxSelect();

    // Case 1: Player chooses to Pass on in-hand ถก (6 cards already in hand) -> discard 1 card to continue!
    if (state.phase === 'PLAYER_CAN_THOK' && !state.drawnCard) {
      state.turnKnockBlocked = true;
      state.phase = 'PLAYER_DISCARD';
      setStatus('ผ่านการน็อคแล้ว — แตะหรือลากไพ่ 1 ใบไปทิ้งลงกองขวาเพื่อเล่นต่อ', false);
      renderAll();
      return;
    }

    // Case 2: Player chooses to Pass on กิน from opponent's drawn card -> advance to next highest-payout candidate!
    if (state.phase !== 'PLAYER_CAN_STEAL_KIN') { return; }
    var drawerIdx = state.drawnBotIdx || 0;
    var flipped = state.drawnCard;
    state.phase = 'BOT_TURN';
    setStatus('คุณเลือกผ่าน — ดำเนินการต่อ...', false);
    renderActionButtons();

    resolveNextDrawWinCandidate('bot_' + drawerIdx, flipped, function () {
      schedule(function () { continueBotAfterDraw(drawerIdx); }, 850);
    });
  }

  function scheduleBotStealKin(stealerIdx, openerIdx, flipped, stealWin) {
    var stealer = state.bots[stealerIdx];
    var opener = state.bots[openerIdx];
    state.busy = true;
    schedule(function () {
      setSingleBotSpeech(stealerIdx, stealer.name + ' กด กิน! จาก ' + opener.name);
      setStatus(stealer.name + ' กด "กิน" จากไพ่ ' + cardText(flipped) + ' ที่ ' + opener.name + ' เปิด!', true);
      schedule(function () {
        var fromSpot = getStageRect(dom.drawnCardSlot);
        var toBot = getBotTargetRect(stealerIdx);
        state.drawnCard = null;
        renderTableCenter();
        flyCard(flipped, fromSpot, { left: toBot.left + toBot.width / 2 - 39, top: toBot.top + 8, width: 78, height: 110 }, {
          duration: 500
        }, function () {
          state.busy = false;
          stealer.hand.push(flipped);
          endRoundWin('bot_' + stealerIdx, 'kin', stealWin, stealer.name + ' กด "กิน" จากไพ่ ' + cardText(flipped) + ' ที่ ' + opener.name + ' เปิดจั่วกลางโต๊ะ', 'bot_' + openerIdx);
        });
      }, 950);
    }, 650);
  }

  /* ---------------- BOT TURN FLOW (1-3 BOTS COUNTER-CLOCKWISE) ---------------- */
  function runBotTurn(botIdx) {
    if (state.phase !== 'BOT_TURN') { return; }
    cancelActiveDrag();
    var bc = getBotCount();
    var idx = (typeof botIdx === 'number') ? botIdx : (state.activeBotIdx || 0);
    if (idx < 0 || idx >= bc) { idx = 0; }
    state.activeBotIdx = idx;
    var bot = state.bots[idx];
    if (!bot) { return; }
    bot.skipThokOnce = false;

    var leftPile = (idx === 0) ? state.playerDiscard : state.bots[idx - 1].discard;
    var feederKey = (idx === 0) ? 'player' : ('bot_' + (idx - 1));
    var feederLabel = (idx === 0) ? 'กองทิ้งของคุณ' : ('กองทิ้งของ ' + state.bots[idx - 1].name);
    var topLeftDiscard = leftPile.length > 0 ? leftPile[leftPile.length - 1] : null;

    // 1. Bot picks up left neighbor's top discard
    if (topLeftDiscard && shouldBotPickDiscard(topLeftDiscard, bot.hand, bot)) {
      sfxCard();
      state.busy = true;
      var fromRect = (idx === 0) ? getStageRect(dom.playerDiscardSlot) : getBotDiscardTargetRect(idx - 1);
      var picked = leftPile.pop();
      recordPublicAction('bot_' + idx, 'pick', picked);
      bot.hand.push(picked);
      setSingleBotSpeech(idx, 'เก็บ ' + cardText(picked) + ' จาก' + (idx === 0 ? 'คุณ' : state.bots[idx - 1].name));
      setStatus(bot.name + ' เก็บไพ่ ' + cardText(picked) + ' จาก' + feederLabel, false);
      renderHud();
      renderTableCenter();
      renderBotHand(bc === 1 ? (bot.hand.length - 1) : undefined);

      var toBotRect;
      if (bc === 1) {
        var botSlots = dom.botHand.querySelectorAll('.card-wrap');
        var targetSlot = botSlots[botSlots.length - 1];
        toBotRect = getStageRect(targetSlot);
      } else {
        toBotRect = getBotCardsOriginRect(idx);
      }

      flyCard(picked, fromRect, toBotRect, {
        duration: 560,
        startTilt: 6,
        endTilt: 0
      }, function () {
        state.busy = false;
        renderBotHand();
        // Rule: Cannot knock from a discard pile & cannot re-discard the exact picked card!
        schedule(function () { botDiscardAndFinishTurn(idx, undefined, picked.id); }, 1100);
      });
      return;
    }

    // 2. Empty deck check
    if (state.deck.length === 0) {
      endRoundDraw();
      return;
    }

    // 3. Bot draws from center deck -> flies & flips 3D into center spotlight!
    sfxCard();
    state.busy = true;
    var deckRect = getStageRect(dom.drawPileSlot);
    var flipped = state.deck.pop();
    state.drawnCard = flipped;
    state.drawnOwner = 'bot';
    state.drawnBotIdx = idx;
    state.drawnCardHidden = true;
    setSingleBotSpeech(idx, 'เปิดจั่วได้ ' + cardText(flipped));
    setStatus(bot.name + ' เปิดไพ่จั่วกลางโต๊ะ: ' + cardText(flipped), false);
    renderAll();

    var spotRect = getStageRect(dom.drawnCardSlot);

    flyCard(flipped, deckRect, spotRect, {
      duration: 580,
      flipToFace: true,
      startTilt: 5,
      endTilt: 0
    }, function () {
      state.drawnCardHidden = false;
      state.busy = false;
      renderTableCenter();

      // Rule: If the drawn card is a Joker, ONLY the drawer has rights to it (nobody can steal-กิน!)
      var seniorExtraHold = state.settings.seniorMode ? 550 : 0;
      if (isJoker(flipped)) {
        setStatus(bot.name + ' เปิดได้ไพ่โจ๊ก ' + cardText(flipped) + ' — คนอื่นไม่มีสิทธิ์กินใบนี้!', false);
        schedule(function () { continueBotAfterDraw(idx); }, (bc > 1 ? 1350 : 1600) + seniorExtraHold);
        return;
      }

      // Evaluate ALL simultaneous win candidates (other bots' กิน, Player's กิน, and Drawer Bot's ถก):
      // Whoever wins MORE MONEY gets priority; ties break by counter-clockwise order!
      state.drawWinQueue = buildDrawWinCandidates('bot_' + idx, flipped);
      resolveNextDrawWinCandidate('bot_' + idx, flipped, function () {
        // Hold opened card clearly so Player can read it before Bot takes it!
        schedule(function () { continueBotAfterDraw(idx); }, (bc > 1 ? 1350 : 1600) + seniorExtraHold);
      });
    });
  }

  function continueBotAfterDraw(botIdx) {
    if (!state.drawnCard) { return; }
    var bc = getBotCount();
    var idx = (typeof botIdx === 'number') ? botIdx : (state.drawnBotIdx || 0);
    var bot = state.bots[idx];
    if (!bot) { return; }

    var flipped = state.drawnCard;
    var fromSpot = getStageRect(dom.drawnCardSlot);

    var skipThok = !!bot.skipThokOnce;
    bot.skipThokOnce = false;
    var testHand6 = bot.hand.concat([flipped]);
    var botWinDraw = (!skipThok) ? evaluateWin(testHand6) : null;
    var plannedDiscardIdx = botWinDraw ? -1 : chooseBotDiscardIndex(testHand6, true, null, bot);

    // If Bot does NOT win and does NOT want the drawn card -> discard directly from spotlight without pulling into hand!
    if (!botWinDraw && plannedDiscardIdx === testHand6.length - 1) {
      state.busy = true;
      state.drawnCard = null;
      state.drawnOwner = null;
      sfxCard();
      setSingleBotSpeech(idx, 'ทิ้ง ' + cardText(flipped) + ' เลย');

      var isLastDirect = (idx === bc - 1);
      if (isLastDirect) {
        var toLeftDirect = getStageRect(dom.botDiscardSlot);
        setStatus(bot.name + ' ไม่เอา ' + cardText(flipped) + ' • ทิ้งลงกองซ้ายเลย', false);
        renderTableCenter();

        flyCard(flipped, fromSpot, toLeftDirect, {
          duration: 560,
          startTilt: 4,
          endTilt: -2
        }, function () {
          bot.discard.push(flipped);
          state.botDiscard = bot.discard;
          state.busy = false;
          renderAll();

          if (state.deck.length === 0) {
            schedule(endRoundDraw, 900);
            return;
          }

          schedule(enterPlayerChoosePhase, 720);
        });
      } else {
        var toDirectBadge = getBotDiscardTargetRect(idx);
        setStatus(bot.name + ' ไม่เอา ' + cardText(flipped) + ' • ทิ้งเลย', false);
        renderTableCenter();

        flyCard(flipped, fromSpot, toDirectBadge, {
          duration: 440,
          startTilt: 2,
          endTilt: 0
        }, function () {
          bot.discard.push(flipped);
          var nextDirectIdx = idx + 1;
          var nextDirectBot = state.bots[nextDirectIdx];
          setStatus(bot.name + ' ทิ้ง ' + cardText(flipped) + ' เลย • ตา ' + nextDirectBot.name, false);
          state.busy = false;
          state.activeBotIdx = nextDirectIdx;
          renderAll();

          if (state.deck.length === 0) {
            schedule(endRoundDraw, 900);
            return;
          }
          schedule(function () { runBotTurn(nextDirectIdx); }, 750);
        });
      }
      return;
    }

    // Bot wants this drawn card (or wins with it) -> pull into hand!
    state.busy = true;
    state.drawnCard = null;
    state.drawnOwner = null;
    if (!botWinDraw) {
      recordPublicAction('bot_' + idx, 'keep', flipped);
    }
    bot.hand.push(flipped);
    renderTableCenter();
    renderBotHand(bc === 1 ? (bot.hand.length - 1) : undefined);

    var toRect;
    if (bc === 1) {
      var botSlots = dom.botHand.querySelectorAll('.card-wrap');
      var targetSlot = botSlots[botSlots.length - 1];
      toRect = getStageRect(targetSlot);
    } else {
      toRect = getBotCardsOriginRect(idx);
    }

    flyCard(flipped, fromSpot, toRect, {
      duration: 520,
      startTilt: -4,
      endTilt: 0
    }, function () {
      state.busy = false;
      renderBotHand();

      if (botWinDraw) {
        var botWinEach = botWinDraw.isCourtWin ? getBetRate().court : (botWinDraw.isFlush ? getBetRate().flush : getBetRate().thok);
        setSingleBotSpeech(idx, (botWinDraw.isCourtWin ? 'ไพ่ขอบ 5 เท่า!' : (botWinDraw.isFlush ? 'ดอกล้วน 4 เท่า!' : 'ถก! น็อคชนะ')) + ' (+' + (botWinEach * bc) + ' ฿)');
        schedule(function () {
          endRoundWin('bot_' + idx, 'thok', botWinDraw, bot.name + ' เปิดไพ่จั่ว ' + cardText(flipped) + ' เองแล้วน็อคชนะทันที (ถก)', null);
        }, 680);
        return;
      }

      schedule(function () { botDiscardAndFinishTurn(idx, plannedDiscardIdx); }, bc > 1 ? 900 : 1100);
    });
  }

  function botDiscardAndFinishTurn(botIdx, forcedDiscardIdx, excludeCardId) {
    var bc = getBotCount();
    var idx = (typeof botIdx === 'number') ? botIdx : (state.activeBotIdx || 0);
    var bot = state.bots[idx];
    if (!bot) { return; }

    state.busy = true;
    var hasValidForced = (typeof forcedDiscardIdx === 'number' && forcedDiscardIdx >= 0 && forcedDiscardIdx < bot.hand.length &&
      !(excludeCardId && bot.hand[forcedDiscardIdx] && bot.hand[forcedDiscardIdx].id === excludeCardId));
    var discardIdx = hasValidForced
      ? forcedDiscardIdx
      : chooseBotDiscardIndex(bot.hand, false, excludeCardId, bot);
    var isLastBot = (idx === bc - 1);
    var fromRect;
    if (bc === 1) {
      var botSlots = dom.botHand.querySelectorAll('.card-wrap');
      fromRect = getStageRect(botSlots[discardIdx] || dom.botHand);
    } else {
      fromRect = getBotCardsOriginRect(idx);
    }

    var discarded = bot.hand.splice(discardIdx, 1)[0];
    sfxCard();
    setSingleBotSpeech(idx, 'ทิ้ง ' + cardText(discarded));

    if (isLastBot) {
      var toLeftRect = getStageRect(dom.botDiscardSlot);
      setStatus(bot.name + ' ทิ้งไพ่ ' + cardText(discarded) + ' ลงกองซ้าย', false);
      renderBotHand();

      flyCard(discarded, fromRect, toLeftRect, {
        duration: 580,
        flipToFace: true,
        startTilt: 6,
        endTilt: -2
      }, function () {
        bot.discard.push(discarded);
        state.botDiscard = bot.discard;
        state.busy = false;
        renderAll();

        if (state.deck.length === 0) {
          schedule(endRoundDraw, 900);
          return;
        }

        schedule(enterPlayerChoosePhase, 720);
      });
    } else {
      // Intermediate bot discards to its own discard badge -> next bot in counter-clockwise order plays!
      var toBotDiscRect = getBotDiscardTargetRect(idx);
      setStatus(bot.name + ' ทิ้ง ' + cardText(discarded), false);
      renderBotHand();

      flyCard(discarded, fromRect, toBotDiscRect, {
        duration: 440,
        flipToFace: true,
        startTilt: -4,
        endTilt: 0
      }, function () {
        bot.discard.push(discarded);
        var nextIdx = idx + 1;
        var nextBot = state.bots[nextIdx];
        setStatus(bot.name + ' ทิ้ง ' + cardText(discarded) + ' • ตา ' + nextBot.name, false);
        state.busy = false;
        state.activeBotIdx = nextIdx;
        renderAll();

        if (state.deck.length === 0) {
          schedule(endRoundDraw, 900);
          return;
        }
        schedule(function () { runBotTurn(nextIdx); }, 750);
      });
    }
  }

  /* ---------------- END OF ROUND + REAL BAHT MONEY TRANSFER ---------------- */
  function showChipDelta(playerDelta, botDelta, customPlayerLabel) {
    if (playerDelta > 0) {
      dom.playerChipDelta.textContent = customPlayerLabel || ('+' + playerDelta + ' ฿');
      dom.playerChipDelta.className = 'chip-delta delta-plus';
      dom.botChipDelta.textContent = botDelta + ' ฿';
      dom.botChipDelta.className = 'chip-delta delta-minus';
    } else if (playerDelta < 0) {
      dom.playerChipDelta.textContent = customPlayerLabel || (playerDelta + ' ฿');
      dom.playerChipDelta.className = 'chip-delta delta-minus';
      dom.botChipDelta.textContent = '+' + botDelta + ' ฿';
      dom.botChipDelta.className = 'chip-delta delta-plus';
    }
  }

  function renderResultCards(container, cards, winInfo) {
    container.innerHTML = '';
    var i, p;
    if (winInfo && winInfo.pairs) {
      for (p = 0; p < winInfo.pairs.length; p++) {
        var grp = document.createElement('div');
        grp.className = 'pair-group';
        grp.appendChild(createCardElement(winInfo.pairs[p][0], { size: 'sm', showTopBadge: true }));
        grp.appendChild(createCardElement(winInfo.pairs[p][1], { size: 'sm', showTopBadge: true }));
        container.appendChild(grp);
      }
      return;
    }
    for (i = 0; i < cards.length; i++) {
      container.appendChild(createCardElement(cards[i], { size: 'sm', showTopBadge: true }));
    }
  }

  function parseBotKeyIndex(key) {
    if (key === 'bot' || key === 'bot_0') { return 0; }
    if (key === 'bot_1') { return 1; }
    if (key === 'bot_2') { return 2; }
    return -1;
  }

  function renderMultiBotsResultSummary(winnerKey) {
    var bc = getBotCount();
    if (bc === 1) {
      var b0Name = (state.bots[0] && state.bots[0].name) ? state.bots[0].name : 'บอท';
      if (dom.resultBotHeaderText) { dom.resultBotHeaderText.textContent = 'เงินของ ' + b0Name; }
      dom.resultBotScore.className = '';
      dom.resultBotScore.textContent = state.botScore + ' ฿';
      if (dom.resultMultiBotsSummary) { dom.resultMultiBotsSummary.className = 'result-multi-bots-summary hidden'; }
      return;
    }
    var winIdx = parseBotKeyIndex(winnerKey);
    if (dom.resultBotHeaderText) { dom.resultBotHeaderText.textContent = 'เงินของบอท (' + bc + ' ตัว)'; }
    dom.resultBotScore.className = 'hidden';
    if (dom.resultMultiBotsSummary) {
      dom.resultMultiBotsSummary.innerHTML = '';
      var i;
      for (i = 0; i < bc; i++) {
        var chip = document.createElement('div');
        var isOut = !!(state.ko && state.ko.active && state.bots[i].score <= 0);
        chip.className = 'result-bot-chip' + (i === winIdx ? ' is-winner' : '') + (isOut ? ' is-out' : '');
        var nameEl = document.createElement('span');
        nameEl.className = 'result-bot-chip-name';
        nameEl.textContent = state.bots[i].name;
        var cashEl = document.createElement('span');
        cashEl.className = 'result-bot-chip-cash';
        cashEl.textContent = isOut ? 'ตกรอบ' : (state.bots[i].score + ' ฿');
        chip.appendChild(nameEl);
        chip.appendChild(cashEl);
        dom.resultMultiBotsSummary.appendChild(chip);
      }
      dom.resultMultiBotsSummary.className = 'result-multi-bots-summary';
    }
  }

  function creditKnockoutChampionPrize() {
    state.trophies += 1;
    var prize = state.ko.prizePool || ((state.ko.buyIn || 100) * KO_MULTIPLIER);
    var sw = state.ko.savedWallet;
    if (sw) {
      var repaid = Math.min(sw.playerDebt || 0, prize);
      var cashGain = prize - repaid;
      sw.playerDebt = (sw.playerDebt || 0) - repaid;
      sw.playerScore = (sw.playerScore || 0) + cashGain;
      var newNet = sw.playerScore - sw.playerDebt;
      if (newNet > state.bestNetWorth) {
        state.bestNetWorth = newNet;
      }
    }
    saveData();
  }

  function creditKnockoutRunnerUpRefund() {
    var runnerUpPrize = (state.ko.buyIn || 0) * KO_RUNNERUP_MULTIPLIER;
    var sw = state.ko.savedWallet;
    if (sw && runnerUpPrize > 0) {
      var repaid = Math.min(sw.playerDebt || 0, runnerUpPrize);
      var cashGain = runnerUpPrize - repaid;
      sw.playerDebt = (sw.playerDebt || 0) - repaid;
      sw.playerScore = (sw.playerScore || 0) + cashGain;
      var newNet = sw.playerScore - (sw.playerDebt || 0);
      if (newNet > state.bestNetWorth) {
        state.bestNetWorth = newNet;
      }
    }
    saveData();
    return runnerUpPrize;
  }

  function applyKoRematchButton() {
    var mainCash = (state.ko && state.ko.savedWallet) ? state.ko.savedWallet.playerScore : state.playerScore;
    var lastStake = (state.ko && state.ko.buyIn) ? state.ko.buyIn : (state.settings.koStake || 100);
    if (mainCash >= lastStake && lastStake >= KO_MIN_STAKE) {
      dom.btnNextRound.disabled = false;
      dom.btnNextRound.textContent = '\uD83D\uDD25 ลุยอีกรอบ (-' + lastStake + ' ฿)';
      dom.btnNextRound.className = 'btn btn-ko-fire btn-large';
    } else if (mainCash > 0) {
      dom.btnNextRound.disabled = true;
      dom.btnNextRound.textContent = 'เงินไม่พอ (-' + lastStake + ' ฿)';
      dom.btnNextRound.className = 'btn btn-secondary btn-large btn-ko-locked';
    } else {
      dom.btnNextRound.disabled = true;
      dom.btnNextRound.textContent = 'ไม่มีเงิน (0 ฿)';
      dom.btnNextRound.className = 'btn btn-secondary btn-large btn-ko-locked';
    }
  }

  function finishKnockoutFromTong(winnerKey, tongLabel) {
    clearAllTimers();
    dom.rulesScreen.className = 'hidden';
    state.phase = 'ROUND_END';
    var bc = getBotCount();
    var aliveBots = 0;
    var i;
    for (i = 0; i < bc; i++) {
      if (state.bots[i].score > 0) { aliveBots++; }
    }
    state.ko.finished = true;
    dom.resultWinnerLabel.textContent = 'ไพ่ในมือคุณ';
    dom.resultOtherLabel.textContent = 'ไพ่ในมือ ' + state.bots[0].name;
    renderResultCards(dom.resultWinnerCards, state.playerHand, null);
    renderResultCards(dom.resultOtherCards, state.bots[0].hand, null);
    if (dom.resultPlayerIcon) { dom.resultPlayerIcon.src = getWealthIcon(state.playerScore); }
    dom.resultPlayerScore.textContent = state.playerScore + ' ฿';
    renderMultiBotsResultSummary(winnerKey);
    dom.resultDebtNote.className = 'result-debt-note hidden';
    dom.resultBotNote.className = 'result-bot-note hidden';
    dom.btnBorrowInResult.className = 'btn btn-emerald hidden';

    if (state.playerScore <= 0) {
      var place = aliveBots + 1;
      state.ko.playerPlace = place;
      if (place === 2) {
        var tongRunnerUpPrize = creditKnockoutRunnerUpRefund();
        sfxSelect();
        dom.resultBadge.className = 'result-badge';
        dom.resultBadge.textContent = '\uD83E\uDD48 รองแชมป์! รับ 2× (+' + tongRunnerUpPrize + ' ฿)';
        dom.resultTitle.textContent = 'รองแชมป์โต๊ะเดือด (อันดับ 2 / 4)';
        dom.resultDesc.textContent = 'พ่ายจากโบนัส' + tongLabel + ' ในรอบชิง 1v1 แต่คว้ารางวัลรองแชมป์ 2 เท่า!';
        if (dom.koResultBanner) {
          dom.koResultBanner.className = 'ko-result-banner is-runnerup';
          dom.koResultBanner.textContent = '\uD83E\uDD48 รองแชมป์ (อันดับ 2 / 4)! รับเงินรางวัล 2× (+' + tongRunnerUpPrize + ' ฿) เข้ากระเป๋าหลักแล้ว';
        }
      } else {
        sfxLose();
        dom.resultBadge.className = 'result-badge badge-lose';
        dom.resultBadge.textContent = 'ตกรอบจากโบนัส' + tongLabel + '!';
        dom.resultTitle.textContent = 'จบอันดับที่ ' + place + ' / 4';
        dom.resultDesc.textContent = 'โบนัสตองตอนแจกทำให้เงินโต๊ะเดือดของคุณหมดพอดี';
        if (dom.koResultBanner) {
          dom.koResultBanner.className = 'ko-result-banner is-eliminated';
          dom.koResultBanner.textContent = '\uD83D\uDC80 คุณหมดตัว ตกรอบโต๊ะเดือดคัดออก! (อันดับ ' + place + ' / 4)';
        }
      }
    } else {
      state.ko.playerPlace = 1;
      creditKnockoutChampionPrize();
      sfxWin();
      dom.resultBadge.className = 'result-badge';
      dom.resultBadge.textContent = '\uD83C\uDFC6 แชมป์โต๊ะเดือดคัดออก! (+' + state.ko.prizePool + ' ฿)';
      dom.resultTitle.textContent = 'คุณคว้าแชมป์ด้วยโบนัส' + tongLabel + '!';
      dom.resultDesc.textContent = 'บอทหมดตัวตกรอบทั้งหมด!';
      if (dom.koResultBanner) {
        dom.koResultBanner.className = 'ko-result-banner is-champion';
        dom.koResultBanner.textContent = '\uD83C\uDFC6 ยินดีด้วย! รับเงินรางวัล +' + state.ko.prizePool + ' ฿ เข้ากระเป๋าหลัก (สะสม ' + state.trophies + ' ถ้วย)';
      }
    }
    applyKoRematchButton();
    dom.btnResultLobby.textContent = 'กลับหน้าตั้งค่า';
    renderAll();
    dom.resultOverlay.className = 'overlay';
  }

  function endRoundWin(winner, winType, winInfo, descText, feederKey) {
    clearAllTimers();
    dom.rulesScreen.className = 'hidden';
    var isKo = !!(state.ko && state.ko.active);
    if (!isKo) { ensureBotsArray(false); }
    state.phase = 'ROUND_END';
    var rate = getBetRate();
    var bc = getBotCount();
    var isCourtWin = !!(winInfo && winInfo.isCourtWin);
    var isFlushWin = !!(winInfo && winInfo.isFlush);
    var baseBaht = isCourtWin ? rate.court : (isFlushWin ? rate.flush : ((winType === 'tong') ? rate.tong : ((winType === 'thok') ? rate.thok : rate.kin)));
    // Rule: Winner collects the full rate from EVERY other player at the table (both กิน & ถก & 4x & 5x!)
    var isAllPayWin = true;
    var debtNoteText = '';
    var debtCleared = false;
    var botNoteText = '';
    var paidAnimAmount = baseBaht;
    var playerCashMoved = 0;
    var i;

    var prevRoyalUnlocked = isTableThemeUnlocked('royal');
    var prevTeakUnlocked = isTableThemeUnlocked('teak');
    if (!state.stats) { state.stats = buildDefaultStats(); }
    state.stats.totalGames = (state.stats.totalGames || 0) + 1;

    if (winner === 'player') {
      state.totalWins += 1;
      if (isCourtWin) { state.stats.courtWins = (state.stats.courtWins || 0) + 1; }
      else if (isFlushWin) { state.stats.flushWins = (state.stats.flushWins || 0) + 1; }
      else if (winType === 'thok') { state.stats.thokWins = (state.stats.thokWins || 0) + 1; }
      else if (winType === 'kin') { state.stats.kinWins = (state.stats.kinWins || 0) + 1; }
      state.stats.winStreak = (state.stats.winStreak || 0) + 1;
      if (state.stats.winStreak > (state.stats.bestStreak || 0)) {
        state.stats.bestStreak = state.stats.winStreak;
      }
      var totalWon = 0;
      if (isAllPayWin) {
        for (i = 0; i < bc; i++) {
          var bPayAll = isKo ? Math.min(state.bots[i].score, baseBaht) : baseBaht;
          state.bots[i].score = Math.max(0, state.bots[i].score - bPayAll);
          totalWon += bPayAll;
        }
      } else {
        var fIdx = parseBotKeyIndex(feederKey);
        if (fIdx < 0 || fIdx >= bc) { fIdx = 0; }
        var bPayOne = isKo ? Math.min(state.bots[fIdx].score, baseBaht) : baseBaht;
        state.bots[fIdx].score = Math.max(0, state.bots[fIdx].score - bPayOne);
        totalWon = bPayOne;
      }
      state.botScore = state.bots[0].score;
      paidAnimAmount = totalWon;
      playerCashMoved = totalWon;

      var repaid = 0;
      var cashGain = totalWon;
      if (!isKo) {
        // Auto-repay outstanding loan debt first from winnings!
        repaid = Math.min(state.playerDebt, totalWon);
        cashGain = totalWon - repaid;
        state.playerDebt -= repaid;
        state.playerScore += cashGain;

        var curNet = getNetWorth();
        if (curNet > state.bestNetWorth) {
          state.bestNetWorth = curNet;
        }

        if (repaid > 0 && state.playerDebt === 0) {
          debtCleared = true;
          debtNoteText = 'ปลดหนี้สำเร็จ! หักคืนหนี้ -' + repaid + ' ฿' + (cashGain > 0 ? (' (เข้ากระเป๋า +' + cashGain + ' ฿)') : '');
        } else if (repaid > 0) {
          debtNoteText = 'หักใช้หนี้อัตโนมัติ -' + repaid + ' ฿ (เหลือหนี้ ' + state.playerDebt + ' ฿)';
        }
      } else {
        state.playerScore += totalWon;
      }

      var playerDeltaText = (repaid > 0)
        ? (cashGain > 0 ? ('+' + cashGain + '฿ / หนี้-' + repaid) : ('คืนหนี้ ' + repaid + '฿'))
        : ('+' + totalWon + ' ฿');
      showChipDelta(totalWon, -totalWon, playerDeltaText);
      sfxWin();
      dom.resultBadge.className = 'result-badge';
      var plWinPrefix = isCourtWin ? 'ไพ่ขอบ 5 เท่า +' : (isFlushWin ? 'ดอกล้วน 4 เท่า +' : ((winType === 'tong') ? 'ตอง +' : ((winType === 'thok') ? 'ถก +' : 'กิน +')));
      dom.resultBadge.textContent = plWinPrefix + totalWon + ' ฿' + (repaid > 0 ? ' (หักใช้หนี้)' : '');
      dom.resultTitle.textContent = 'คุณชนะตานี้! (' + winInfo.label + ')';
      dom.resultWinnerLabel.textContent = (winType === 'tong') ? 'ไพ่ตองตอนแจกของคุณ (5 ใบ)' : 'ไพ่ที่น็อคชนะของคุณ (6 ใบ)';
      dom.resultOtherLabel.textContent = 'ไพ่ในมือ ' + state.bots[0].name;
      renderResultCards(dom.resultWinnerCards, state.playerHand, winInfo);
      renderResultCards(dom.resultOtherCards, state.bots[0].hand, null);
      state.nextStarter = 'player';
    } else {
      state.stats.losses = (state.stats.losses || 0) + 1;
      var wIdx = parseBotKeyIndex(winner);
      if (wIdx < 0 || wIdx >= bc) { wIdx = 0; }
      var winBot = state.bots[wIdx];
      var playerOwes = 0;
      var botTotalWon = 0;

      if (isAllPayWin) {
        playerOwes = baseBaht;
        botTotalWon += isKo ? Math.min(state.playerScore, baseBaht) : baseBaht;
        for (i = 0; i < bc; i++) {
          if (i !== wIdx) {
            var obPayAll = isKo ? Math.min(state.bots[i].score, baseBaht) : baseBaht;
            state.bots[i].score = Math.max(0, state.bots[i].score - obPayAll);
            botTotalWon += obPayAll;
          }
        }
      } else {
        var fBotIdx = parseBotKeyIndex(feederKey);
        if (feederKey === 'player' || fBotIdx === -1) {
          playerOwes = baseBaht;
          botTotalWon = isKo ? Math.min(state.playerScore, baseBaht) : baseBaht;
        } else {
          // Bot stole Kin from another Bot -> Player pays 0!
          var obPayOne = isKo ? Math.min(state.bots[fBotIdx].score, baseBaht) : baseBaht;
          state.bots[fBotIdx].score = Math.max(0, state.bots[fBotIdx].score - obPayOne);
          botTotalWon = obPayOne;
        }
      }

      if (playerOwes > 0) {
        var paidFromCash = Math.min(state.playerScore, playerOwes);
        var shortfall = playerOwes - paidFromCash;
        state.playerScore -= paidFromCash;
        if (!isKo) {
          state.playerDebt += shortfall;
          if (shortfall > 0) {
            debtNoteText = 'เงินไม่พอจ่าย ทบเข้าหนี้ +' + shortfall + ' ฿ (รวมหนี้ ' + state.playerDebt + ' ฿)';
          } else if (state.playerDebt > 0) {
            debtNoteText = 'ติดหนี้อยู่ ' + state.playerDebt + ' ฿ (สุทธิ ' + getNetWorth() + ' ฿)';
          }
        }
        paidAnimAmount = Math.max(1, paidFromCash);
        playerCashMoved = isKo ? -paidFromCash : -playerOwes;
        showChipDelta(isKo ? -paidFromCash : -playerOwes, botTotalWon);
      } else {
        paidAnimAmount = 0;
        playerCashMoved = 0;
        if (!isKo && state.playerDebt > 0) {
          debtNoteText = 'ตานี้คุณไม่เสียเงิน (หนี้ค้าง ' + state.playerDebt + ' ฿)';
        }
      }

      winBot.score += botTotalWon;
      state.botScore = state.bots[0].score;
      state.stats.winStreak = 0;

      sfxLose();
      dom.resultBadge.className = 'result-badge badge-lose';
      var botWinWord = isCourtWin ? 'ไพ่ขอบ 5 เท่า' : (isFlushWin ? 'ดอกล้วน 4 เท่า' : ((winType === 'tong') ? 'ตอง' : ((winType === 'thok') ? 'ถก' : 'กิน')));
      var lostDisplay = isKo ? Math.min(playerOwes, Math.abs(playerCashMoved)) : playerOwes;
      dom.resultBadge.textContent = winBot.name + ' ' + botWinWord + (playerOwes > 0 ? (' (-' + lostDisplay + ' ฿)') : ' (คุณไม่เสียเงิน)');
      dom.resultTitle.textContent = winBot.name + ' ชนะตานี้ (' + winInfo.label + ')';
      dom.resultWinnerLabel.textContent = ((winType === 'tong') ? 'ไพ่ตองตอนแจกของ ' : 'ไพ่ที่น็อคชนะของ ') + winBot.name + (winType === 'tong' ? ' (5 ใบ)' : ' (6 ใบ)');
      dom.resultOtherLabel.textContent = 'ไพ่ในมือคุณ';
      renderResultCards(dom.resultWinnerCards, winBot.hand, winInfo);
      renderResultCards(dom.resultOtherCards, state.playerHand, null);
      state.nextStarter = 'bot_' + wIdx;
    }

    // Notify if ANY bot went broke (0 ฿)
    var brokeNames = [];
    var aliveBotsCount = 0;
    for (i = 0; i < bc; i++) {
      if (state.bots[i].score <= 0) {
        brokeNames.push(state.bots[i].name);
      } else {
        aliveBotsCount++;
      }
    }

    var nextStarterName = (state.nextStarter === 'player') ? 'คุณ' : (state.bots[parseBotKeyIndex(state.nextStarter)] ? state.bots[parseBotKeyIndex(state.nextStarter)].name : 'บอท');
    var jokerNote = (state.jokerRank !== null && RANK_LABELS[state.jokerRank]) ? (' • โจ๊กตานี้: ' + RANK_LABELS[state.jokerRank]) : '';
    dom.resultDesc.textContent = descText + jokerNote + ' • ตาหน้า ' + nextStarterName + ' ได้เริ่มก่อน';
    if (dom.resultPlayerIcon) { dom.resultPlayerIcon.src = getWealthIcon(isKo ? state.playerScore : getNetWorth()); }
    dom.resultPlayerScore.textContent = state.playerScore + ' ฿';
    renderMultiBotsResultSummary(winner);

    if (isKo) {
      dom.resultDebtNote.className = 'result-debt-note hidden';
      dom.resultBotNote.className = 'result-bot-note hidden';
      dom.btnBorrowInResult.className = 'btn btn-emerald hidden';
      dom.btnResultLobby.textContent = 'กลับหน้าตั้งค่า';

      if (state.playerScore <= 0) {
        var koPlace = aliveBotsCount + 1;
        state.ko.finished = true;
        state.ko.playerPlace = koPlace;
        dom.resultDesc.textContent = descText + jokerNote;
        if (koPlace === 2) {
          var endRunnerUpPrize = creditKnockoutRunnerUpRefund();
          dom.resultBadge.className = 'result-badge';
          dom.resultBadge.textContent = '\uD83E\uDD48 รองแชมป์ (อันดับ 2) รับ 2× (+' + endRunnerUpPrize + ' ฿)';
          if (dom.koResultBanner) {
            dom.koResultBanner.className = 'ko-result-banner is-runnerup';
            dom.koResultBanner.textContent = '\uD83E\uDD48 รองแชมป์โต๊ะเดือด (อันดับ 2 / 4)! รับเงินรางวัล 2× (+' + endRunnerUpPrize + ' ฿) เข้ากระเป๋าหลักแล้ว';
          }
        } else {
          if (dom.koResultBanner) {
            dom.koResultBanner.className = 'ko-result-banner is-eliminated';
            dom.koResultBanner.textContent = '\uD83D\uDC80 คุณหมดตัว ตกรอบโต๊ะเดือดคัดออก! จบอันดับที่ ' + koPlace + ' / 4';
          }
        }
        applyKoRematchButton();
      } else if (aliveBotsCount === 0) {
        state.ko.finished = true;
        state.ko.playerPlace = 1;
        creditKnockoutChampionPrize();
        dom.resultBadge.className = 'result-badge';
        dom.resultBadge.textContent = '\uD83C\uDFC6 แชมป์โต๊ะเดือดคัดออก! (+' + state.ko.prizePool + ' ฿)';
        dom.resultTitle.textContent = 'คุณคว้าแชมป์โต๊ะเดือดคัดออก!';
        dom.resultDesc.textContent = descText + jokerNote;
        if (dom.koResultBanner) {
          dom.koResultBanner.className = 'ko-result-banner is-champion';
          dom.koResultBanner.textContent = '\uD83C\uDFC6 ยินดีด้วย! รับเงินรางวัล +' + state.ko.prizePool + ' ฿ เข้ากระเป๋าหลัก (สะสม ' + state.trophies + ' ถ้วย)';
        }
        applyKoRematchButton();
      } else {
        var koBannerParts = [];
        if (brokeNames.length > 0) {
          koBannerParts.push('\uD83D\uDC80 ' + brokeNames.join(', ') + ' ตกรอบ! (เหลือ ' + (aliveBotsCount + 1) + ' คนในโต๊ะ)');
        }
        var nextRoundNum = state.ko.roundNum + 1;
        var nextLvIdx = Math.min(KO_LEVELS.length - 1, Math.floor((nextRoundNum - 1) / 3));
        if (nextLvIdx > state.ko.levelIdx) {
          koBannerParts.push('\uD83D\uDD25 ตาหน้าอัปเรท: ' + KO_LEVELS[nextLvIdx].name + ' (' + KO_LEVELS[nextLvIdx].label + ')');
        }
        if (dom.koResultBanner) {
          if (koBannerParts.length > 0) {
            dom.koResultBanner.className = 'ko-result-banner';
            dom.koResultBanner.textContent = koBannerParts.join(' • ');
          } else {
            dom.koResultBanner.className = 'ko-result-banner hidden';
          }
        }
        dom.btnNextRound.disabled = false;
        dom.btnNextRound.textContent = (aliveBotsCount === 1 && brokeNames.length > 0) ? '\uD83C\uDFC6 เข้าสู่รอบชิง 1v1!' : 'เริ่มตาต่อไป';
        dom.btnNextRound.className = 'btn btn-gold btn-large';
      }
    } else {
      if (dom.koResultBanner) { dom.koResultBanner.className = 'ko-result-banner hidden'; }
      dom.btnResultLobby.textContent = 'กลับหน้าแรก';
      dom.btnNextRound.disabled = false;
      dom.btnNextRound.textContent = 'เริ่มตาต่อไป';
      if (brokeNames.length > 0) {
        botNoteText = brokeNames.join(', ') + ' หมดตัวลุกหนีแล้ว! ตาหน้าบอทคนใหม่จะมานั่งแทน';
      }

      if (debtNoteText) {
        dom.resultDebtNote.textContent = debtNoteText;
        dom.resultDebtNote.className = 'result-debt-note' + (debtCleared ? ' debt-cleared' : '');
      } else {
        dom.resultDebtNote.className = 'result-debt-note hidden';
      }

      if (botNoteText) {
        dom.resultBotNote.textContent = botNoteText;
        dom.resultBotNote.className = 'result-bot-note';
      } else {
        dom.resultBotNote.className = 'result-bot-note hidden';
      }

      // If Player hit 0 Baht, show convenient Borrow button right on Result Modal
      if (state.playerScore <= 0) {
        dom.btnBorrowInResult.className = 'btn btn-emerald';
        dom.btnNextRound.className = 'btn btn-gold btn-large hidden';
      } else {
        dom.btnBorrowInResult.className = 'btn btn-emerald hidden';
        dom.btnNextRound.className = 'btn btn-gold btn-large';
      }
    }

    saveData();
    renderAll();
    recordNewThemeUnlocks(prevRoyalUnlocked, prevTeakUnlocked);

    // Thai Voice Callout + Fun Bot Banter on big player wins!
    var isKoChampionNow = (isKo && state.ko.finished && state.ko.playerPlace === 1);
    var grandWinnerName = (winner === 'player') ? 'คุณ' : ((state.bots[parseBotKeyIndex(winner)] || state.bots[0]).name);
    var grandVoice = '';
    var grandVoiceKeys = null;
    var grandVoiceMood = (winner === 'player') ? 'excited' : 'oops';
    if (isKoChampionNow) {
      grandVoice = 'สุดยอด! ยินดีด้วย แชมป์โต๊ะเดือดจ้า!';
      grandVoiceKeys = ['champion'];
      grandVoiceMood = 'excited';
    } else if (isCourtWin) {
      grandVoice = (winner === 'player') ? 'โอ้โห! ไพ่ขอบห้าเท่า!' : (grandWinnerName + ' ได้ไพ่ขอบห้าเท่า');
      grandVoiceKeys = (winner === 'player') ? ['court'] : getBotEventVoiceKeys(grandWinnerName, 'bot_court');
    } else if (isFlushWin) {
      grandVoice = (winner === 'player') ? 'ว้าว! ดอกล้วนสี่เท่า!' : (grandWinnerName + ' ได้ดอกล้วนสี่เท่า');
      grandVoiceKeys = (winner === 'player') ? ['flush'] : getBotEventVoiceKeys(grandWinnerName, 'bot_flush');
    } else if (winType === 'thok') {
      grandVoice = (winner === 'player') ? 'เย้! ถกจ้า!' : 'อุ๊ย! โดนถกซะแล้ว!';
      grandVoiceKeys = (winner === 'player') ? ['win_thok'] : ['bot_thok'];
    } else if (winType === 'kin') {
      grandVoice = (winner === 'player') ? 'เย้! กินเลยจ้า!' : 'อ้าว! โดนกินซะแล้ว!';
      grandVoiceKeys = (winner === 'player') ? ['win_kin'] : ['bot_kin'];
    }

    if (winner === 'player' && (isCourtWin || isFlushWin || (state.stats && state.stats.winStreak >= 3))) {
      var reactions = isCourtWin
        ? ['โอ้โห ไพ่ขอบ 5 เท่าเลยเรอะ!', 'ยอมใจเลยครับ!', 'ดวงมาเต็มโต๊ะ!']
        : (isFlushWin
          ? ['ดอกล้วน 4 เท่า โหดมาก!', 'น็อคสวยจัด!', 'ยอมแพ้เลยจ้า!']
          : ['มือขึ้นสุดๆ เลยนะ!', 'ชนะติดกัน ' + state.stats.winStreak + ' ตาแล้ว!', 'ตานี้เอาไม่อยู่จริงๆ']);
      setSingleBotSpeech(0, reactions[Math.floor(Math.random() * reactions.length)]);
    }

    var openFinalSummary = function () {
      if (debtCleared) {
        showDragToast('ปลดหนี้หมดแล้ว! ยอดสุทธิ ' + getNetWorth() + ' ฿', 'ok');
      }
      if (isKoChampionNow) {
        showTongCelebration({
          theme: 'champion',
          isPlayerWin: true,
          showTrophy: true,
          crownText: '\uD83C\uDFC6 แชมป์โต๊ะเดือดคัดออก! \uD83C\uDFC6',
          titleText: 'คุณคว้าแชมป์โต๊ะเดือด!',
          subText: 'ชนะทุกคนบนโต๊ะ สะสมแล้ว ' + state.trophies + ' ถ้วยแชมป์!',
          payoutText: 'รับรางวัล +' + state.ko.prizePool + ' ฿ (5×)',
          btnText: 'ดูสรุปผล \u2192',
          voiceKeys: grandVoiceKeys,
          voiceMood: grandVoiceMood,
          voiceText: grandVoice
        }, function () {
          dom.resultOverlay.className = 'overlay';
        });
        return;
      }
      if (isCourtWin || isFlushWin) {
        var winCards6 = (winner === 'player') ? state.playerHand.slice(0, 6) : ((state.bots[parseBotKeyIndex(winner)] || state.bots[0]).hand.slice(0, 6));
        showTongCelebration({
          theme: isCourtWin ? 'court' : 'flush',
          isPlayerWin: (winner === 'player'),
          crownText: isCourtWin ? '\uD83D\uDD25 ไพ่ขอบล้วน 5 เท่า! \uD83D\uDD25' : '\uD83D\uDC8E ดอกล้วนทั้งมือ 4 เท่า! \uD83D\uDC8E',
          titleText: grandWinnerName + ' น็อค ' + (isCourtWin ? 'ไพ่ขอบ 5 เท่า!' : 'ดอกล้วน 4 เท่า!'),
          subText: winInfo.label,
          payoutText: (winner === 'player')
            ? ('รับเงินรางวัล +' + paidAnimAmount + ' ฿')
            : ('คุณจ่าย -' + Math.abs(playerCashMoved) + ' ฿'),
          btnText: 'ดูสรุปผล \u2192',
          cards: winCards6,
          voiceKeys: grandVoiceKeys,
          voiceMood: grandVoiceMood,
          voiceText: grandVoice
        }, function () {
          dom.resultOverlay.className = 'overlay';
        });
        return;
      }
      if (grandVoiceKeys && grandVoiceKeys.length > 0) {
        playVoiceClips(grandVoiceKeys, grandVoice, grandVoiceMood);
      } else if (grandVoice) {
        speakThai(grandVoice, grandVoiceMood);
      }
      schedule(function () {
        dom.resultOverlay.className = 'overlay';
      }, 420);
    };

    // Fly physical Thai banknotes/coins across the table for BOTH 1v1 and 2-3 bot games!
    if (playerCashMoved !== 0) {
      flyMultiBotMoney(winner, baseBaht, openFinalSummary);
    } else {
      openFinalSummary();
    }
  }

  function endRoundDraw() {
    clearAllTimers();
    dom.rulesScreen.className = 'hidden';
    var isKo = !!(state.ko && state.ko.active);
    if (!isKo) { ensureBotsArray(false); }
    state.phase = 'ROUND_END';
    if (!state.stats) { state.stats = buildDefaultStats(); }
    state.stats.totalGames = (state.stats.totalGames || 0) + 1;
    state.stats.draws = (state.stats.draws || 0) + 1;
    saveData();
    sfxSelect();
    playVoiceClips(['draw'], 'เสมอจ้า ตาหน้าเอาใหม่นะ!', 'oops');

    var bc = getBotCount();
    var starterName = (state.nextStarter === 'player') ? 'คุณ' : (state.bots[parseBotKeyIndex(state.nextStarter)] ? state.bots[parseBotKeyIndex(state.nextStarter)].name : 'บอท');
    dom.resultBadge.className = 'result-badge badge-draw';
    dom.resultBadge.textContent = 'เสมอ (0 ฿)';
    dom.resultTitle.textContent = 'ไพ่ในกองจั่วหมดแล้ว — เสมอกัน!';
    dom.resultDesc.textContent = 'ไม่มีใครได้หรือเสียเงิน • ตาหน้า ' + starterName + ' เริ่มก่อนเหมือนเดิม';
    dom.resultWinnerLabel.textContent = 'ไพ่ในมือคุณ';
    dom.resultOtherLabel.textContent = (bc > 1) ? ('ไพ่ในมือ ' + state.bots[0].name) : 'ไพ่ในมือบอท';
    renderResultCards(dom.resultWinnerCards, state.playerHand, null);
    renderResultCards(dom.resultOtherCards, state.bots[0].hand, null);
    if (dom.resultPlayerIcon) { dom.resultPlayerIcon.src = getWealthIcon(isKo ? state.playerScore : getNetWorth()); }
    dom.resultPlayerScore.textContent = state.playerScore + ' ฿';
    renderMultiBotsResultSummary(null);
    dom.resultBotNote.className = 'result-bot-note hidden';
    dom.btnBorrowInResult.className = 'btn btn-emerald hidden';
    dom.btnNextRound.disabled = false;
    dom.btnNextRound.textContent = 'เริ่มตาต่อไป';
    dom.btnNextRound.className = 'btn btn-gold btn-large';
    dom.btnResultLobby.textContent = isKo ? 'กลับหน้าตั้งค่า' : 'กลับหน้าแรก';
    if (dom.koResultBanner) {
      if (isKo) {
        var drawNextLv = Math.min(KO_LEVELS.length - 1, Math.floor(state.ko.roundNum / 3));
        if (drawNextLv > state.ko.levelIdx) {
          dom.koResultBanner.className = 'ko-result-banner';
          dom.koResultBanner.textContent = '\uD83D\uDD25 ตาหน้าอัปเรท: ' + KO_LEVELS[drawNextLv].name + ' (' + KO_LEVELS[drawNextLv].label + ')';
        } else {
          dom.koResultBanner.className = 'ko-result-banner hidden';
        }
      } else {
        dom.koResultBanner.className = 'ko-result-banner hidden';
      }
    }
    if (!isKo && state.playerDebt > 0) {
      dom.resultDebtNote.textContent = 'ติดหนี้อยู่ ' + state.playerDebt + ' ฿ (สุทธิ ' + getNetWorth() + ' ฿)';
      dom.resultDebtNote.className = 'result-debt-note';
    } else {
      dom.resultDebtNote.className = 'result-debt-note hidden';
    }
    renderAll();

    schedule(function () {
      dom.resultOverlay.className = 'overlay';
    }, 650);
  }

  /* ---------------- RESPONSIVE STAGE SCALER (iPAD 1024x768 + FULL-WIDTH WIDESCREEN MOBILE & DESKTOP) ---------------- */
  function fitStage() {
    var vw = (dom.viewportWrap && dom.viewportWrap.clientWidth)
      ? dom.viewportWrap.clientWidth
      : (window.innerWidth || document.documentElement.clientWidth || 1024);
    var vh = (dom.viewportWrap && dom.viewportWrap.clientHeight)
      ? dom.viewportWrap.clientHeight
      : (window.innerHeight || document.documentElement.clientHeight || 768);

    // Measure iPhone safe-area padding from #viewport-wrap (0 on iPad Gen 2 / desktop)
    var padTop = 0, padRight = 0, padBottom = 0, padLeft = 0;
    if (dom.viewportWrap && window.getComputedStyle) {
      var cs = window.getComputedStyle(dom.viewportWrap);
      padTop = parseFloat(cs.paddingTop) || 0;
      padRight = parseFloat(cs.paddingRight) || 0;
      padBottom = parseFloat(cs.paddingBottom) || 0;
      padLeft = parseFloat(cs.paddingLeft) || 0;
    }

    var safeW = Math.max(240, vw - padLeft - padRight);
    var safeH = Math.max(200, vh - padTop - padBottom);

    // On widescreen phones/screens (wider than 4:3), expand logical stage width so UI fills 100% width!
    var stageW = 1024;
    var stageH = 768;
    var scale;
    if (safeW / safeH > 1024 / 768) {
      scale = safeH / stageH;
      stageW = Math.min(2200, Math.max(1024, Math.floor(safeW / scale)));
    } else {
      scale = Math.min(safeW / stageW, safeH / stageH);
    }

    var offsetX = Math.floor(padLeft + (safeW - stageW * scale) / 2);
    var offsetY = Math.floor(padTop + (safeH - stageH * scale) / 2);

    state.stageWidth = stageW;
    state.stageScale = scale;
    state.stageOffsetX = offsetX;
    state.stageOffsetY = offsetY;

    dom.stage.style.width = stageW + 'px';
    dom.stage.className = (stageW >= 1180) ? 'widescreen-stage' : '';
    var transformVal = 'translate3d(' + offsetX + 'px, ' + offsetY + 'px, 0) scale(' + scale + ')';
    dom.stage.style.webkitTransform = transformVal;
    dom.stage.style.transform = transformVal;

    if (!state.rotateDismissed && vh > vw && vw < 900) {
      dom.rotateOverlay.className = 'overlay';
    } else {
      dom.rotateOverlay.className = 'overlay hidden';
    }
  }

  /* ---------------- EVENT BINDINGS ---------------- */
  /* ---------------- TAP-TO-FAN SIDE-EXPANDING COSMETIC DRAWERS & BOUTIQUE SHOP ---------------- */
  function equipCosmetic(type, key, showToastMsg) {
    if (!isCosmeticOwned(type, key)) { return false; }
    if (type === 'deck') {
      state.settings.deck = key;
    } else if (type === 'back') {
      state.settings.back = key;
    } else {
      state.settings.tableTheme = key;
    }
    saveData();
    syncLobbyUI();
    if (showToastMsg) {
      var item = getCatalogItem(type, key);
      var catName = (type === 'deck') ? 'หน้าไพ่' : ((type === 'back') ? 'ลายหลังไพ่' : 'พื้นโต๊ะ');
      showDragToast('เปลี่ยน' + catName + 'เป็น ' + (item ? item.name : key) + ' แล้ว!', 'ok');
    }
    return true;
  }

  function renderCosmeticFanDrawers() {
    var configs = [
      {
        type: 'deck',
        row: dom.fanRowDeck,
        thumb: dom.fanThumbDeck,
        val: dom.fanValDeck,
        cnt: dom.fanCountDeck,
        tray: dom.fanTrayDeck,
        activeKey: state.settings.deck || 'deck1'
      },
      {
        type: 'back',
        row: dom.fanRowBack,
        thumb: dom.fanThumbBack,
        val: dom.fanValBack,
        cnt: dom.fanCountBack,
        tray: dom.fanTrayBack,
        activeKey: state.settings.back || 'red'
      },
      {
        type: 'table',
        row: dom.fanRowTable,
        thumb: dom.fanThumbTable,
        val: dom.fanValTable,
        cnt: dom.fanCountTable,
        tray: dom.fanTrayTable,
        activeKey: state.settings.tableTheme || 'emerald'
      }
    ];

    var c, idx;
    for (c = 0; c < configs.length; c++) {
      var cfg = configs[c];
      if (!cfg.row || !cfg.tray) { continue; }
      var isOpen = (state.openCosmeticDrawer === cfg.type);
      cfg.row.className = 'cosmetic-fan-row' + (isOpen ? ' is-open' : '');

      var list = getCatalogByType(cfg.type);
      var curItem = getCatalogItem(cfg.type, cfg.activeKey) || list[0];
      if (cfg.val && curItem) { cfg.val.textContent = curItem.name; }
      if (cfg.cnt) { cfg.cnt.textContent = getOwnedCountByType(cfg.type) + '/' + list.length; }

      if (cfg.thumb && curItem) {
        if (cfg.type === 'deck') {
          cfg.thumb.className = 'card fan-thumb-card sprite-face sprite-' + curItem.key;
          cfg.thumb.style.backgroundPosition = '100% 33.3333%';
        } else if (cfg.type === 'back') {
          cfg.thumb.className = 'card fan-thumb-card sprite-back back-pos-' + curItem.key;
          cfg.thumb.style.backgroundPosition = '';
        } else {
          cfg.thumb.className = 'fan-thumb-dot dot-' + curItem.key;
        }
      }

      // Render owned items horizontally inside the side-expanding tray
      cfg.tray.innerHTML = '';
      var ownedIdx = 0;
      for (idx = 0; idx < list.length; idx++) {
        var it = list[idx];
        if (!isCosmeticOwned(cfg.type, it.key)) { continue; }
        (function (typeKey, itemObj, orderIdx) {
          var tile = document.createElement('button');
          tile.type = 'button';
          var isAct = (itemObj.key === cfg.activeKey);
          tile.className = 'fan-item-tile fan-item-' + typeKey + (isAct ? ' active' : '');
          tile.style.webkitAnimationDelay = (orderIdx * 24) + 'ms';
          tile.style.animationDelay = (orderIdx * 24) + 'ms';

          if (typeKey === 'deck') {
            var fc = document.createElement('div');
            fc.className = 'card fan-item-card sprite-face sprite-' + itemObj.key;
            fc.style.backgroundPosition = '100% 33.3333%';
            tile.appendChild(fc);
          } else if (typeKey === 'back') {
            var bc = document.createElement('div');
            bc.className = 'card fan-item-card sprite-back back-pos-' + itemObj.key;
            tile.appendChild(bc);
          } else {
            var td = document.createElement('span');
            td.className = 'fan-item-dot dot-' + itemObj.key;
            tile.appendChild(td);
          }

          var nm = document.createElement('span');
          nm.className = 'fan-item-name';
          nm.textContent = itemObj.name;
          tile.appendChild(nm);

          tile.onclick = function () {
            unlockAudio();
            sfxSelect();
            equipCosmetic(typeKey, itemObj.key, typeKey === 'table');
          };
          cfg.tray.appendChild(tile);
        })(cfg.type, it, ownedIdx);
        ownedIdx++;
      }

      // Always include a "+ ร้านค้า" button at the far right of the fanned-out strip!
      (function (typeKey) {
        var moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'fan-item-tile fan-item-shop';
        moreBtn.innerHTML = '<span class="fan-shop-plus">+</span><span class="fan-item-name">ซื้อเพิ่ม</span>';
        moreBtn.onclick = function () {
          unlockAudio();
          sfxSelect();
          openShopModal(typeKey);
        };
        cfg.tray.appendChild(moreBtn);
      })(cfg.type);
    }
  }

  function getActiveWalletCashForShop() {
    return (state.ko && state.ko.active && state.ko.savedWallet)
      ? state.ko.savedWallet.playerScore
      : state.playerScore;
  }

  function openShopModal(tabKey) {
    if (tabKey === 'deck' || tabKey === 'back' || tabKey === 'table') {
      state.shopTab = tabKey;
    }
    renderShopModal();
    if (dom.shopOverlay) { dom.shopOverlay.className = 'overlay'; }
  }

  function closeShopModal() {
    if (dom.shopOverlay) { dom.shopOverlay.className = 'overlay hidden'; }
  }

  var pendingShopBuy = null; // { type: 'deck'|'back'|'table', key: string }

  function openShopBuyModal(type, key) {
    var item = getCatalogItem(type, key);
    if (!item || !dom.themeBuyOverlay) { return; }
    pendingShopBuy = { type: type, key: key };
    var walletCash = getActiveWalletCashForShop();
    var canAfford = (walletCash >= item.price);
    var catLabel = (type === 'deck') ? 'หน้าไพ่' : ((type === 'back') ? 'ลายหลังไพ่' : 'พื้นโต๊ะ');

    if (dom.themeBuyPreview) {
      dom.themeBuyPreview.innerHTML = '';
      if (type === 'table') {
        dom.themeBuyPreview.className = 'theme-buy-preview is-table dot-' + key;
      } else if (type === 'deck') {
        dom.themeBuyPreview.className = 'theme-buy-preview is-card';
        var c1 = document.createElement('div');
        c1.className = 'card shop-buy-card sprite-face sprite-' + key;
        c1.style.backgroundPosition = '0% 0%';
        var c2 = document.createElement('div');
        c2.className = 'card shop-buy-card shop-buy-card-2 sprite-face sprite-' + key;
        c2.style.backgroundPosition = '100% 33.3333%';
        dom.themeBuyPreview.appendChild(c1);
        dom.themeBuyPreview.appendChild(c2);
      } else {
        dom.themeBuyPreview.className = 'theme-buy-preview is-card';
        var cb = document.createElement('div');
        cb.className = 'card shop-buy-card sprite-back back-pos-' + key;
        dom.themeBuyPreview.appendChild(cb);
      }
    }

    if (dom.themeBuyTitle) {
      dom.themeBuyTitle.textContent = 'ซื้อ' + catLabel + ' ' + item.name;
    }
    if (dom.themeBuyDesc) {
      if (canAfford) {
        dom.themeBuyDesc.innerHTML = item.desc + '<br>ราคา <strong>' + item.price + ' ฿</strong> (เงินคงเหลือหลังซื้อ: <strong>' + (walletCash - item.price) + ' ฿</strong>)<br>ซื้อแล้วใช้ได้ถาวรทั้งโหมดเล่นคนเดียวและออนไลน์!';
      } else {
        dom.themeBuyDesc.innerHTML = item.desc + '<br>ราคา <strong>' + item.price + ' ฿</strong> (คุณมี ' + walletCash + ' ฿ — ขาดอีก <strong>' + (item.price - walletCash) + ' ฿</strong>)<br>เล่นเก็บเงินเพิ่มอีกนิดแล้วกลับมาซื้อได้เลย!';
      }
    }
    if (dom.btnThemeBuyConfirm) {
      dom.btnThemeBuyConfirm.disabled = !canAfford;
      dom.btnThemeBuyConfirm.textContent = canAfford ? ('ยืนยันซื้อ (-' + item.price + ' ฿)') : ('เงินไม่พอ (' + item.price + ' ฿)');
      dom.btnThemeBuyConfirm.className = 'btn ' + (canAfford ? 'btn-gold btn-large' : 'btn-secondary btn-large btn-ko-locked');
    }
    dom.themeBuyOverlay.className = 'overlay';
  }

  function renderShopModal() {
    if (!dom.shopGrid) { return; }
    var tab = state.shopTab || 'deck';
    var walletCash = getActiveWalletCashForShop();
    if (dom.shopWalletVal) { dom.shopWalletVal.textContent = walletCash + ' ฿'; }

    // Highlight active tab
    if (dom.shopTabsWrap) {
      var tabs = dom.shopTabsWrap.querySelectorAll('.shop-tab-btn');
      var t;
      for (t = 0; t < tabs.length; t++) {
        var tk = tabs[t].getAttribute('data-shop-tab');
        tabs[t].className = 'shop-tab-btn' + (tk === tab ? ' active' : '');
      }
    }

    var list = getCatalogByType(tab);
    var equippedKey = (tab === 'deck')
      ? (state.settings.deck || 'deck1')
      : ((tab === 'back') ? (state.settings.back || 'red') : (state.settings.tableTheme || 'emerald'));

    dom.shopGrid.innerHTML = '';
    var i;
    for (i = 0; i < list.length; i++) {
      (function (item) {
        var owned = isCosmeticOwned(tab, item.key);
        var equipped = (owned && item.key === equippedKey);
        var canAfford = (walletCash >= item.price);

        var card = document.createElement('div');
        card.className = 'shop-item-card' + (equipped ? ' is-equipped' : (owned ? ' is-owned' : ' is-locked'));

        if (item.badge && !owned) {
          var bdg = document.createElement('span');
          bdg.className = 'shop-item-ribbon' + (item.badge === 'VIP' ? ' is-vip' : '');
          bdg.textContent = item.badge;
          card.appendChild(bdg);
        }

        var prev = document.createElement('div');
        prev.className = 'shop-item-preview';
        if (tab === 'deck') {
          var d1 = document.createElement('div');
          d1.className = 'card shop-mini-card shop-mini-left sprite-face sprite-' + item.key;
          d1.style.backgroundPosition = '0% 0%';
          var d2 = document.createElement('div');
          d2.className = 'card shop-mini-card shop-mini-right sprite-face sprite-' + item.key;
          d2.style.backgroundPosition = '100% 33.3333%';
          prev.appendChild(d1);
          prev.appendChild(d2);
        } else if (tab === 'back') {
          var bk = document.createElement('div');
          bk.className = 'card shop-mini-card sprite-back back-pos-' + item.key;
          prev.appendChild(bk);
        } else {
          var td = document.createElement('div');
          td.className = 'shop-table-swatch dot-' + item.key;
          prev.appendChild(td);
        }
        card.appendChild(prev);

        var nm = document.createElement('div');
        nm.className = 'shop-item-name';
        nm.textContent = item.name;
        card.appendChild(nm);

        var ds = document.createElement('div');
        ds.className = 'shop-item-desc';
        ds.textContent = item.desc;
        card.appendChild(ds);

        var btn = document.createElement('button');
        btn.type = 'button';
        if (equipped) {
          btn.className = 'btn shop-action-btn is-equipped-btn';
          btn.textContent = '\u2713 กำลังใช้อยู่';
          btn.disabled = true;
        } else if (owned) {
          btn.className = 'btn btn-emerald shop-action-btn';
          btn.textContent = 'สวมใส่';
          btn.onclick = function () {
            unlockAudio();
            sfxSelect();
            equipCosmetic(tab, item.key, true);
            renderShopModal();
          };
        } else {
          btn.className = 'btn ' + (canAfford ? 'btn-gold' : 'btn-secondary btn-ko-locked') + ' shop-action-btn';
          btn.textContent = canAfford ? ('ซื้อ ' + item.price + ' ฿') : ('\uD83D\uDD12 ' + item.price + ' ฿');
          btn.onclick = function () {
            unlockAudio();
            sfxSelect();
            openShopBuyModal(tab, item.key);
          };
        }
        card.appendChild(btn);
        dom.shopGrid.appendChild(card);
      })(list[i]);
    }
  }

  /* ---------------- SPEED CONTROL, DISCARD HISTORY, ANALYTICS & SAVE TRANSFER ---------------- */
  function syncSpeedUI() {
    var sk = (state.settings && state.settings.gameSpeed && GAME_SPEEDS[state.settings.gameSpeed])
      ? state.settings.gameSpeed
      : 'normal';
    var sp = GAME_SPEEDS[sk];
    if (dom.btnSpeed) {
      dom.btnSpeed.textContent = sp.hudLabel;
    }
    if (dom.lobbySpeedChoices) {
      var pills = dom.lobbySpeedChoices.querySelectorAll('.mp-pill[data-speed]');
      var si;
      for (si = 0; si < pills.length; si++) {
        var pv = pills[si].getAttribute('data-speed');
        pills[si].className = 'mp-pill' + (pv === sk ? ' active' : '');
      }
    }
  }

  function setGameSpeed(speedKey, showNotice) {
    if (!GAME_SPEEDS[speedKey]) { return; }
    state.settings.gameSpeed = speedKey;
    saveData();
    syncSpeedUI();
    if (showNotice) {
      showDragToast('ความเร็วเกม: ' + GAME_SPEEDS[speedKey].fullLabel, 'ok');
    }
  }

  /* ---------------- PROFILE ANALYTICS & ONE-TIME 6-DIGIT CROSS-DEVICE TRANSFER ---------------- */
  var currentAnalyticsTab = 'stats';
  var TRANSFER_SESSION_KEY = 'phasomsip_pending_transfer_v1';
  var pendingTransfer = null; // { code, cancelToken, expiresAt, name }
  var transferBusy = false;

  function loadPendingTransfer() {
    try {
      var raw = window.sessionStorage.getItem(TRANSFER_SESSION_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && obj.code && obj.cancelToken && obj.expiresAt > Date.now()) {
          pendingTransfer = obj;
          return;
        }
      }
    } catch (ePt) { /* ignore */ }
    pendingTransfer = null;
  }

  function savePendingTransfer(obj) {
    pendingTransfer = obj || null;
    try {
      if (pendingTransfer) {
        window.sessionStorage.setItem(TRANSFER_SESSION_KEY, JSON.stringify(pendingTransfer));
      } else {
        window.sessionStorage.removeItem(TRANSFER_SESSION_KEY);
      }
    } catch (ePts) { /* ignore */ }
  }

  function transferApiPost(bodyObj, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open('POST', './api/transfer', true);
    xhr.timeout = 12000;
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      var data = null;
      try { data = xhr.responseText ? JSON.parse(xhr.responseText) : null; } catch (eP) { data = null; }
      if (xhr.status >= 200 && xhr.status < 300 && data) {
        cb(null, data);
      } else {
        var msg = (data && data.error) ? data.error : (xhr.status === 0 ? 'เชื่อมต่ออินเทอร์เน็ตไม่ได้ (การย้ายเครื่องต้องต่อเน็ตเพื่อกันไอดีซ้ำ)' : ('เซิร์ฟเวอร์ขัดข้อง (' + xhr.status + ')'));
        cb(msg, data);
      }
    };
    xhr.ontimeout = function () { cb('เชื่อมต่อช้าเกินไป กรุณาลองใหม่อีกครั้ง', null); };
    xhr.onerror = function () { cb('เชื่อมต่ออินเทอร์เน็ตไม่ได้ (การย้ายเครื่องต้องต่อเน็ตเพื่อกันไอดีซ้ำ)', null); };
    xhr.send(JSON.stringify(bodyObj));
  }

  function buildExportBundle() {
    var act = getActiveProfile();
    return {
      app: 'phasomsip_grandma',
      v: 5,
      exportedAt: Date.now(),
      name: act ? act.name : 'ผู้เล่น 1',
      avatar: normalizeAvatarKey(act ? act.avatar : PROFILE_AVATARS[0]),
      data: extractCurrentStatePayload()
    };
  }

  function wipeTransferredProfileFromOldDevice() {
    var act = getActiveProfile();
    if (!act) { return; }
    if (profileStore.profiles.length > 1) {
      // Remove ONLY the transferred profile and switch cleanly to another remaining profile!
      var kept = [];
      var pi;
      for (pi = 0; pi < profileStore.profiles.length; pi++) {
        if (profileStore.profiles[pi].id !== act.id) {
          kept.push(profileStore.profiles[pi]);
        }
      }
      profileStore.profiles = kept;
      profileStore.activeId = kept[0].id;
      applyProfileDataToState(kept[0].data);
    } else {
      // Only 1 profile on this device -> wipe it cleanly back to fresh starter state (100 ฿, no save, starter items only!)
      var fresh = buildDefaultProfileData(100, !!state.settings.seniorMode);
      fresh.hasSave = false;
      act.name = 'ผู้เล่น 1';
      act.avatar = PROFILE_AVATARS[0];
      act.data = fresh;
      applyProfileDataToState(fresh);
    }
    saveData();
    syncSeniorModeUI();
    syncProfileHeaderBadges();
    syncTitleUI();
    syncLobbyUI();
  }

  function restoreBundleIntoThisDevice(bundle, statusPrefix) {
    if (!bundle || !bundle.data) { return; }
    var act = getActiveProfile();
    var targetProfile = null;
    // If current active profile already has progress AND there's room (< MAX_PROFILES), add as a new profile so we never overwrite another family member!
    if (act && state.hasSave && profileStore.profiles.length < MAX_PROFILES) {
      var newId = 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      targetProfile = {
        id: newId,
        name: String(bundle.name || 'ผู้เล่นย้ายมา').slice(0, 14),
        avatar: normalizeAvatarKey(bundle.avatar),
        data: bundle.data
      };
      profileStore.profiles.push(targetProfile);
      profileStore.activeId = newId;
    } else if (act) {
      act.name = String(bundle.name || act.name || 'ผู้เล่น 1').slice(0, 14);
      act.avatar = normalizeAvatarKey(bundle.avatar || act.avatar);
      act.data = bundle.data;
      targetProfile = act;
    }
    applyProfileDataToState(bundle.data);
    state.hasSave = true;
    saveData();
    syncSeniorModeUI();
    syncProfileHeaderBadges();
    syncTitleUI();
    syncLobbyUI();
    if (dom.saveImportStatus) {
      dom.saveImportStatus.className = 'transfer-status is-ok';
      dom.saveImportStatus.textContent = '\u2705 ' + statusPrefix + ' "' + (targetProfile ? targetProfile.name : 'ผู้เล่น') + '" สำเร็จ! (เงิน ' + state.playerScore + ' ฿ • ชนะ ' + state.totalWins + ' ตา)';
    }
    renderAnalyticsModal();
    sfxCoinClink();
    sfxWin();
    showDragToast('\u2705 ' + statusPrefix + 'สำเร็จแล้ว!', 'ok');
  }

  function copyStringSafe(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        showDragToast('\uD83D\uDCCB คัดลอก' + label + 'เรียบร้อยแล้ว!', 'ok');
        return;
      }
    } catch (eC) { /* fallback */ }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showDragToast('\uD83D\uDCCB คัดลอก' + label + 'เรียบร้อยแล้ว!', 'ok');
    } catch (eC2) {
      window.prompt('คัดลอก' + label + ':', text);
    }
    document.body.removeChild(ta);
  }

  function renderTransferBoxUI() {
    loadPendingTransfer();
    if (!dom.transferIdleBox || !dom.transferActiveBox) { return; }
    if (pendingTransfer && pendingTransfer.expiresAt > Date.now()) {
      dom.transferIdleBox.className = 'hidden';
      dom.transferActiveBox.className = 'transfer-active-box';
      if (dom.transferCodeDisplay) {
        var cStr = String(pendingTransfer.code || '');
        dom.transferCodeDisplay.textContent = (cStr.length === 6) ? (cStr.slice(0, 3) + ' ' + cStr.slice(3)) : cStr;
      }
      if (dom.transferActiveMeta) {
        var minsLeft = Math.max(1, Math.ceil((pendingTransfer.expiresAt - Date.now()) / 60000));
        dom.transferActiveMeta.textContent = 'ล้าง "' + pendingTransfer.name + '" จากเครื่องนี้แล้ว • เหลือเวลา ' + minsLeft + ' นาที (รับได้ 1 ครั้ง)';
      }
    } else {
      dom.transferIdleBox.className = '';
      dom.transferActiveBox.className = 'transfer-active-box hidden';
    }
  }

  function renderAnalyticsModal() {
    if (!dom.analyticsOverlay) { return; }
    var tab = currentAnalyticsTab || 'stats';
    if (dom.analyticsTabs) {
      var tabs = dom.analyticsTabs.querySelectorAll('.shop-tab-btn');
      var t;
      for (t = 0; t < tabs.length; t++) {
        tabs[t].className = 'shop-tab-btn' + (tabs[t].getAttribute('data-atab') === tab ? ' active' : '');
      }
    }
    if (dom.analyticsPanelStats) {
      dom.analyticsPanelStats.className = 'analytics-panel' + (tab === 'stats' ? '' : ' hidden');
    }
    if (dom.analyticsPanelTransfer) {
      dom.analyticsPanelTransfer.className = 'analytics-panel' + (tab === 'transfer' ? '' : ' hidden');
    }

    var act = getActiveProfile();
    var st = state.stats || buildDefaultStats();
    var walletCash = getActiveWalletCashForShop();
    var wins = Math.max(0, state.totalWins || 0);
    var totalGames = Math.max(wins, st.totalGames || 0, wins + (st.losses || 0) + (st.draws || 0));
    var winRate = (totalGames > 0) ? Math.round((wins / totalGames) * 100) : 0;
    var rank = getPlayerRank(wins, state.trophies, state.bestNetWorth);
    var ownedTotal = getOwnedCountByType('deck') + getOwnedCountByType('back') + getOwnedCountByType('table');
    var allTotal = DECK_CATALOG.length + BACK_CATALOG.length + TABLE_CATALOG.length;

    if (dom.anAvatar) { applyAvatarMedallion(dom.anAvatar, act ? act.avatar : PROFILE_AVATARS[0], 'av-lg'); }
    if (dom.anName) { dom.anName.textContent = act ? act.name : 'ผู้เล่น 1'; }
    if (dom.anRank) { dom.anRank.textContent = rank.icon + ' ' + rank.title; }
    if (dom.anStreakLine) {
      dom.anStreakLine.textContent = '\uD83D\uDD25 ชนะรวดตอนนี้: ' + (st.winStreak || 0) + ' ตา • สถิติชนะรวดสูงสุด: ' + (st.bestStreak || 0) + ' ตา';
    }
    if (dom.anWinrate) { dom.anWinrate.textContent = winRate + '%'; }
    if (dom.anGamesSub) { dom.anGamesSub.textContent = 'ชนะ ' + wins + ' / เล่น ' + totalGames + ' ตา'; }
    if (dom.anCash) { dom.anCash.textContent = walletCash + ' ฿'; }
    if (dom.anBestSub) { dom.anBestSub.textContent = 'สูงสุดตลอดกาล ' + (state.bestNetWorth || walletCash) + ' ฿'; }
    if (dom.anTrophies) { dom.anTrophies.textContent = '\uD83C\uDFC6 ' + (state.trophies || 0); }
    if (dom.anItemsSub) { dom.anItemsSub.textContent = 'ของแต่งโต๊ะ ' + ownedTotal + '/' + allTotal + ' ชิ้น'; }

    if (dom.anHandGrid) {
      var rows = [
        { icon: '\u2B50', label: 'น็อคถก (2×)',       val: st.thokWins || 0,  unit: 'ครั้ง' },
        { icon: '\uD83C\uDCCF', label: 'น็อคกิน (1×)',  val: st.kinWins || 0,   unit: 'ครั้ง' },
        { icon: '\uD83D\uDC51', label: 'ตองตอนแจก (3×)', val: st.tongCount || 0, unit: 'ครั้ง' },
        { icon: '\uD83D\uDC8E', label: 'ดอกล้วน (4×)',  val: st.flushWins || 0, unit: 'ครั้ง' },
        { icon: '\uD83D\uDD25', label: 'ไพ่ขอบล้วน (5×)', val: st.courtWins || 0, unit: 'ครั้ง' },
        { icon: '\uD83C\uDFAF', label: 'ชนะรวดสูงสุด',  val: st.bestStreak || 0, unit: 'ตาติด' }
      ];
      dom.anHandGrid.innerHTML = '';
      var ri;
      for (ri = 0; ri < rows.length; ri++) {
        var cEl = document.createElement('div');
        cEl.className = 'an-hand-card';
        cEl.innerHTML = '<div class="an-hand-icon">' + rows[ri].icon + '</div>' +
          '<div class="an-hand-label">' + rows[ri].label + '</div>' +
          '<div class="an-hand-val">' + rows[ri].val + ' <span>' + rows[ri].unit + '</span></div>';
        dom.anHandGrid.appendChild(cEl);
      }
    }

    if (tab === 'transfer') {
      renderTransferBoxUI();
    }
  }

  function openAnalyticsModal(tab) {
    currentAnalyticsTab = (tab === 'transfer') ? 'transfer' : 'stats';
    if (dom.saveImportStatus) { dom.saveImportStatus.className = 'transfer-status hidden'; }
    renderAnalyticsModal();
    if (dom.analyticsOverlay) { dom.analyticsOverlay.className = 'overlay'; }
  }

  function closeAnalyticsModal() {
    if (dom.analyticsOverlay) { dom.analyticsOverlay.className = 'overlay hidden'; }
  }

  function bindEvents() {
    document.addEventListener('touchstart', function unlockTouch() {
      unlockAudio();
      document.removeEventListener('touchstart', unlockTouch, false);
    }, false);
    document.addEventListener('mousedown', function unlockMouse() {
      unlockAudio();
      document.removeEventListener('mousedown', unlockMouse, false);
    }, false);

    // Detect passive listener support (modern iOS/Chrome default touchmove to passive:true, breaking preventDefault!)
    var supportsPassive = false;
    try {
      var testOpt = Object.defineProperty({}, 'passive', {
        get: function () { supportsPassive = true; }
      });
      window.addEventListener('testPassive', null, testOpt);
      window.removeEventListener('testPassive', null, testOpt);
    } catch (e) { /* iOS 9 fallback */ }
    var nonPassive = supportsPassive ? { passive: false } : false;

    // Global drag-to-pair / break-pair / reorder listeners (Touch + Mouse)
    document.addEventListener('mousemove', onGlobalDragMove, false);
    document.addEventListener('mouseup', onGlobalDragEnd, false);
    document.addEventListener('touchmove', onGlobalDragMove, nonPassive);
    document.addEventListener('touchend', onGlobalDragEnd, false);
    document.addEventListener('touchcancel', cancelActiveDrag, false);

    // Prevent bounce scrolling / pull-to-refresh on iPhone & iPad WITHOUT killing taps on buttons!
    // (Calling preventDefault() on tiny 1-20px fingertip touchmove cancels synthetic click on iOS/Android!)
    var docTapStartX = 0;
    var docTapStartY = 0;
    var docTapActive = false;
    var passiveOpt = supportsPassive ? { passive: true } : false;

    document.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) {
        docTapStartX = e.touches[0].clientX;
        docTapStartY = e.touches[0].clientY;
        docTapActive = true;
      } else {
        docTapActive = false;
      }
    }, passiveOpt);

    document.addEventListener('touchend', function () {
      docTapActive = false;
    }, passiveOpt);

    document.addEventListener('touchcancel', function () {
      docTapActive = false;
    }, passiveOpt);

    document.addEventListener('touchmove', function (e) {
      // Let card drag engine manage its own preventDefault() once drag exceeds 12px threshold
      if (drag.tracking) { return; }
      var target = e.target;
      while (target && target !== document.body) {
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          return;
        }
        if (typeof target.className === 'string' &&
          (target.className.indexOf('modal-body') !== -1 || target.className.indexOf('mp-result-modal') !== -1)) {
          return;
        }
        target = target.parentNode;
      }
      // Allow natural micro-wiggle (<22px) during button taps so synthetic click ALWAYS fires on first tap!
      if (docTapActive && e.touches && e.touches.length === 1) {
        var tdx = e.touches[0].clientX - docTapStartX;
        var tdy = e.touches[0].clientY - docTapStartY;
        if ((tdx * tdx + tdy * tdy) < 484) {
          return;
        }
      }
      if (e.cancelable) {
        e.preventDefault();
      }
    }, nonPassive);

    window.addEventListener('resize', fitStage, false);
    window.addEventListener('pageshow', fitStage, false);
    window.addEventListener('orientationchange', function () {
      window.setTimeout(fitStage, 120);
      window.setTimeout(fitStage, 420);
    }, false);
    if (window.visualViewport && window.visualViewport.addEventListener) {
      window.visualViewport.addEventListener('resize', fitStage, false);
    }
    if (typeof window.ResizeObserver === 'function' && dom.viewportWrap) {
      try {
        var ro = new window.ResizeObserver(function () { fitStage(); });
        ro.observe(dom.viewportWrap);
      } catch (eRo) { /* ignore */ }
    }

    dom.btnDismissRotate.onclick = function () {
      state.rotateDismissed = true;
      dom.rotateOverlay.className = 'overlay hidden';
    };

    // Title Screen & New Game Bankroll Picker interactions
    var bankrollCards = document.querySelectorAll('.bankroll-card[data-startcash]');
    var i;
    for (i = 0; i < bankrollCards.length; i++) {
      (function (el) {
        el.onclick = function () {
          unlockAudio();
          sfxCoinClink();
          state.pickedStartCash = parseInt(el.getAttribute('data-startcash'), 10) || 100;
          syncBankrollCardsUI();
        };
      })(bankrollCards[i]);
    }

    dom.btnFirstStart.onclick = function () {
      unlockAudio();
      sfxCoinClink();
      startFreshSave(state.pickedStartCash);
    };

    dom.btnContinueGame.onclick = function () {
      unlockAudio();
      sfxSelect();
      showLobby();
    };

    dom.btnOpenNewGame.onclick = function () {
      unlockAudio();
      sfxSelect();
      state.pickedStartCash = state.startingMoney || 100;
      syncBankrollCardsUI();
      dom.newgameOverlay.className = 'overlay';
    };

    dom.btnCancelNewGame.onclick = function () {
      dom.newgameOverlay.className = 'overlay hidden';
    };

    dom.btnConfirmNewGame.onclick = function () {
      unlockAudio();
      sfxCoinClink();
      dom.newgameOverlay.className = 'overlay hidden';
      startFreshSave(state.pickedStartCash);
    };

    dom.btnLobbyTitle.onclick = function () {
      unlockAudio();
      sfxSelect();
      showTitleScreen();
    };

    // Lobby Tap-to-Fan Side-Expanding Cosmetic Drawers
    function toggleCosmeticDrawer(type) {
      unlockAudio();
      sfxSelect();
      state.openCosmeticDrawer = (state.openCosmeticDrawer === type) ? null : type;
      renderCosmeticFanDrawers();
    }
    if (dom.fanTriggerDeck) {
      dom.fanTriggerDeck.onclick = function () { toggleCosmeticDrawer('deck'); };
    }
    if (dom.fanTriggerBack) {
      dom.fanTriggerBack.onclick = function () { toggleCosmeticDrawer('back'); };
    }
    if (dom.fanTriggerTable) {
      dom.fanTriggerTable.onclick = function () { toggleCosmeticDrawer('table'); };
    }

    // Boutique Shop Open / Close / Tabs
    if (dom.btnLobbyShop) {
      dom.btnLobbyShop.onclick = function () {
        unlockAudio();
        sfxSelect();
        openShopModal(state.shopTab || 'deck');
      };
    }
    if (dom.btnLobbyStats) {
      dom.btnLobbyStats.onclick = function () {
        unlockAudio();
        sfxSelect();
        openAnalyticsModal('stats');
      };
    }
    if (dom.btnProfileOpenAnalytics) {
      dom.btnProfileOpenAnalytics.onclick = function () {
        unlockAudio();
        sfxSelect();
        closeProfileModal();
        openAnalyticsModal('stats');
      };
    }
    if (dom.btnCloseAnalytics) {
      dom.btnCloseAnalytics.onclick = function () {
        unlockAudio();
        sfxSelect();
        closeAnalyticsModal();
      };
    }
    if (dom.analyticsTabs) {
      var aTabBtns = dom.analyticsTabs.querySelectorAll('.shop-tab-btn');
      for (i = 0; i < aTabBtns.length; i++) {
        (function (ab) {
          ab.onclick = function () {
            unlockAudio();
            sfxSelect();
            currentAnalyticsTab = ab.getAttribute('data-atab') || 'stats';
            renderAnalyticsModal();
          };
        })(aTabBtns[i]);
      }
    }
    if (dom.btnCreateTransfer) {
      dom.btnCreateTransfer.onclick = function () {
        if (transferBusy) { return; }
        unlockAudio();
        sfxSelect();
        var bundle = buildExportBundle();
        transferBusy = true;
        dom.btnCreateTransfer.disabled = true;
        dom.btnCreateTransfer.textContent = 'กำลังสร้างรหัส 6 หลัก...';
        if (dom.saveImportStatus) { dom.saveImportStatus.className = 'transfer-status hidden'; }
        transferApiPost({ action: 'create', bundle: bundle }, function (err, data) {
          transferBusy = false;
          dom.btnCreateTransfer.disabled = false;
          dom.btnCreateTransfer.textContent = '\uD83D\uDCE4 สร้างรหัสย้าย 6 หลัก (ล้างเครื่องนี้ทันที)';
          if (err || !data || !data.code) {
            sfxInvalid();
            if (dom.saveImportStatus) {
              dom.saveImportStatus.className = 'transfer-status is-err';
              dom.saveImportStatus.textContent = '\u26A0\uFE0F ' + (err || 'สร้างรหัสไม่สำเร็จ');
            }
            return;
          }
          // Save pending cancel handle in sessionStorage & IMMEDIATELY wipe profile from old device!
          savePendingTransfer({
            code: data.code,
            cancelToken: data.cancelToken,
            expiresAt: data.expiresAt,
            name: bundle.name
          });
          wipeTransferredProfileFromOldDevice();
          sfxCoinClink();
          renderAnalyticsModal();
          if (dom.saveImportStatus) {
            dom.saveImportStatus.className = 'transfer-status is-ok';
            dom.saveImportStatus.textContent = '\u2705 สร้างรหัส ' + data.code + ' และล้างโปรไฟล์ออกจากเครื่องนี้แล้ว! กรอกรหัสนี้ในเครื่องใหม่ได้เลย';
          }
        });
      };
    }
    if (dom.btnCopySaveCode) {
      dom.btnCopySaveCode.onclick = function () {
        unlockAudio();
        sfxSelect();
        if (pendingTransfer && pendingTransfer.code) {
          copyStringSafe(pendingTransfer.code, 'รหัสย้ายเครื่อง ' + pendingTransfer.code);
        }
      };
    }
    if (dom.btnCancelTransfer) {
      dom.btnCancelTransfer.onclick = function () {
        if (transferBusy || !pendingTransfer) { return; }
        unlockAudio();
        sfxSelect();
        transferBusy = true;
        dom.btnCancelTransfer.disabled = true;
        dom.btnCancelTransfer.textContent = 'กำลังดึงเซฟกลับ...';
        transferApiPost({
          action: 'cancel',
          code: pendingTransfer.code,
          cancelToken: pendingTransfer.cancelToken
        }, function (err, data) {
          transferBusy = false;
          dom.btnCancelTransfer.disabled = false;
          dom.btnCancelTransfer.textContent = '\u21A9\uFE0F ยกเลิกการย้าย (ดึงกลับ)';
          if (err || !data || !data.bundle) {
            sfxInvalid();
            savePendingTransfer(null);
            renderTransferBoxUI();
            if (dom.saveImportStatus) {
              dom.saveImportStatus.className = 'transfer-status is-err';
              dom.saveImportStatus.textContent = '\u26A0\uFE0F ' + (err || 'ไม่สามารถดึงกลับได้ (เครื่องใหม่อาจรับไปแล้ว)');
            }
            return;
          }
          savePendingTransfer(null);
          restoreBundleIntoThisDevice(data.bundle, 'ดึงเซฟกลับคืน');
        });
      };
    }
    if (dom.btnClaimTransfer) {
      dom.btnClaimTransfer.onclick = function () {
        if (transferBusy) { return; }
        unlockAudio();
        var rawCode = dom.transferClaimInput ? dom.transferClaimInput.value.replace(/\D/g, '') : '';
        if (rawCode.length !== 6) {
          sfxInvalid();
          if (dom.saveImportStatus) {
            dom.saveImportStatus.className = 'transfer-status is-err';
            dom.saveImportStatus.textContent = '\u26A0\uFE0F กรุณากรอกรหัสย้ายเครื่อง 6 หลักให้ครบครับ';
          }
          return;
        }
        transferBusy = true;
        dom.btnClaimTransfer.disabled = true;
        dom.btnClaimTransfer.textContent = 'กำลังรับเซฟ...';
        transferApiPost({ action: 'claim', code: rawCode }, function (err, data) {
          transferBusy = false;
          dom.btnClaimTransfer.disabled = false;
          dom.btnClaimTransfer.textContent = '\uD83D\uDCE5 รับเซฟเลย!';
          if (err || !data || !data.bundle) {
            sfxInvalid();
            if (dom.saveImportStatus) {
              dom.saveImportStatus.className = 'transfer-status is-err';
              dom.saveImportStatus.textContent = '\u26A0\uFE0F ' + (err || 'ไม่พบรหัสนี้');
            }
            return;
          }
          if (dom.transferClaimInput) { dom.transferClaimInput.value = ''; }
          if (pendingTransfer && pendingTransfer.code === rawCode) {
            savePendingTransfer(null);
          }
          restoreBundleIntoThisDevice(data.bundle, 'ย้ายเซฟเข้าเครื่องนี้');
        });
      };
    }

    // Game Speed Controls (Lobby Pills + In-Game HUD Cycle)
    if (dom.lobbySpeedChoices) {
      var spBtns = dom.lobbySpeedChoices.querySelectorAll('.mp-pill[data-speed]');
      for (i = 0; i < spBtns.length; i++) {
        (function (sb) {
          sb.onclick = function () {
            unlockAudio();
            sfxSelect();
            setGameSpeed(sb.getAttribute('data-speed'), false);
          };
        })(spBtns[i]);
      }
    }
    if (dom.btnSpeed) {
      dom.btnSpeed.onclick = function () {
        unlockAudio();
        sfxSelect();
        var curIdx = GAME_SPEED_ORDER.indexOf(state.settings.gameSpeed || 'normal');
        var nextKey = GAME_SPEED_ORDER[(curIdx + 1) % GAME_SPEED_ORDER.length];
        setGameSpeed(nextKey, true);
      };
    }

    if (dom.btnStudioShop) {
      dom.btnStudioShop.onclick = function () {
        unlockAudio();
        sfxSelect();
        openShopModal(state.openCosmeticDrawer || 'deck');
      };
    }
    if (dom.btnCloseShop) {
      dom.btnCloseShop.onclick = function () {
        unlockAudio();
        sfxSelect();
        closeShopModal();
      };
    }
    if (dom.shopTabsWrap) {
      var shopTabBtns = dom.shopTabsWrap.querySelectorAll('.shop-tab-btn');
      for (i = 0; i < shopTabBtns.length; i++) {
        (function (tb) {
          tb.onclick = function () {
            unlockAudio();
            sfxSelect();
            state.shopTab = tb.getAttribute('data-shop-tab') || 'deck';
            renderShopModal();
          };
        })(shopTabBtns[i]);
      }
    }

    if (dom.btnThemeBuyCancel) {
      dom.btnThemeBuyCancel.onclick = function () {
        unlockAudio();
        sfxSelect();
        pendingShopBuy = null;
        if (dom.themeBuyOverlay) { dom.themeBuyOverlay.className = 'overlay hidden'; }
      };
    }
    if (dom.btnThemeBuyConfirm) {
      dom.btnThemeBuyConfirm.onclick = function () {
        unlockAudio();
        if (!pendingShopBuy) { return; }
        var bType = pendingShopBuy.type;
        var bKey = pendingShopBuy.key;
        var item = getCatalogItem(bType, bKey);
        if (!item) { return; }
        var walletCash = getActiveWalletCashForShop();
        if (walletCash < item.price) {
          sfxInvalid();
          showDragToast('เงินไม่พอครับ ขาดอีก ' + (item.price - walletCash) + ' ฿', 'error');
          return;
        }
        if (state.ko && state.ko.active && state.ko.savedWallet) {
          state.ko.savedWallet.playerScore -= item.price;
        } else {
          state.playerScore -= item.price;
        }
        grantCosmetic(bType, bKey);
        equipCosmetic(bType, bKey, false);
        state.openCosmeticDrawer = bType;
        pendingShopBuy = null;
        if (dom.themeBuyOverlay) { dom.themeBuyOverlay.className = 'overlay hidden'; }
        sfxCoinClink();
        sfxWin();
        syncLobbyUI();
        syncTitleUI();
        if (dom.shopOverlay && dom.shopOverlay.className.indexOf('hidden') === -1) {
          renderShopModal();
        }
        playVoiceClips(['theme_unlock'], 'เย้! ปลดล็อคแล้วจ้า!', 'excited');
        showDragToast('\uD83C\uDF89 ซื้อ ' + item.name + ' สำเร็จ! (-' + item.price + ' ฿)', 'ok');
      };
    }

    var modeCards = document.querySelectorAll('#lobby-mode-choices .mode-card');
    for (i = 0; i < modeCards.length; i++) {
      (function (el) {
        el.onclick = function () {
          unlockAudio();
          sfxSelect();
          state.settings.mode = el.getAttribute('data-mode');
          saveData();
          syncLobbyUI();
        };
      })(modeCards[i]);
    }
    if (dom.modeCardKnockout) {
      dom.modeCardKnockout.onclick = function () {
        unlockAudio();
        sfxSelect();
        state.settings.mode = 'knockout';
        saveData();
        syncLobbyUI();
      };
    }
    if (dom.koStakeInput) {
      dom.koStakeInput.oninput = function () {
        var val = getParsedKoStake();
        if (val >= KO_MIN_STAKE && val <= state.playerScore) {
          state.settings.koStake = val;
        }
        syncKoStakeControls(false);
      };
    }
    function setQuickKoStake(amount) {
      unlockAudio();
      sfxSelect();
      var clamped = Math.max(0, Math.min(state.playerScore, Math.floor(amount)));
      if (dom.koStakeInput) {
        dom.koStakeInput.value = String(clamped);
      }
      if (clamped >= KO_MIN_STAKE) {
        state.settings.koStake = clamped;
        saveData();
      }
      syncKoStakeControls(false);
    }
    if (dom.btnKoQ100) {
      dom.btnKoQ100.onmousedown = function (e) { e.preventDefault(); };
      dom.btnKoQ100.onclick = function () { setQuickKoStake(100); };
    }
    if (dom.btnKoQHalf) {
      dom.btnKoQHalf.onmousedown = function (e) { e.preventDefault(); };
      dom.btnKoQHalf.onclick = function () { setQuickKoStake(Math.max(1, Math.floor(state.playerScore / 2))); };
    }
    if (dom.btnKoQAll) {
      dom.btnKoQAll.onmousedown = function (e) { e.preventDefault(); };
      dom.btnKoQAll.onclick = function () { setQuickKoStake(state.playerScore); };
    }

    var betCards = document.querySelectorAll('#lobby-bet-choices .bet-card');
    for (i = 0; i < betCards.length; i++) {
      (function (el) {
        el.onclick = function () {
          unlockAudio();
          sfxCoinClink();
          var newBet = el.getAttribute('data-bet');
          if (newBet !== state.settings.bet && BET_RATES[newBet]) {
            state.settings.bet = newBet;
            saveData();
            syncLobbyUI();
          }
        };
      })(betCards[i]);
    }

    var botPills = document.querySelectorAll('#lobby-botcount-choices .mp-pill');
    for (i = 0; i < botPills.length; i++) {
      (function (el) {
        el.onclick = function () {
          unlockAudio();
          sfxSelect();
          var cnt = parseInt(el.getAttribute('data-botcount'), 10);
          if (cnt === 1 || cnt === 2 || cnt === 3) {
            state.settings.botCount = cnt;
            ensureBotsArray(false);
            saveData();
            syncLobbyUI();
          }
        };
      })(botPills[i]);
    }

    dom.btnToRules.onclick = function () {
      if (state.settings.mode === 'knockout') {
        startKnockoutMatch();
        return;
      }
      enterGameFromRules();
    };
    if (dom.btnLobbyRules) {
      dom.btnLobbyRules.onclick = function () {
        showRulesScreen('lobby');
      };
    }
    dom.btnRulesBack.onclick = function () {
      unlockAudio();
      sfxSelect();
      closeRulesScreen();
    };
    if (dom.btnRulesPrev) {
      dom.btnRulesPrev.onclick = function () {
        unlockAudio();
        sfxSelect();
        showRulesPage(currentRulesPage - 1);
      };
    }
    if (dom.btnRulesNext) {
      dom.btnRulesNext.onclick = function () {
        unlockAudio();
        sfxSelect();
        showRulesPage(currentRulesPage + 1);
      };
    }
    var rulesTabs = document.querySelectorAll('#rules-tabs-bar .rules-tab-btn');
    for (i = 0; i < rulesTabs.length; i++) {
      (function (tabBtn) {
        tabBtn.onclick = function () {
          unlockAudio();
          sfxSelect();
          showRulesPage(parseInt(tabBtn.getAttribute('data-rules-page'), 10) || 1);
        };
      })(rulesTabs[i]);
    }
    dom.btnStartGame.onclick = enterGameFromRules;

    // Table actions (Left discard pile is drag-into-hand only to prevent accidental taps!)
    dom.botDiscardSlot.onclick = function () {
      if (state.busy || state.phase !== 'PLAYER_CHOOSE' || state.botDiscard.length === 0) { return; }
      var topLeft = state.botDiscard[state.botDiscard.length - 1];
      if (topLeft && isJoker(topLeft)) {
        unlockAudio();
        sfxInvalid();
        showDragToast('ห้ามเก็บหรือชนะด้วยไพ่โจ๊กของคนอื่น!', 'error');
      }
    };
    dom.drawPileSlot.onclick = onDrawCenterDeck;
    dom.playerDiscardSlot.onclick = onRightDiscardSlotTap;

    dom.btnKnockThok.onclick = onPlayerKnockThok;
    dom.btnKnockKin.onclick = onPlayerKnockKin;
    dom.btnPassKin.onclick = onPlayerPassKin;
    dom.btnKeepDrawn.onclick = function () {
      var passKnock = (state.phase === 'PLAYER_CAN_THOK');
      onKeepDrawnCard(null, null, passKnock);
    };
    dom.btnDiscardDrawn.onclick = function () {
      onDiscardDrawnCard(null);
    };
    dom.btnDiscardSelected.onclick = function () {
      discardSelectedPlayerCard(null);
    };
    dom.btnSortHand.onclick = function () {
      if (state.busy) { return; }
      sortPlayerHand(false, true);
    };

    dom.btnBorrowInResult.onclick = function () {
      unlockAudio();
      sfxSelect();
      openBorrowModal(true);
    };
    if (dom.borrowPresetRow) {
      var bPresets = dom.borrowPresetRow.querySelectorAll('.borrow-preset-btn');
      var bpi;
      for (bpi = 0; bpi < bPresets.length; bpi++) {
        (function (btn) {
          btn.onclick = function () {
            unlockAudio();
            sfxSelect();
            setBorrowModalAmount(parseInt(btn.getAttribute('data-loan'), 10));
          };
        })(bPresets[bpi]);
      }
    }
    if (dom.btnBorrowMinus) {
      dom.btnBorrowMinus.onclick = function () {
        unlockAudio();
        sfxSelect();
        setBorrowModalAmount(selectedBorrowAmount - 100);
      };
    }
    if (dom.btnBorrowPlus) {
      dom.btnBorrowPlus.onclick = function () {
        unlockAudio();
        sfxSelect();
        setBorrowModalAmount(selectedBorrowAmount + 100);
      };
    }
    if (dom.borrowAmountSlider) {
      var onBorrowSlide = function () {
        setBorrowModalAmount(parseInt(dom.borrowAmountSlider.value, 10));
      };
      dom.borrowAmountSlider.oninput = onBorrowSlide;
      dom.borrowAmountSlider.onchange = onBorrowSlide;
    }
    dom.btnConfirmBorrow.onclick = function () {
      unlockAudio();
      borrowLoan(selectedBorrowAmount);
      dom.borrowOverlay.className = 'overlay hidden';
      var shouldInc = pendingBorrowIncrementRound;
      pendingBorrowIncrementRound = false;
      startNewRound(shouldInc);
    };
    dom.btnBorrowHome.onclick = function () {
      unlockAudio();
      sfxSelect();
      dom.borrowOverlay.className = 'overlay hidden';
      showLobby();
    };

    if (dom.titleLogoFan) { dom.titleLogoFan.onclick = onTitleLogoSecretTap; }
    if (dom.titleLogoHeading) { dom.titleLogoHeading.onclick = onTitleLogoSecretTap; }
    if (dom.btnSecretCodeClose) {
      dom.btnSecretCodeClose.onclick = function () {
        unlockAudio();
        sfxSelect();
        if (dom.secretCodeOverlay) { dom.secretCodeOverlay.className = 'overlay hidden'; }
      };
    }
    if (dom.btnSecretCodeSubmit) {
      dom.btnSecretCodeSubmit.onclick = submitSecretRedeemCode;
    }
    if (dom.secretCodeInput) {
      dom.secretCodeInput.onkeydown = function (ev) {
        var e = ev || window.event;
        if ((e.keyCode || e.which) === 13) {
          if (e.preventDefault) { e.preventDefault(); }
          submitSecretRedeemCode();
        }
      };
    }

    if (dom.btnTongContinue) {
      dom.btnTongContinue.onclick = function () {
        unlockAudio();
        sfxSelect();
        closeTongCelebration();
      };
    }

    dom.btnNextRound.onclick = function () {
      unlockAudio();
      sfxSelect();
      if (state.ko && state.ko.active && state.ko.finished) {
        startKnockoutMatch(state.ko.buyIn);
        return;
      }
      startNewRound(true);
    };
    function openKoExitConfirm() {
      if (!dom.koExitOverlay) {
        showLobby();
        return;
      }
      if (dom.koExitDesc) {
        dom.koExitDesc.innerHTML = 'คุณกำลังอยู่ใน <strong>โหมดโต๊ะเดือดคัดออก</strong><br>หากออกตอนนี้จะถือว่าสละสิทธิ์ (ไม่ได้คืนเงินเดิมพัน <strong>' + (state.ko.buyIn || 0) + ' ฿</strong>) แน่ใจไหมครับ?';
      }
      dom.koExitOverlay.className = 'overlay';
    }

    if (dom.btnKoExitCancel) {
      dom.btnKoExitCancel.onclick = function () {
        unlockAudio();
        sfxSelect();
        if (dom.koExitOverlay) { dom.koExitOverlay.className = 'overlay hidden'; }
      };
    }
    if (dom.btnKoExitConfirm) {
      dom.btnKoExitConfirm.onclick = function () {
        unlockAudio();
        sfxSelect();
        if (dom.koExitOverlay) { dom.koExitOverlay.className = 'overlay hidden'; }
        showLobby();
      };
    }

    dom.btnResultLobby.onclick = function () {
      unlockAudio();
      sfxSelect();
      if (state.ko && state.ko.active) {
        if (!state.ko.finished) {
          openKoExitConfirm();
          return;
        }
        showLobby();
        return;
      }
      state.roundNum += 1;
      saveData();
      showLobby();
    };

    // Top bar controls
    function isStandaloneApp() {
      if (window.navigator && window.navigator.standalone === true) { return true; }
      try {
        if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) { return true; }
      } catch (e) { /* ignore */ }
      return false;
    }

    function isFullscreenActive() {
      return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement);
    }

    function syncFullscreenBtn() {
      var fsButtons = [
        { el: dom.btnFullscreen, base: 'hud-btn' },
        { el: dom.btnTitleFullscreen, base: 'hud-btn title-fs-btn' },
        { el: dom.btnLobbyFullscreen, base: 'hud-btn lobby-back-btn' }
      ];
      var standalone = isStandaloneApp();
      var label = isFullscreenActive() ? 'ออกเต็มจอ' : 'เต็มจอ';
      var fi;
      for (fi = 0; fi < fsButtons.length; fi++) {
        var bEl = fsButtons[fi].el;
        if (!bEl) { continue; }
        if (standalone) {
          bEl.className = fsButtons[fi].base + ' hidden';
        } else {
          bEl.className = fsButtons[fi].base;
          bEl.textContent = label;
        }
      }
    }

    function onFullscreenStateChanged() {
      syncFullscreenBtn();
      fitStage();
      window.setTimeout(fitStage, 150);
      window.setTimeout(fitStage, 450);
      window.setTimeout(fitStage, 850);
    }
    document.addEventListener('fullscreenchange', onFullscreenStateChanged, false);
    document.addEventListener('webkitfullscreenchange', onFullscreenStateChanged, false);
    syncFullscreenBtn();

    function handleFullscreenToggle() {
      unlockAudio();
      sfxSelect();
      if (isStandaloneApp()) {
        showDragToast('กำลังเล่นแบบเต็มจออยู่แล้วครับ!', 'ok');
        return;
      }
      var docEl = document.documentElement;
      if (isFullscreenActive()) {
        var exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
        if (exitFn) {
          try { exitFn.call(document); } catch (e) { /* ignore */ }
        }
        return;
      }
      var reqFn = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
      if (reqFn) {
        try {
          var p = reqFn.call(docEl);
          if (p && p.catch) {
            p.catch(function () {
              if (dom.fullscreenOverlay) { dom.fullscreenOverlay.className = 'overlay'; }
            });
          }
          if (window.screen && window.screen.orientation && window.screen.orientation.lock) {
            try {
              var lp = window.screen.orientation.lock('landscape');
              if (lp && lp.catch) { lp.catch(function () { }); }
            } catch (e2) { /* ignore */ }
          }
          window.setTimeout(fitStage, 150);
          window.setTimeout(fitStage, 500);
          window.setTimeout(fitStage, 900);
          return;
        } catch (e3) {
          // Fall through to iPhone guide modal
        }
      }
      // iPhone Safari blocks JS requestFullscreen -> show clean 2-step Add to Home Screen fullscreen guide
      if (dom.fullscreenOverlay) {
        dom.fullscreenOverlay.className = 'overlay';
      }
    }

    function handleSeniorModeToggle() {
      unlockAudio();
      sfxSelect();
      state.settings.seniorMode = !state.settings.seniorMode;
      saveData();
      syncLobbyUI();
      syncTitleUI();
      fitStage();
      showDragToast(
        state.settings.seniorMode
          ? '\uD83D\uDC53 เปิดโหมดผู้สูงวัยแล้ว — ไพ่ใหญ่ ตัวหนังสือโต ดูสบายตา!'
          : 'ปิดโหมดผู้สูงวัยแล้ว (กลับสู่ขนาดปกติ)',
        'ok'
      );
    }
    if (dom.btnTitleSenior) { dom.btnTitleSenior.onclick = handleSeniorModeToggle; }
    if (dom.btnLobbySenior) { dom.btnLobbySenior.onclick = handleSeniorModeToggle; }

    // Local Multi-Player Profile Modal Events
    if (dom.btnTitleProfile) { dom.btnTitleProfile.onclick = openProfileModal; }
    if (dom.btnLobbyProfile) { dom.btnLobbyProfile.onclick = openProfileModal; }
    if (dom.btnCloseProfile) {
      dom.btnCloseProfile.onclick = function () {
        unlockAudio();
        sfxSelect();
        closeProfileModal();
      };
    }
    if (dom.btnProfileFormBack) {
      dom.btnProfileFormBack.onclick = function () {
        unlockAudio();
        sfxSelect();
        showProfileListView();
      };
    }
    if (dom.btnProfileSave) {
      dom.btnProfileSave.onclick = function () {
        unlockAudio();
        saveProfileForm();
      };
    }
    if (dom.btnProfileDelete) {
      dom.btnProfileDelete.onclick = function () {
        unlockAudio();
        deleteEditingProfile();
      };
    }
    if (dom.btnProfileSeniorOpt) {
      dom.btnProfileSeniorOpt.onclick = function () {
        unlockAudio();
        sfxSelect();
        profileFormState.seniorMode = !profileFormState.seniorMode;
        syncProfileFormUI();
      };
    }
    var avatarBtns = document.querySelectorAll('#profile-avatar-choices .avatar-opt');
    for (i = 0; i < avatarBtns.length; i++) {
      (function (btn) {
        btn.onclick = function () {
          unlockAudio();
          sfxSelect();
          profileFormState.avatar = btn.getAttribute('data-avatar') || PROFILE_AVATARS[0];
          syncProfileFormUI();
        };
      })(avatarBtns[i]);
    }

    if (dom.btnFullscreen) { dom.btnFullscreen.onclick = handleFullscreenToggle; }
    if (dom.btnTitleFullscreen) { dom.btnTitleFullscreen.onclick = handleFullscreenToggle; }
    if (dom.btnLobbyFullscreen) { dom.btnLobbyFullscreen.onclick = handleFullscreenToggle; }

    if (dom.btnCloseFsGuide) {
      dom.btnCloseFsGuide.onclick = function () {
        if (dom.fullscreenOverlay) { dom.fullscreenOverlay.className = 'overlay hidden'; }
      };
    }

    dom.btnSound.onclick = function () {
      unlockAudio();
      state.settings.sound = !state.settings.sound;
      saveData();
      syncLobbyUI();
      if (state.settings.sound) { sfxSelect(); }
    };

    if (dom.btnVoice) {
      dom.btnVoice.onclick = function () {
        unlockAudio();
        state.settings.voice = !(state.settings.voice !== false);
        saveData();
        syncLobbyUI();
        if (state.settings.voice) {
          sfxSelect();
          playVoiceClips(['voice_on'], 'เปิดเสียงพากย์แล้วจ้า พร้อมลุยเลย!', 'cheerful');
        } else {
          stopVoicePlayback();
        }
      };
    }

    dom.btnRules.onclick = function () {
      showRulesScreen('game');
    };
    dom.btnCloseRules.onclick = function () {
      dom.rulesOverlay.className = 'overlay hidden';
    };
    dom.btnOkRules.onclick = function () {
      dom.rulesOverlay.className = 'overlay hidden';
    };

    dom.btnHome.onclick = function () {
      unlockAudio();
      sfxSelect();
      if (state.ko && state.ko.active && !state.ko.finished) {
        openKoExitConfirm();
        return;
      }
      showLobby();
    };
  }

  /* ---------------- BOOTSTRAP ---------------- */
  function registerServiceWorker() {
    try {
      if (navigator && 'serviceWorker' in navigator && window.location) {
        var proto = window.location.protocol;
        var host = window.location.hostname;
        if (host === 'localhost' || host === '127.0.0.1') {
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            var r;
            for (r = 0; r < regs.length; r++) { regs[r].unregister(); }
          });
        } else if (proto === 'https:') {
          navigator.serviceWorker.register('./sw.js');
        }
      }
    } catch (e) {
      // Ignore on legacy browsers like iPad Gen 2 (iOS 9.3.5 uses cache.appcache)
    }
  }

  function init() {
    cacheDom();
    loadSavedData();
    syncLobbyUI();
    bindEvents();
    fitStage();
    showTitleScreen();
    registerServiceWorker();
    window.showGrandCelebration = showTongCelebration;
    window.playStudioVoice = playVoiceClips;
    window.stopStudioVoice = stopVoicePlayback;
    window.getBotEventVoiceKeys = getBotEventVoiceKeys;
    window.notifyPlayerTurn = notifyPlayerTurn;
    window.clearPlayerTurnTitle = clearPlayerTurnTitle;
    window.getGameSpeedMult = getSpeedMult;
    window.sfxDramaticPeekGlobal = sfxDramaticPeek;
    window.toggleSeniorModeGlobal = function () {
      unlockAudio();
      sfxSelect();
      state.settings.seniorMode = !state.settings.seniorMode;
      saveData();
      syncSeniorModeUI();
      syncTitleUI();
      syncLobbyUI();
      return !!state.settings.seniorMode;
    };
    window.getOwnedCosmetics = function () {
      var decks = [];
      var backs = [];
      var tables = [];
      var ci;
      for (ci = 0; ci < DECK_CATALOG.length; ci++) {
        if (isCosmeticOwned('deck', DECK_CATALOG[ci].key)) {
          decks.push({ key: DECK_CATALOG[ci].key, name: DECK_CATALOG[ci].name });
        }
      }
      for (ci = 0; ci < BACK_CATALOG.length; ci++) {
        if (isCosmeticOwned('back', BACK_CATALOG[ci].key)) {
          backs.push({ key: BACK_CATALOG[ci].key, name: BACK_CATALOG[ci].name });
        }
      }
      for (ci = 0; ci < TABLE_CATALOG.length; ci++) {
        if (isCosmeticOwned('table', TABLE_CATALOG[ci].key)) {
          tables.push({ key: TABLE_CATALOG[ci].key, name: TABLE_CATALOG[ci].name });
        }
      }
      return {
        decks: decks,
        backs: backs,
        tables: tables,
        activeDeck: state.settings.deck || 'deck1',
        activeBack: state.settings.back || 'red',
        activeTable: state.settings.tableTheme || 'emerald'
      };
    };
    window.getActiveProfileWallet = function () {
      var act = getActiveProfile();
      var sw = (state.ko && state.ko.active && state.ko.savedWallet) ? state.ko.savedWallet : null;
      return {
        name: act ? act.name : 'ผู้เล่น 1',
        avatar: normalizeAvatarKey(act ? act.avatar : PROFILE_AVATARS[0]),
        cash: sw ? sw.playerScore : state.playerScore,
        debt: sw ? sw.playerDebt : state.playerDebt,
        wins: state.totalWins || 0,
        deck: state.settings.deck || 'deck1',
        back: state.settings.back || 'red',
        sound: state.settings.sound !== false,
        voice: state.settings.voice !== false
      };
    };
    window.syncOnlineWalletToProfile = function (newCash, newDebt, addedWins) {
      if (typeof newCash !== 'number' || isNaN(newCash)) { return; }
      state.hasSave = true;
      state.playerScore = Math.max(0, Math.floor(newCash));
      if (typeof newDebt === 'number' && !isNaN(newDebt)) {
        state.playerDebt = Math.max(0, Math.floor(newDebt));
      }
      if (typeof addedWins === 'number' && addedWins > 0) {
        state.totalWins = (state.totalWins || 0) + addedWins;
      }
      var curNet = getNetWorth();
      if (curNet > state.bestNetWorth) {
        state.bestNetWorth = curNet;
      }
      lastDisplayedPlayerCash = state.playerScore;
      saveData();
      syncTitleUI();
      syncLobbyUI();
    };

    var onlineStatDedup = {};
    window.recordOnlineStatEvent = function (evt) {
      if (!evt || !evt.type) { return; }
      var dKey = evt.key ? String(evt.key) : '';
      if (dKey) {
        if (onlineStatDedup[dKey]) { return; }
        try {
          if (window.sessionStorage && window.sessionStorage.getItem('ps_mp_stat_' + dKey)) {
            onlineStatDedup[dKey] = true;
            return;
          }
          if (window.sessionStorage) {
            window.sessionStorage.setItem('ps_mp_stat_' + dKey, '1');
          }
        } catch (e) { }
        onlineStatDedup[dKey] = true;
      }
      if (!state.stats) { state.stats = buildDefaultStats(); }
      state.hasSave = true;

      if (evt.type === 'tong') {
        state.stats.tongCount = (state.stats.tongCount || 0) + 1;
      } else if (evt.type === 'win') {
        state.totalWins = (state.totalWins || 0) + 1;
        state.stats.totalGames = Math.max((state.stats.totalGames || 0) + 1, state.totalWins);
        if (evt.isCourtWin) {
          state.stats.courtWins = (state.stats.courtWins || 0) + 1;
        } else if (evt.isFlush) {
          state.stats.flushWins = (state.stats.flushWins || 0) + 1;
        } else if (evt.winType === 'kin') {
          state.stats.kinWins = (state.stats.kinWins || 0) + 1;
        } else {
          state.stats.thokWins = (state.stats.thokWins || 0) + 1;
        }
        state.stats.winStreak = (state.stats.winStreak || 0) + 1;
        if (state.stats.winStreak > (state.stats.bestStreak || 0)) {
          state.stats.bestStreak = state.stats.winStreak;
        }
      } else if (evt.type === 'loss') {
        state.stats.totalGames = (state.stats.totalGames || 0) + 1;
        state.stats.losses = (state.stats.losses || 0) + 1;
        state.stats.winStreak = 0;
      } else if (evt.type === 'draw') {
        state.stats.totalGames = (state.stats.totalGames || 0) + 1;
        state.stats.draws = (state.stats.draws || 0) + 1;
        state.stats.winStreak = 0;
      }

      saveData();
      syncTitleUI();
      syncLobbyUI();
    };

    window.previewGrandWin = function (kind, botName) {
      unlockAudio();
      var k = kind || 'court';
      var isBot = !!botName;
      var bName = (typeof botName === 'string' && botName) ? botName : 'บอทคุณยาย';
      if (k === 'flush') {
        showTongCelebration({
          theme: 'flush',
          isPlayerWin: !isBot,
          crownText: '\uD83D\uDC8E ดอกล้วนทั้งมือ 4 เท่า! \uD83D\uDC8E',
          titleText: (isBot ? bName : 'คุณ') + ' น็อค ดอกล้วน 4 เท่า!',
          subText: 'ดอกเดียวกันทั้งมือ (โพแดง \u2665) 4 เท่า!',
          payoutText: isBot ? 'คุณจ่าย -20 ฿' : 'รับเงินรางวัล +60 ฿',
          btnText: 'รับทราบ',
          voiceKeys: isBot ? getBotEventVoiceKeys(bName, 'bot_flush') : ['flush'],
          voiceMood: isBot ? 'oops' : 'excited',
          voiceText: isBot ? (bName + ' ได้ดอกล้วนสี่เท่า') : 'ดอกล้วน 4 เท่า!',
          cards: [
            { rank: 1, suit: 'H' }, { rank: 9, suit: 'H' }, { rank: 3, suit: 'H' },
            { rank: 7, suit: 'H' }, { rank: 12, suit: 'H' }, { rank: 13, suit: 'H' }
          ]
        });
      } else if (k === 'champion') {
        showTongCelebration({
          theme: 'champion',
          isPlayerWin: true,
          showTrophy: true,
          crownText: '\uD83C\uDFC6 แชมป์โต๊ะเดือดคัดออก! \uD83C\uDFC6',
          titleText: 'คุณคว้าแชมป์โต๊ะเดือด!',
          subText: 'ชนะทุกคนบนโต๊ะ คว้าถ้วยแชมป์สำเร็จ!',
          payoutText: 'รับรางวัล +500 ฿ (5×)',
          btnText: 'รับทราบ',
          voiceKeys: ['champion'],
          voiceMood: 'excited',
          voiceText: 'ยินดีด้วย! แชมป์โต๊ะเดือด!'
        });
      } else if (k === 'tong') {
        showTongCelebration({
          theme: 'tong',
          isPlayerWin: !isBot,
          titleText: (isBot ? (bName + ' เปิดได้ ') : 'คุณเปิดได้ ') + 'ตอง K!',
          subText: isBot ? ('ทุกคนจ่ายโบนัส 3 เท่าให้ ' + bName + ' แล้วเล่นตานี้ต่อ!') : 'รับโบนัส 3 เท่าจากทุกคนทันทีแล้วเล่นตานี้ต่อ!',
          payoutText: isBot ? ('คุณจ่าย -15 ฿ • ' + bName + ' รับ +45 ฿') : 'รับโบนัส +45 ฿',
          btnText: 'รับทราบ',
          voiceKeys: isBot ? getBotEventVoiceKeys(bName, 'bot_tong') : ['tong'],
          voiceMood: isBot ? 'oops' : 'excited',
          voiceText: isBot ? (bName + ' ได้ตองสามเท่า') : 'ตอง 3 เท่า!',
          cards: [
            { rank: 13, suit: 'S' }, { rank: 13, suit: 'H' }, { rank: 13, suit: 'D' }
          ]
        });
      } else {
        showTongCelebration({
          theme: 'court',
          isPlayerWin: !isBot,
          crownText: '\uD83D\uDD25 ไพ่ขอบล้วน 5 เท่า! \uD83D\uDD25',
          titleText: (isBot ? bName : 'คุณ') + ' น็อค ไพ่ขอบ 5 เท่า!',
          subText: 'ไพ่ขอบ K, Q, J ครบทั้งมือ (5 เท่า!)',
          payoutText: isBot ? 'คุณจ่าย -25 ฿' : 'รับเงินรางวัล +75 ฿',
          btnText: 'รับทราบ',
          voiceKeys: isBot ? getBotEventVoiceKeys(bName, 'bot_court') : ['court'],
          voiceMood: isBot ? 'oops' : 'excited',
          voiceText: isBot ? (bName + ' ได้ไพ่ขอบห้าเท่า') : 'ไพ่ขอบ 5 เท่า!',
          cards: [
            { rank: 13, suit: 'S' }, { rank: 13, suit: 'H' }, { rank: 12, suit: 'D' },
            { rank: 12, suit: 'C' }, { rank: 11, suit: 'S' }, { rank: 11, suit: 'H' }
          ]
        });
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, false);
  } else {
    init();
  }
})();
