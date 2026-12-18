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
    low:  { label: 'กิน 1฿ / ถก 2฿ / ตอง 3฿',   kin: 1,  thok: 2,  tong: 3 },
    mid:  { label: 'กิน 5฿ / ถก 10฿ / ตอง 15฿',  kin: 5,  thok: 10, tong: 15 },
    high: { label: 'กิน 20฿ / ถก 40฿ / ตอง 60฿', kin: 20, thok: 40, tong: 60 }
  };
  var MP_STORAGE_KEY = 'phasomsip_mp_session_v1';

  var mp = {
    active: false,
    code: null,
    token: null,
    room: null,
    lastVersion: 0,
    lastRoundRendered: 0,
    pollTimer: null,
    pollInFlight: false,
    actionBusy: false,
    selectedCardId: null,
    newlyAddedId: null,
    pendingPairAfterSync: null,
    handOrder: [],     // ordered card objects matching room.myHand
    manualPairs: [],   // [ [idA, idB], ... ]
    prefs: {
      name: '',
      deck: 'deck1',
      back: 'red',
      maxPlayers: 4,
      startingMoney: 100,
      bet: 'low',
      mode: 'easy'
    }
  };

  var dom = {};
  var toastTimer = null;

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

    dom.btnOpenMp = $('btn-open-mp');
    dom.mpLobbyScreen = $('mp-lobby-screen');
    dom.mpGameScreen = $('mp-game-screen');
    dom.mpBtnBackTitle = $('mp-btn-back-title');
    dom.mpErrorBanner = $('mp-error-banner');

    dom.mpSetupView = $('mp-setup-view');
    dom.mpWaitingView = $('mp-waiting-view');
    dom.mpNameInput = $('mp-name-input');
    dom.mpCodeInput = $('mp-code-input');
    dom.mpBtnCreate = $('mp-btn-create');
    dom.mpBtnJoin = $('mp-btn-join');
    dom.mpRejoinBox = $('mp-rejoin-box');
    dom.mpRejoinCode = $('mp-rejoin-code');
    dom.mpBtnRejoin = $('mp-btn-rejoin');

    dom.mpWaitCode = $('mp-wait-code');
    dom.mpBtnCopyCode = $('mp-btn-copy-code');
    dom.mpBtnCopyLink = $('mp-btn-copy-link');
    dom.mpWaitMeta = $('mp-wait-meta');
    dom.mpWaitSeats = $('mp-wait-seats');
    dom.mpBtnLeaveWait = $('mp-btn-leave-wait');
    dom.mpWaitHint = $('mp-wait-hint');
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
    dom.mpBtnExit = $('mp-btn-exit');

    dom.mpOpponentsArea = $('mp-opponents-area');
    dom.mpLeftZone = $('mp-left-zone');
    dom.mpLeftTitle = $('mp-left-title');
    dom.mpLeftDiscardSlot = $('mp-left-discard-slot');
    dom.mpLeftHint = $('mp-left-hint');
    dom.mpLeftCount = $('mp-left-count');

    dom.mpDrawSlot = $('mp-draw-slot');
    dom.mpDrawHint = $('mp-draw-hint');
    dom.mpDrawCount = $('mp-draw-count');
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
        if (parsed.deck) { mp.prefs.deck = parsed.deck; }
        if (parsed.back) { mp.prefs.back = parsed.back; }
        if (parsed.code && parsed.token) {
          mp.code = parsed.code;
          mp.token = parsed.token;
        }
      }
      // Also inherit deck/back from solo settings if saved
      var soloRaw = window.localStorage.getItem('phasomsip_grandma_v6');
      if (soloRaw) {
        var solo = JSON.parse(soloRaw);
        if (solo && solo.settings) {
          if (solo.settings.deck) { mp.prefs.deck = solo.settings.deck; }
          if (solo.settings.back) { mp.prefs.back = solo.settings.back; }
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
      if (mp.room && mp.room.settings && mp.room.settings.mode === 'easy') {
        autoSortEasy();
      }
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
          // Auto-knock if dragging completed all 3 V-pairs!
          var flSync = getMyTurnFlags();
          if (mp.manualPairs.length === 3 && mp.handOrder.length === 6) {
            if (flSync.canThok) {
              window.setTimeout(function () { sendMpAction('knock_thok'); }, 350);
            } else if (flSync.canKinPick) {
              window.setTimeout(function () { sendMpAction('knock_kin'); }, 350);
            }
          }
        }
      }
      sanitizeManualPairs();
      if (mp.selectedCardId && getHandIndexById(mp.selectedCardId) === -1) {
        mp.selectedCardId = null;
      }
    }
  }

  function autoSortEasy() {
    var pairsIdx = findBestPartialPairs(mp.handOrder);
    var list = [];
    var used = {};
    var sorted = [];
    var i;
    for (i = 0; i < pairsIdx.length; i++) {
      var cA = mp.handOrder[pairsIdx[i][0]];
      var cB = mp.handOrder[pairsIdx[i][1]];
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
    wrap.className = cls;
    if (card && card.id) { wrap.setAttribute('data-card-id', card.id); }

    var div = document.createElement('div');
    if (opts.faceDown) {
      div.className = 'card sprite-back back-pos-' + mp.prefs.back + sizeClass;
      wrap.appendChild(div);
      return wrap;
    }

    var isEasy = (!mp.room || !mp.room.settings || mp.room.settings.mode === 'easy');
    var showAssist = (isEasy || opts.forceJokerHighlight);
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
  function openMpLobby() {
    mp.active = true;
    showError('');
    dom.titleScreen.className = 'hidden';
    dom.lobbyScreen.className = 'hidden';
    dom.rulesScreen.className = 'hidden';
    dom.gameScreen.className = 'hidden';
    dom.mpGameScreen.className = 'hidden';
    dom.mpResultOverlay.className = 'overlay hidden';
    dom.mpLobbyScreen.className = '';

    dom.mpNameInput.value = mp.prefs.name || '';
    syncPrefPills();

    if (mp.code && mp.token) {
      dom.mpRejoinCode.textContent = mp.code;
      dom.mpRejoinBox.className = 'mp-rejoin-box';
    } else {
      dom.mpRejoinBox.className = 'mp-rejoin-box hidden';
    }

    dom.mpSetupView.className = '';
    dom.mpWaitingView.className = 'hidden';
    stopPolling();
  }

  function closeMpToTitle() {
    mp.active = false;
    stopPolling();
    cancelMpDrag();
    dom.mpLobbyScreen.className = 'hidden';
    dom.mpGameScreen.className = 'hidden';
    dom.mpResultOverlay.className = 'overlay hidden';
    dom.titleScreen.className = '';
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
    markGroup('#mp-mode-group .mp-pill', 'data-val', mp.prefs.mode);
  }

  /* ---------------- POLLING ---------------- */
  function startPolling() {
    stopPolling();
    mp.pollTimer = window.setInterval(pollRoomOnce, 1100);
  }

  function stopPolling() {
    if (mp.pollTimer) {
      window.clearInterval(mp.pollTimer);
      mp.pollTimer = null;
    }
    mp.pollInFlight = false;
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
        }
        return;
      }
      if (data && !data.unchanged && data.room) {
        applyServerRoom(data.room);
      }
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
        return;
      }
      if (data && data.left) {
        clearSavedRoom();
        openMpLobby();
      }
    });
  }

  /* ---------------- APPLY ROOM STATE & RENDER ---------------- */
  function applyServerRoom(room) {
    var isNewRound = (room.status === 'PLAYING' && room.roundNum !== mp.lastRoundRendered);
    mp.room = room;
    mp.lastVersion = room.version;

    if (room.status === 'WAITING') {
      mp.lastRoundRendered = 0;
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
    if (isNewRound) {
      mp.lastRoundRendered = room.roundNum;
      syncHandFromServer(room.myHand || [], true);
    } else {
      syncHandFromServer(room.myHand || [], false);
    }

    renderMpTable();
    if (room.phase === 'ROUND_END' && room.lastResult) {
      renderMpResult(room.lastResult);
      dom.mpResultOverlay.className = 'overlay';
    } else {
      dom.mpResultOverlay.className = 'overlay hidden';
    }
  }

  function renderWaitingRoom() {
    var r = mp.room;
    var rate = BET_RATES[r.settings.bet] || BET_RATES.low;
    dom.mpWaitCode.textContent = r.code;
    dom.mpWaitMeta.textContent = 'ทุน ' + r.settings.startingMoney + ' ฿ • ' + rate.label + ' • ' +
      (r.settings.mode === 'easy' ? 'โหมดง่าย' : 'โหมดปกติ') + ' • สูงสุด ' + r.maxPlayers + ' คน';

    dom.mpWaitSeats.innerHTML = '';
    var i;
    for (i = 0; i < r.maxPlayers; i++) {
      var pl = r.players[i];
      var card = document.createElement('div');
      var cls = 'mp-seat-card';
      if (pl) {
        cls += ' filled';
        if (pl.seat === r.mySeat) { cls += ' is-me'; }
      }
      card.className = cls;

      var num = document.createElement('div');
      num.className = 'mp-seat-num';
      num.textContent = 'ที่นั่ง ' + (i + 1);
      card.appendChild(num);

      var nm = document.createElement('div');
      nm.className = 'mp-seat-name';
      nm.textContent = pl ? pl.name : 'ว่าง...';
      card.appendChild(nm);

      var tag = document.createElement('div');
      tag.className = 'mp-seat-tag';
      if (pl) {
        tag.textContent = pl.isHost ? 'เจ้ามือ (Host)' : (pl.seat === r.mySeat ? 'คุณ' : 'พร้อมเล่น');
      } else {
        tag.textContent = 'รอเพื่อนเข้า';
      }
      card.appendChild(tag);
      dom.mpWaitSeats.appendChild(card);
    }

    var me = r.players[r.mySeat];
    var canStart = (me && me.isHost && r.players.length >= 2);
    if (canStart) {
      dom.mpBtnStartMatch.textContent = 'เริ่มแจกไพ่! (' + r.players.length + ' คน)';
      dom.mpBtnStartMatch.className = 'btn btn-gold btn-xl pulse-btn';
      dom.mpWaitHint.textContent = 'พร้อมเริ่มวงไพ่แล้ว (วนทวนเข็มนาฬิกา)';
    } else {
      dom.mpBtnStartMatch.className = 'btn btn-gold btn-xl hidden';
      if (r.players.length < 2) {
        dom.mpWaitHint.textContent = 'รอเพื่อนเข้าห้องอย่างน้อย 2 คน (' + r.players.length + '/' + r.maxPlayers + ')...';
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
    if (me && me.debt > 0) {
      dom.mpHudMyDebt.textContent = 'หนี้ ' + me.debt + '฿';
      dom.mpHudMyDebt.className = 'hud-debt-tag';
      dom.mpDebtBanner.textContent = 'ติดหนี้: ' + me.debt + ' ฿ (หักตอนชนะ)';
      dom.mpDebtBanner.className = 'debt-banner';
    } else {
      dom.mpHudMyDebt.className = 'hud-debt-tag hidden';
      dom.mpDebtBanner.className = 'debt-banner hidden';
    }
    dom.mpMatAmount.textContent = (me ? me.cash : 0) + ' ฿';
    renderMyCashMat(me ? me.cash : 0, me ? me.debt : 0);

    dom.mpHudRound.textContent = String(r.roundNum);
    dom.mpHudJoker.textContent = r.jokerRank !== null ? RANK_LABELS[r.jokerRank] : '-';
    dom.mpHudDead.textContent = r.deadRank !== null ? RANK_LABELS[r.deadRank] : 'ไม่มี';
    dom.mpHudDeck.textContent = String(r.deckCount);

    // 2. Opponents in counter-clockwise visual order (Left-top = left neighbor -> Right-top = next player)
    dom.mpOpponentsArea.innerHTML = '';
    var n = r.players.length;
    var step;
    for (step = n - 1; step >= 1; step--) {
      var oSeat = (r.mySeat + step) % n;
      var opp = r.players[oSeat];
      var panel = document.createElement('div');
      var pCls = 'mp-opp-panel';
      if (r.turnSeat === oSeat && r.phase !== 'ROUND_END') { pCls += ' active-turn'; }
      if (r.kinPromptSeat === oSeat) { pCls += ' kin-alert'; }
      panel.className = pCls;

      var hdr = document.createElement('div');
      hdr.className = 'mp-opp-header';
      var nmEl = document.createElement('span');
      nmEl.className = 'mp-opp-name';
      nmEl.textContent = opp.name + (oSeat === r.leftSeat ? ' (ซ้าย)' : '');
      hdr.appendChild(nmEl);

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
      panel.appendChild(hdr);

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
      bdg.className = 'mp-opp-badge';
      if (r.kinPromptSeat === oSeat) {
        bdg.textContent = 'กำลังตัดสินใจกิน!';
      } else if (r.turnSeat === oSeat && r.phase !== 'ROUND_END') {
        bdg.textContent = 'กำลังเล่น...';
      } else {
        bdg.textContent = opp.cardCount + ' ใบ • ชนะ ' + opp.wins;
      }
      mid.appendChild(bdg);
      panel.appendChild(mid);

      dom.mpOpponentsArea.appendChild(panel);
    }

    // 3. Center Table
    dom.mpLeftTitle.textContent = 'กองทิ้ง ' + (leftPl ? leftPl.name : 'เพื่อน') + ' (ซ้าย)';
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
    dom.mpLeftCount.textContent = r.leftDiscardCount + ' ใบ';
    dom.mpLeftZone.className = 'table-zone' + (f.canPickLeft ? ' can-pick' : '');
    dom.mpLeftDiscardSlot.className = 'pile-slot' + (f.canPickLeft ? ' glow-action' : '');
    dom.mpLeftHint.textContent = 'แตะหรือลากเก็บลงมือ';
    dom.mpLeftHint.className = 'zone-hint' + (f.canPickLeft ? '' : ' hidden');

    // Draw Pile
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
    dom.mpDrawCount.textContent = r.deckCount + ' ใบ';
    dom.mpDrawSlot.className = 'pile-slot' + (f.canDraw ? ' glow-draw' : '');
    dom.mpDrawHint.className = 'zone-hint' + (f.canDraw ? '' : ' hidden');

    // Joker
    dom.mpJokerSlot.innerHTML = '';
    if (r.jokerCard) {
      dom.mpJokerSlot.appendChild(createCardEl(r.jokerCard, { size: 'md', forceJokerHighlight: true, hideBadges: true }));
    }
    if (r.deadRank !== null) {
      dom.mpDeadNote.textContent = 'ไพ่ขี้: เลข ' + RANK_LABELS[r.deadRank] + ' (ห้ามคู่)';
      dom.mpDeadNote.className = 'dead-note';
    } else {
      dom.mpDeadNote.textContent = 'ตานี้ไม่มีไพ่ขี้';
      dom.mpDeadNote.className = 'dead-note no-dead';
    }

    // Drawn Spotlight
    var isPop = (f.canDecideDrawn || f.canThok || f.canStealKin);
    var canDragDrawn = (f.canDecideDrawn || f.canThok) && !!r.drawnCard;
    if (r.drawnCard) {
      dom.mpDrawnSpotlight.className = 'center-pile-col';
      dom.mpDrawnSlot.className = 'pile-slot spotlight-slot' + (isPop ? ' spotlight-pop' : '');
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
      dom.mpDrawnSpotlight.className = 'center-pile-col hidden';
      dom.mpDrawnSlot.innerHTML = '';
    }

    // Right Discard Pile (Own)
    dom.mpRightDiscardSlot.innerHTML = '';
    if (r.myDiscardTop) {
      dom.mpRightDiscardSlot.appendChild(createCardEl(r.myDiscardTop, { size: 'md', hideBadges: true }));
    } else {
      dom.mpRightDiscardSlot.innerHTML = '<div class="empty-slot-label">ลากหรือแตะทิ้งฝั่งนี้</div>';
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
    var isWinPrompt = (f.canThok || f.canKinPick || f.canStealKin);
    var statusText = r.lastAction || '';
    if (f.canThok) {
      statusText = 'ไพ่น็อคแล้ว! กด "ถก! น็อคชนะ (+' + (rate.thok * (n - 1)) + ' ฿)" ได้เลย!';
    } else if (f.canStealKin) {
      statusText = 'ไพ่ที่เปิดจั่วทำให้คุณชนะ! กด "กิน! (+' + rate.kin + ' ฿)" ได้ก่อนเพื่อน!';
    } else if (f.canKinPick) {
      statusText = 'เก็บไพ่แล้วน็อคครบ! กด "กิน! (+' + rate.kin + ' ฿)" เลย!';
    } else if (f.canDecideDrawn) {
      statusText = 'คุณเปิดจั่วได้ ' + cardText(r.drawnCard) + ' — เลือก "เก็บเข้ามือ" หรือ "ทิ้งเลย"';
    } else if (f.canDiscardHand) {
      statusText = 'ตาคุณ: แตะหรือลากไพ่ 1 ใบไปทิ้งลงกองขวา';
    } else if (f.canPickLeft) {
      statusText = 'ตาคุณ: แตะ "กองจั่วกลาง" หรือ "เก็บไพ่ฝั่งซ้าย"';
    } else if (f.canDraw) {
      statusText = 'ตาคุณ: แตะ "กองจั่วกลาง" เพื่อเปิดไพ่';
    }
    dom.mpStatusBanner.textContent = statusText;
    dom.mpStatusBanner.className = isWinPrompt ? 'status-banner alert-win' : 'status-banner';

    dom.mpBtnThok.textContent = 'ถก! น็อคชนะ (+' + (rate.thok * (n - 1)) + ' ฿)';
    dom.mpBtnKin.textContent = 'กิน! น็อคชนะ (+' + rate.kin + ' ฿)';
    dom.mpBtnThok.className = 'btn btn-gold pulse-btn' + (f.canThok ? '' : ' hidden');
    dom.mpBtnKin.className = 'btn btn-emerald pulse-btn' + ((f.canKinPick || f.canStealKin) ? '' : ' hidden');
    dom.mpBtnPass.className = 'btn btn-secondary' + (f.canStealKin ? '' : ' hidden');
    dom.mpBtnKeep.className = 'btn btn-emerald' + (f.canDecideDrawn ? '' : ' hidden');
    dom.mpBtnDiscardDrawn.className = 'btn btn-danger' + (f.canDecideDrawn ? '' : ' hidden');
    if (f.canDecideDrawn && r.drawnCard) {
      dom.mpBtnKeep.textContent = 'เก็บ ' + cardText(r.drawnCard) + ' เข้ามือ';
      dom.mpBtnDiscardDrawn.textContent = 'ทิ้ง ' + cardText(r.drawnCard) + ' เลย';
    }

    var showDiscSel = (f.canDiscardHand && !!mp.selectedCardId && !isWinPrompt);
    dom.mpBtnDiscardSel.className = 'btn btn-danger' + (showDiscSel ? '' : ' hidden');
    if (showDiscSel) {
      var selCard = getHandCardById(mp.selectedCardId);
      if (selCard) {
        dom.mpBtnDiscardSel.textContent = 'ทิ้ง ' + cardText(selCard) + ' ลงกองขวา';
      }
    }
    var showSort = (r.settings.mode === 'easy' && !isWinPrompt);
    dom.mpBtnSort.className = 'btn btn-subtle' + (showSort ? '' : ' hidden');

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
                mp.manualPairs.splice(pairIndex, 1);
                mp.selectedCardId = null;
                showToast('แตกคู่เรียบร้อย!', 'normal');
                renderMpTable();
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
      var mpWinWord = (res.winType === 'tong') ? ' ตอง +' : ((res.winType === 'thok') ? ' ถก +' : ' กิน +');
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
      row.className = 'mp-res-hand-row' + (isWinner ? ' is-winner' : '');

      var info = document.createElement('div');
      info.className = 'mp-res-player-info';
      var nm = document.createElement('div');
      nm.className = 'mp-res-player-name';
      nm.textContent = h.name + (h.seat === r.mySeat ? ' (คุณ)' : '') + (isWinner ? ' \u2605' : '');
      info.appendChild(nm);
      var mn = document.createElement('div');
      mn.className = 'mp-res-player-money';
      mn.textContent = h.cash + ' ฿' + (h.debt > 0 ? (' (หนี้ ' + h.debt + ' ฿)') : '');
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

    if (res.type === 'win' && res.repaid > 0) {
      dom.mpResScores.textContent = res.winnerName + ' หักใช้หนี้อัตโนมัติ -' + res.repaid + ' ฿ (เข้ากระเป๋า +' + res.cashGain + ' ฿)';
    } else {
      dom.mpResScores.textContent = 'กด "เริ่มตาต่อไป" เพื่อแจกไพ่ตาที่ ' + (r.roundNum + 1);
    }

    if (me && me.cash <= 0) {
      dom.mpResBorrow.className = 'btn btn-emerald';
    } else {
      dom.mpResBorrow.className = 'btn btn-emerald hidden';
    }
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
        mp.selectedCardId = null;
        sendMpAction('discard', { cardId: cardId });
      } else {
        mp.selectedCardId = cardId;
        renderMpTable();
      }
      return;
    }

    if (hoverOverDiscard) {
      mp.selectedCardId = null;
      sendMpAction('discard', { cardId: cardId });
      return;
    }

    if (hoverTargetId) {
      var cDrag = getHandCardById(cardId);
      var cTarget = getHandCardById(hoverTargetId);
      if (cDrag && cTarget && canPairStandard(cDrag, cTarget)) {
        removePairForCard(cardId);
        removePairForCard(hoverTargetId);
        mp.manualPairs.push([hoverTargetId, cardId]);
        var dIdx = getHandIndexById(cardId);
        var moved = mp.handOrder.splice(dIdx, 1)[0];
        var tIdx = getHandIndexById(hoverTargetId);
        mp.handOrder.splice(tIdx + 1, 0, moved);
        showToast('จับคู่ ' + cardText(cTarget) + ' + ' + cardText(cDrag) + ' สำเร็จ!', 'ok');
        renderMpTable();
        // Auto-knock if player just completed all 3 V-pairs on a winning hand!
        var fl = getMyTurnFlags();
        if (mp.manualPairs.length === 3 && mp.handOrder.length === 6) {
          if (fl.canThok) {
            window.setTimeout(function () { sendMpAction('knock_thok'); }, 350);
          } else if (fl.canKinPick) {
            window.setTimeout(function () { sendMpAction('knock_kin'); }, 350);
          }
        }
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

    // Break pair or reorder in visual order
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
    if (didSplit) { showToast('แตกคู่แล้ว!', 'normal'); }
    renderMpTable();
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

    bindPillGroup('#mp-deck-pills .mp-pill', 'data-mp-deck', function (v) { mp.prefs.deck = v; saveMpSession(); });
    bindPillGroup('#mp-back-pills .mp-pill', 'data-mp-back', function (v) { mp.prefs.back = v; saveMpSession(); });
    bindPillGroup('#mp-maxplayers-group .mp-pill', 'data-val', function (v) { mp.prefs.maxPlayers = parseInt(v, 10) || 4; });
    bindPillGroup('#mp-cash-group .mp-pill', 'data-val', function (v) { mp.prefs.startingMoney = parseInt(v, 10) || 100; });
    bindPillGroup('#mp-bet-group .mp-pill', 'data-val', function (v) { mp.prefs.bet = v; });
    bindPillGroup('#mp-mode-group .mp-pill', 'data-val', function (v) { mp.prefs.mode = v; });

    dom.mpBtnCreate.onclick = function () {
      if (mp.actionBusy) { return; }
      showError('');
      mp.prefs.name = (dom.mpNameInput.value || '').trim();
      saveMpSession();
      mp.actionBusy = true;
      dom.mpBtnCreate.textContent = 'กำลังสร้างห้อง...';
      apiRequest('POST', './api/rooms', {
        action: 'create',
        name: mp.prefs.name || 'เจ้ามือ',
        maxPlayers: mp.prefs.maxPlayers,
        startingMoney: mp.prefs.startingMoney,
        bet: mp.prefs.bet,
        mode: mp.prefs.mode
      }, function (err, data) {
        mp.actionBusy = false;
        dom.mpBtnCreate.textContent = 'สร้างห้องเลย!';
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
      var code = (dom.mpCodeInput.value || '').replace(/\D/g, '');
      if (code.length < 4) { showError('กรุณากรอกรหัสห้อง 4 หลัก'); return; }
      mp.prefs.name = (dom.mpNameInput.value || '').trim();
      saveMpSession();
      mp.actionBusy = true;
      dom.mpBtnJoin.textContent = 'กำลังเข้าห้อง...';
      apiRequest('POST', './api/rooms', {
        action: 'join',
        code: code,
        name: mp.prefs.name || 'เพื่อน'
      }, function (err, data) {
        mp.actionBusy = false;
        dom.mpBtnJoin.textContent = 'เข้าห้องนี้';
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

    dom.mpBtnCopyCode.onclick = function () {
      if (mp.room) { copyTextToClipboard(mp.room.code, 'รหัสห้อง ' + mp.room.code); }
    };
    dom.mpBtnCopyLink.onclick = function () {
      if (!mp.room) { return; }
      var base = window.location.href.split('?')[0];
      copyTextToClipboard(base + '?room=' + mp.room.code, 'ลิงก์ชวนเพื่อน');
    };

    dom.mpBtnStartMatch.onclick = function () { sendMpAction('start'); };
    dom.mpBtnLeaveWait.onclick = function () { sendMpAction('leave'); };
    dom.mpBtnExit.onclick = function () {
      stopPolling();
      clearSavedRoom();
      openMpLobby();
    };
    dom.mpBtnRules.onclick = function () {
      if (dom.rulesOverlay) { dom.rulesOverlay.className = 'overlay'; }
    };

    // Table actions
    dom.mpLeftDiscardSlot.onclick = function () {
      if (Date.now() - lastDragEndMs < 400) { return; }
      if (getMyTurnFlags().canPickLeft) { sendMpAction('pick_left'); }
    };
    dom.mpDrawSlot.onclick = function () {
      if (getMyTurnFlags().canDraw) { sendMpAction('draw'); }
    };
    dom.mpRightDiscardSlot.onclick = function () {
      var f = getMyTurnFlags();
      if (f.canDecideDrawn) { sendMpAction('discard_drawn'); return; }
      if (f.canDiscardHand && mp.selectedCardId) {
        var cid = mp.selectedCardId;
        mp.selectedCardId = null;
        sendMpAction('discard', { cardId: cid });
      }
    };

    dom.mpBtnThok.onclick = function () { sendMpAction('knock_thok'); };
    dom.mpBtnKin.onclick = function () { sendMpAction('knock_kin'); };
    dom.mpBtnPass.onclick = function () { sendMpAction('pass_kin'); };
    dom.mpBtnKeep.onclick = function () { sendMpAction('keep_drawn'); };
    dom.mpBtnDiscardDrawn.onclick = function () { sendMpAction('discard_drawn'); };
    dom.mpBtnDiscardSel.onclick = function () {
      if (mp.selectedCardId) {
        var cid = mp.selectedCardId;
        mp.selectedCardId = null;
        sendMpAction('discard', { cardId: cid });
      }
    };
    dom.mpBtnSort.onclick = function () {
      autoSortEasy();
      renderMpTable();
    };

    dom.mpResNext.onclick = function () { sendMpAction('next_round'); };
    dom.mpResBorrow.onclick = function () { sendMpAction('borrow'); };
    dom.mpResLeave.onclick = function () {
      stopPolling();
      clearSavedRoom();
      openMpLobby();
    };

    // Global drag listeners for multiplayer hand
    document.addEventListener('mousemove', onMpDragMove, false);
    document.addEventListener('mouseup', onMpDragEnd, false);
    document.addEventListener('touchmove', onMpDragMove, false);
    document.addEventListener('touchend', onMpDragEnd, false);
    document.addEventListener('touchcancel', onMpDragEnd, false);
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
