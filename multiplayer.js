/* =========================================================
   ไพ่ผสมสิบ (ฉบับคุณยาย) — 2-4 Player Online Multiplayer Client
   Strict ES5 + XMLHttpRequest for 100% iPad Gen 2 (iOS 9.3.5) compatibility
   Backend: /api/rooms (Vercel Serverless + MongoDB Atlas)
   ========================================================= */
(function () {
  'use strict';

  var SUITS = ['S', 'H', 'D', 'C'];
  var SUIT_SYMBOL = { S: '\u2660', H: '\u2665', D: '\u2666', C: '\u2663' };
  var RANK_LABELS = {
    1: 'A', 2: '2', 3: '3', 4: '4', 5: '5',
    6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
    11: 'J', 12: 'Q', 13: 'K'
  };
  var BET_RATES = {
    low:  { label: 'กิน 1฿ / ถก 2฿ / ตอง 3฿',   kin: 1,  thok: 2,  tong: 3,  flush: 4,  court: 5 },
    mid:  { label: 'กิน 5฿ / ถก 10฿ / ตอง 15฿',  kin: 5,  thok: 10, tong: 15, flush: 20, court: 25 },
    high: { label: 'กิน 20฿ / ถก 40฿ / ตอง 60฿', kin: 20, thok: 40, tong: 60, flush: 80, court: 100 }
  };
  var MP_STORAGE_KEY = 'phasomsip_mp_session_v1';
  var AVATAR_KEYS = ['spade', 'heart', 'diamond', 'club', 'king', 'queen', 'star', 'baht'];
  var AVATAR_SYMBOLS = {
    spade: '\u2660', heart: '\u2665', diamond: '\u2666', club: '\u2663',
    king: '\u265A', queen: '\u265B', star: '\u2605', baht: '\u0E3F'
  };
  function normAvatar(av, idx) {
    if (av && AVATAR_SYMBOLS[av]) { return av; }
    return AVATAR_KEYS[(idx || 0) % AVATAR_KEYS.length];
  }
  function makeAvatarEl(avKey, sizeCls) {
    var k = normAvatar(avKey, 0);
    var sp = document.createElement('span');
    sp.className = 'avatar-medallion ' + (sizeCls || 'av-sm') + ' av-' + k;
    sp.textContent = AVATAR_SYMBOLS[k];
    return sp;
  }

  var mp = {
    active: false,
    code: null,
    token: null,
    room: null,
    lastVersion: 0,
    lastRoundRendered: 0,
    lastDrawnIdSpoken: null,
    lastTongRoundShown: null,
    lastEmoteIdShown: null,
    lastPromptKeySpoken: null,
    lastResultRoundShown: null,
    resultModalRevealed: false,
    lastSyncedCash: null,
    lastSyncedDebt: null,
    lastSyncedWins: 0,
    lastDiscardFromRect: null,
    lastDisplayedMyCash: null,
    wasMyTurn: false,
    optimisticSkipKey: null,
    rc: {}, // Smart diff render cache to prevent DOM wipe flicker!
    fxTimers: [],
    pollTimer: null,
    botStepTimer: null,
    pollInFlight: false,
    actionBusy: false,
    selectedCardId: null,
    newlyAddedId: null,
    pendingPairAfterSync: null,
    handOrder: [],     // ordered card objects matching room.myHand
    manualPairs: [],   // [ [idA, idB], ... ]
    prefs: {
      name: '',
      avatar: 'spade',
      deck: 'deck1',
      back: 'red',
      maxPlayers: 4,
      startingMoney: 100,
      bet: 'low',
      mode: 'easy',
      sound: true,
      voice: true
    }
  };

  var dom = {};
  var toastTimer = null;
  var emoteTimer = null;
  var mpAudioCtx = null;
  var mpVoiceEl = null;
  var mpVoiceSeq = 0;
  var mpVoiceQueue = [];

  function mpPlayTone(freq, dur, type, vol, delay) {
    if (!mp.prefs.sound) { return; }
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { return; }
      if (!mpAudioCtx) { mpAudioCtx = new Ctx(); }
      if (mpAudioCtx.state === 'suspended' && mpAudioCtx.resume) { mpAudioCtx.resume(); }
      var start = mpAudioCtx.currentTime + (delay || 0);
      var osc = mpAudioCtx.createOscillator();
      var g = mpAudioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(vol || 0.1, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(g);
      g.connect(mpAudioCtx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    } catch (e) { /* ignore */ }
  }
  function mpSfxSelect()  { mpPlayTone(540, 0.04, 'sine', 0.08, 0); }
  function mpSfxDeal()    { mpPlayTone(260, 0.04, 'triangle', 0.07, 0); }
  function mpSfxCard()    { mpPlayTone(320, 0.055, 'triangle', 0.1, 0); mpPlayTone(470, 0.045, 'sine', 0.07, 0.025); }
  function mpSfxPair()    { mpPlayTone(587.33, 0.09, 'triangle', 0.13, 0); mpPlayTone(880, 0.14, 'triangle', 0.14, 0.07); }
  function mpSfxCoin()    { mpPlayTone(1568, 0.08, 'sine', 0.12, 0); mpPlayTone(2349, 0.11, 'sine', 0.1, 0.045); mpPlayTone(3136, 0.14, 'triangle', 0.08, 0.09); }
  function mpSfxInvalid() { mpPlayTone(210, 0.09, 'sawtooth', 0.09, 0); mpPlayTone(170, 0.12, 'sawtooth', 0.08, 0.08); }
  function mpSfxAlert()   { mpPlayTone(660, 0.11, 'triangle', 0.13, 0); mpPlayTone(880, 0.15, 'triangle', 0.14, 0.11); }
  function mpSfxWin()     { mpPlayTone(523, 0.13, 'triangle', 0.14, 0); mpPlayTone(659, 0.13, 'triangle', 0.14, 0.11); mpPlayTone(784, 0.15, 'triangle', 0.15, 0.22); mpPlayTone(1046, 0.28, 'triangle', 0.17, 0.34); }

  function mpSchedule(fn, ms) {
    var id = window.setTimeout(function () {
      var idx = mp.fxTimers.indexOf(id);
      if (idx !== -1) { mp.fxTimers.splice(idx, 1); }
      fn();
    }, ms);
    mp.fxTimers.push(id);
    return id;
  }

  function clearMpFxTimers() {
    var i;
    for (i = 0; i < mp.fxTimers.length; i++) {
      window.clearTimeout(mp.fxTimers[i]);
    }
    mp.fxTimers = [];
    if (dom.fxLayer && mp.active) {
      dom.fxLayer.innerHTML = '';
    }
  }

  function playMpVoice(keys, mood) {
    if (!mp.prefs.sound || !mp.prefs.voice || !keys || keys.length === 0) { return; }
    if (typeof window.playStudioVoice === 'function') {
      window.playStudioVoice(keys, '', mood);
      return;
    }
    if (typeof window.Audio !== 'function') { return; }
    mpVoiceSeq += 1;
    var seq = mpVoiceSeq;
    mpVoiceQueue = keys.slice();
    var rateVal = (mood === 'excited') ? 1.15 : ((mood === 'oops') ? 1.06 : 1.12);
    if (mpVoiceEl) {
      try { mpVoiceEl.onended = null; mpVoiceEl.pause(); } catch (e0) { /* ignore */ }
    }
    function nextClip() {
      if (seq !== mpVoiceSeq || mpVoiceQueue.length === 0) { return; }
      var k = mpVoiceQueue.shift();
      try {
        if (!mpVoiceEl) { mpVoiceEl = new window.Audio(); }
        mpVoiceEl.volume = 0.96;
        mpVoiceEl.onended = function () {
          if (seq === mpVoiceSeq && mpVoiceQueue.length > 0) { nextClip(); }
        };
        mpVoiceEl.onloadedmetadata = function () {
          try {
            if ('preservesPitch' in mpVoiceEl) { mpVoiceEl.preservesPitch = false; }
            if ('webkitPreservesPitch' in mpVoiceEl) { mpVoiceEl.webkitPreservesPitch = false; }
            mpVoiceEl.playbackRate = rateVal;
          } catch (eR) { /* ignore */ }
        };
        mpVoiceEl.src = 'assets/voice/' + k + '.mp3?v=422';
        var pr = mpVoiceEl.play();
        if (pr && pr.catch) { pr.catch(function () {}); }
      } catch (e1) { /* ignore */ }
    }
    nextClip();
  }

  function $(id) {
    return document.getElementById(id);
  }

  function cacheDom() {
    dom.titleScreen = $('title-screen');
    dom.lobbyScreen = $('lobby-screen');
    dom.rulesScreen = $('rules-screen');
    dom.gameScreen = $('game-screen');
    dom.rulesOverlay = $('rules-overlay');
    dom.stage = $('stage');
    dom.fxLayer = $('fx-layer');
    dom.mpMoneyPile = $('mp-money-pile');

    dom.btnOpenMp = $('btn-open-mp');
    dom.mpLobbyScreen = $('mp-lobby-screen');
    dom.mpGameScreen = $('mp-game-screen');
    dom.mpBtnSenior = $('mp-btn-senior');
    dom.mpBtnBackTitle = $('mp-btn-back-title');
    dom.mpErrorBanner = $('mp-error-banner');

    dom.mpSetupView = $('mp-setup-view');
    dom.mpWaitingView = $('mp-waiting-view');
    dom.mpNetPill = $('mp-net-pill');
    dom.mpAvatarCycle = $('mp-avatar-cycle');
    dom.mpMyAvatar = $('mp-my-avatar');
    dom.mpWalletBadge = $('mp-wallet-badge');
    dom.mpPreviewBack = $('mp-preview-back');
    dom.mpPreviewFace = $('mp-preview-face');
    dom.mpNameInput = $('mp-name-input');
    dom.mpCodeInput = $('mp-code-input');
    dom.mpBtnCreate = $('mp-btn-create');
    dom.mpBtnJoin = $('mp-btn-join');
    dom.mpRejoinBox = $('mp-rejoin-box');
    dom.mpRejoinCode = $('mp-rejoin-code');
    dom.mpBtnRejoin = $('mp-btn-rejoin');

    dom.mpWaitCode = $('mp-wait-code');
    dom.mpBtnShareNative = $('mp-btn-share-native');
    dom.mpBtnCopyCode = $('mp-btn-copy-code');
    dom.mpBtnCopyLink = $('mp-btn-copy-link');
    dom.mpWaitMeta = $('mp-wait-meta');
    dom.mpWaitSeats = $('mp-wait-seats');
    dom.mpBtnLeaveWait = $('mp-btn-leave-wait');
    dom.mpWaitHint = $('mp-wait-hint');
    dom.mpBtnAddBot = $('mp-btn-add-bot');
    dom.mpBtnStartMatch = $('mp-btn-start-match');

    dom.mpHudCode = $('mp-hud-code');
    dom.mpHudWealthIcon = $('mp-hud-wealth-icon');
    dom.mpHudMyName = $('mp-hud-my-name');
    dom.mpHudMyCash = $('mp-hud-my-cash');
    dom.mpHudMyDebt = $('mp-hud-my-debt');
    dom.mpHudRound = $('mp-hud-round');
    dom.mpHudJoker = $('mp-hud-joker');
    dom.mpHudDead = $('mp-hud-dead');
    dom.mpHudDeck = $('mp-hud-deck');
    dom.mpBtnRules = $('mp-btn-rules');
    dom.mpBtnEmote = $('mp-btn-emote');
    dom.mpEmoteBar = $('mp-emote-bar');
    dom.mpBtnVoice = $('mp-btn-voice');
    dom.mpBtnExit = $('mp-btn-exit');
    dom.mpTurnBanner = $('mp-turn-banner');
    dom.mpEmoteToast = $('mp-emote-toast');

    dom.mpOpponentsArea = $('mp-opponents-area');
    dom.mpLeftZone = $('mp-left-zone');
    dom.mpLeftTitle = $('mp-left-title');
    dom.mpLeftDiscardSlot = $('mp-left-discard-slot');
    dom.mpLeftHint = $('mp-left-hint');
    dom.mpLeftCount = $('mp-left-count');

    dom.mpDrawSlot = $('mp-draw-slot');
    dom.mpDrawHint = $('mp-draw-hint');
    dom.mpDrawCount = $('mp-draw-count');
    dom.mpCenterZone = $('mp-center-zone');
    dom.mpTensionBadge = $('mp-tension-badge');
    dom.mpJokerSlot = $('mp-joker-slot');
    dom.mpDeadNote = $('mp-dead-note');

    dom.mpDrawnSpotlight = $('mp-drawn-spotlight');
    dom.mpDrawnTitle = $('mp-drawn-title');
    dom.mpDrawnSlot = $('mp-drawn-slot');
    dom.mpDrawnSub = $('mp-drawn-sub');

    dom.mpRightZone = $('mp-right-zone');
    dom.mpRightDiscardSlot = $('mp-right-discard-slot');
    dom.mpRightHint = $('mp-right-hint');
    dom.mpRightCount = $('mp-right-count');

    dom.mpStatusBanner = $('mp-status-banner');
    dom.mpBtnThok = $('mp-btn-thok');
    dom.mpBtnKin = $('mp-btn-kin');
    dom.mpBtnPass = $('mp-btn-pass');
    dom.mpBtnKeep = $('mp-btn-keep');
    dom.mpBtnDiscardDrawn = $('mp-btn-discard-drawn');
    dom.mpBtnDiscardSel = $('mp-btn-discard-sel');
    dom.mpBtnSort = $('mp-btn-sort');

    dom.mpPlayerArea = $('mp-player-area');
    dom.mpMatAmount = $('mp-mat-amount');
    dom.mpDebtBanner = $('mp-debt-banner');
    dom.mpCashVisual = $('mp-cash-visual');
    dom.mpPlayerHand = $('mp-player-hand');
    dom.mpDragToast = $('mp-drag-toast');

    dom.mpResultOverlay = $('mp-result-overlay');
    dom.mpResBadge = $('mp-res-badge');
    dom.mpResTitle = $('mp-res-title');
    dom.mpResDesc = $('mp-res-desc');
    dom.mpResHands = $('mp-res-hands');
    dom.mpResScores = $('mp-res-scores');
    dom.mpResLeave = $('mp-res-leave');
    dom.mpResBorrow = $('mp-res-borrow');
    dom.mpResNext = $('mp-res-next');
  }

  /* ---------------- PERSISTENCE ---------------- */
  function loadMpSession() {
    try {
      var raw = window.localStorage.getItem(MP_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed.name) { mp.prefs.name = parsed.name; }
        if (parsed.avatar && AVATAR_SYMBOLS[parsed.avatar]) { mp.prefs.avatar = parsed.avatar; }
        if (parsed.deck) { mp.prefs.deck = parsed.deck; }
        if (parsed.back) { mp.prefs.back = parsed.back; }
        if (parsed.code && parsed.token) {
          mp.code = parsed.code;
          mp.token = parsed.token;
        }
      }
      // Also inherit deck/back/name/avatar/sound/voice from active local profile (or legacy solo save)
      var profRaw = window.localStorage.getItem('phasomsip_grandma_profiles_v1');
      if (profRaw) {
        var store = JSON.parse(profRaw);
        if (store && store.profiles && store.profiles.length > 0) {
          var act = store.profiles[0];
          var pi;
          for (pi = 0; pi < store.profiles.length; pi++) {
            if (store.profiles[pi].id === store.activeId) { act = store.profiles[pi]; break; }
          }
          if (act) {
            if (!mp.prefs.name && act.name) { mp.prefs.name = act.name; }
            if (act.avatar && AVATAR_SYMBOLS[act.avatar]) { mp.prefs.avatar = act.avatar; }
            if (act.data && act.data.settings) {
              if (act.data.settings.deck) { mp.prefs.deck = act.data.settings.deck; }
              if (act.data.settings.back) { mp.prefs.back = act.data.settings.back; }
              if (typeof act.data.settings.sound === 'boolean') { mp.prefs.sound = act.data.settings.sound; }
              if (typeof act.data.settings.voice === 'boolean') { mp.prefs.voice = act.data.settings.voice; }
            }
          }
        }
      } else {
        var soloRaw = window.localStorage.getItem('phasomsip_grandma_v6');
        if (soloRaw) {
          var solo = JSON.parse(soloRaw);
          if (solo && solo.settings) {
            if (solo.settings.deck) { mp.prefs.deck = solo.settings.deck; }
            if (solo.settings.back) { mp.prefs.back = solo.settings.back; }
          }
        }
      }
    } catch (e) {
      // ignore
    }
  }

  function saveMpSession() {
    try {
      window.localStorage.setItem(MP_STORAGE_KEY, JSON.stringify({
        name: mp.prefs.name,
        avatar: mp.prefs.avatar,
        deck: mp.prefs.deck,
        back: mp.prefs.back,
        code: mp.code,
        token: mp.token
      }));
    } catch (e) {
      // ignore
    }
  }

  function clearSavedRoom() {
    mp.code = null;
    mp.token = null;
    mp.room = null;
    mp.lastVersion = 0;
    mp.lastRoundRendered = 0;
    mp.lastResultRoundShown = null;
    mp.resultModalRevealed = false;
    mp.lastTongRoundShown = null;
    mp.lastPromptKeySpoken = null;
    saveMpSession();
  }

  /* ---------------- XHR HELPER (iOS 9 SAFE) ---------------- */
  function apiRequest(method, url, bodyObj, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.timeout = 12000;
    if (method === 'POST') {
      xhr.setRequestHeader('Content-Type', 'application/json');
    }
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      var data = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : {};
      } catch (e) {
        data = { error: 'เซิร์ฟเวอร์ตอบกลับไม่ถูกต้อง (HTTP ' + xhr.status + ')' };
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        cb(null, data);
      } else {
        cb((data && data.error) ? data.error : ('เชื่อมต่อไม่ได้ (HTTP ' + xhr.status + ')'), data);
      }
    };
    xhr.ontimeout = function () {
      cb('การเชื่อมต่อช้าเกินกำหนด กรุณาลองใหม่', null);
    };
    xhr.onerror = function () {
      cb('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ห้องออนไลน์ได้ (กรุณาเช็กเน็ต)', null);
    };
    try {
      xhr.send(method === 'POST' ? JSON.stringify(bodyObj || {}) : null);
    } catch (e) {
      cb('ส่งคำสั่งไม่สำเร็จ', null);
    }
  }

  /* ---------------- RULE & CARD HELPERS ---------------- */
  function cardText(card) {
    return RANK_LABELS[card.rank] + SUIT_SYMBOL[card.suit];
  }

  function isJoker(card) {
    return mp.room && mp.room.jokerRank !== null && card.rank === mp.room.jokerRank;
  }

  function isDead(card) {
    return mp.room && mp.room.deadRank !== null && card.rank === mp.room.deadRank;
  }

  function canPairStandard(a, b) {
    if (!mp.room) { return false; }
    if (isDead(a) || isDead(b)) { return false; }
    if (isJoker(a) || isJoker(b)) { return true; }
    if (a.rank <= 9 && b.rank <= 9) { return (a.rank + b.rank) === 10; }
    if (a.rank >= 10 && b.rank >= 10) { return a.rank === b.rank; }
    return false;
  }

  function findBestPartialPairs(cards) {
    var n = cards.length;
    var used = [];
    var i;
    for (i = 0; i < n; i++) { used.push(false); }
    var best = [];
    var cur = [];
    function search(startIdx) {
      if (cur.length > best.length) { best = cur.slice(); }
      if (best.length >= Math.floor(n / 2)) { return; }
      var a, b;
      for (a = startIdx; a < n; a++) {
        if (used[a]) { continue; }
        for (b = a + 1; b < n; b++) {
          if (used[b]) { continue; }
          if (canPairStandard(cards[a], cards[b])) {
            used[a] = true; used[b] = true;
            cur.push([a, b]);
            search(a + 1);
            cur.pop();
            used[a] = false; used[b] = false;
          }
        }
      }
    }
    search(0);
    return best;
  }

  function getHandCardById(id) {
    var i;
    for (i = 0; i < mp.handOrder.length; i++) {
      if (mp.handOrder[i].id === id) { return mp.handOrder[i]; }
    }
    return null;
  }

  function getHandIndexById(id) {
    var i;
    for (i = 0; i < mp.handOrder.length; i++) {
      if (mp.handOrder[i].id === id) { return i; }
    }
    return -1;
  }

  function findPairIdx(id) {
    var i;
    for (i = 0; i < mp.manualPairs.length; i++) {
      if (mp.manualPairs[i][0] === id || mp.manualPairs[i][1] === id) { return i; }
    }
    return -1;
  }

  function getPartnerId(id) {
    var idx = findPairIdx(id);
    if (idx === -1) { return null; }
    var p = mp.manualPairs[idx];
    return p[0] === id ? p[1] : p[0];
  }

  function removePairForCard(id) {
    var idx = findPairIdx(id);
    if (idx !== -1) { mp.manualPairs.splice(idx, 1); return true; }
    return false;
  }

  function sanitizeManualPairs() {
    var clean = [];
    var used = {};
    var i;
    for (i = 0; i < mp.manualPairs.length; i++) {
      var a = mp.manualPairs[i][0];
      var b = mp.manualPairs[i][1];
      if (!a || !b || a === b || used[a] || used[b]) { continue; }
      var ca = getHandCardById(a);
      var cb = getHandCardById(b);
      if (ca && cb && canPairStandard(ca, cb)) {
        clean.push([a, b]);
        used[a] = true;
        used[b] = true;
      }
    }
    mp.manualPairs = clean;
  }

  function syncHandFromServer(serverHand, isNewRound) {
    var map = {};
    var i;
    for (i = 0; i < serverHand.length; i++) {
      map[serverHand[i].id] = serverHand[i];
    }
    var nextOrder = [];
    if (!isNewRound) {
      for (i = 0; i < mp.handOrder.length; i++) {
        if (map[mp.handOrder[i].id]) {
          nextOrder.push(map[mp.handOrder[i].id]);
          delete map[mp.handOrder[i].id];
        }
      }
    }
    mp.newlyAddedId = null;
    for (i = 0; i < serverHand.length; i++) {
      if (map[serverHand[i].id]) {
        nextOrder.push(serverHand[i]);
        if (!isNewRound) { mp.newlyAddedId = serverHand[i].id; }
      }
    }
    mp.handOrder = nextOrder;

    if (isNewRound) {
      mp.manualPairs = [];
      mp.selectedCardId = null;
      mp.pendingPairAfterSync = null;
      autoSortEasy();
    } else {
      if (mp.pendingPairAfterSync) {
        var pp = mp.pendingPairAfterSync;
        mp.pendingPairAfterSync = null;
        var cNew = getHandCardById(pp.newCardId);
        var cTgt = getHandCardById(pp.targetId);
        if (cNew && cTgt && canPairStandard(cNew, cTgt)) {
          removePairForCard(pp.newCardId);
          removePairForCard(pp.targetId);
          mp.manualPairs.push([pp.targetId, pp.newCardId]);
          var nIdx = getHandIndexById(pp.newCardId);
          var movedNew = mp.handOrder.splice(nIdx, 1)[0];
          var tIdx = getHandIndexById(pp.targetId);
          mp.handOrder.splice(tIdx + 1, 0, movedNew);
          showToast('จับคู่ ' + cardText(cTgt) + ' + ' + cardText(cNew) + ' สำเร็จ!', 'ok');
        }
      }
      sanitizeManualPairs();
      if (mp.selectedCardId && getHandIndexById(mp.selectedCardId) === -1) {
        mp.selectedCardId = null;
      }
    }
  }

  function autoSortEasy() {
    // Keep Joker cards free (never auto-paired) so player can save or manually drag them onto any card
    var nonJokers = [];
    var i;
    for (i = 0; i < mp.handOrder.length; i++) {
      if (!isJoker(mp.handOrder[i])) {
        nonJokers.push(mp.handOrder[i]);
      }
    }
    var pairsIdx = findBestPartialPairs(nonJokers);
    var list = [];
    var used = {};
    var sorted = [];
    for (i = 0; i < pairsIdx.length; i++) {
      var cA = nonJokers[pairsIdx[i][0]];
      var cB = nonJokers[pairsIdx[i][1]];
      list.push([cA.id, cB.id]);
      sorted.push(cA);
      sorted.push(cB);
      used[cA.id] = true;
      used[cB.id] = true;
    }
    var rest = [];
    for (i = 0; i < mp.handOrder.length; i++) {
      if (!used[mp.handOrder[i].id]) { rest.push(mp.handOrder[i]); }
    }
    rest.sort(function (a, b) {
      var da = isDead(a) ? 2 : (isJoker(a) ? 0 : 1);
      var db = isDead(b) ? 2 : (isJoker(b) ? 0 : 1);
      if (da !== db) { return da - db; }
      return a.rank - b.rank;
    });
    mp.handOrder = sorted.concat(rest);
    mp.manualPairs = list;
  }

  /* ---------------- CARD & CASH RENDERING ---------------- */
  function getFaceSpritePos(card) {
    var col = card.rank - 1;
    var row = SUITS.indexOf(card.suit);
    return ((col / 12) * 100).toFixed(4) + '% ' + ((row / 3) * 100).toFixed(4) + '%';
  }

  function createCardEl(card, opts) {
    opts = opts || {};
    var wrap = document.createElement('div');
    var sizeClass = opts.size === 'sm' ? ' card-sm' : (opts.size === 'md' ? ' card-md' : '');
    var cls = 'card-wrap';
    if (opts.selectable) { cls += ' selectable'; }
    if (opts.selected) { cls += ' selected'; }
    if (opts.newlyAdded) { cls += ' newly-added'; }
    if (opts.hiddenSlot) { cls += ' hidden-slot'; }
    wrap.className = cls;
    if (card && card.id) { wrap.setAttribute('data-card-id', card.id); }

    var div = document.createElement('div');
    if (opts.faceDown) {
      div.className = 'card sprite-back back-pos-' + mp.prefs.back + sizeClass;
      wrap.appendChild(div);
      return wrap;
    }

    var showAssist = true; // All modes show clear Joker & Dead badges (matches solo v3.3.5+)
    var extra = '';
    if (showAssist && card && isJoker(card)) { extra += ' is-joker'; }
    if (showAssist && card && isDead(card)) { extra += ' is-dead'; }
    div.className = 'card sprite-face sprite-' + mp.prefs.deck + sizeClass + extra;
    div.style.backgroundPosition = getFaceSpritePos(card);

    if (opts.pairBarClass) {
      var bar = document.createElement('div');
      bar.className = 'pair-bar ' + opts.pairBarClass;
      div.appendChild(bar);
    }
    wrap.appendChild(div);

    if (showAssist && card && !opts.hideBadges) {
      if (isJoker(card)) {
        var jb = document.createElement('div');
        jb.className = 'card-badge badge-joker';
        jb.textContent = '\u2605 โจ๊ก';
        wrap.appendChild(jb);
      } else if (isDead(card)) {
        var db = document.createElement('div');
        db.className = 'card-badge badge-dead';
        db.textContent = '\u2715 ไพ่ขี้';
        wrap.appendChild(db);
      }
    }
    return wrap;
  }

  /* ---------------- GPU CARD FLIGHT, 3D FLIP, HAND FLIP & FLYING MONEY FX (ONLINE MODE) ---------------- */
  function createMpFaceDiv(card, extra) {
    var d = document.createElement('div');
    d.className = 'card sprite-face sprite-' + mp.prefs.deck + (extra || '');
    d.style.backgroundPosition = getFaceSpritePos(card);
    return d;
  }

  function createMpBackDiv() {
    var d = document.createElement('div');
    d.className = 'card sprite-back back-pos-' + mp.prefs.back;
    return d;
  }

  function mpFlyCard(card, fromRect, toRect, opts, onDone) {
    if (!dom.fxLayer || !fromRect || !toRect) {
      if (onDone) { onDone(); }
      return;
    }
    var options = opts || {};
    var spdMult = (typeof window.getGameSpeedMult === 'function') ? window.getGameSpeedMult() : 1;
    var dramaticPeek = !!options.dramaticPeek;
    var duration = Math.round((options.duration || 380) * spdMult);
    if (dramaticPeek) {
      duration = Math.max(820, Math.round(duration * 1.65));
      if (typeof window.sfxDramaticPeekGlobal === 'function') { window.sfxDramaticPeekGlobal(); }
    }
    var flipToFace = !!options.flipToFace;
    var faceDown = !!options.faceDown;
    var startTilt = options.startTilt || 0;
    var endTilt = options.endTilt || 0;

    var mover = document.createElement('div');
    mover.className = 'fx-card-mover' + (dramaticPeek ? ' is-dramatic-peek' : '');
    mover.style.width = (toRect.width || 100) + 'px';
    mover.style.height = (toRect.height || 140) + 'px';

    var scaleX = (fromRect.width || 100) / (toRect.width || 100);
    var scaleY = (fromRect.height || 140) / (toRect.height || 140);
    var sx = fromRect.left + ((fromRect.width || 100) - (toRect.width || 100)) / 2;
    var sy = fromRect.top + ((fromRect.height || 140) - (toRect.height || 140)) / 2;
    var initTr = 'translate3d(' + sx.toFixed(1) + 'px, ' + sy.toFixed(1) + 'px, 0) scale(' + scaleX.toFixed(3) + ',' + scaleY.toFixed(3) + ') rotate(' + startTilt + 'deg)';
    mover.style.webkitTransform = initTr;
    mover.style.transform = initTr;

    var flipInner = null;
    if (flipToFace && card) {
      var scene = document.createElement('div');
      scene.className = 'fx-flip-scene';
      flipInner = document.createElement('div');
      flipInner.className = 'fx-flip-inner';

      var backSide = document.createElement('div');
      backSide.className = 'fx-flip-face';
      backSide.appendChild(createMpBackDiv());

      var frontSide = document.createElement('div');
      frontSide.className = 'fx-flip-face fx-flip-front';
      var fEx = (isJoker(card) ? ' is-joker' : '') + (isDead(card) ? ' is-dead' : '');
      frontSide.appendChild(createMpFaceDiv(card, fEx));

      flipInner.appendChild(backSide);
      flipInner.appendChild(frontSide);
      scene.appendChild(flipInner);
      mover.appendChild(scene);
    } else if (faceDown || !card) {
      var bDiv = createMpBackDiv();
      bDiv.style.width = '100%';
      bDiv.style.height = '100%';
      mover.appendChild(bDiv);
    } else {
      var ex = (isJoker(card) ? ' is-joker' : '') + (isDead(card) ? ' is-dead' : '');
      var fDiv = createMpFaceDiv(card, ex);
      fDiv.style.width = '100%';
      fDiv.style.height = '100%';
      mover.appendChild(fDiv);
    }

    dom.fxLayer.appendChild(mover);
    var _f = mover.offsetWidth;
    void _f;

    mover.style.webkitTransition = '-webkit-transform ' + duration + 'ms cubic-bezier(0.2, 0.9, 0.28, 1)';
    mover.style.transition = 'transform ' + duration + 'ms cubic-bezier(0.2, 0.9, 0.28, 1)';
    var endTr = 'translate3d(' + toRect.left.toFixed(1) + 'px, ' + toRect.top.toFixed(1) + 'px, 0) scale(1,1) rotate(' + endTilt + 'deg)';
    mover.style.webkitTransform = endTr;
    mover.style.transform = endTr;

    if (flipInner) {
      mpSchedule(function () {
        flipInner.className = 'fx-flip-inner is-flipped';
      }, Math.floor(duration * 0.18));
    }

    mpSchedule(function () {
      if (mover.parentNode) { mover.parentNode.removeChild(mover); }
      if (onDone) { onDone(); }
    }, duration + 35);
  }

  function getMpOppRect(seat) {
    var panel = dom.mpOpponentsArea ? dom.mpOpponentsArea.querySelector('[data-seat="' + seat + '"]') : null;
    if (!panel) { return { left: 460, top: 74, width: 72, height: 100 }; }
    var cards = panel.querySelector('.mp-opp-cards');
    var r = getStageRect(cards || panel);
    return { left: r.left + r.width / 2 - 34, top: r.top + r.height / 2 - 48, width: 68, height: 96 };
  }

  function getMpOppDiscardRect(seat) {
    if (mp.room && seat === mp.room.leftSeat) {
      return getStageRect(dom.mpLeftDiscardSlot);
    }
    var panel = dom.mpOpponentsArea ? dom.mpOpponentsArea.querySelector('[data-seat="' + seat + '"]') : null;
    var slot = panel ? panel.querySelector('.solo-bot-discard-slot') : null;
    if (slot) { return getStageRect(slot); }
    return getMpOppRect(seat);
  }

  function snapshotMpHandPositions() {
    var map = {};
    if (!dom.mpPlayerHand) { return map; }
    var nodes = dom.mpPlayerHand.querySelectorAll('.card-wrap');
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

  function playMpHandFlip(oldMap) {
    if (!oldMap || !dom.mpPlayerHand) { return; }
    var sc = getStageScale();
    var nodes = dom.mpPlayerHand.querySelectorAll('.card-wrap');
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
        node.style.webkitTransition = '-webkit-transform 0.32s cubic-bezier(0.22, 1.15, 0.36, 1)';
        node.style.transition = 'transform 0.32s cubic-bezier(0.22, 1.15, 0.36, 1)';
        node.style.webkitTransform = '';
        node.style.transform = '';
        mpSchedule(function () {
          node.style.webkitTransition = '';
          node.style.transition = '';
        }, 350);
      })(nodes[i]);
    }
  }

  function bounceMpCashMat() {
    if (!dom.mpMoneyPile) { return; }
    dom.mpMoneyPile.className = dom.mpMoneyPile.className.replace(' cash-bounce', '');
    var _f = dom.mpMoneyPile.offsetWidth;
    void _f;
    dom.mpMoneyPile.className += ' cash-bounce';
    mpSchedule(function () {
      if (dom.mpMoneyPile) {
        dom.mpMoneyPile.className = dom.mpMoneyPile.className.replace(' cash-bounce', '');
      }
    }, 450);
  }

  function animateMpCashRoll(el, fromVal, toVal, suffix) {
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
        mpSchedule(tick, 38);
      } else {
        mpSchedule(function () {
          el.className = el.className.replace(' cash-flash-up', '').replace(' cash-flash-down', '');
        }, 380);
      }
    }
    tick();
  }

  function getMpMoneyPieces(amount) {
    var pieces = [];
    var rem = Math.max(1, amount || 1);
    while (rem >= 100 && pieces.length < 3) { pieces.push({ src: 'assets/money/note_100.png', w: 108 }); rem -= 100; }
    while (rem >= 50 && pieces.length < 3)  { pieces.push({ src: 'assets/money/note_50.png',  w: 108 }); rem -= 50; }
    while (rem >= 20 && pieces.length < 3)  { pieces.push({ src: 'assets/money/note_20.png',  w: 108 }); rem -= 20; }
    while (rem >= 10 && pieces.length < 4)  { pieces.push({ src: 'assets/money/coin_10.png',  w: 48 });  rem -= 10; }
    while (rem >= 5 && pieces.length < 4)   { pieces.push({ src: 'assets/money/coin_5.png',   w: 46 });  rem -= 5; }
    while (rem >= 1 && pieces.length < 4)   { pieces.push({ src: 'assets/money/coin_1.png',   w: 44 });  rem -= 1; }
    if (pieces.length === 0) { pieces.push({ src: 'assets/money/coin_1.png', w: 44 }); }
    return pieces;
  }

  function mpFlyMoneyRects(fromRect, toRect, amount, bounceMe, onDone) {
    if (!dom.fxLayer || !fromRect || !toRect) { if (onDone) { onDone(); } return; }
    var pieces = getMpMoneyPieces(amount);
    var i;
    var dur = 580;
    for (i = 0; i < pieces.length; i++) {
      (function (idx, pc) {
        mpSchedule(function () {
          mpSfxCoin();
          var mover = document.createElement('div');
          mover.className = 'fx-money-mover';
          mover.style.width = pc.w + 'px';
          var img = document.createElement('img');
          img.src = pc.src;
          img.alt = '';
          mover.appendChild(img);

          var sx = fromRect.left + fromRect.width / 2 - pc.w / 2 + (idx - 0.5) * 14;
          var sy = fromRect.top + fromRect.height / 2 - 20;
          var ex = toRect.left + toRect.width / 2 - pc.w / 2 + (idx - 0.5) * 12;
          var ey = toRect.top + toRect.height / 2 - 18;
          mover.style.webkitTransform = 'translate3d(' + sx.toFixed(1) + 'px, ' + sy.toFixed(1) + 'px, 0) scale(0.75) rotate(-16deg)';
          mover.style.transform = 'translate3d(' + sx.toFixed(1) + 'px, ' + sy.toFixed(1) + 'px, 0) scale(0.75) rotate(-16deg)';
          dom.fxLayer.appendChild(mover);

          var _f = mover.offsetWidth;
          void _f;

          mover.style.webkitTransition = '-webkit-transform ' + dur + 'ms cubic-bezier(0.22, 0.9, 0.3, 1)';
          mover.style.transition = 'transform ' + dur + 'ms cubic-bezier(0.22, 0.9, 0.3, 1)';
          mover.style.webkitTransform = 'translate3d(' + ex.toFixed(1) + 'px, ' + ey.toFixed(1) + 'px, 0) scale(1.1) rotate(12deg)';
          mover.style.transform = 'translate3d(' + ex.toFixed(1) + 'px, ' + ey.toFixed(1) + 'px, 0) scale(1.1) rotate(12deg)';

          mpSchedule(function () {
            if (mover.parentNode) { mover.parentNode.removeChild(mover); }
            if (idx === pieces.length - 1) {
              if (bounceMe) { bounceMpCashMat(); }
              if (onDone) { onDone(); }
            }
          }, dur + 30);
        }, idx * 95);
      })(i, pieces[i]);
    }
  }

  function playMpDealAnimation(room, onDone) {
    var deckRect = getStageRect(dom.mpDrawSlot);
    var myNodes = dom.mpPlayerHand ? dom.mpPlayerHand.querySelectorAll('.card-wrap') : [];
    var i;
    // Hide my cards & joker briefly so they fly smoothly into place!
    for (i = 0; i < myNodes.length; i++) {
      if (myNodes[i].className.indexOf('hidden-slot') === -1) {
        myNodes[i].className += ' hidden-slot';
      }
    }
    var jokerCardEl = dom.mpJokerSlot ? dom.mpJokerSlot.querySelector('.card-wrap') : null;
    if (jokerCardEl && jokerCardEl.className.indexOf('hidden-slot') === -1) {
      jokerCardEl.className += ' hidden-slot';
    }

    var stepDelay = 95;
    for (i = 0; i < myNodes.length; i++) {
      (function (idx, node) {
        var cardObj = getHandCardById(node.getAttribute('data-card-id')) || mp.handOrder[idx];
        // Deal face-down card to each opponent simultaneously
        mpSchedule(function () {
          var s;
          for (s = 0; s < room.players.length; s++) {
            if (s === room.mySeat) { continue; }
            var oppR = getMpOppRect(s);
            mpFlyCard(null, deckRect, { left: oppR.left + idx * 6, top: oppR.top, width: 42, height: 60 }, {
              duration: 320, faceDown: true, startTilt: -5, endTilt: 0
            });
          }
        }, idx * stepDelay);

        // Deal & 3D flip face-up card to Player!
        mpSchedule(function () {
          mpSfxDeal();
          var toR = getStageRect(node);
          mpFlyCard(cardObj, deckRect, toR, {
            duration: 400, flipToFace: true, startTilt: 6, endTilt: 0
          }, function () {
            if (node) { node.className = node.className.replace(' hidden-slot', ''); }
          });
        }, idx * stepDelay + 45);
      })(i, myNodes[i]);
    }

    // Finally flip the Joker card into center!
    mpSchedule(function () {
      mpSfxCard();
      if (room.jokerCard && dom.mpJokerSlot) {
        var jRect = getStageRect(dom.mpJokerSlot);
        mpFlyCard(room.jokerCard, deckRect, jRect, {
          duration: 440, flipToFace: true, startTilt: -7, endTilt: 0
        }, function () {
          if (jokerCardEl) { jokerCardEl.className = jokerCardEl.className.replace(' hidden-slot', ''); }
          if (onDone) { onDone(); }
        });
      } else {
        if (onDone) { onDone(); }
      }
    }, myNodes.length * stepDelay + 140);
  }

  function animateMpTransition(prevRoom, room) {
    if (!prevRoom || prevRoom.status !== 'PLAYING' || room.status !== 'PLAYING') { return; }
    if (prevRoom.roundNum !== room.roundNum) { return; }
    // Never play card-flight transitions while already sitting at ROUND_END (e.g. players clicking Ready or leaving)
    if (prevRoom.phase === 'ROUND_END' && room.phase === 'ROUND_END') { return; }

    // 1. Center Deck -> Spotlight 3D Flip (with Dramatic Slow-Mo Peek when YOU draw a Win or Joker!)
    if (!prevRoom.drawnCard && room.drawnCard) {
      var spotWrap = dom.mpDrawnSlot ? dom.mpDrawnSlot.querySelector('.card-wrap') : null;
      if (spotWrap && spotWrap.className.indexOf('hidden-slot') === -1) {
        spotWrap.className += ' hidden-slot';
      }
      var isMpDramatic = (room.drawnOwnerSeat === room.mySeat && (room.phase === 'CAN_THOK' || isJoker(room.drawnCard)));
      if (!isMpDramatic) { mpSfxCard(); }
      mpFlyCard(room.drawnCard, getStageRect(dom.mpDrawSlot), getStageRect(dom.mpDrawnSlot), {
        duration: 420, flipToFace: true, dramaticPeek: isMpDramatic, startTilt: -5, endTilt: 0
      }, function () {
        if (spotWrap) { spotWrap.className = spotWrap.className.replace(' hidden-slot', ''); }
      });
      return;
    }

    // 2. Spotlight -> Discarded Directly OR Kept Into Hand!
    if (prevRoom.drawnCard && !room.drawnCard) {
      var optSpotKey = 'spot_' + prevRoom.drawnCard.id;
      if (mp.optimisticSkipKey === optSpotKey) {
        mp.optimisticSkipKey = null;
        return;
      }
      var dOwner = prevRoom.drawnOwnerSeat;
      var prevOwnerP = prevRoom.players[dOwner];
      var curOwnerP = room.players[dOwner];
      var spotRect = getStageRect(dom.mpDrawnSlot);
      if (prevOwnerP && curOwnerP && curOwnerP.discardCount > prevOwnerP.discardCount) {
        // Discarded directly from spotlight!
        var toDiscR = (dOwner === room.mySeat) ? getStageRect(dom.mpRightDiscardSlot) : getMpOppDiscardRect(dOwner);
        var dTargetSlot = (dOwner === room.mySeat) ? dom.mpRightDiscardSlot : (dOwner === room.leftSeat ? dom.mpLeftDiscardSlot : null);
        var dTargetWrap = dTargetSlot ? dTargetSlot.querySelector('.card-wrap') : null;
        if (dTargetWrap) { dTargetWrap.className += ' hidden-slot'; }
        mpSfxCard();
        mpFlyCard(prevRoom.drawnCard, spotRect, toDiscR, {
          duration: 380, startTilt: -4, endTilt: 2
        }, function () {
          if (dTargetWrap) { dTargetWrap.className = dTargetWrap.className.replace(' hidden-slot', ''); }
        });
      } else {
        // Kept into hand (or won by someone)!
        var destSeat = (room.phase === 'ROUND_END' && room.lastResult && typeof room.lastResult.winnerSeat === 'number')
          ? room.lastResult.winnerSeat
          : dOwner;
        if (destSeat === room.mySeat) {
          var newEl = dom.mpPlayerHand ? dom.mpPlayerHand.querySelector('[data-card-id="' + prevRoom.drawnCard.id + '"]') : null;
          if (newEl) {
            newEl.className += ' hidden-slot';
            mpSfxCard();
            mpFlyCard(prevRoom.drawnCard, spotRect, getStageRect(newEl), {
              duration: 380, startTilt: 4, endTilt: 0
            }, function () {
              newEl.className = newEl.className.replace(' hidden-slot', '');
            });
          }
        } else {
          mpSfxCard();
          mpFlyCard(prevRoom.drawnCard, spotRect, getMpOppRect(destSeat), {
            duration: 380, startTilt: -4, endTilt: 0
          });
        }
      }
      return;
    }

    // 3. Picked Card From Left Discard Pile!
    var s;
    for (s = 0; s < room.players.length; s++) {
      var prevP = prevRoom.players[s];
      var curP = room.players[s];
      if (!prevP || !curP) { continue; }
      if (curP.discardCount < prevP.discardCount) {
        var pickerSeat = (s + 1) % room.players.length;
        var fromPickR = (s === room.mySeat) ? getStageRect(dom.mpRightDiscardSlot) : getMpOppDiscardRect(s);
        var pickedCard = prevP.discardTop;
        if (pickerSeat === room.mySeat && pickedCard) {
          var handNode = dom.mpPlayerHand ? dom.mpPlayerHand.querySelector('[data-card-id="' + pickedCard.id + '"]') : null;
          if (handNode) {
            handNode.className += ' hidden-slot';
            mpSfxCard();
            mpFlyCard(pickedCard, fromPickR, getStageRect(handNode), {
              duration: 400, startTilt: -6, endTilt: 0
            }, function () {
              handNode.className = handNode.className.replace(' hidden-slot', '');
            });
          }
        } else if (pickedCard) {
          mpSfxCard();
          mpFlyCard(pickedCard, fromPickR, getMpOppRect(pickerSeat), {
            duration: 400, startTilt: 5, endTilt: 0
          });
        }
        return;
      }
    }

    // 4. Discarded Card From Hand!
    for (s = 0; s < room.players.length; s++) {
      var pPrev = prevRoom.players[s];
      var pCur = room.players[s];
      if (!pPrev || !pCur) { continue; }
      if (pCur.discardCount > pPrev.discardCount && pCur.discardTop) {
        if (s === room.mySeat) {
          var optDiscKey = 'discard_' + pCur.discardTop.id;
          if (mp.optimisticSkipKey === optDiscKey) {
            mp.optimisticSkipKey = null;
            return;
          }
          var fromMyR = mp.lastDiscardFromRect || getStageRect(dom.mpPlayerHand);
          mp.lastDiscardFromRect = null;
          var myDiscWrap = dom.mpRightDiscardSlot ? dom.mpRightDiscardSlot.querySelector('.card-wrap') : null;
          if (myDiscWrap) { myDiscWrap.className += ' hidden-slot'; }
          mpFlyCard(pCur.discardTop, fromMyR, getStageRect(dom.mpRightDiscardSlot), {
            duration: 360, startTilt: -4, endTilt: 2
          }, function () {
            if (myDiscWrap) { myDiscWrap.className = myDiscWrap.className.replace(' hidden-slot', ''); }
          });
        } else {
          var fromOppR = getMpOppRect(s);
          var toOppDiscR = getMpOppDiscardRect(s);
          var leftWrap = (s === room.leftSeat && dom.mpLeftDiscardSlot) ? dom.mpLeftDiscardSlot.querySelector('.card-wrap') : null;
          if (leftWrap) { leftWrap.className += ' hidden-slot'; }
          mpSfxCard();
          mpFlyCard(pCur.discardTop, fromOppR, toOppDiscR, {
            duration: 420, flipToFace: true, startTilt: 6, endTilt: -2
          }, function () {
            if (leftWrap) { leftWrap.className = leftWrap.className.replace(' hidden-slot', ''); }
          });
        }
        return;
      }
    }
  }

  function getWealthIcon(netWorth) {
    if (netWorth >= 1000) { return 'assets/money/chest.png'; }
    if (netWorth >= 500) { return 'assets/money/cashstack.png'; }
    if (netWorth >= 200) { return 'assets/money/sack.png'; }
    return 'assets/money/pouch.png';
  }

  function renderMyCashMat(cash, debt) {
    dom.mpCashVisual.innerHTML = '';
    if (cash <= 0) {
      dom.mpCashVisual.innerHTML = '<div class="cash-empty-note">หมดตัว! (0 ฿)</div>';
      return;
    }
    var rem = Math.floor(cash);
    var notes = [];
    var coins = [];
    function pushN(arr, cnt, file) {
      var k;
      for (k = 0; k < cnt; k++) { arr.push(file); }
    }
    pushN(notes, Math.floor(rem / 1000), 'note_1000.png'); rem %= 1000;
    pushN(notes, Math.floor(rem / 500),  'note_500.png');  rem %= 500;
    pushN(notes, Math.floor(rem / 100),  'note_100.png');  rem %= 100;
    pushN(notes, Math.floor(rem / 50),   'note_50.png');   rem %= 50;
    pushN(notes, Math.floor(rem / 20),   'note_20.png');   rem %= 20;
    pushN(coins, Math.floor(rem / 10),   'coin_10.png');   rem %= 10;
    pushN(coins, Math.floor(rem / 5),    'coin_5.png');    rem %= 5;
    pushN(coins, Math.floor(rem / 2),    'coin_2.png');    rem %= 2;
    pushN(coins, rem,                    'coin_1.png');

    var hasDebt = (debt > 0);
    var nCount = notes.length;
    var stepX = (nCount <= 1) ? 0 : Math.min(26, Math.floor(78 / (nCount - 1)));
    var stepY = (nCount <= 1) ? 0 : Math.min(hasDebt ? 14 : 18, Math.floor((hasDebt ? 36 : 54) / (nCount - 1)));
    var i, img, rot;
    for (i = 0; i < nCount; i++) {
      img = document.createElement('img');
      img.src = 'assets/money/' + notes[i];
      img.alt = '';
      img.className = 'cash-piece cash-note-img';
      img.style.left = (4 + i * stepX) + 'px';
      img.style.top = ((hasDebt ? 4 : 6) + i * stepY) + 'px';
      rot = -5 + (i % 4) * 3;
      img.style.webkitTransform = 'rotate(' + rot + 'deg)';
      img.style.transform = 'rotate(' + rot + 'deg)';
      dom.mpCashVisual.appendChild(img);
    }
    var cCount = coins.length;
    var cStep = (cCount <= 4) ? 38 : 32;
    var coinTop = hasDebt ? 98 : 120;
    for (i = 0; i < cCount; i++) {
      img = document.createElement('img');
      img.src = 'assets/money/' + coins[i];
      img.alt = '';
      img.className = 'cash-piece cash-coin-img';
      img.style.left = (4 + i * cStep) + 'px';
      img.style.top = coinTop + 'px';
      dom.mpCashVisual.appendChild(img);
    }
  }

  function showToast(text, kind) {
    if (!dom.mpDragToast) { return; }
    if (toastTimer) { window.clearTimeout(toastTimer); }
    dom.mpDragToast.textContent = text;
    dom.mpDragToast.className = kind === 'err' ? 'toast-err' : (kind === 'ok' ? 'toast-ok' : '');
    toastTimer = window.setTimeout(function () {
      dom.mpDragToast.className = 'hidden';
      toastTimer = null;
    }, 1800);
  }

  function showError(msg) {
    if (!msg) {
      dom.mpErrorBanner.className = 'mp-error-banner hidden';
      dom.mpErrorBanner.textContent = '';
    } else {
      dom.mpErrorBanner.textContent = msg;
      dom.mpErrorBanner.className = 'mp-error-banner';
    }
  }

  /* ---------------- SCREEN NAVIGATION ---------------- */
  function getLiveWallet() {
    if (typeof window.getActiveProfileWallet === 'function') {
      return window.getActiveProfileWallet();
    }
    return { name: mp.prefs.name || 'ผู้เล่น 1', avatar: mp.prefs.avatar || 'spade', cash: 100, debt: 0, wins: 0, deck: mp.prefs.deck, back: mp.prefs.back, sound: true, voice: true };
  }

  function refreshMpWalletBadge() {
    if (!dom.mpWalletBadge) { return; }
    var w = getLiveWallet();
    if (w.cash <= 0) {
      dom.mpWalletBadge.innerHTML = '\u26A0\uFE0F เงินหมด (<strong>0 ฿</strong>) — เก็บเงินโหมดปกติก่อนนะ';
    } else {
      dom.mpWalletBadge.innerHTML = '\uD83D\uDCB0 เงินกระเป๋าจริง: <strong>' + w.cash + ' ฿</strong>';
    }
  }

  function openMpLobby() {
    mp.active = true;
    showError('');
    var w = getLiveWallet();
    mp.prefs.name = w.name || mp.prefs.name;
    mp.prefs.avatar = normAvatar(w.avatar, 0);
    if (w.deck) { mp.prefs.deck = w.deck; }
    if (w.back) { mp.prefs.back = w.back; }
    mp.prefs.sound = w.sound !== false;
    mp.prefs.voice = w.voice !== false;

    dom.titleScreen.className = 'hidden';
    dom.lobbyScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = 'hidden';
    dom.mpGameScreen.className = 'hidden';
    dom.mpResultOverlay.className = 'overlay hidden';
    dom.mpLobbyScreen.className = '';

    dom.mpNameInput.value = mp.prefs.name || '';
    rebuildMpCosmeticPills();
    syncPrefPills();
    refreshMpWalletBadge();

    if (mp.code && mp.token) {
      dom.mpRejoinCode.textContent = mp.code;
      dom.mpRejoinBox.className = 'mp-rejoin-box';
    } else {
      dom.mpRejoinBox.className = 'mp-rejoin-box hidden';
    }

    dom.mpSetupView.className = '';
    dom.mpWaitingView.className = 'hidden';
    stopPolling();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      showError('ตอนนี้เครื่องออฟไลน์อยู่ — โหมดเล่นกับเพื่อนต้องต่อเน็ต ส่วนโหมดเล่นกับบอทเล่นออฟไลน์ได้ 100% ครับ!');
    }
  }

  function closeMpToTitle() {
    mp.active = false;
    stopPolling();
    clearMpFxTimers();
    cancelMpDrag();
    if (typeof window.clearPlayerTurnTitle === 'function') { window.clearPlayerTurnTitle(); }
    dom.mpLobbyScreen.className = 'hidden';
    dom.mpGameScreen.className = 'hidden';
    dom.mpResultOverlay.className = 'overlay hidden';
    dom.titleScreen.className = '';
  }

  function syncNetPill() {
    if (!dom.mpNetPill) { return; }
    var online = (typeof navigator === 'undefined' || navigator.onLine !== false);
    dom.mpNetPill.className = 'mp-net-pill ' + (online ? 'is-online' : 'is-offline');
    dom.mpNetPill.innerHTML = '<span class="mp-net-dot"></span> ' + (online ? 'พร้อมออนไลน์' : 'ออฟไลน์');
  }

  function rebuildMpCosmeticPills() {
    if (typeof window.getOwnedCosmetics !== 'function') { return; }
    var owned = window.getOwnedCosmetics();
    var deckWrap = $('mp-deck-pills');
    var backWrap = $('mp-back-pills');
    var i;
    if (deckWrap && owned.decks && owned.decks.length > 0) {
      deckWrap.innerHTML = '';
      for (i = 0; i < owned.decks.length; i++) {
        (function (it) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'mp-pill' + (it.key === mp.prefs.deck ? ' active' : '');
          b.setAttribute('data-mp-deck', it.key);
          b.textContent = it.name;
          b.onclick = function () {
            mpSfxSelect();
            mp.prefs.deck = it.key;
            saveMpSession();
            syncPrefPills();
          };
          deckWrap.appendChild(b);
        })(owned.decks[i]);
      }
    }
    if (backWrap && owned.backs && owned.backs.length > 0) {
      backWrap.innerHTML = '';
      for (i = 0; i < owned.backs.length; i++) {
        (function (it) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'mp-pill' + (it.key === mp.prefs.back ? ' active' : '');
          b.setAttribute('data-mp-back', it.key);
          b.textContent = it.name;
          b.onclick = function () {
            mpSfxSelect();
            mp.prefs.back = it.key;
            saveMpSession();
            syncPrefPills();
          };
          backWrap.appendChild(b);
        })(owned.backs[i]);
      }
    }
  }

  function syncPrefPills() {
    function markGroup(selector, attr, val) {
      var nodes = document.querySelectorAll(selector);
      var i;
      for (i = 0; i < nodes.length; i++) {
        var v = nodes[i].getAttribute(attr);
        nodes[i].className = 'mp-pill' + (String(v) === String(val) ? ' active' : '');
      }
    }
    markGroup('#mp-deck-pills .mp-pill', 'data-mp-deck', mp.prefs.deck);
    markGroup('#mp-back-pills .mp-pill', 'data-mp-back', mp.prefs.back);
    markGroup('#mp-maxplayers-group .mp-pill', 'data-val', mp.prefs.maxPlayers);
    markGroup('#mp-cash-group .mp-pill', 'data-val', mp.prefs.startingMoney);
    markGroup('#mp-bet-group .mp-pill', 'data-val', mp.prefs.bet);

    if (dom.mpMyAvatar) {
      var ak = normAvatar(mp.prefs.avatar, 0);
      dom.mpMyAvatar.className = 'avatar-medallion av-md av-' + ak;
      dom.mpMyAvatar.textContent = AVATAR_SYMBOLS[ak];
    }
    if (dom.mpPreviewBack) {
      dom.mpPreviewBack.className = 'card mp-mini-preview-card sprite-back back-pos-' + mp.prefs.back;
    }
    if (dom.mpPreviewFace) {
      dom.mpPreviewFace.className = 'card mp-mini-preview-card mp-mini-face sprite-face sprite-' + mp.prefs.deck;
    }
    syncNetPill();
  }

  /* ---------------- FAST ADAPTIVE POLLING (ANTI-LAG: 420ms IN GAME / 550ms IN ROUND_END) ---------------- */
  function getPollIntervalMs() {
    if (!mp.room) { return 750; }
    if (mp.room.status === 'WAITING') { return 900; }
    if (mp.room.phase === 'ROUND_END') { return 550; }
    return 420;
  }

  function scheduleNextPoll() {
    if (!mp.active || !mp.code || !mp.token) { return; }
    if (mp.pollTimer) { window.clearTimeout(mp.pollTimer); }
    mp.pollTimer = window.setTimeout(pollRoomOnce, getPollIntervalMs());
  }

  function startPolling() {
    stopPolling();
    scheduleNextPoll();
  }

  function stopPolling() {
    if (mp.pollTimer) {
      window.clearTimeout(mp.pollTimer);
      mp.pollTimer = null;
    }
    if (mp.botStepTimer) {
      window.clearTimeout(mp.botStepTimer);
      mp.botStepTimer = null;
    }
    mp.pollInFlight = false;
  }

  function scheduleBotStepIfNeeded() {
    if (mp.botStepTimer) {
      window.clearTimeout(mp.botStepTimer);
      mp.botStepTimer = null;
    }
    if (!mp.active || !mp.room || !mp.room.needsBotStep || mp.room.status !== 'PLAYING' || mp.room.phase === 'ROUND_END') {
      return;
    }
    // Snappy bot turns: Host steps at 520ms (non-host backup at 1250ms) so online play feels crisp & smooth!
    var me = mp.room.players && mp.room.players[mp.room.mySeat];
    var delayMs = (me && me.isHost) ? 520 : 1250;
    var expectedVer = mp.room.version;
    mp.botStepTimer = window.setTimeout(function () {
      mp.botStepTimer = null;
      if (!mp.active || !mp.room || !mp.room.needsBotStep || mp.room.version !== expectedVer) { return; }
      apiRequest('POST', './api/rooms', {
        action: 'bot_step',
        code: mp.code,
        token: mp.token
      }, function (err, data) {
        if (!err && data && data.room) {
          applyServerRoom(data.room);
        }
      });
    }, delayMs);
  }

  function pollRoomOnce() {
    if (!mp.active || !mp.code || !mp.token || mp.pollInFlight) { return; }
    mp.pollInFlight = true;
    var url = './api/rooms?code=' + encodeURIComponent(mp.code) +
      '&token=' + encodeURIComponent(mp.token) +
      '&since=' + mp.lastVersion;
    apiRequest('GET', url, null, function (err, data) {
      mp.pollInFlight = false;
      if (!mp.active) { return; }
      if (err) {
        if (err.indexOf('ไม่พบห้อง') !== -1 || err.indexOf('ไม่ได้อยู่ในห้อง') !== -1) {
          stopPolling();
          clearSavedRoom();
          openMpLobby();
          showError(err);
          return;
        }
        scheduleNextPoll();
        return;
      }
      if (data && !data.unchanged && data.room) {
        applyServerRoom(data.room);
      }
      scheduleNextPoll();
    });
  }

  function sendMpAction(action, extra) {
    if (mp.actionBusy || !mp.code || !mp.token) { return; }
    mp.actionBusy = true;
    var body = {
      action: action,
      code: mp.code,
      token: mp.token
    };
    if (extra) {
      var k;
      for (k in extra) {
        if (extra.hasOwnProperty(k)) { body[k] = extra[k]; }
      }
    }
    apiRequest('POST', './api/rooms', body, function (err, data) {
      mp.actionBusy = false;
      if (data && data.room) {
        applyServerRoom(data.room);
      }
      if (err) {
        showToast(err, 'err');
        if (!data || !data.room) {
          mp.optimisticSkipKey = null;
          mp.rc = {};
          if (mp.room && mp.room.status === 'PLAYING') {
            renderMpTable();
            if (mp.room.phase === 'ROUND_END' && mp.room.lastResult) {
              renderMpResult(mp.room.lastResult);
            }
          }
        }
        return;
      }
      if (data && data.left) {
        clearSavedRoom();
        openMpLobby();
        if (data.deleted) {
          showToast('ยุบห้องเรียบร้อย (ไม่มีผู้เล่นเหลืออยู่ในห้องแล้ว)', 'normal');
        }
      }
    });
  }

  /* ---------------- APPLY ROOM STATE & RENDER ---------------- */
  function applyServerRoom(room) {
    var prevRoom = mp.room;
    var isNewRound = (room.status === 'PLAYING' && room.roundNum !== mp.lastRoundRendered);
    mp.room = room;
    mp.lastVersion = room.version;

    // Real-time sync of online winnings / losses directly back into your real local profile wallet (NO debt in online mode!)
    var mePl = (room.players && room.players[room.mySeat]) ? room.players[room.mySeat] : null;
    if (mePl && room.status === 'PLAYING') {
      if (mp.lastSyncedCash !== mePl.cash) {
        mp.lastSyncedCash = mePl.cash;
        if (typeof window.syncOnlineWalletToProfile === 'function') {
          window.syncOnlineWalletToProfile(mePl.cash, undefined, 0);
        }
      }
      mp.lastSyncedWins = mePl.wins || 0;
    } else if (mePl && room.status === 'WAITING') {
      mp.lastSyncedCash = mePl.cash;
      mp.lastSyncedWins = mePl.wins || 0;
    }

    if (room.status === 'WAITING') {
      mp.lastRoundRendered = 0;
      mp.lastResultRoundShown = null;
      mp.resultModalRevealed = false;
      mp.lastTongRoundShown = null;
      mp.lastDisplayedMyCash = null;
      mp.wasMyTurn = false;
      mp.rc = {};
      clearMpFxTimers();
      dom.mpGameScreen.className = 'hidden';
      dom.mpResultOverlay.className = 'overlay hidden';
      dom.mpLobbyScreen.className = '';
      dom.mpSetupView.className = 'hidden';
      dom.mpWaitingView.className = '';
      renderWaitingRoom();
      return;
    }

    // Playing or Round End
    dom.mpLobbyScreen.className = 'hidden';
    dom.mpGameScreen.className = '';
    var pendingTongCelebrate = null;
    if (isNewRound) {
      clearMpFxTimers();
      mp.rc = {};
      mp.wasMyTurn = false;
      mp.optimisticSkipKey = null;
      mp.lastRoundRendered = room.roundNum;
      mp.lastDrawnIdSpoken = null;
      mp.lastPromptKeySpoken = null;
      mp.resultModalRevealed = false;
      syncHandFromServer(room.myHand || [], true);
      var tongRoundKey = String(room.code || '') + '_' + String(room.roundNum || 0);
      if (room.lastTongBonus && room.lastTongBonus.roundNum === room.roundNum && mp.lastTongRoundShown !== tongRoundKey) {
        mp.lastTongRoundShown = tongRoundKey;
        pendingTongCelebrate = room.lastTongBonus;
        if (room.lastTongBonus.winnerSeat === room.mySeat && typeof window.recordOnlineStatEvent === 'function') {
          window.recordOnlineStatEvent({ type: 'tong', key: 'tong_' + tongRoundKey });
        }
      }
    } else {
      syncHandFromServer(room.myHand || [], false);
    }

    // Show live table sticker / emote bubble if a new emote arrived within last 6s!
    if (room.lastEmote && room.lastEmote.id !== mp.lastEmoteIdShown) {
      mp.lastEmoteIdShown = room.lastEmote.id;
      if (Date.now() - (room.lastEmote.ts || 0) < 6000) {
        showMpEmoteBubble(room.lastEmote.name + ': ' + room.lastEmote.text);
        mpSfxSelect();
      }
    }

    // Bright Thai Voice Callout whenever YOU draw a new card!
    if (room.drawnCard && room.drawnOwnerSeat === room.mySeat) {
      var drawKey = String(room.roundNum) + '_' + room.drawnCard.id;
      if (mp.lastDrawnIdSpoken !== drawKey) {
        mp.lastDrawnIdSpoken = drawKey;
        var ck = String(room.drawnCard.rank) + room.drawnCard.suit;
        if (isJoker(room.drawnCard)) {
          playMpVoice(['joker_prefix', ck], 'excited');
        } else if (isDead(room.drawnCard)) {
          playMpVoice(['dead_prefix', ck], 'oops');
        } else {
          playMpVoice([ck], 'cheerful');
        }
      }
    }

    // Voice alert when you get a STEAL_KIN or CAN_THOK prompt! (Keyed by round + phase + card, NOT version, so emotes never replay it!)
    var flNow = getMyTurnFlags();
    if (flNow.canStealKin || flNow.canThok) {
      var pCardId = room.drawnCard ? room.drawnCard.id : (room.leftDiscardTop ? room.leftDiscardTop.id : String(room.deckCount));
      var pKey = String(room.roundNum) + '_' + room.phase + '_' + pCardId;
      if (mp.lastPromptKeySpoken !== pKey) {
        mp.lastPromptKeySpoken = pKey;
        mpSfxAlert();
        if (flNow.canStealKin) {
          playMpVoice(['can_kin'], 'excited');
        } else if (room.winPreview && room.winPreview.isCourtWin) {
          playMpVoice(['court'], 'excited');
        } else if (room.winPreview && room.winPreview.isFlush) {
          playMpVoice(['flush'], 'excited');
        } else {
          playMpVoice(['can_thok'], 'excited');
        }
      }
    }

    renderMpTable();

    // Flash crisp "⭐ ตาคุณแล้ว!" banner + gentle chime + tab title flash whenever turn transitions to YOU!
    var isNowMyTurn = (room.status === 'PLAYING' && (room.phase === 'CHOOSE' && room.turnSeat === room.mySeat || (room.phase === 'STEAL_KIN' && room.kinPromptSeat === room.mySeat)));
    if (isNowMyTurn && !mp.wasMyTurn) {
      showMpTurnBanner();
    } else if (!isNowMyTurn && typeof window.clearPlayerTurnTitle === 'function') {
      window.clearPlayerTurnTitle();
    }
    mp.wasMyTurn = (room.status === 'PLAYING' && room.phase !== 'ROUND_END' && (room.turnSeat === room.mySeat || (room.phase === 'STEAL_KIN' && room.kinPromptSeat === room.mySeat)));

    // Smooth GPU Animations: Deal sequence on New Round, or Card Flight on every action!
    if (isNewRound) {
      playMpDealAnimation(room, function () {
        if (pendingTongCelebrate) {
          var tb = pendingTongCelebrate;
          var isMyTong = (tb.winnerSeat === room.mySeat);
          var tongVoiceKeys = isMyTong
            ? ['tong']
            : (typeof window.getBotEventVoiceKeys === 'function'
              ? window.getBotEventVoiceKeys(tb.winnerName, 'bot_tong')
              : ['opp_prefix', 'bot_tong']);
          var tongVoiceMood = isMyTong ? 'excited' : 'oops';
          if (typeof window.showGrandCelebration === 'function') {
            window.showGrandCelebration({
              theme: 'tong',
              isPlayerWin: isMyTong,
              titleText: (isMyTong ? 'คุณเปิดได้ ' : (tb.winnerName + ' เปิดได้ ')) + tb.label + '!',
              subText: 'รับโบนัสตอง 3 เท่าจากทุกคนทันทีแล้วเล่นตานี้ต่อ!',
              payoutText: (isMyTong ? 'รับโบนัส +' : (tb.winnerName + ' รับ +')) + tb.totalWon + ' ฿',
              btnText: 'รับทราบ',
              voiceKeys: tongVoiceKeys,
              voiceMood: tongVoiceMood,
              cards: tb.cards || []
            });
          } else {
            showToast('\uD83D\uDC51 โบนัสตอง! ' + tb.winnerName + ' ได้ ' + tb.label + ' (+' + tb.totalWon + ' ฿)', 'ok');
            playMpVoice(tongVoiceKeys, tongVoiceMood);
          }
        }
      });
    } else {
      animateMpTransition(prevRoom, room);
    }

    if (room.phase === 'ROUND_END' && room.lastResult) {
      var lr = room.lastResult;
      renderMpResult(lr);
      // Key strictly by room code + roundNum (NOT room.version!) so clicking Ready / leaving / stickers NEVER replays money flight, celebration, or voice!
      var roundResultKey = String(room.code || '') + '_' + String(room.roundNum || 0);
      if (mp.lastResultRoundShown !== roundResultKey) {
        mp.lastResultRoundShown = roundResultKey;
        mp.resultModalRevealed = false;
        if (typeof window.recordOnlineStatEvent === 'function') {
          if (lr.type === 'draw') {
            window.recordOnlineStatEvent({ type: 'draw', key: 'res_' + roundResultKey });
          } else if (lr.winnerSeat === room.mySeat) {
            window.recordOnlineStatEvent({
              type: 'win',
              winType: lr.winType,
              isFlush: !!lr.isFlush,
              isCourtWin: !!lr.isCourtWin,
              key: 'res_' + roundResultKey
            });
          } else {
            window.recordOnlineStatEvent({ type: 'loss', key: 'res_' + roundResultKey });
          }
        }
        var openSummaryNow = function () {
          // Guard: if next round already started before timer fired, do nothing
          if (!mp.active || !mp.room || mp.room.phase !== 'ROUND_END') { return; }
          if (lr.type === 'draw') {
            playMpVoice(['draw'], 'oops');
            mp.resultModalRevealed = true;
            dom.mpResultOverlay.className = 'overlay';
            return;
          }
          var iWon = (lr.winnerSeat === room.mySeat);
          if (iWon) { mpSfxWin(); }
          if ((lr.isCourtWin || lr.isFlush) && typeof window.showGrandCelebration === 'function') {
            var winHandObj = null;
            var wi;
            for (wi = 0; wi < (lr.hands || []).length; wi++) {
              if (lr.hands[wi].seat === lr.winnerSeat) { winHandObj = lr.hands[wi]; break; }
            }
            var grandSuffix = lr.isCourtWin ? 'bot_court' : 'bot_flush';
            var mpGrandVoiceKeys = iWon
              ? [lr.isCourtWin ? 'court' : 'flush']
              : (typeof window.getBotEventVoiceKeys === 'function'
                ? window.getBotEventVoiceKeys(lr.winnerName, grandSuffix)
                : ['opp_prefix', grandSuffix]);
            window.showGrandCelebration({
              theme: lr.isCourtWin ? 'court' : 'flush',
              isPlayerWin: iWon,
              crownText: lr.isCourtWin ? '\uD83D\uDD25 ไพ่ขอบล้วน 5 เท่า! \uD83D\uDD25' : '\uD83D\uDC8E ดอกล้วนทั้งมือ 4 เท่า! \uD83D\uDC8E',
              titleText: (iWon ? 'คุณ' : lr.winnerName) + ' น็อค ' + (lr.isCourtWin ? 'ไพ่ขอบ 5 เท่า!' : 'ดอกล้วน 4 เท่า!'),
              subText: lr.winLabel || '',
              payoutText: (iWon ? 'รับเงินรางวัล +' : (lr.winnerName + ' รับ +')) + lr.totalWon + ' ฿',
              btnText: 'ดูสรุปผล \u2192',
              voiceKeys: mpGrandVoiceKeys,
              voiceMood: iWon ? 'excited' : 'oops',
              cards: winHandObj ? winHandObj.hand.slice(0, 6) : []
            }, function () {
              mp.resultModalRevealed = true;
              if (mp.active && mp.room && mp.room.phase === 'ROUND_END') {
                dom.mpResultOverlay.className = 'overlay';
              }
            });
          } else {
            if (lr.winType === 'thok') { playMpVoice([iWon ? 'win_thok' : 'bot_thok'], iWon ? 'excited' : 'oops'); }
            else { playMpVoice([iWon ? 'win_kin' : 'bot_kin'], iWon ? 'excited' : 'oops'); }
            mp.resultModalRevealed = true;
            dom.mpResultOverlay.className = 'overlay';
          }
        };

        // Fly physical Thai banknotes/coins across the table before revealing Result Modal!
        if (lr.type === 'win' && lr.totalWon > 0 && dom.mpMoneyPile) {
          var myMatRect = getStageRect(dom.mpMoneyPile);
          if (lr.winnerSeat === room.mySeat) {
            var opSeats = [];
            var os;
            for (os = 0; os < room.players.length; os++) {
              if (os !== room.mySeat) { opSeats.push(os); }
            }
            var eachAmt = Math.max(1, Math.round(lr.totalWon / Math.max(1, opSeats.length)));
            for (os = 0; os < opSeats.length; os++) {
              (function (seatIdx, isLast) {
                mpSchedule(function () {
                  mpFlyMoneyRects(getMpOppRect(seatIdx), myMatRect, eachAmt, isLast, isLast ? function () { mpSchedule(openSummaryNow, 260); } : null);
                }, os * 90);
              })(opSeats[os], os === opSeats.length - 1);
            }
          } else {
            var myPayAmt = Math.max(1, Math.round(lr.totalWon / Math.max(1, room.players.length - 1)));
            mpFlyMoneyRects(myMatRect, getMpOppRect(lr.winnerSeat), myPayAmt, false, function () {
              mpSchedule(openSummaryNow, 260);
            });
          }
        } else {
          mpSchedule(openSummaryNow, 380);
        }
      } else if (mp.resultModalRevealed) {
        dom.mpResultOverlay.className = 'overlay';
      }
    } else {
      mp.resultModalRevealed = false;
      dom.mpResultOverlay.className = 'overlay hidden';
    }
    scheduleBotStepIfNeeded();
  }

  function showMpTurnBanner() {
    if (typeof window.notifyPlayerTurn === 'function') {
      window.notifyPlayerTurn('online');
    } else {
      mpPlayTone(587.33, 0.08, 'sine', 0.1, 0);
      mpPlayTone(880, 0.12, 'triangle', 0.11, 0.07);
    }
    if (!dom.mpTurnBanner) { return; }
    dom.mpTurnBanner.className = 'mp-turn-banner hidden';
    var _f = dom.mpTurnBanner.offsetWidth;
    void _f;
    dom.mpTurnBanner.className = 'mp-turn-banner';
    mpSchedule(function () {
      if (dom.mpTurnBanner) { dom.mpTurnBanner.className = 'mp-turn-banner hidden'; }
    }, 1580);
  }

  function showMpEmoteBubble(text) {
    if (!dom.mpEmoteToast) { return; }
    if (emoteTimer) { window.clearTimeout(emoteTimer); }
    dom.mpEmoteToast.textContent = text;
    dom.mpEmoteToast.className = 'mp-emote-toast';
    emoteTimer = window.setTimeout(function () {
      dom.mpEmoteToast.className = 'mp-emote-toast hidden';
      emoteTimer = null;
    }, 3200);
  }

  function renderWaitingRoom() {
    var r = mp.room;
    var rate = BET_RATES[r.settings.bet] || BET_RATES.low;
    dom.mpWaitCode.textContent = r.code;
    dom.mpWaitMeta.textContent = 'ใช้เงินจริง • ไม่มีกู้หนี้ (หมดตัวโดนดีดออก) • ' + rate.label + ' • สูงสุด ' + r.maxPlayers + ' คน';

    var me = r.players[r.mySeat];
    var amHost = !!(me && me.isHost);

    dom.mpWaitSeats.innerHTML = '';
    var i;
    for (i = 0; i < r.maxPlayers; i++) {
      var pl = r.players[i];
      var card = document.createElement('div');
      var cls = 'mp-seat-card';
      if (pl) {
        cls += ' filled';
        if (pl.seat === r.mySeat) { cls += ' is-me'; }
      } else {
        cls += ' is-empty';
      }
      card.className = cls;

      if (pl && pl.isBot && amHost) {
        (function (bSeat) {
          var kickBtn = document.createElement('button');
          kickBtn.type = 'button';
          kickBtn.className = 'mp-seat-kick-bot';
          kickBtn.textContent = '\u2715 ลบ';
          kickBtn.onclick = function () {
            mpSfxSelect();
            sendMpAction('remove_bot', { botSeat: bSeat });
          };
          card.appendChild(kickBtn);
        })(pl.seat);
      }

      var num = document.createElement('div');
      num.className = 'mp-seat-num';
      num.textContent = 'ที่นั่ง ' + (i + 1);
      card.appendChild(num);

      if (pl) {
        card.appendChild(makeAvatarEl(pl.avatar, 'av-lg'));
      } else {
        var empCir = document.createElement('div');
        empCir.className = 'mp-seat-empty-circle';
        empCir.textContent = '+';
        card.appendChild(empCir);
      }

      var nm = document.createElement('div');
      nm.className = 'mp-seat-name';
      nm.textContent = pl ? pl.name : 'รอเพื่อนเข้าโต๊ะ...';
      card.appendChild(nm);

      if (pl) {
        var cs = document.createElement('div');
        cs.className = 'mp-seat-cash';
        cs.textContent = '\uD83D\uDCB0 ' + pl.cash + ' ฿';
        card.appendChild(cs);
      }

      var tag = document.createElement('div');
      tag.className = 'mp-seat-tag';
      if (pl) {
        tag.textContent = pl.isHost
          ? '\uD83D\uDC51 เจ้ามือ'
          : (pl.isBot ? '\uD83E\uDD16 บอท' : (pl.seat === r.mySeat ? '\u2713 คุณ' : '\u2713 พร้อมเล่น'));
      } else {
        tag.textContent = 'ว่าง';
      }
      card.appendChild(tag);
      dom.mpWaitSeats.appendChild(card);
    }

    if (dom.mpBtnAddBot) {
      if (amHost && r.players.length < r.maxPlayers) {
        dom.mpBtnAddBot.className = 'btn btn-secondary';
        dom.mpBtnAddBot.textContent = '+ เพิ่มบอท (' + r.players.length + '/' + r.maxPlayers + ')';
      } else {
        dom.mpBtnAddBot.className = 'btn btn-secondary hidden';
      }
    }

    var canStart = (amHost && r.players.length >= 2);
    if (canStart) {
      dom.mpBtnStartMatch.textContent = '\uD83C\uDCCF แจกไพ่เริ่มวง! (' + r.players.length + ' คน)';
      dom.mpBtnStartMatch.className = 'btn btn-gold btn-xl pulse-btn';
      dom.mpWaitHint.textContent = 'พร้อมเริ่มวงไพ่แล้ว (วนทวนเข็มนาฬิกา)';
    } else {
      dom.mpBtnStartMatch.className = 'btn btn-gold btn-xl hidden';
      if (r.players.length < 2) {
        dom.mpWaitHint.textContent = amHost
          ? 'รอเพื่อนเข้าห้อง หรือกด "+ เพิ่มบอท" เพื่อเริ่มเลย!'
          : ('รอเพื่อนเข้าห้องอย่างน้อย 2 คน (' + r.players.length + '/' + r.maxPlayers + ')...');
      } else {
        dom.mpWaitHint.textContent = 'ครบ ' + r.players.length + ' คนแล้ว — รอเจ้ามือกดเริ่มแจกไพ่...';
      }
    }
  }

  function getMyTurnFlags() {
    var r = mp.room;
    if (!r) { return {}; }
    var isMyTurn = (r.turnSeat === r.mySeat);
    var leftIsOtherJoker = (r.leftDiscardTop && isJoker(r.leftDiscardTop));
    var canPickLeft = (isMyTurn && r.phase === 'CHOOSE' && r.leftDiscardCount > 0 && !leftIsOtherJoker);
    var canDraw = (isMyTurn && r.phase === 'CHOOSE' && r.deckCount > 0);
    var canThok = (isMyTurn && r.phase === 'CAN_THOK');
    var canKinPick = (isMyTurn && r.phase === 'CAN_KNOCK_PICK');
    var canStealKin = (r.phase === 'STEAL_KIN' && r.kinPromptSeat === r.mySeat);
    var canDecideDrawn = (isMyTurn && r.phase === 'DECIDE_DRAWN' && !!r.drawnCard);
    var canDiscardHand = (isMyTurn && (r.phase === 'DISCARD' || r.phase === 'CAN_KNOCK_PICK' || (r.phase === 'CAN_THOK' && !r.drawnCard)));
    return {
      isMyTurn: isMyTurn,
      canPickLeft: canPickLeft,
      canDraw: canDraw,
      canThok: canThok,
      canKinPick: canKinPick,
      canStealKin: canStealKin,
      canDecideDrawn: canDecideDrawn,
      canDiscardHand: canDiscardHand
    };
  }

  function renderMpTable() {
    var r = mp.room;
    if (!r) { return; }
    var me = r.players[r.mySeat];
    var leftPl = r.players[r.leftSeat];
    var f = getMyTurnFlags();
    var rate = BET_RATES[r.settings.bet] || BET_RATES.low;

    // 1. HUD
    dom.mpHudCode.textContent = r.code;
    dom.mpHudMyName.textContent = me ? me.name : 'คุณ';
    dom.mpHudMyCash.textContent = String(me ? me.cash : 0);
    dom.mpHudWealthIcon.src = getWealthIcon(me ? (me.cash - me.debt) : 0);
    // Online mode has ZERO loans/debt — always hide debt tags!
    var curCash = me ? me.cash : 0;
    dom.mpHudMyDebt.className = 'hud-debt-tag hidden';
    dom.mpDebtBanner.className = 'debt-banner hidden';
    if (mp.lastDisplayedMyCash !== null && mp.lastDisplayedMyCash !== curCash) {
      animateMpCashRoll(dom.mpHudMyCash, mp.lastDisplayedMyCash, curCash, '');
      animateMpCashRoll(dom.mpMatAmount, mp.lastDisplayedMyCash, curCash, ' ฿');
    } else {
      dom.mpHudMyCash.textContent = String(curCash);
      dom.mpMatAmount.textContent = curCash + ' ฿';
    }
    mp.lastDisplayedMyCash = curCash;
    var cashKey = String(curCash);
    if (mp.rc.cash !== cashKey) {
      mp.rc.cash = cashKey;
      renderMyCashMat(curCash, 0);
    }

    dom.mpHudRound.textContent = String(r.roundNum);
    dom.mpHudJoker.textContent = r.jokerRank !== null ? RANK_LABELS[r.jokerRank] : '-';
    dom.mpHudDead.textContent = r.deadRank !== null ? RANK_LABELS[r.deadRank] : 'ไม่มี';
    dom.mpHudDeck.textContent = String(r.deckCount);

    if (dom.mpBtnVoice) {
      dom.mpBtnVoice.className = 'hud-btn ' + (mp.prefs.voice ? 'is-audio-on' : 'is-audio-off');
      dom.mpBtnVoice.textContent = mp.prefs.voice ? '\uD83C\uDF99\uFE0F พากย์: เปิด' : '\uD83D\uDD15 พากย์: ปิด';
    }
    // Rule #1: Lock Exit button visually until round finishes!
    if (dom.mpBtnExit) {
      var canLeave = (r.status === 'WAITING' || r.phase === 'ROUND_END');
      dom.mpBtnExit.textContent = canLeave ? 'ออกห้อง' : '\uD83D\uDD12 จบตาก่อนออก';
      dom.mpBtnExit.className = 'hud-btn ' + (canLeave ? 'hud-btn-warn' : 'is-locked-exit');
    }
    if (dom.mpPlayerArea) {
      var myTurnGlow = (f.isMyTurn && r.phase !== 'ROUND_END');
      dom.mpPlayerArea.className = myTurnGlow ? 'is-my-turn' : '';
    }

    // 2. Opponents in counter-clockwise visual order (with Avatar Medallion + Inline Mini Discard Pile!)
    dom.mpOpponentsArea.innerHTML = '';
    var n = r.players.length;
    var step;
    for (step = n - 1; step >= 1; step--) {
      var oSeat = (r.mySeat + step) % n;
      var opp = r.players[oSeat];
      var isLeftmost = (oSeat === r.leftSeat);
      var panel = document.createElement('div');
      var pCls = 'mp-opp-panel' + (isLeftmost ? ' is-leftmost' : '');
      if (r.turnSeat === oSeat && r.phase !== 'ROUND_END') { pCls += ' active-turn'; }
      if (r.kinPromptSeat === oSeat) { pCls += ' kin-alert'; }
      panel.className = pCls;
      panel.setAttribute('data-seat', String(oSeat));

      var mainCol = document.createElement('div');
      mainCol.className = 'mp-opp-main';

      var hdr = document.createElement('div');
      hdr.className = 'mp-opp-header';
      hdr.appendChild(makeAvatarEl(opp.avatar, 'av-xs'));

      var cashEl = document.createElement('span');
      cashEl.className = 'mp-opp-cash';
      cashEl.textContent = opp.cash + ' ฿';
      if (opp.debt > 0) {
        var dt = document.createElement('span');
        dt.className = 'mp-opp-debt';
        dt.textContent = '(หนี้ ' + opp.debt + ')';
        cashEl.appendChild(dt);
      }
      hdr.appendChild(cashEl);

      var nmEl = document.createElement('span');
      nmEl.className = 'mp-opp-name';
      nmEl.textContent = opp.name + (isLeftmost ? ' (ซ้าย)' : '');
      hdr.appendChild(nmEl);
      mainCol.appendChild(hdr);

      var mid = document.createElement('div');
      mid.className = 'mp-opp-mid';
      var cardsRow = document.createElement('div');
      cardsRow.className = 'mp-opp-cards';
      var c;
      for (c = 0; c < opp.cardCount; c++) {
        var mb = document.createElement('div');
        mb.className = 'mp-mini-back sprite-back back-pos-' + mp.prefs.back;
        cardsRow.appendChild(mb);
      }
      mid.appendChild(cardsRow);

      var bdg = document.createElement('span');
      var hasSpeech = !!(opp.speech);
      bdg.className = 'mp-opp-speech' + (hasSpeech && opp.speech.indexOf('\uD83D') !== -1 ? ' is-emote' : '');
      if (r.kinPromptSeat === oSeat) {
        bdg.textContent = '\uD83D\uDD25 ลุ้นกิน!';
      } else if (hasSpeech) {
        bdg.textContent = opp.speech;
      } else if (r.turnSeat === oSeat && r.phase !== 'ROUND_END') {
        bdg.textContent = 'กำลังเล่น...';
      } else {
        bdg.textContent = 'ชนะ ' + opp.wins + ' ตา';
      }
      mid.appendChild(bdg);
      mainCol.appendChild(mid);
      panel.appendChild(mainCol);

      // Show inline mini discard pile on non-leftmost opponents (leftmost uses the big Left Discard Pile!)
      if (!isLeftmost) {
        var discCol = document.createElement('div');
        discCol.className = 'solo-bot-discard-col';
        var discLbl = document.createElement('div');
        discLbl.className = 'solo-bot-discard-label';
        discLbl.textContent = opp.discardCount > 0 ? ('ทิ้ง (' + opp.discardCount + ')') : 'ทิ้ง';
        discCol.appendChild(discLbl);
        var discSlot = document.createElement('div');
        discSlot.className = 'solo-bot-discard-slot' + (opp.discardTop ? ' has-card' : '');
        if (opp.discardTop) {
          var miniFace = document.createElement('div');
          var dExtra = (isJoker(opp.discardTop) ? ' is-joker' : '') + (isDead(opp.discardTop) ? ' is-dead' : '');
          miniFace.className = 'card sprite-face sprite-' + mp.prefs.deck + ' card-mini-discard' + dExtra;
          miniFace.style.backgroundPosition = getFaceSpritePos(opp.discardTop);
          discSlot.appendChild(miniFace);
        } else {
          var emp = document.createElement('span');
          emp.className = 'solo-bot-discard-empty';
          emp.textContent = 'ว่าง';
          discSlot.appendChild(emp);
        }
        discCol.appendChild(discSlot);
        panel.appendChild(discCol);
      }

      dom.mpOpponentsArea.appendChild(panel);
    }

    // 3. Center Table (Smart Diff Render Cache -> ZERO DOM flicker!)
    dom.mpLeftTitle.textContent = 'กองทิ้ง ' + (leftPl ? leftPl.name : 'เพื่อน') + ' (ซ้าย)';
    var leftKey = (r.leftDiscardTop ? r.leftDiscardTop.id : 'empty') + '_' + (f.canPickLeft ? '1' : '0') + '_' + mp.prefs.deck;
    if (mp.rc.left !== leftKey) {
      mp.rc.left = leftKey;
      dom.mpLeftDiscardSlot.innerHTML = '';
      if (r.leftDiscardTop) {
        var leftEl = createCardEl(r.leftDiscardTop, { size: 'md' });
        if (f.canPickLeft) {
          leftEl.className += ' draggable';
          attachMpExternalCardDrag(leftEl, r.leftDiscardTop, 'left_discard');
        }
        dom.mpLeftDiscardSlot.appendChild(leftEl);
      } else {
        dom.mpLeftDiscardSlot.innerHTML = '<div class="empty-slot-label">ยังไม่มีไพ่ทิ้ง</div>';
      }
    }
    dom.mpLeftCount.textContent = r.leftDiscardCount + ' ใบ';
    dom.mpLeftZone.className = 'table-zone' + (f.canPickLeft ? ' can-pick' : '');
    dom.mpLeftDiscardSlot.className = 'pile-slot' + (f.canPickLeft ? ' glow-action' : '');
    dom.mpLeftHint.textContent = 'แตะหรือลากเก็บลงมือ';
    dom.mpLeftHint.className = 'zone-hint' + (f.canPickLeft ? '' : ' hidden');

    // Draw Pile (Smart Diff)
    var drawKey = (r.deckCount > 1 ? 'stack' : (r.deckCount === 1 ? 'one' : 'empty')) + '_' + mp.prefs.back;
    if (mp.rc.draw !== drawKey) {
      mp.rc.draw = drawKey;
      dom.mpDrawSlot.innerHTML = '';
      if (r.deckCount > 0) {
        if (r.deckCount > 1) {
          var bg = document.createElement('div');
          bg.className = 'deck-stack-bg';
          dom.mpDrawSlot.appendChild(bg);
        }
        dom.mpDrawSlot.appendChild(createCardEl(null, { size: 'md', faceDown: true }));
      } else {
        dom.mpDrawSlot.innerHTML = '<div class="empty-slot-label">หมดกอง</div>';
      }
    }
    dom.mpDrawCount.textContent = r.deckCount + ' ใบ';
    dom.mpDrawSlot.className = 'pile-slot' + (f.canDraw ? ' glow-draw' : '');
    dom.mpDrawHint.className = 'zone-hint' + (f.canDraw ? '' : ' hidden');

    // 1-Card-Away Tension Badge on Online Table
    if (dom.mpTensionBadge && dom.mpCenterZone) {
      var tInfo = null;
      if (f.canDraw && mp.handOrder.length === 5) {
        var hasDead = false, jCnt = 0, cCnt = 0, sCnt = { S: 0, H: 0, D: 0, C: 0 };
        var minCR = (n >= 4) ? 10 : 11;
        var ti;
        for (ti = 0; ti < 5; ti++) {
          if (isDead(mp.handOrder[ti])) { hasDead = true; break; }
          if (isJoker(mp.handOrder[ti])) { jCnt++; cCnt++; }
          else {
            if (mp.handOrder[ti].rank >= minCR) { cCnt++; }
            sCnt[mp.handOrder[ti].suit] = (sCnt[mp.handOrder[ti].suit] || 0) + 1;
          }
        }
        if (!hasDead) {
          var maxS = Math.max(sCnt.S, sCnt.H, sCnt.D, sCnt.C) + jCnt;
          if (cCnt >= 5) { tInfo = { label: '\uD83D\uDD25 รอไพ่ขอบ 5 เท่า! อีกใบเดียว', jp: true }; }
          else if (maxS >= 5) { tInfo = { label: '\uD83D\uDC8E รอดอกล้วน 4 เท่า! อีกใบเดียว', jp: true }; }
          else if (findBestPartialPairs(mp.handOrder).length >= 2) { tInfo = { label: '\uD83D\uDD25 ลุ้นน็อค! อีกใบเดียว', jp: false }; }
        }
      }
      if (tInfo) {
        dom.mpTensionBadge.textContent = tInfo.label;
        dom.mpTensionBadge.className = 'tension-badge' + (tInfo.jp ? ' is-jackpot-wait' : '');
        dom.mpCenterZone.className = 'table-zone center-zone is-tension';
      } else {
        dom.mpTensionBadge.className = 'tension-badge hidden';
        dom.mpCenterZone.className = 'table-zone center-zone';
      }
    }

    // Joker (Smart Diff)
    var jokerKey = (r.jokerCard ? r.jokerCard.id : 'none') + '_' + mp.prefs.deck;
    if (mp.rc.joker !== jokerKey) {
      mp.rc.joker = jokerKey;
      dom.mpJokerSlot.innerHTML = '';
      if (r.jokerCard) {
        dom.mpJokerSlot.appendChild(createCardEl(r.jokerCard, { size: 'md', forceJokerHighlight: true, hideBadges: true }));
      }
    }
    if (r.deadRank !== null) {
      dom.mpDeadNote.textContent = 'ไพ่ขี้: เลข ' + RANK_LABELS[r.deadRank] + ' (ห้ามคู่)';
      dom.mpDeadNote.className = 'dead-note';
    } else {
      dom.mpDeadNote.textContent = 'ตานี้ไม่มีไพ่ขี้';
      dom.mpDeadNote.className = 'dead-note no-dead';
    }

    // Drawn Spotlight (Smart Diff)
    var isPop = (f.canDecideDrawn || f.canThok || f.canStealKin);
    var canDragDrawn = (f.canDecideDrawn || f.canThok) && !!r.drawnCard;
    var drawnKey = (r.drawnCard ? r.drawnCard.id : 'none') + '_' + (canDragDrawn ? 'd' : (f.canStealKin ? 'k' : 'v')) + '_' + mp.prefs.deck;
    if (r.drawnCard) {
      dom.mpDrawnSpotlight.className = 'center-pile-col';
      dom.mpDrawnSlot.className = 'pile-slot spotlight-slot' + (isPop ? ' spotlight-pop' : '');
      if (mp.rc.drawn !== drawnKey) {
        mp.rc.drawn = drawnKey;
        dom.mpDrawnSlot.innerHTML = '';
        var dEl = createCardEl(r.drawnCard, { size: 'md' });
        if (canDragDrawn) {
          dEl.className += ' draggable';
          attachMpExternalCardDrag(dEl, r.drawnCard, 'drawn');
        } else if (f.canStealKin) {
          dEl.style.cursor = 'pointer';
          dEl.onclick = function () { sendMpAction('knock_kin'); };
        }
        dom.mpDrawnSlot.appendChild(dEl);
      }
      var owner = r.players[r.drawnOwnerSeat];
      dom.mpDrawnTitle.textContent = (r.drawnOwnerSeat === r.mySeat) ? 'คุณจั่วได้ใบนี้' : ((owner ? owner.name : 'เพื่อน') + ' เปิดไพ่จั่ว');
      if (f.canThok) {
        dom.mpDrawnSub.textContent = 'น็อคชนะแล้ว! แตะ/ลาก หรือกด "ถก!"';
      } else if (f.canStealKin) {
        dom.mpDrawnSub.textContent = 'แตะใบนี้หรือกด "กิน!" เลย!';
      } else if (f.canDecideDrawn) {
        dom.mpDrawnSub.textContent = 'ลากเก็บ/ทิ้ง หรือกดปุ่ม';
      } else {
        dom.mpDrawnSub.textContent = 'เปิดให้เห็นทุกคน';
      }
    } else {
      dom.mpDrawnSpotlight.className = 'center-pile-col';
      dom.mpDrawnSlot.className = 'pile-slot spotlight-slot is-empty';
      if (mp.rc.drawn !== 'none') {
        mp.rc.drawn = 'none';
        dom.mpDrawnSlot.innerHTML = '<div class="empty-slot-label">รอเปิดจั่ว</div>';
      }
      dom.mpDrawnTitle.textContent = 'ช่องเปิดจั่ว';
      dom.mpDrawnSub.textContent = '\u00A0';
    }

    // Right Discard Pile (Own — Smart Diff)
    var rightKey = (r.myDiscardTop ? r.myDiscardTop.id : 'empty') + '_' + mp.prefs.deck;
    if (mp.rc.right !== rightKey) {
      mp.rc.right = rightKey;
      dom.mpRightDiscardSlot.innerHTML = '';
      if (r.myDiscardTop) {
        dom.mpRightDiscardSlot.appendChild(createCardEl(r.myDiscardTop, { size: 'md', hideBadges: true }));
      } else {
        dom.mpRightDiscardSlot.innerHTML = '<div class="empty-slot-label">ลากหรือแตะทิ้งฝั่งนี้</div>';
      }
    }
    dom.mpRightCount.textContent = r.myDiscardCount + ' ใบ';
    var canDiscardNow = (f.canDiscardHand && !!mp.selectedCardId) || f.canDecideDrawn;
    dom.mpRightZone.className = 'table-zone' + (canDiscardNow ? ' can-discard' : (f.canDiscardHand ? ' discard-ready' : ''));
    dom.mpRightDiscardSlot.className = 'pile-slot' + (canDiscardNow ? ' glow-action' : '');
    dom.mpRightHint.className = 'zone-hint' + ((canDiscardNow || f.canDiscardHand) ? '' : ' hidden');
    if (f.canDecideDrawn) {
      dom.mpRightHint.textContent = 'แตะเพื่อทิ้งใบที่จั่ว';
    } else if (f.canDiscardHand && mp.selectedCardId) {
      dom.mpRightHint.textContent = 'แตะเพื่อทิ้งไพ่ที่เลือก';
    } else if (f.canDiscardHand) {
      dom.mpRightHint.textContent = 'แตะหรือลากไพ่มาทิ้งที่นี่';
    }

    // 4. Status & Action Buttons
    var wp = r.winPreview || null;
    var isWinPrompt = (f.canThok || f.canStealKin);
    var showThokDrawnPass = (f.canThok && !!r.drawnCard);
    var showKeepDiscard = (f.canDecideDrawn || showThokDrawnPass);
    var showPassBtn = (f.canStealKin || (f.canThok && !r.drawnCard));

    var thokPayout = wp ? wp.payout : (rate.thok * Math.max(1, n - 1));
    var kinPayout = wp ? wp.payout : (rate.kin * Math.max(1, n - 1));
    var thokPrefix = (wp && wp.isCourtWin) ? 'ถก! ไพ่ขอบ (+' : ((wp && wp.isFlush) ? 'ถก! ดอกล้วน (+' : 'ถก! (+');
    var kinPrefix = (wp && wp.isCourtWin) ? 'กิน! ไพ่ขอบ (+' : ((wp && wp.isFlush) ? 'กิน! ดอกล้วน (+' : 'กิน! (+');

    var statusText = r.lastAction || '';
    if (f.canThok) {
      var warnTail = r.hasWaitingStealer ? ' (ระวัง! มีเพื่อนรอกินถ้าคุณผ่าน)' : '';
      statusText = 'ไพ่น็อคแล้ว! กด "' + thokPrefix + thokPayout + ' ฿)" หรือกดเก็บ/ทิ้งเพื่อผ่านลุ้นต่อ' + warnTail;
    } else if (f.canStealKin) {
      statusText = 'ไพ่ที่เปิดจั่วทำให้คุณชนะ! กด "' + kinPrefix + kinPayout + ' ฿)" หรือ "ผ่าน" ได้เลย!';
    } else if (f.canDecideDrawn) {
      statusText = 'คุณเปิดจั่วได้ ' + cardText(r.drawnCard) + ' — เลือก "เก็บเข้ามือ" หรือ "ทิ้งเลย"';
    } else if (f.canDiscardHand) {
      statusText = r.pickedCardId
        ? 'ตาคุณ: เลือกทิ้ง 1 ใบ (ห้ามทิ้งใบที่เพิ่งเก็บจากกองซ้าย)'
        : 'ตาคุณ: แตะหรือลากไพ่ 1 ใบไปทิ้งลงกองขวา';
    } else if (f.canPickLeft) {
      statusText = 'ตาคุณ: แตะ "กองจั่วกลาง" หรือลาก "กองทิ้งซ้าย"';
    } else if (f.canDraw) {
      statusText = 'ตาคุณ: แตะ "กองจั่วกลาง" เพื่อเปิดไพ่';
    }
    dom.mpStatusBanner.textContent = statusText;
    dom.mpStatusBanner.className = isWinPrompt ? 'status-banner alert-win' : 'status-banner';

    dom.mpBtnThok.textContent = thokPrefix + thokPayout + ' ฿)';
    dom.mpBtnKin.textContent = kinPrefix + kinPayout + ' ฿)';
    dom.mpBtnPass.textContent = (f.canThok && !r.drawnCard) ? 'ผ่าน (ทิ้งเล่นต่อ)' : 'ผ่าน (ลุ้นต่อ)';
    dom.mpBtnThok.className = 'btn btn-gold pulse-btn' + (f.canThok ? '' : ' hidden');
    dom.mpBtnKin.className = 'btn btn-emerald pulse-btn' + (f.canStealKin ? '' : ' hidden');
    dom.mpBtnPass.className = 'btn btn-secondary' + (showPassBtn ? '' : ' hidden');
    dom.mpBtnKeep.className = 'btn ' + (showThokDrawnPass ? 'btn-secondary' : 'btn-emerald') + (showKeepDiscard ? '' : ' hidden');
    dom.mpBtnDiscardDrawn.className = 'btn btn-danger' + (showKeepDiscard ? '' : ' hidden');
    if (showKeepDiscard && r.drawnCard) {
      if (showThokDrawnPass) {
        dom.mpBtnKeep.textContent = 'เก็บเล่นต่อ';
        dom.mpBtnDiscardDrawn.textContent = 'ผ่าน / ทิ้ง';
      } else {
        dom.mpBtnKeep.textContent = 'เก็บ ' + cardText(r.drawnCard);
        dom.mpBtnDiscardDrawn.textContent = 'ทิ้ง ' + cardText(r.drawnCard);
      }
    }

    var showDiscSel = (f.canDiscardHand && !!mp.selectedCardId && !isWinPrompt);
    var isPickedLocked = (showDiscSel && r.pickedCardId && mp.selectedCardId === r.pickedCardId);
    dom.mpBtnDiscardSel.className = 'btn ' + (isPickedLocked ? 'btn-secondary btn-ko-locked' : 'btn-danger') + (showDiscSel ? '' : ' hidden');
    if (showDiscSel) {
      var selCard = getHandCardById(mp.selectedCardId);
      if (selCard) {
        dom.mpBtnDiscardSel.textContent = isPickedLocked ? 'ห้ามทิ้งใบที่เพิ่งเก็บ' : ('ทิ้ง ' + cardText(selCard));
      }
    }
    dom.mpBtnSort.className = 'btn btn-subtle' + (!isWinPrompt ? '' : ' hidden');

    // 5. Player Hand (V-shaped manual pairs + drag)
    renderMpHand();
  }

  function renderMpHand() {
    cancelMpDrag();
    dom.mpPlayerHand.innerHTML = '';
    sanitizeManualPairs();
    var f = getMyTurnFlags();
    var canSelect = !!f.canDiscardHand;
    var canDrag = (mp.room && mp.room.phase !== 'ROUND_END' && mp.handOrder.length > 0);

    function buildCard(cardIndex, pairIdx) {
      var card = mp.handOrder[cardIndex];
      var barClass = (pairIdx !== -1) ? ('pair-bar-' + (pairIdx % 3)) : '';
      var el = createCardEl(card, {
        selectable: canSelect,
        selected: (card.id === mp.selectedCardId),
        newlyAdded: (card.id === mp.newlyAddedId && card.id !== mp.selectedCardId),
        pairBarClass: barClass
      });
      if (canDrag) {
        el.className += ' draggable';
        attachMpCardDrag(el, card.id);
      }
      return el;
    }

    var rendered = {};
    var idx;
    for (idx = 0; idx < mp.handOrder.length; idx++) {
      var card = mp.handOrder[idx];
      if (rendered[card.id]) { continue; }
      var pIdx = findPairIdx(card.id);
      if (pIdx !== -1) {
        var partnerId = getPartnerId(card.id);
        var partnerIdx = getHandIndexById(partnerId);
        if (partnerIdx !== -1 && !rendered[partnerId]) {
          rendered[card.id] = true;
          rendered[partnerId] = true;
          var grp = document.createElement('div');
          grp.className = 'hand-pair-group pair-group-' + (pIdx % 3);
          var leftEl = buildCard(idx, pIdx);
          var rightEl = buildCard(partnerIdx, pIdx);
          leftEl.className += ' v-left';
          rightEl.className += ' v-right';
          grp.appendChild(leftEl);
          grp.appendChild(rightEl);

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
                var oldMapS = snapshotMpHandPositions();
                mp.manualPairs.splice(pairIndex, 1);
                mp.selectedCardId = null;
                mpSfxSelect();
                showToast('แตกคู่เรียบร้อย!', 'normal');
                renderMpTable();
                playMpHandFlip(oldMapS);
              };
              baseBar.appendChild(splitBtn);
              grp.appendChild(baseBar);
            })(pIdx);
          }

          dom.mpPlayerHand.appendChild(grp);
          continue;
        }
      }
      rendered[card.id] = true;
      dom.mpPlayerHand.appendChild(buildCard(idx, -1));
    }
  }

  function renderMpResult(res) {
    var r = mp.room;
    var me = r.players[r.mySeat];
    if (res.type === 'draw') {
      dom.mpResBadge.className = 'result-badge badge-draw';
      dom.mpResBadge.textContent = 'เสมอ (0 ฿)';
      dom.mpResTitle.textContent = 'ไพ่ในกองจั่วหมดแล้ว — เสมอกัน!';
    } else {
      var iWon = (res.winnerSeat === r.mySeat);
      dom.mpResBadge.className = 'result-badge' + (iWon ? '' : ' badge-lose');
      var mpWinWord = res.isCourtWin
        ? ' ไพ่ขอบ 5× +'
        : (res.isFlush ? ' ดอกล้วน 4× +' : ((res.winType === 'tong') ? ' ตอง +' : ((res.winType === 'thok') ? ' ถก +' : ' กิน +')));
      dom.mpResBadge.textContent = res.winnerName + mpWinWord + res.totalWon + ' ฿';
      dom.mpResTitle.textContent = (iWon ? 'คุณชนะตานี้! ' : (res.winnerName + ' ชนะตานี้ ')) + '(' + res.winLabel + ')';
    }
    dom.mpResDesc.textContent = res.desc || '';

    dom.mpResHands.innerHTML = '';
    var i, j, p;
    for (i = 0; i < res.hands.length; i++) {
      var h = res.hands[i];
      var isWinner = (res.type === 'win' && h.seat === res.winnerSeat);
      var row = document.createElement('div');
      row.className = 'mp-res-hand-row' + (isWinner ? ' is-winner' : '') + (h.cash <= 0 ? ' is-kicked' : '');

      var info = document.createElement('div');
      info.className = 'mp-res-player-info';
      var headRow = document.createElement('div');
      headRow.className = 'mp-res-player-head';
      headRow.appendChild(makeAvatarEl(h.avatar, 'av-sm'));
      var nm = document.createElement('div');
      nm.className = 'mp-res-player-name';
      nm.textContent = h.name + (h.seat === r.mySeat ? ' (คุณ)' : '') + (isWinner ? ' \u2605' : '');
      headRow.appendChild(nm);
      if (res.type === 'win') {
        var deltaVal = 0;
        if (isWinner) {
          deltaVal = res.totalWon || 0;
        } else if (res.payments) {
          var pi;
          for (pi = 0; pi < res.payments.length; pi++) {
            if (res.payments[pi].seat === h.seat) { deltaVal = res.payments[pi].delta; break; }
          }
        }
        if (deltaVal !== 0) {
          var dPill = document.createElement('span');
          dPill.className = 'mp-res-delta ' + (deltaVal > 0 ? 'is-plus' : 'is-minus');
          dPill.textContent = (deltaVal > 0 ? '+' : '') + deltaVal + ' ฿';
          headRow.appendChild(dPill);
        }
      }
      // Show live Ready pill per player so everyone sees who already clicked "เริ่มตาต่อไป"!
      var livePl = null;
      var lpi;
      for (lpi = 0; lpi < r.players.length; lpi++) {
        if (r.players[lpi].name === h.name && r.players[lpi].seat === h.seat) { livePl = r.players[lpi]; break; }
      }
      if (h.cash > 0) {
        var rPill = document.createElement('span');
        if (h.isBot) {
          rPill.className = 'mp-ready-pill is-ready';
          rPill.textContent = '\uD83E\uDD16 บอทพร้อม';
        } else if (livePl && livePl.readyNext) {
          rPill.className = 'mp-ready-pill is-ready';
          rPill.textContent = '\u2713 พร้อมแล้ว';
        } else if (!livePl) {
          rPill.className = 'mp-ready-pill is-waiting';
          rPill.textContent = 'ออกห้องแล้ว';
        } else {
          rPill.className = 'mp-ready-pill is-waiting';
          rPill.textContent = 'รอเพื่อนกด...';
        }
        headRow.appendChild(rPill);
      }
      info.appendChild(headRow);
      var mn = document.createElement('div');
      mn.className = 'mp-res-player-money';
      mn.textContent = (h.cash <= 0) ? '0 ฿ (หมดตัว! โดนดีดออก)' : (h.cash + ' ฿');
      info.appendChild(mn);
      row.appendChild(info);

      var cardsWrap = document.createElement('div');
      cardsWrap.className = 'mp-res-cards-wrap';
      if (isWinner && res.winPairs) {
        for (p = 0; p < res.winPairs.length; p++) {
          var grp = document.createElement('div');
          grp.className = 'pair-group';
          grp.appendChild(createCardEl(res.winPairs[p][0], { size: 'sm', hideBadges: true }));
          grp.appendChild(createCardEl(res.winPairs[p][1], { size: 'sm', hideBadges: true }));
          cardsWrap.appendChild(grp);
        }
      } else {
        for (j = 0; j < h.hand.length; j++) {
          cardsWrap.appendChild(createCardEl(h.hand[j], { size: 'sm', hideBadges: true }));
        }
      }
      row.appendChild(cardsWrap);
      dom.mpResHands.appendChild(row);
    }

    // Online Rule: NO borrowing! If YOU hit 0 Baht -> Kicked out!
    // Rule #2: ALL alive human players must click Ready (button changes color to Emerald when clicked)!
    dom.mpResBorrow.className = 'btn btn-emerald hidden';
    var amBroke = (!me || me.cash <= 0);
    var aliveCount = (typeof res.aliveAfter === 'number') ? res.aliveAfter : r.players.length;
    var readyCnt = (typeof r.nextReadyCount === 'number') ? r.nextReadyCount : 0;
    var readyReq = (typeof r.nextReadyRequired === 'number') ? r.nextReadyRequired : 1;
    var myReady = !!r.myReadyNext;

    if (amBroke) {
      dom.mpResScores.innerHTML = '<div class="mp-res-kicked-banner">\uD83D\uDC80 เงินหมดแล้ว (0 ฿) — คุณถูกดีดออกจากห้องออนไลน์ (ไม่มีระบบกู้หนี้)</div>';
      dom.mpResNext.className = 'btn btn-gold btn-large hidden';
      dom.mpResNext.disabled = true;
      dom.mpResLeave.textContent = 'ออกจากห้อง';
      stopPolling();
    } else if (aliveCount < 2) {
      dom.mpResScores.innerHTML = '<div class="ko-result-banner is-champion">\uD83C\uDFC6 คู่แข่งหมดตัว/ออกห้องหมดแล้ว! คุณชนะยกโต๊ะ!</div>';
      dom.mpResNext.className = 'btn btn-gold btn-large hidden';
      dom.mpResNext.disabled = true;
      dom.mpResLeave.textContent = 'กลับหน้าออนไลน์';
    } else {
      var kickLine = (res.kickedNames && res.kickedNames.length > 0)
        ? ('\uD83D\uDC80 หมดตัวโดนดีดออก: ' + res.kickedNames.join(', ') + ' • ')
        : '';
      if (myReady) {
        dom.mpResScores.textContent = kickLine + 'คุณกดพร้อมแล้ว! กำลังรอเพื่อนกดให้ครบ (' + readyCnt + '/' + readyReq + ' คน)...';
        dom.mpResNext.className = 'btn btn-emerald btn-large mp-ready-active';
        dom.mpResNext.textContent = '\u2713 พร้อมแล้ว! (' + readyCnt + '/' + readyReq + ')';
        dom.mpResNext.disabled = true;
      } else {
        dom.mpResScores.textContent = kickLine + 'กด "เริ่มตาต่อไป" ให้ครบทุกคนเพื่อแจกไพ่ตาที่ ' + (r.roundNum + 1) + ' (' + readyCnt + '/' + readyReq + ' คน)';
        dom.mpResNext.className = 'btn btn-gold btn-large pulse-btn';
        dom.mpResNext.textContent = (readyCnt > 0) ? ('เริ่มตาต่อไป (' + readyCnt + '/' + readyReq + ')') : 'เริ่มตาต่อไป';
        dom.mpResNext.disabled = false;
      }
      dom.mpResLeave.textContent = 'ออกจากห้อง';
    }
  }

  /* ---------------- ZERO-LAG OPTIMISTIC HELPERS ---------------- */
  function refreshMpSelectionUI() {
    var r = mp.room;
    if (!r || !dom.mpPlayerHand) { return; }
    var nodes = dom.mpPlayerHand.querySelectorAll('.card-wrap');
    var i;
    for (i = 0; i < nodes.length; i++) {
      var cid = nodes[i].getAttribute('data-card-id');
      var hasSel = (nodes[i].className.indexOf(' selected') !== -1);
      if (cid === mp.selectedCardId && !hasSel) {
        nodes[i].className += ' selected';
      } else if (cid !== mp.selectedCardId && hasSel) {
        nodes[i].className = nodes[i].className.replace(' selected', '');
      }
    }
    var f = getMyTurnFlags();
    var isWinPrompt = (f.canThok || f.canStealKin);
    var showDiscSel = (f.canDiscardHand && !!mp.selectedCardId && !isWinPrompt);
    var isPickedLocked = (showDiscSel && r.pickedCardId && mp.selectedCardId === r.pickedCardId);
    dom.mpBtnDiscardSel.className = 'btn ' + (isPickedLocked ? 'btn-secondary btn-ko-locked' : 'btn-danger') + (showDiscSel ? '' : ' hidden');
    if (showDiscSel) {
      var selCard = getHandCardById(mp.selectedCardId);
      if (selCard) {
        dom.mpBtnDiscardSel.textContent = isPickedLocked ? 'ห้ามทิ้งใบที่เพิ่งเก็บ' : ('ทิ้ง ' + cardText(selCard));
      }
    }
    var canDiscardNow = (f.canDiscardHand && !!mp.selectedCardId) || f.canDecideDrawn;
    dom.mpRightZone.className = 'table-zone' + (canDiscardNow ? ' can-discard' : (f.canDiscardHand ? ' discard-ready' : ''));
    dom.mpRightDiscardSlot.className = 'pile-slot' + (canDiscardNow ? ' glow-action' : '');
  }

  function triggerOptimisticDiscard(cardId, fromRectOverride) {
    var cardObj = getHandCardById(cardId);
    var cardNode = dom.mpPlayerHand ? dom.mpPlayerHand.querySelector('[data-card-id="' + cardId + '"]') : null;
    var fromR = fromRectOverride || (cardNode ? getStageRect(cardNode) : getStageRect(dom.mpPlayerHand));
    mp.lastDiscardFromRect = fromR;
    mp.selectedCardId = null;
    mpSfxCard();
    if (cardObj && dom.mpRightDiscardSlot) {
      if (cardNode) { cardNode.className += ' hidden-slot'; }
      mp.optimisticSkipKey = 'discard_' + cardId;
      mpFlyCard(cardObj, fromR, getStageRect(dom.mpRightDiscardSlot), { duration: 300, startTilt: -4, endTilt: 2 });
    }
    sendMpAction('discard', { cardId: cardId });
  }

  function triggerOptimisticDraw() {
    mpSfxCard();
    if (dom.mpDrawSlot && dom.mpDrawSlot.className.indexOf('is-drawing-pulse') === -1) {
      dom.mpDrawSlot.className += ' is-drawing-pulse';
    }
    if (dom.mpStatusBanner) {
      dom.mpStatusBanner.textContent = 'กำลังเปิดไพ่จั่ว...';
    }
    sendMpAction('draw');
  }

  function triggerOptimisticDiscardDrawn() {
    mpSfxCard();
    if (mp.room && mp.room.drawnCard && dom.mpDrawnSlot && dom.mpRightDiscardSlot) {
      var dCard = mp.room.drawnCard;
      var spotWrap = dom.mpDrawnSlot.querySelector('.card-wrap');
      if (spotWrap) { spotWrap.className += ' hidden-slot'; }
      mp.optimisticSkipKey = 'spot_' + dCard.id;
      mpFlyCard(dCard, getStageRect(dom.mpDrawnSlot), getStageRect(dom.mpRightDiscardSlot), { duration: 300, startTilt: -4, endTilt: 2 });
    }
    sendMpAction('discard_drawn');
  }

  function triggerOptimisticKeepDrawn(passKnock) {
    mpSfxCard();
    if (mp.room && mp.room.drawnCard && dom.mpDrawnSlot && dom.mpPlayerHand) {
      var dCard = mp.room.drawnCard;
      var spotWrap = dom.mpDrawnSlot.querySelector('.card-wrap');
      if (spotWrap) { spotWrap.className += ' hidden-slot'; }
      mp.optimisticSkipKey = 'spot_' + dCard.id;
      var handR = getStageRect(dom.mpPlayerHand);
      mpFlyCard(dCard, getStageRect(dom.mpDrawnSlot), {
        left: handR.left + handR.width - 120, top: handR.top + 14, width: 108, height: 152
      }, { duration: 300, startTilt: 4, endTilt: 0 });
    }
    sendMpAction('keep_drawn', { passKnock: !!passKnock });
  }

  /* ---------------- TOUCH + MOUSE DRAG ENGINE (MULTIPLAYER HAND, DRAWN & LEFT DISCARD) ---------------- */
  var mdrag = {
    tracking: false,
    active: false,
    source: 'hand', // 'hand' | 'drawn' | 'left_discard'
    cardId: null,
    cardObj: null,
    node: null,
    startX: 0,
    startY: 0,
    lastDx: 0,
    lastDy: 0,
    partnerId: null,
    wasPaired: false,
    selfRect: null,
    partnerRect: null,
    cardRects: [],
    rightRect: null,
    playerAreaRect: null,
    hoverTargetId: null,
    hoverOverDiscard: false,
    hoverOverHand: false
  };
  var lastTouchMs = 0;
  var lastDragEndMs = 0;

  function getStageScale() {
    if (dom.stage && dom.stage.offsetWidth > 0) {
      var r = dom.stage.getBoundingClientRect();
      if (r && r.width > 0) {
        return r.width / dom.stage.offsetWidth;
      }
    }
    var vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    var vh = window.innerHeight || document.documentElement.clientHeight || 768;
    return Math.min(vw / 1024, vh / 768) || 1;
  }

  function getStageRect(el) {
    var r = el.getBoundingClientRect();
    var sr = dom.stage.getBoundingClientRect();
    var sc = getStageScale();
    return {
      left: (r.left - sr.left) / sc,
      top: (r.top - sr.top) / sc,
      width: r.width / sc,
      height: r.height / sc
    };
  }

  function getPtrXY(e) {
    if (e.touches && e.touches.length > 0) { return { x: e.touches[0].clientX, y: e.touches[0].clientY }; }
    if (e.changedTouches && e.changedTouches.length > 0) { return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }; }
    return { x: e.clientX, y: e.clientY };
  }

  function clearMpDragHighlights() {
    var i;
    for (i = 0; i < mdrag.cardRects.length; i++) {
      var n = mdrag.cardRects[i].node;
      if (n) { n.className = n.className.replace(' drop-valid', '').replace(' drop-invalid', ''); }
    }
    if (mdrag.hoverOverDiscard) {
      dom.mpRightZone.className = 'table-zone' + (mdrag.rightRect ? ' discard-ready' : '');
      dom.mpRightDiscardSlot.className = 'pile-slot';
      mdrag.hoverOverDiscard = false;
    }
    if (mdrag.hoverOverHand && dom.mpPlayerArea) {
      dom.mpPlayerArea.className = '';
      mdrag.hoverOverHand = false;
    }
  }

  function cancelMpDrag() {
    if (!mdrag.tracking && !mdrag.active && !mdrag.node) { return; }
    clearMpDragHighlights();
    if (mdrag.node) {
      mdrag.node.className = mdrag.node.className.replace(' is-dragging', '');
      mdrag.node.style.webkitTransform = '';
      mdrag.node.style.transform = '';
    }
    mdrag.tracking = false;
    mdrag.active = false;
    mdrag.node = null;
    mdrag.cardId = null;
    mdrag.cardObj = null;
  }

  function cacheMpHandRects(excludeCardId) {
    mdrag.cardRects = [];
    mdrag.selfRect = null;
    mdrag.partnerRect = null;
    var nodes = dom.mpPlayerHand.querySelectorAll('.card-wrap');
    var i, r, cid;
    for (i = 0; i < nodes.length; i++) {
      cid = nodes[i].getAttribute('data-card-id');
      if (!cid) { continue; }
      r = getStageRect(nodes[i]);
      var entry = {
        id: cid, left: r.left, top: r.top, right: r.left + r.width, bottom: r.top + r.height,
        cx: r.left + r.width / 2, cy: r.top + r.height / 2, node: nodes[i]
      };
      mdrag.cardRects.push(entry);
      if (cid === excludeCardId) { mdrag.selfRect = entry; }
      if (cid === mdrag.partnerId) { mdrag.partnerRect = entry; }
    }
  }

  function attachMpExternalCardDrag(el, cardObj, sourceType) {
    function onStart(e) {
      if (!mp.active || mp.actionBusy) { return; }
      if (e.type === 'mousedown') {
        if (e.button !== 0 || Date.now() - lastTouchMs < 500) { return; }
      }
      if (e.type === 'touchstart') {
        lastTouchMs = Date.now();
        if (e.touches && e.touches.length > 1) { return; }
      }
      var pt = getPtrXY(e);
      mdrag.tracking = true;
      mdrag.active = false;
      mdrag.source = sourceType;
      mdrag.cardId = cardObj.id;
      mdrag.cardObj = cardObj;
      mdrag.node = el;
      mdrag.startX = pt.x;
      mdrag.startY = pt.y;
      mdrag.lastDx = 0;
      mdrag.lastDy = 0;
      mdrag.partnerId = null;
      mdrag.wasPaired = false;
      mdrag.hoverTargetId = null;
      mdrag.hoverOverDiscard = false;
      mdrag.hoverOverHand = false;

      cacheMpHandRects(null);
      var sr = getStageRect(el);
      mdrag.selfRect = {
        id: cardObj.id,
        left: sr.left, top: sr.top, right: sr.left + sr.width, bottom: sr.top + sr.height,
        cx: sr.left + sr.width / 2, cy: sr.top + sr.height / 2,
        node: el
      };

      if (sourceType === 'drawn') {
        var rr = getStageRect(dom.mpRightZone);
        mdrag.rightRect = { left: rr.left - 36, top: rr.top - 30, right: rr.left + rr.width + 36, bottom: rr.top + rr.height + 36 };
      } else {
        mdrag.rightRect = null;
      }

      var pr = getStageRect(dom.mpPlayerArea);
      mdrag.playerAreaRect = {
        left: pr.left, top: pr.top - 28, right: pr.left + pr.width, bottom: pr.top + pr.height
      };

      if (e.type === 'mousedown') { e.preventDefault(); }
    }
    el.addEventListener('mousedown', onStart, false);
    el.addEventListener('touchstart', onStart, false);
  }

  function attachMpCardDrag(el, cardId) {
    function onStart(e) {
      if (!mp.active || mp.actionBusy) { return; }
      if (e.type === 'mousedown') {
        if (e.button !== 0 || Date.now() - lastTouchMs < 500) { return; }
      }
      if (e.type === 'touchstart') {
        lastTouchMs = Date.now();
        if (e.touches && e.touches.length > 1) { return; }
      }
      var pt = getPtrXY(e);
      mdrag.tracking = true;
      mdrag.active = false;
      mdrag.source = 'hand';
      mdrag.cardId = cardId;
      mdrag.cardObj = getHandCardById(cardId);
      mdrag.node = el;
      mdrag.startX = pt.x;
      mdrag.startY = pt.y;
      mdrag.lastDx = 0;
      mdrag.lastDy = 0;
      mdrag.partnerId = getPartnerId(cardId);
      mdrag.wasPaired = (mdrag.partnerId !== null);
      mdrag.hoverTargetId = null;
      mdrag.hoverOverDiscard = false;
      mdrag.hoverOverHand = false;
      mdrag.playerAreaRect = null;

      cacheMpHandRects(cardId);

      var f = getMyTurnFlags();
      if (f.canDiscardHand) {
        var rr = getStageRect(dom.mpRightZone);
        mdrag.rightRect = { left: rr.left - 36, top: rr.top - 30, right: rr.left + rr.width + 36, bottom: rr.top + rr.height + 36 };
      } else {
        mdrag.rightRect = null;
      }
      if (e.type === 'mousedown') { e.preventDefault(); }
    }
    el.addEventListener('mousedown', onStart, false);
    el.addEventListener('touchstart', onStart, false);
  }

  function onMpDragMove(e) {
    if (!mdrag.tracking || !mdrag.selfRect) { return; }
    var pt = getPtrXY(e);
    var sc = getStageScale();
    var dx = (pt.x - mdrag.startX) / sc;
    var dy = (pt.y - mdrag.startY) / sc;

    if (!mdrag.active) {
      if (Math.sqrt(dx * dx + dy * dy) < 12) { return; }
      mdrag.active = true;
      mp.selectedCardId = null;
      if (mdrag.node.className.indexOf('is-dragging') === -1) {
        mdrag.node.className = mdrag.node.className.replace(' selected', '') + ' is-dragging';
      }
    }
    if (e.cancelable) { e.preventDefault(); }
    mdrag.lastDx = dx;
    mdrag.lastDy = dy;

    var curCx = mdrag.selfRect.cx + dx;
    var curCy = mdrag.selfRect.cy + dy;
    clearMpDragHighlights();
    mdrag.hoverTargetId = null;

    var overDiscard = (mdrag.rightRect &&
      curCx >= mdrag.rightRect.left && curCx <= mdrag.rightRect.right &&
      curCy >= mdrag.rightRect.top && curCy <= mdrag.rightRect.bottom);
    var parentScale = (mdrag.source === 'drawn') ? 1.1 : 1;
    var tr = 'translate3d(' + (dx / parentScale).toFixed(1) + 'px, ' + (dy / parentScale).toFixed(1) + 'px, 0) scale(' + (overDiscard ? 0.94 : 1.06) + ') rotate(2deg)';
    mdrag.node.style.webkitTransform = tr;
    mdrag.node.style.transform = tr;

    if (overDiscard) {
      mdrag.hoverOverDiscard = true;
      dom.mpRightZone.className = 'table-zone can-discard discard-hover';
      dom.mpRightDiscardSlot.className = 'pile-slot glow-action';
      return;
    }

    var bestTarget = null;
    var bestDist = 99999;
    var i, rec;
    for (i = 0; i < mdrag.cardRects.length; i++) {
      rec = mdrag.cardRects[i];
      if (rec.id === mdrag.cardId) { continue; }
      if (curCx >= rec.left - 8 && curCx <= rec.right + 8 && curCy >= rec.top - 18 && curCy <= rec.bottom + 18) {
        var dist = Math.abs(curCx - rec.cx);
        if (dist < bestDist) { bestDist = dist; bestTarget = rec; }
      }
    }
    if (bestTarget && bestTarget.id !== mdrag.partnerId) {
      mdrag.hoverTargetId = bestTarget.id;
      var cD = mdrag.cardObj || getHandCardById(mdrag.cardId);
      var cT = getHandCardById(bestTarget.id);
      if (cD && cT && canPairStandard(cD, cT)) {
        bestTarget.node.className += ' drop-valid';
      } else if (mdrag.source === 'hand') {
        bestTarget.node.className += ' drop-invalid';
      }
    }

    if ((mdrag.source === 'drawn' || mdrag.source === 'left_discard') && mdrag.playerAreaRect &&
        curCx >= mdrag.playerAreaRect.left && curCx <= mdrag.playerAreaRect.right &&
        curCy >= mdrag.playerAreaRect.top && curCy <= mdrag.playerAreaRect.bottom) {
      mdrag.hoverOverHand = true;
      if (dom.mpPlayerArea) { dom.mpPlayerArea.className = 'keep-hover'; }
    }
  }

  function onMpDragEnd(e) {
    if (!mdrag.tracking) { return; }
    var wasActive = mdrag.active;
    var source = mdrag.source;
    var cardId = mdrag.cardId;
    var cardObj = mdrag.cardObj;
    var hoverTargetId = mdrag.hoverTargetId;
    var hoverOverDiscard = mdrag.hoverOverDiscard;
    var hoverOverHand = mdrag.hoverOverHand;
    var wasPaired = mdrag.wasPaired;
    var partnerRect = mdrag.partnerRect;
    var selfRect = mdrag.selfRect;
    var dx = mdrag.lastDx;
    var dy = mdrag.lastDy;
    var dragNode = mdrag.node;

    clearMpDragHighlights();
    mdrag.tracking = false;
    mdrag.active = false;
    mdrag.node = null;
    mdrag.cardObj = null;
    lastDragEndMs = Date.now();
    if (e.type === 'touchend' || e.type === 'touchcancel') { lastTouchMs = Date.now(); }

    // === 1. DRAWN SPOTLIGHT CARD TAP / DROP ===
    if (source === 'drawn') {
      var flDrawn = getMyTurnFlags();
      if (!wasActive) {
        if (flDrawn.canThok) {
          if (e.type === 'touchend' && e.cancelable) { e.preventDefault(); }
          sendMpAction('knock_thok');
        }
        return;
      }
      if (hoverOverDiscard) {
        sendMpAction('discard_drawn');
        return;
      }
      if (hoverOverHand || hoverTargetId) {
        if (hoverTargetId && cardObj) {
          var tCardD = getHandCardById(hoverTargetId);
          if (tCardD && canPairStandard(cardObj, tCardD)) {
            mp.pendingPairAfterSync = { newCardId: cardObj.id, targetId: hoverTargetId };
          }
        }
        if (flDrawn.canThok) {
          sendMpAction('knock_thok');
        } else {
          sendMpAction('keep_drawn');
        }
        return;
      }
      if (dragNode) {
        dragNode.className = dragNode.className.replace(' is-dragging', '');
        dragNode.style.webkitTransform = '';
        dragNode.style.transform = '';
      }
      renderMpTable();
      return;
    }

    // === 2. LEFT DISCARD PILE CARD TAP / DROP ===
    if (source === 'left_discard') {
      if (!wasActive) {
        if (e.type === 'touchend' && e.cancelable) { e.preventDefault(); }
        if (getMyTurnFlags().canPickLeft) { sendMpAction('pick_left'); }
        return;
      }
      if (hoverOverHand || hoverTargetId) {
        if (hoverTargetId && cardObj) {
          var tCardL = getHandCardById(hoverTargetId);
          if (tCardL && canPairStandard(cardObj, tCardL)) {
            mp.pendingPairAfterSync = { newCardId: cardObj.id, targetId: hoverTargetId };
          }
        }
        sendMpAction('pick_left');
        return;
      }
      if (dragNode) {
        dragNode.className = dragNode.className.replace(' is-dragging', '');
        dragNode.style.webkitTransform = '';
        dragNode.style.transform = '';
      }
      renderMpTable();
      return;
    }

    if (!wasActive) {
      if (e.type === 'touchend' && e.cancelable) { e.preventDefault(); }
      var f = getMyTurnFlags();
      if (!f.canDiscardHand) { return; }
      if (mp.selectedCardId === cardId) {
        if (mp.room && mp.room.pickedCardId && cardId === mp.room.pickedCardId) {
          mpSfxInvalid();
          showToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'err');
          return;
        }
        triggerOptimisticDiscard(cardId, null);
      } else {
        mpSfxSelect();
        mp.selectedCardId = cardId;
        refreshMpSelectionUI();
      }
      return;
    }

    if (hoverOverDiscard) {
      if (mp.room && mp.room.pickedCardId && cardId === mp.room.pickedCardId) {
        if (dragNode) {
          dragNode.className = dragNode.className.replace(' is-dragging', '');
          dragNode.style.webkitTransform = '';
          dragNode.style.transform = '';
        }
        mpSfxInvalid();
        showToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'err');
        renderMpTable();
        return;
      }
      triggerOptimisticDiscard(cardId, { left: selfRect.left + dx, top: selfRect.top + dy, width: selfRect.width || 110, height: selfRect.height || 156 });
      return;
    }

    if (hoverTargetId) {
      var cDrag = getHandCardById(cardId);
      var cTarget = getHandCardById(hoverTargetId);
      if (cDrag && cTarget && canPairStandard(cDrag, cTarget)) {
        var oldMapP = snapshotMpHandPositions();
        removePairForCard(cardId);
        removePairForCard(hoverTargetId);
        mp.manualPairs.push([hoverTargetId, cardId]);
        var dIdx = getHandIndexById(cardId);
        var moved = mp.handOrder.splice(dIdx, 1)[0];
        var tIdx = getHandIndexById(hoverTargetId);
        mp.handOrder.splice(tIdx + 1, 0, moved);
        mpSfxPair();
        showToast('จับคู่ ' + cardText(cTarget) + ' + ' + cardText(cDrag) + ' สำเร็จ!', 'ok');
        renderMpTable();
        playMpHandFlip(oldMapP);
        return;
      } else {
        if (dragNode) {
          dragNode.className = dragNode.className.replace(' is-dragging', '');
          dragNode.style.webkitTransform = '';
          dragNode.style.transform = '';
        }
        showToast((cDrag && cTarget && (isDead(cDrag) || isDead(cTarget))) ? 'ไพ่ขี้ห้ามจับคู่กับใบใดเลย!' : 'จับคู่ไม่ได้', 'err');
        return;
      }
    }

    // Break pair or reorder in visual order (with smooth GPU FLIP!)
    var oldMapR = snapshotMpHandPositions();
    var curCx = selfRect.cx + dx;
    var curCy = selfRect.cy + dy;
    var didSplit = false;
    if (wasPaired && partnerRect) {
      var distP = Math.sqrt(Math.pow(curCx - partnerRect.cx, 2) + Math.pow(curCy - partnerRect.cy, 2));
      if (distP > 78) {
        removePairForCard(cardId);
        didSplit = true;
      }
    }
    var cIdx = getHandIndexById(cardId);
    if (cIdx !== -1 && (didSplit || !wasPaired)) {
      var mvCard = mp.handOrder[cIdx];
      var visualOthers = [];
      var insertAt = 0;
      var i, rc, co;
      for (i = 0; i < mdrag.cardRects.length; i++) {
        rc = mdrag.cardRects[i];
        if (rc.id === cardId) { continue; }
        co = getHandCardById(rc.id);
        if (co) {
          visualOthers.push(co);
          if (curCx > rc.cx) { insertAt = visualOthers.length; }
        }
      }
      visualOthers.splice(insertAt, 0, mvCard);
      for (i = 0; i < mp.handOrder.length; i++) {
        if (visualOthers.indexOf(mp.handOrder[i]) === -1) {
          visualOthers.push(mp.handOrder[i]);
        }
      }
      mp.handOrder = visualOthers;
    }
    if (didSplit) { mpSfxSelect(); showToast('แตกคู่แล้ว!', 'normal'); }
    renderMpTable();
    playMpHandFlip(oldMapR);
  }

  /* ---------------- COPY HELPER (iOS 9 SAFE) ---------------- */
  function copyTextToClipboard(text, label) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        showToast('คัดลอก' + label + 'แล้ว!', 'ok');
        return;
      }
    } catch (e) { /* fallback */ }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('คัดลอก' + label + 'แล้ว!', 'ok');
    } catch (e2) {
      window.prompt('คัดลอก' + label + ':', text);
    }
    document.body.removeChild(ta);
  }

  /* ---------------- EVENT BINDINGS ---------------- */
  function bindEvents() {
    if (!dom.btnOpenMp) { return; }

    dom.btnOpenMp.onclick = function () {
      openMpLobby();
    };
    dom.mpBtnBackTitle.onclick = function () {
      closeMpToTitle();
    };
    if (dom.mpBtnSenior) {
      dom.mpBtnSenior.onclick = function () {
        if (typeof window.toggleSeniorModeGlobal === 'function') {
          var isOn = window.toggleSeniorModeGlobal();
          showToast(isOn ? 'เปิดโหมดผู้สูงวัยแล้ว (ตัวหนังสือและไพ่ใหญ่ขึ้น!)' : 'ปิดโหมดผู้สูงวัยแล้ว', 'ok');
        }
      };
    }

    function bindPillGroup(selector, attr, onPick) {
      var nodes = document.querySelectorAll(selector);
      var i;
      for (i = 0; i < nodes.length; i++) {
        (function (el) {
          el.onclick = function () {
            onPick(el.getAttribute(attr));
            syncPrefPills();
          };
        })(nodes[i]);
      }
    }

    bindPillGroup('#mp-deck-pills .mp-pill', 'data-mp-deck', function (v) { mpSfxSelect(); mp.prefs.deck = v; saveMpSession(); });
    bindPillGroup('#mp-back-pills .mp-pill', 'data-mp-back', function (v) { mpSfxSelect(); mp.prefs.back = v; saveMpSession(); });
    bindPillGroup('#mp-maxplayers-group .mp-pill', 'data-val', function (v) { mpSfxSelect(); mp.prefs.maxPlayers = parseInt(v, 10) || 4; });
    bindPillGroup('#mp-cash-group .mp-pill', 'data-val', function (v) { mpSfxSelect(); mp.prefs.startingMoney = parseInt(v, 10) || 100; });
    bindPillGroup('#mp-bet-group .mp-pill', 'data-val', function (v) { mpSfxSelect(); mp.prefs.bet = v; });

    if (dom.mpAvatarCycle) {
      dom.mpAvatarCycle.onclick = function () {
        mpSfxSelect();
        var curIdx = AVATAR_KEYS.indexOf(normAvatar(mp.prefs.avatar, 0));
        mp.prefs.avatar = AVATAR_KEYS[(curIdx + 1) % AVATAR_KEYS.length];
        saveMpSession();
        syncPrefPills();
      };
    }

    window.addEventListener('online', syncNetPill, false);
    window.addEventListener('offline', syncNetPill, false);

    dom.mpBtnCreate.onclick = function () {
      if (mp.actionBusy) { return; }
      showError('');
      var wCreate = getLiveWallet();
      if (wCreate.cash <= 0) {
        mpSfxInvalid();
        showError('เงินในกระเป๋าหมด (0 ฿) ไม่สามารถสร้างห้องออนไลน์ได้ — ไปเล่นโหมดปกติเก็บเงินก่อนนะ!');
        return;
      }
      mp.prefs.name = (dom.mpNameInput.value || '').trim();
      saveMpSession();
      mp.actionBusy = true;
      dom.mpBtnCreate.textContent = 'กำลังสร้างห้อง...';
      mp.lastSyncedCash = wCreate.cash;
      mp.lastSyncedWins = 0;
      apiRequest('POST', './api/rooms', {
        action: 'create',
        name: mp.prefs.name || 'เจ้ามือ',
        avatar: mp.prefs.avatar,
        cash: wCreate.cash,
        maxPlayers: mp.prefs.maxPlayers,
        bet: mp.prefs.bet,
        mode: 'easy'
      }, function (err, data) {
        mp.actionBusy = false;
        dom.mpBtnCreate.textContent = 'สร้างห้องรับรหัส 4 หลัก \u2192';
        if (err) { showError(err); return; }
        mp.code = data.code;
        mp.token = data.token;
        saveMpSession();
        applyServerRoom(data.room);
        startPolling();
      });
    };

    dom.mpBtnJoin.onclick = function () {
      if (mp.actionBusy) { return; }
      showError('');
      var wJoin = getLiveWallet();
      if (wJoin.cash <= 0) {
        mpSfxInvalid();
        showError('เงินในกระเป๋าหมด (0 ฿) ไม่สามารถเข้าห้องออนไลน์ได้ — ไปเล่นโหมดปกติเก็บเงินก่อนนะ!');
        return;
      }
      var code = (dom.mpCodeInput.value || '').replace(/\D/g, '');
      if (code.length < 4) { showError('กรุณากรอกรหัสห้อง 4 หลัก'); return; }
      mp.prefs.name = (dom.mpNameInput.value || '').trim();
      saveMpSession();
      mp.actionBusy = true;
      dom.mpBtnJoin.textContent = 'กำลังเข้าโต๊ะ...';
      mp.lastSyncedCash = wJoin.cash;
      mp.lastSyncedWins = 0;
      apiRequest('POST', './api/rooms', {
        action: 'join',
        code: code,
        name: mp.prefs.name || 'เพื่อน',
        avatar: mp.prefs.avatar,
        cash: wJoin.cash
      }, function (err, data) {
        mp.actionBusy = false;
        dom.mpBtnJoin.textContent = 'เข้าโต๊ะนี้เลย!';
        if (err) { showError(err); return; }
        mp.code = data.code;
        mp.token = data.token;
        saveMpSession();
        applyServerRoom(data.room);
        startPolling();
      });
    };

    dom.mpBtnRejoin.onclick = function () {
      if (!mp.code || !mp.token) { return; }
      showError('');
      mp.lastVersion = 0;
      apiRequest('GET', './api/rooms?code=' + encodeURIComponent(mp.code) + '&token=' + encodeURIComponent(mp.token), null, function (err, data) {
        if (err || !data || !data.room) {
          clearSavedRoom();
          dom.mpRejoinBox.className = 'mp-rejoin-box hidden';
          showError(err || 'ห้องเดิมหมดอายุแล้ว');
          return;
        }
        applyServerRoom(data.room);
        startPolling();
      });
    };

    if (dom.mpBtnShareNative) {
      dom.mpBtnShareNative.onclick = function () {
        if (!mp.room) { return; }
        mpSfxSelect();
        var base = window.location.href.split('?')[0];
        var inviteUrl = base + '?room=' + mp.room.code;
        var inviteMsg = 'มาล้อมวงเล่นไพ่ผสมสิบกัน! รหัสห้อง: ' + mp.room.code;
        if (navigator && typeof navigator.share === 'function') {
          try {
            navigator.share({ title: 'ไพ่ผสมสิบ (ฉบับคุณยาย)', text: inviteMsg, url: inviteUrl }).catch(function () {});
            return;
          } catch (eSh) { /* fallback */ }
        }
        copyTextToClipboard(inviteMsg + ' ' + inviteUrl, 'ข้อความชวนเพื่อน');
      };
    }

    dom.mpBtnCopyCode.onclick = function () {
      if (mp.room) { copyTextToClipboard(mp.room.code, 'รหัสห้อง ' + mp.room.code); }
    };
    dom.mpBtnCopyLink.onclick = function () {
      if (!mp.room) { return; }
      var base = window.location.href.split('?')[0];
      copyTextToClipboard(base + '?room=' + mp.room.code, 'ลิงก์ชวนเพื่อน');
    };

    dom.mpBtnStartMatch.onclick = function () { sendMpAction('start'); };
    if (dom.mpBtnAddBot) {
      dom.mpBtnAddBot.onclick = function () { mpSfxSelect(); sendMpAction('add_bot'); };
    }
    dom.mpBtnLeaveWait.onclick = function () { sendMpAction('leave'); };
    dom.mpBtnExit.onclick = function () {
      // Rule #1: Cannot leave mid-round!
      if (mp.room && mp.room.status === 'PLAYING' && mp.room.phase !== 'ROUND_END') {
        mpSfxInvalid();
        showToast('\uD83D\uDD12 ยังออกจากห้องไม่ได้! กรุณาเล่นให้จบตานี้ก่อนครับ', 'err');
        return;
      }
      mpSfxSelect();
      sendMpAction('leave');
    };
    dom.mpBtnRules.onclick = function () {
      if (dom.rulesOverlay) { dom.rulesOverlay.className = 'overlay'; }
    };
    if (dom.mpBtnVoice) {
      dom.mpBtnVoice.onclick = function () {
        mp.prefs.voice = !mp.prefs.voice;
        dom.mpBtnVoice.className = 'hud-btn ' + (mp.prefs.voice ? 'is-audio-on' : 'is-audio-off');
        dom.mpBtnVoice.textContent = mp.prefs.voice ? '\uD83C\uDF99\uFE0F พากย์: เปิด' : '\uD83D\uDD15 พากย์: ปิด';
        if (mp.prefs.voice) { playMpVoice(['voice_on'], 'cheerful'); }
      };
    }

    if (dom.mpBtnEmote && dom.mpEmoteBar) {
      dom.mpBtnEmote.onclick = function () {
        mpSfxSelect();
        var isHidden = (dom.mpEmoteBar.className.indexOf('hidden') !== -1);
        dom.mpEmoteBar.className = isHidden ? 'mp-emote-bar' : 'mp-emote-bar hidden';
      };
    }

    // Quick Table Sticker / Reaction Buttons
    var emoteBtns = document.querySelectorAll('#mp-emote-bar .mp-emote-btn');
    var ei;
    for (ei = 0; ei < emoteBtns.length; ei++) {
      (function (eb) {
        eb.onclick = function () {
          var ek = eb.getAttribute('data-emote');
          if (dom.mpEmoteBar) { dom.mpEmoteBar.className = 'mp-emote-bar hidden'; }
          if (!ek || !mp.code || !mp.token) { return; }
          mpSfxSelect();
          apiRequest('POST', './api/rooms', {
            action: 'emote',
            code: mp.code,
            token: mp.token,
            emoteKey: ek
          }, function (err, data) {
            if (!err && data && data.room) { applyServerRoom(data.room); }
          });
        };
      })(emoteBtns[ei]);
    }

    // Table actions
    dom.mpLeftDiscardSlot.onclick = function () {
      if (Date.now() - lastDragEndMs < 400) { return; }
      if (getMyTurnFlags().canPickLeft) { mpSfxCard(); sendMpAction('pick_left'); }
    };
    dom.mpDrawSlot.onclick = function () {
      if (getMyTurnFlags().canDraw) { triggerOptimisticDraw(); }
    };
    dom.mpRightDiscardSlot.onclick = function () {
      var f = getMyTurnFlags();
      if (f.canDecideDrawn || (f.canThok && mp.room && mp.room.drawnCard)) { triggerOptimisticDiscardDrawn(); return; }
      if (f.canDiscardHand && mp.selectedCardId) {
        if (mp.room && mp.room.pickedCardId && mp.selectedCardId === mp.room.pickedCardId) {
          mpSfxInvalid();
          showToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'err');
          return;
        }
        triggerOptimisticDiscard(mp.selectedCardId, null);
      }
    };

    dom.mpBtnThok.onclick = function () { mpSfxSelect(); sendMpAction('knock_thok'); };
    dom.mpBtnKin.onclick = function () { mpSfxSelect(); sendMpAction('knock_kin'); };
    dom.mpBtnPass.onclick = function () { mpSfxSelect(); sendMpAction('pass_kin'); };
    dom.mpBtnKeep.onclick = function () {
      var passKnock = !!(mp.room && mp.room.phase === 'CAN_THOK');
      triggerOptimisticKeepDrawn(passKnock);
    };
    dom.mpBtnDiscardDrawn.onclick = function () { triggerOptimisticDiscardDrawn(); };
    dom.mpBtnDiscardSel.onclick = function () {
      if (mp.selectedCardId) {
        if (mp.room && mp.room.pickedCardId && mp.selectedCardId === mp.room.pickedCardId) {
          mpSfxInvalid();
          showToast('ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)', 'err');
          return;
        }
        triggerOptimisticDiscard(mp.selectedCardId, null);
      }
    };
    dom.mpBtnSort.onclick = function () {
      var oldMapSort = snapshotMpHandPositions();
      mpSfxSelect();
      autoSortEasy();
      renderMpTable();
      playMpHandFlip(oldMapSort);
    };

    dom.mpResNext.onclick = function () {
      if (mp.room && mp.room.myReadyNext) { return; }
      mpSfxSelect();
      // Optimistic instant green color flip when you click Ready!
      dom.mpResNext.className = 'btn btn-emerald btn-large mp-ready-active';
      dom.mpResNext.textContent = '\u2713 พร้อมแล้ว! กำลังส่ง...';
      dom.mpResNext.disabled = true;
      sendMpAction('ready_next');
    };
    dom.mpResBorrow.onclick = function () { mpSfxSelect(); sendMpAction('borrow'); };
    dom.mpResLeave.onclick = function () {
      mpSfxSelect();
      if (mp.code && mp.token) {
        sendMpAction('leave');
      } else {
        stopPolling();
        clearSavedRoom();
        openMpLobby();
      }
    };

    var supportsPassive = false;
    try {
      var tp = Object.defineProperty({}, 'passive', { get: function () { supportsPassive = true; } });
      window.addEventListener('testMpP', null, tp);
      window.removeEventListener('testMpP', null, tp);
    } catch (eP) { /* iOS 9 */ }
    var nonPassive = supportsPassive ? { passive: false } : false;

    // Global drag listeners for multiplayer hand
    document.addEventListener('mousemove', onMpDragMove, false);
    document.addEventListener('mouseup', onMpDragEnd, false);
    document.addEventListener('touchmove', onMpDragMove, nonPassive);
    document.addEventListener('touchend', onMpDragEnd, false);
    document.addEventListener('touchcancel', onMpDragEnd, false);

    // Auto-leave (and dissolve empty/bot-only room!) if player closes tab while in WAITING or ROUND_END
    function onPageExitLeave() {
      if (!mp.active || !mp.code || !mp.token || !mp.room) { return; }
      var canAutoLeave = (mp.room.status === 'WAITING' || mp.room.phase === 'ROUND_END');
      if (!canAutoLeave) { return; }
      var payloadStr = JSON.stringify({ action: 'leave', code: mp.code, token: mp.token });
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        try {
          var blob = new Blob([payloadStr], { type: 'application/json' });
          navigator.sendBeacon('./api/rooms', blob);
          clearSavedRoom();
        } catch (eB) { /* ignore */ }
      }
    }
    window.addEventListener('pagehide', onPageExitLeave, false);
    window.addEventListener('beforeunload', onPageExitLeave, false);
  }

  function checkInviteUrl() {
    var search = window.location.search || '';
    var m = search.match(/[?&]room=(\d{4})/);
    if (m && m[1]) {
      openMpLobby();
      dom.mpCodeInput.value = m[1];
    }
  }

  function initMp() {
    cacheDom();
    loadMpSession();
    bindEvents();
    checkInviteUrl();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMp, false);
  } else {
    initMp();
  }
})();
