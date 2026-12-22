'use strict';

var crypto = require('crypto');

var SUITS = ['S', 'H', 'D', 'C'];
var SUIT_SYMBOL = { S: '\u2660', H: '\u2665', D: '\u2666', C: '\u2663' };
var SUIT_NAMES_TH = { S: 'โพดำ \u2660', H: 'โพแดง \u2665', D: 'ข้าวหลามตัด \u2666', C: 'ดอกจิก \u2663' };
var RANK_LABELS = {
  1: 'A', 2: '2', 3: '3', 4: '4', 5: '5',
  6: '6', 7: '7', 8: '8', 9: '9', 10: '10',
  11: 'J', 12: 'Q', 13: 'K'
};
var BET_RATES = {
  low:  { key: 'low',  label: 'กิน 1฿ / ถก 2฿',   kin: 1,  thok: 2,  tong: 3,  flush: 4,  court: 5 },
  mid:  { key: 'mid',  label: 'กิน 5฿ / ถก 10฿',  kin: 5,  thok: 10, tong: 15, flush: 20, court: 25 },
  high: { key: 'high', label: 'กิน 20฿ / ถก 40฿', kin: 20, thok: 40, tong: 60, flush: 80, court: 100 }
};

function getBetRate(key) {
  return BET_RATES[key] || BET_RATES.low;
}

function genToken() {
  return crypto.randomBytes(16).toString('hex');
}

function genRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function createDeck() {
  var deck = [];
  var s, r;
  for (s = 0; s < SUITS.length; s++) {
    for (r = 1; r <= 13; r++) {
      deck.push({ id: SUITS[s] + '_' + r, suit: SUITS[s], rank: r });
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
  return card.rank === jokerRank;
}

function isDead(card, deadRank) {
  return deadRank !== null && card.rank === deadRank;
}

function getRankStrength(rank) {
  // K (13) > Q (12) > J (11) > 10 > 9 > ... > 2 > A (1)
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
      var matched = [];
      for (i = 0; i < hand5.length; i++) {
        if (hand5[i].rank === rankNum) { matched.push(hand5[i]); }
      }
      return {
        type: 'tong',
        rank: rankNum,
        strength: getRankStrength(rankNum),
        label: 'ตอง ' + RANK_LABELS[rankNum],
        cards: matched.slice(0, 3)
      };
    }
  }
  return null;
}

function canPairStandard(a, b, jokerRank, deadRank) {
  if (isDead(a, deadRank) || isDead(b, deadRank)) { return false; }
  if (isJoker(a, jokerRank) || isJoker(b, jokerRank)) { return true; }
  if (a.rank <= 9 && b.rank <= 9) { return (a.rank + b.rank) === 10; }
  if (a.rank >= 10 && b.rank >= 10) { return a.rank === b.rank; }
  return false;
}

function findThreePairs(cards, pairFn, jokerRank, deadRank) {
  var used = [false, false, false, false, false, false];
  var result = [];

  function backtrack(pairsFound) {
    if (pairsFound === 3) { return true; }
    var first = -1;
    var i;
    for (i = 0; i < 6; i++) {
      if (!used[i]) { first = i; break; }
    }
    if (first === -1) { return false; }
    used[first] = true;
    for (i = first + 1; i < 6; i++) {
      if (!used[i] && pairFn(cards[first], cards[i], jokerRank, deadRank)) {
        used[i] = true;
        result.push([cards[first], cards[i]]);
        if (backtrack(pairsFound + 1)) { return true; }
        result.pop();
        used[i] = false;
      }
    }
    used[first] = false;
    return false;
  }

  return backtrack(0) ? result : null;
}

function getFlushSuit(cards, jokerRank) {
  if (!cards || cards.length !== 6) { return null; }
  var targetSuit = null;
  var i;
  for (i = 0; i < 6; i++) {
    if (isJoker(cards[i], jokerRank)) { continue; }
    if (targetSuit === null) { targetSuit = cards[i].suit; }
    else if (cards[i].suit !== targetSuit) { return null; }
  }
  return targetSuit || cards[0].suit;
}

function evaluateWin(cards, jokerRank, deadRank, playerCount) {
  if (!cards || cards.length !== 6) { return null; }
  var i;
  for (i = 0; i < 6; i++) {
    if (isDead(cards[i], deadRank)) { return null; }
  }

  var stdPairs = findThreePairs(cards, canPairStandard, jokerRank, deadRank);

  // #1 Highest Jackpot (5x): All 6 Court cards (K, Q, J — or 10, J, Q, K when 4 players)
  var minCourtRank = (playerCount >= 4) ? 10 : 11;
  var allCourt = true;
  for (i = 0; i < 6; i++) {
    if (!isJoker(cards[i], jokerRank) && cards[i].rank < minCourtRank) {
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

  // #2 Second Jackpot (4x): All 6 same suit/symbol
  var flushSuit = getFlushSuit(cards, jokerRank);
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

  if (stdPairs) {
    return { type: 'pairs', label: 'จับคู่ครบ 3 คู่', pairs: stdPairs };
  }

  return null;
}

var VALID_AVATARS = { spade: 1, heart: 1, diamond: 1, club: 1, king: 1, queen: 1, star: 1, baht: 1 };
var ONLINE_BOT_NAMES = [
  'บอทป้าแจ่ม', 'บอทลุงเปี๊ยก', 'บอทเจ๊หมวย', 'บอทคุณยาย',
  'บอทคุณตา', 'บอทลุงสมชาย', 'บอทป้าศรี', 'บอทอาแปะ',
  'บอทน้าต้อย', 'บอทป้าแมว', 'บอทลุงดำ', 'บอทเจ๊ง้อ',
  'บอทเฮียฮ้อ', 'บอทอาม่า', 'บอทลุงช้าง', 'บอทพี่กบ'
];

function sanitizeAvatar(av, fallbackIdx) {
  if (av && VALID_AVATARS[av]) { return av; }
  var list = ['spade', 'heart', 'diamond', 'club', 'king', 'queen', 'star', 'baht'];
  return list[(fallbackIdx || 0) % list.length];
}

function pickOnlineBotName(room) {
  var used = {};
  var i;
  for (i = 0; i < room.players.length; i++) {
    used[room.players[i].name] = true;
  }
  var avail = [];
  for (i = 0; i < ONLINE_BOT_NAMES.length; i++) {
    if (!used[ONLINE_BOT_NAMES[i]]) { avail.push(ONLINE_BOT_NAMES[i]); }
  }
  var pool = avail.length > 0 ? avail : ONLINE_BOT_NAMES;
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomBotCash() {
  return 100 + Math.floor(Math.random() * 401); // 100 - 500 Baht
}

function findBestPartialPairs(cards, jokerRank, deadRank) {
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
        if (canPairStandard(cards[a], cards[b], jokerRank, deadRank)) {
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

function scoreBotHand5(cards, jokerRank, deadRank, playerCount) {
  var score = 0;
  var i, deadCnt = 0, jokerCnt = 0, courtCnt = 0;
  var suitCnt = { S: 0, H: 0, D: 0, C: 0 };
  var minCourt = (playerCount >= 4) ? 10 : 11;
  for (i = 0; i < cards.length; i++) {
    if (isDead(cards[i], deadRank)) { deadCnt++; }
    if (isJoker(cards[i], jokerRank)) { jokerCnt++; courtCnt++; }
    else {
      if (cards[i].rank >= minCourt) { courtCnt++; }
      suitCnt[cards[i].suit] = (suitCnt[cards[i].suit] || 0) + 1;
    }
  }
  var maxSuit = Math.max(suitCnt.S, suitCnt.H, suitCnt.D, suitCnt.C) + jokerCnt;
  score -= deadCnt * 120;
  score += findBestPartialPairs(cards, jokerRank, deadRank).length * 100;
  score += jokerCnt * 45;
  if (deadCnt === 0) {
    if (courtCnt >= 5) { score += 180; }
    else if (courtCnt >= 4) { score += 70; }
    if (maxSuit >= 5) { score += 150; }
    else if (maxSuit >= 4) { score += 60; }
  }
  return score;
}

function chooseOnlineBotDiscardIdx(hand6, jokerRank, deadRank, playerCount, excludeId, preferLast) {
  var bestIdx = -1;
  var bestScore = -999999;
  var i, j, sub, sc;
  for (i = 0; i < hand6.length; i++) {
    if (excludeId && hand6[i] && hand6[i].id === excludeId) { continue; }
    sub = [];
    for (j = 0; j < hand6.length; j++) { if (j !== i) { sub.push(hand6[j]); } }
    sc = scoreBotHand5(sub, jokerRank, deadRank, playerCount);
    if (isDead(hand6[i], deadRank)) { sc += 55; }
    if (isJoker(hand6[i], jokerRank)) { sc -= 38; }
    if (preferLast && i === hand6.length - 1) { sc += 0.6; }
    else { sc += Math.random() * 0.4; }
    if (sc > bestScore) { bestScore = sc; bestIdx = i; }
  }
  return (bestIdx === -1) ? 0 : bestIdx;
}

function shouldOnlineBotPick(topCard, hand5, jokerRank, deadRank, playerCount, deckLen) {
  if (!topCard || deckLen === 0 || isDead(topCard, deadRank) || isJoker(topCard, jokerRank)) { return false; }
  var test6 = hand5.concat([topCard]);
  var curSc = scoreBotHand5(hand5, jokerRank, deadRank, playerCount);
  var dIdx = chooseOnlineBotDiscardIdx(test6, jokerRank, deadRank, playerCount, topCard.id, false);
  if (dIdx === test6.length - 1) { return false; }
  var next5 = [];
  var i;
  for (i = 0; i < test6.length; i++) { if (i !== dIdx) { next5.push(test6[i]); } }
  return (scoreBotHand5(next5, jokerRank, deadRank, playerCount) >= curSc + 75);
}

function sanitizeWalletAmount(val, fallback) {
  var n = parseInt(val, 10);
  if (isNaN(n) || n < 0) { return (typeof fallback === 'number') ? fallback : 100; }
  return Math.min(999999, n);
}

function createRoomDoc(code, hostName, opts) {
  var hostCash = (opts && typeof opts.cash === 'number' && !isNaN(opts.cash))
    ? sanitizeWalletAmount(opts.cash, 100)
    : ((opts && (opts.startingMoney === 100 || opts.startingMoney === 200 || opts.startingMoney === 500)) ? opts.startingMoney : 100);
  var betKey = (opts && BET_RATES[opts.bet]) ? opts.bet : 'low';
  var mode = (opts && opts.mode === 'normal') ? 'normal' : 'easy';
  var maxPlayers = (opts && opts.maxPlayers >= 2 && opts.maxPlayers <= 4) ? opts.maxPlayers : 4;
  var hostToken = genToken();
  var cleanName = sanitizeName(hostName, 'เจ้ามือ');
  var hostAvatar = sanitizeAvatar(opts && opts.avatar, 0);
  var now = new Date();

  return {
    code: code,
    version: 1,
    createdAt: now,
    updatedAt: now,
    status: 'WAITING', // 'WAITING' | 'PLAYING'
    maxPlayers: maxPlayers,
    settings: {
      startingMoney: hostCash,
      useRealWallet: true,
      bet: betKey,
      mode: mode
    },
    roundNum: 0,
    nextStarterSeat: 0,
    turnSeat: 0,
    turnStartedAt: Date.now(),
    phase: 'WAITING',
    deck: [],
    jokerCard: null,
    jokerRank: null,
    deadRank: null,
    drawnCard: null,
    drawnOwnerSeat: null,
    lastAcquireSource: null,
    lastFeederSeat: null,
    pickedCardId: null,
    turnKnockBlocked: false,
    kinQueue: [],
    winQueue: [],
    lastTongBonus: null,
    lastEmote: null,
    lastAction: cleanName + ' สร้างห้องเรียบร้อย — รอเพื่อนเข้าห้อง (หรือกดเพิ่มบอทได้)',
    lastResult: null,
    players: [
      {
        seat: 0,
        name: cleanName,
        avatar: hostAvatar,
        token: hostToken,
        isHost: true,
        isBot: false,
        readyNext: false,
        speech: '',
        cash: hostCash,
        debt: 0,
        wins: 0,
        hand: [],
        discard: [],
        lastSeen: now
      }
    ]
  };
}

function sanitizeName(name, fallback) {
  var s = String(name || '').replace(/[\r\n\t<>]/g, '').trim();
  if (!s) { s = fallback || 'ผู้เล่น'; }
  if (s.length > 14) { s = s.slice(0, 14); }
  return s;
}

function joinRoom(room, playerName, playerAvatar, playerCash) {
  if (room.status !== 'WAITING') {
    return { error: 'ห้องนี้เริ่มเล่นไปแล้ว กรุณารอตาใหม่หรือสร้างห้องใหม่' };
  }
  if (room.players.length >= room.maxPlayers) {
    return { error: 'ห้องเต็มแล้ว (' + room.maxPlayers + '/' + room.maxPlayers + ' คน)' };
  }
  var joinCash = (typeof playerCash === 'number' && !isNaN(playerCash))
    ? sanitizeWalletAmount(playerCash, 0)
    : 0;
  if (joinCash <= 0) {
    return { error: 'เงินในกระเป๋าหมด (0 ฿) ไม่สามารถเข้าโต๊ะออนไลน์ได้ — ไปเล่นโหมดปกติเก็บเงินก่อนนะ!' };
  }
  var seat = room.players.length;
  var token = genToken();
  var cleanName = sanitizeName(playerName, 'ผู้เล่น ' + (seat + 1));
  var cleanAv = sanitizeAvatar(playerAvatar, seat);
  var now = new Date();

  room.players.push({
    seat: seat,
    name: cleanName,
    avatar: cleanAv,
    token: token,
    isHost: false,
    isBot: false,
    readyNext: false,
    speech: '',
    cash: joinCash,
    debt: 0,
    wins: 0,
    hand: [],
    discard: [],
    lastSeen: now
  });
  room.lastAction = cleanName + ' เข้าห้องแล้ว (' + room.players.length + '/' + room.maxPlayers + ' คน)';
  room.updatedAt = now;
  return { seat: seat, token: token };
}

function findPlayerByToken(room, token) {
  if (!token) { return null; }
  var i;
  for (i = 0; i < room.players.length; i++) {
    if (room.players[i].token === token) {
      return room.players[i];
    }
  }
  return null;
}

function hasRealHumanPlayers(room) {
  if (!room || !room.players || room.players.length === 0) { return false; }
  var i;
  for (i = 0; i < room.players.length; i++) {
    if (!room.players[i].isBot) { return true; }
  }
  return false;
}

function hasAliveHumanPlayers(room) {
  if (!room || !room.players || room.players.length === 0) { return false; }
  var i;
  for (i = 0; i < room.players.length; i++) {
    if (!room.players[i].isBot && room.players[i].cash > 0) { return true; }
  }
  return false;
}

function startRound(room, actorSeat) {
  var actor = room.players[actorSeat];
  if (!actor) { return { error: 'ไม่พบข้อมูลผู้เล่น' }; }
  if (room.status === 'WAITING' && !actor.isHost) {
    return { error: 'รอเจ้ามือกดเริ่มเกม' };
  }
  if (room.status === 'PLAYING' && room.phase !== 'ROUND_END') {
    return { error: 'ตานี้ยังไม่จบ' };
  }
  if (room.players.length < 2) {
    return { error: 'ต้องมีผู้เล่นอย่างน้อย 2 คนจึงจะเริ่มได้' };
  }

  // Online Rule: NO loans/debt! Anyone with 0 Baht is kicked out before next round starts!
  var kickedNames = [];
  var keptPlayers = [];
  var prevStarterToken = (room.players[room.nextStarterSeat]) ? room.players[room.nextStarterSeat].token : null;
  var prevStarterName = (room.players[room.nextStarterSeat]) ? room.players[room.nextStarterSeat].name : null;
  var i;
  for (i = 0; i < room.players.length; i++) {
    if (room.players[i].cash <= 0) {
      kickedNames.push(room.players[i].name);
    } else {
      keptPlayers.push(room.players[i]);
    }
  }
  if (keptPlayers.length < 2) {
    return { error: 'เหลือผู้เล่นที่มีเงินไม่ถึง 2 คน (คนหมดตัวถูกดีดออกจากห้องแล้ว กรุณาสร้างห้องใหม่)' };
  }
  var hasHumanKept = false;
  for (i = 0; i < keptPlayers.length; i++) {
    if (!keptPlayers[i].isBot) { hasHumanKept = true; break; }
  }
  if (!hasHumanKept) {
    return { ok: true, deleted: true };
  }
  // Re-index seats & preserve host + next starter cleanly
  var hasHost = false;
  var newStarterSeat = 0;
  for (i = 0; i < keptPlayers.length; i++) {
    keptPlayers[i].seat = i;
    keptPlayers[i].hand = [];
    keptPlayers[i].discard = [];
    keptPlayers[i].debt = 0;
    keptPlayers[i].readyNext = false;
    keptPlayers[i].speech = '';
    if (keptPlayers[i].isHost) { hasHost = true; }
    if ((prevStarterToken && keptPlayers[i].token === prevStarterToken) ||
        (!prevStarterToken && prevStarterName && keptPlayers[i].name === prevStarterName)) {
      newStarterSeat = i;
    }
  }
  if (!hasHost) {
    for (i = 0; i < keptPlayers.length; i++) {
      if (!keptPlayers[i].isBot) { keptPlayers[i].isHost = true; break; }
    }
  }
  room.players = keptPlayers;
  room.nextStarterSeat = newStarterSeat;

  var n = room.players.length;
  room.status = 'PLAYING';
  room.roundNum += 1;
  room.deck = shuffleDeck(createDeck());
  for (i = 0; i < 5; i++) {
    var p;
    for (p = 0; p < n; p++) {
      room.players[p].hand.push(room.deck.pop());
    }
  }
  room.jokerCard = room.deck.pop();
  room.jokerRank = room.jokerCard.rank;
  room.deadRank = getDeadRank(room.jokerRank);
  room.drawnCard = null;
  room.drawnOwnerSeat = null;
  room.lastAcquireSource = null;
  room.lastFeederSeat = null;
  room.pickedCardId = null;
  room.turnKnockBlocked = false;
  room.kinQueue = [];
  room.winQueue = [];
  room.lastTongBonus = null;
  room.lastResult = null;

  if (room.nextStarterSeat < 0 || room.nextStarterSeat >= n) {
    room.nextStarterSeat = 0;
  }
  room.turnSeat = room.nextStarterSeat;
  room.turnStartedAt = Date.now();
  room.phase = 'CHOOSE';

  // Rule: Opening 3-of-a-kind (ตอง) on the deal pays an IMMEDIATE 3x BONUS from everyone (capped at available cash, NO debt!),
  // and the round CONTINUES normally unless fewer than 2 players still have cash > 0!
  var tongCandidates = [];
  for (i = 0; i < n; i++) {
    var tInfo = findOpeningTong(room.players[i].hand);
    if (tInfo) {
      tongCandidates.push({ seat: i, name: room.players[i].name, tong: tInfo });
    }
  }
  var tongBonusNote = '';
  if (tongCandidates.length > 0) {
    tongCandidates.sort(function (a, b) { return b.tong.strength - a.tong.strength; });
    var best = tongCandidates[0];
    var rateTong = getBetRate(room.settings.bet).tong;
    var bonusWinner = room.players[best.seat];
    var bonusTotal = 0;
    for (i = 0; i < n; i++) {
      if (i === best.seat) { continue; }
      var payAmt = Math.min(room.players[i].cash, rateTong);
      room.players[i].cash -= payAmt;
      bonusTotal += payAmt;
    }
    bonusWinner.cash += bonusTotal;
    room.lastTongBonus = {
      roundNum: room.roundNum,
      winnerSeat: best.seat,
      winnerName: best.name,
      label: best.tong.label,
      cards: best.tong.cards || [],
      totalWon: bonusTotal
    };
    tongBonusNote = 'โบนัสตอง! ' + best.name + ' ได้ ' + best.tong.label + ' รับ +' + bonusTotal + ' ฿ จากทุกคน! • ';
  }

  var starter = room.players[room.turnSeat];
  var note = tongBonusNote + 'เริ่มตาที่ ' + room.roundNum + ' — ' + starter.name + ' เริ่มก่อน';
  if (kickedNames.length > 0) {
    note += ' (หมดตัวโดนดีดออก: ' + kickedNames.join(', ') + ')';
  }
  room.lastAction = note;
  room.updatedAt = new Date();
  return { ok: true };
}

function finishWinRound(room, winnerSeat, winType, winInfo, feederSeat, descText) {
  var rate = getBetRate(room.settings.bet);
  var n = room.players.length;
  var winner = room.players[winnerSeat];
  var payments = [];
  var totalWon = 0;
  var i;

  var isCourtWin = !!(winInfo && winInfo.isCourtWin);
  var isFlushWin = !!(winInfo && winInfo.isFlush);
  // Online Rule: Winner collects from EVERY other player capped at available cash — NO DEBT! Anyone at 0 Baht is kicked!
  var perPerson = isCourtWin
    ? rate.court
    : (isFlushWin ? rate.flush : ((winType === 'tong') ? rate.tong : ((winType === 'thok') ? rate.thok : rate.kin)));
  var kickedNames = [];
  for (i = 0; i < n; i++) {
    if (i === winnerSeat) { continue; }
    var loser = room.players[i];
    var paid = Math.min(loser.cash, perPerson);
    loser.cash = Math.max(0, loser.cash - paid);
    totalWon += paid;
    payments.push({ seat: i, name: loser.name, delta: -paid, paidFromCash: paid, shortfall: 0 });
    if (loser.cash <= 0) {
      kickedNames.push(loser.name);
    }
  }

  winner.cash += totalWon;
  winner.wins += 1;

  var aliveAfter = 0;
  for (i = 0; i < n; i++) {
    room.players[i].readyNext = false;
    if (room.players[i].cash > 0) { aliveAfter++; }
  }
  winner.speech = isCourtWin ? '\uD83D\uDD25 ไพ่ขอบ 5×!' : (isFlushWin ? '\uD83D\uDC8E ดอกล้วน 4×!' : (winType === 'thok' ? '\uD83C\uDF89 ถก!' : '\uD83C\uDF89 กิน!'));

  room.nextStarterSeat = winnerSeat;
  room.phase = 'ROUND_END';
  room.turnStartedAt = Date.now();
  room.drawnCard = null;
  room.drawnOwnerSeat = null;
  room.pickedCardId = null;
  room.turnKnockBlocked = false;
  room.kinQueue = [];
  room.winQueue = [];

  var jokerNote = (room.jokerRank !== null && RANK_LABELS[room.jokerRank]) ? (' • โจ๊กตานี้: ' + RANK_LABELS[room.jokerRank]) : '';
  var kickNote = (kickedNames.length > 0) ? (' • หมดตัวโดนดีดออก: ' + kickedNames.join(', ')) : '';
  room.lastResult = {
    type: 'win',
    winType: winType,
    isCourtWin: isCourtWin,
    isFlush: isFlushWin,
    jokerRank: room.jokerRank,
    winnerSeat: winnerSeat,
    winnerName: winner.name,
    winLabel: winInfo.label,
    winPairs: winInfo.pairs || null,
    totalWon: totalWon,
    repaid: 0,
    cashGain: totalWon,
    payments: payments,
    kickedNames: kickedNames,
    aliveAfter: aliveAfter,
    desc: descText + jokerNote + kickNote + (aliveAfter >= 2 ? (' • ตาหน้า ' + winner.name + ' ได้เริ่มก่อน') : ' • เหลือผู้รอดชีวิตคนเดียว จบวงแล้ว!'),
    hands: room.players.map(function (pl) {
      return {
        seat: pl.seat,
        name: pl.name,
        avatar: pl.avatar || sanitizeAvatar(null, pl.seat),
        isBot: !!pl.isBot,
        cash: pl.cash,
        debt: 0,
        kicked: (pl.cash <= 0),
        hand: pl.hand.slice()
      };
    })
  };
  var winTag = isCourtWin ? ' ไพ่ขอบ 5×! ชนะ +' : (isFlushWin ? ' ดอกล้วน 4×! ชนะ +' : (winType === 'tong' ? ' ตอง! ชนะ +' : (winType === 'thok' ? ' ถก! ชนะ +' : ' กิน! ชนะ +')));
  room.lastAction = winner.name + winTag + totalWon + ' ฿';
  room.updatedAt = new Date();
}

function finishDrawRound(room) {
  room.phase = 'ROUND_END';
  room.turnStartedAt = Date.now();
  room.drawnCard = null;
  room.drawnOwnerSeat = null;
  room.pickedCardId = null;
  room.turnKnockBlocked = false;
  room.kinQueue = [];
  room.winQueue = [];
  var i, aliveAfter = 0;
  for (i = 0; i < room.players.length; i++) {
    room.players[i].readyNext = false;
    if (room.players[i].cash > 0) { aliveAfter++; }
  }

  var starter = room.players[room.nextStarterSeat] || room.players[0];
  room.lastResult = {
    type: 'draw',
    aliveAfter: aliveAfter,
    kickedNames: [],
    desc: 'ไพ่ในกองจั่วหมดแล้ว เสมอกัน (0 ฿) • ตาหน้า ' + starter.name + ' เริ่มก่อนเหมือนเดิม',
    hands: room.players.map(function (pl) {
      return {
        seat: pl.seat,
        name: pl.name,
        avatar: pl.avatar || sanitizeAvatar(null, pl.seat),
        isBot: !!pl.isBot,
        cash: pl.cash,
        debt: 0,
        kicked: (pl.cash <= 0),
        hand: pl.hand.slice()
      };
    })
  };
  room.lastAction = 'ไพ่กองกลางหมดแล้ว — เสมอกัน!';
  room.updatedAt = new Date();
}

function advanceTurn(room) {
  var n = room.players.length;
  var prevSeat = room.turnSeat;
  var nextSeat = (prevSeat + 1) % n;

  // Rule: Cannot knock from a discard pile, so if center deck is empty, round ends in Draw!
  if (room.deck.length === 0) {
    finishDrawRound(room);
    return;
  }

  room.turnSeat = nextSeat;
  room.turnStartedAt = Date.now();
  room.phase = 'CHOOSE';
  room.lastAcquireSource = null;
  room.lastFeederSeat = null;
  room.pickedCardId = null;
  room.turnKnockBlocked = false;
  room.kinQueue = [];
  room.winQueue = [];
}

function getWinPayoutTotal(rate, winInfo, isDrawer, playerCount) {
  var perPerson = winInfo.isCourtWin
    ? rate.court
    : (winInfo.isFlush ? rate.flush : (isDrawer ? rate.thok : rate.kin));
  return perPerson * Math.max(1, playerCount - 1);
}

function buildDrawWinQueue(room, drawerSeat, flipped) {
  var n = room.players.length;
  var rate = getBetRate(room.settings.bet);
  var drawnIsJoker = isJoker(flipped, room.jokerRank);
  var list = [];
  var step;
  for (step = 0; step < n; step++) {
    var seat = (drawerSeat + step) % n;
    var isDrawer = (step === 0);
    // Rule: Drawn Joker can ONLY be claimed by the drawer (nobody can steal-กิน!)
    if (!isDrawer && drawnIsJoker) { continue; }
    var pl = room.players[seat];
    var wInfo = evaluateWin(pl.hand.concat([flipped]), room.jokerRank, room.deadRank, n);
    if (wInfo) {
      list.push({
        seat: seat,
        isDrawer: isDrawer,
        step: step,
        payout: getWinPayoutTotal(rate, wInfo, isDrawer, n),
        isCourtWin: !!wInfo.isCourtWin,
        isFlush: !!wInfo.isFlush,
        label: wInfo.label
      });
    }
  }
  // Rule: Higher money payout wins priority; ties break by counter-clockwise order!
  list.sort(function (a, b) {
    if (b.payout !== a.payout) { return b.payout - a.payout; }
    return a.step - b.step;
  });
  return list;
}

function activateTopWinQueueCandidate(room, flipped, actionPrefix) {
  var queue = room.winQueue || [];
  if (queue.length > 0) {
    var top = queue[0];
    var targetPl = room.players[top.seat];
    if (top.isDrawer) {
      room.phase = 'CAN_THOK';
      room.kinQueue = [];
      room.lastAction = actionPrefix + (targetPl ? targetPl.name : '') + ' พร้อมน็อค (' + top.label + ' +' + top.payout + ' ฿)!';
    } else {
      room.phase = 'STEAL_KIN';
      room.kinQueue = [top.seat];
      room.lastAction = actionPrefix + 'รอ ' + (targetPl ? targetPl.name : '') + ' ตัดสินใจกิน (' + top.label + ' +' + top.payout + ' ฿)!';
    }
    return true;
  }
  room.kinQueue = [];
  room.phase = 'DECIDE_DRAWN';
  var drawer = room.players[room.drawnOwnerSeat];
  room.lastAction = actionPrefix + (drawer ? (drawer.name + ' เลือกเก็บหรือทิ้ง ' + cardText(flipped)) : '');
  return false;
}

var ALLOWED_EMOTES = {
  fast: '\uD83D\uDD25 เร็วหน่อยจ้า!',
  nokin: '\uD83D\uDE31 อย่ากินนะ!',
  wow: '\uD83D\uDC4F โอ้โห สุดยอด!',
  haha: '\uD83D\uDE02 ฮ่าๆ',
  pray: '\uD83D\uDE4F สาธุ ขอใบดีๆ!',
  hot: '\uD83D\uDE0E มือขึ้นสุดๆ!',
  cry: '\uD83D\uDE2D โดนอีกแล้ว!',
  love: '\u2764\uFE0F รักนะจ๊ะ'
};

function getReadyNextSummary(room) {
  var required = 0;
  var ready = 0;
  var totalAlive = 0;
  var i;
  for (i = 0; i < room.players.length; i++) {
    var p = room.players[i];
    if (p.cash > 0) {
      totalAlive++;
      if (!p.isBot) {
        required++;
        if (p.readyNext) { ready++; }
      }
    }
  }
  return { ready: ready, required: required, totalAlive: totalAlive };
}

function applyAction(room, seat, action, payload) {
  var n = room.players.length;
  var player = room.players[seat];
  if (!player) { return { error: 'ไม่พบผู้เล่นในห้องนี้' }; }
  player.lastSeen = new Date();

  if (action === 'start') {
    return startRound(room, seat);
  }

  // Rule: To start the NEXT round, EVERY alive human player must press Ready!
  if (action === 'next_round' || action === 'ready_next') {
    if (room.status !== 'PLAYING' || room.phase !== 'ROUND_END') {
      return { error: 'ยังไม่จบตานี้ครับ' };
    }
    if (player.cash <= 0) {
      return { error: 'เงินหมดแล้ว (0 ฿) ถูกดีดออกจากห้อง ไม่สามารถเล่นต่อได้' };
    }
    var sumBefore = getReadyNextSummary(room);
    if (sumBefore.totalAlive < 2) {
      return { error: 'เหลือผู้เล่นที่มีเงินไม่ถึง 2 คน กรุณาออกจากห้อง' };
    }
    player.readyNext = true;
    var sumAfter = getReadyNextSummary(room);
    if (sumAfter.required > 0 && sumAfter.ready >= sumAfter.required) {
      return startRound(room, seat);
    }
    room.lastAction = player.name + ' กดเริ่มตาต่อไปแล้ว (' + sumAfter.ready + '/' + sumAfter.required + ' คน)';
    room.updatedAt = new Date();
    return { ok: true };
  }

  if (action === 'add_bot') {
    if (room.status !== 'WAITING') { return { error: 'เพิ่มบอทได้เฉพาะตอนรอเริ่มเกมในห้องรอ' }; }
    if (!player.isHost) { return { error: 'เฉพาะเจ้ามือเท่านั้นที่เพิ่มบอทได้' }; }
    if (room.players.length >= room.maxPlayers) { return { error: 'ที่นั่งเต็มแล้ว (' + room.maxPlayers + '/' + room.maxPlayers + ')' }; }
    var botSeat = room.players.length;
    var botName = pickOnlineBotName(room);
    var botAv = sanitizeAvatar(null, botSeat + Math.floor(Math.random() * 8));
    var botCash = randomBotCash();
    room.players.push({
      seat: botSeat,
      name: botName,
      avatar: botAv,
      token: null,
      isHost: false,
      isBot: true,
      readyNext: false,
      speech: '',
      cash: botCash,
      debt: 0,
      wins: 0,
      hand: [],
      discard: [],
      lastSeen: new Date()
    });
    room.lastAction = 'เพิ่ม ' + botName + ' (' + botCash + ' ฿) เข้าโต๊ะแล้ว';
    room.updatedAt = new Date();
    return { ok: true };
  }

  if (action === 'remove_bot') {
    if (room.status !== 'WAITING') { return { error: 'ลบบอทได้เฉพาะตอนรอเริ่มเกม' }; }
    if (!player.isHost) { return { error: 'เฉพาะเจ้ามือเท่านั้นที่ลบบอทได้' }; }
    var targetSeat = payload ? parseInt(payload.botSeat, 10) : -1;
    if (isNaN(targetSeat) || targetSeat < 0 || targetSeat >= room.players.length || !room.players[targetSeat].isBot) {
      return { error: 'ไม่พบบอทในที่นั่งนี้' };
    }
    var removedBot = room.players.splice(targetSeat, 1)[0];
    var ri;
    for (ri = 0; ri < room.players.length; ri++) { room.players[ri].seat = ri; }
    room.lastAction = 'นำ ' + removedBot.name + ' ออกจากโต๊ะแล้ว';
    room.updatedAt = new Date();
    return { ok: true };
  }

  if (action === 'bot_step') {
    if (!hasRealHumanPlayers(room)) { return { ok: true, deleted: true }; }
    if (room.status !== 'PLAYING' || room.phase === 'ROUND_END') { return { ok: true }; }
    // Case 1: Bot is at the head of STEAL_KIN queue
    if (room.phase === 'STEAL_KIN' && room.kinQueue.length > 0) {
      var kSeat = room.kinQueue[0];
      var kBot = room.players[kSeat];
      if (kBot && kBot.isBot) {
        return applyAction(room, kSeat, 'knock_kin', {});
      }
      return { ok: true };
    }
    // Case 2: Active turn belongs to a Bot!
    var actSeat = room.turnSeat;
    var actBot = room.players[actSeat];
    if (!actBot || !actBot.isBot) { return { ok: true }; }

    if (room.phase === 'CHOOSE') {
      var leftS = (actSeat - 1 + n) % n;
      var leftPl = room.players[leftS];
      var topL = (leftPl && leftPl.discard.length > 0) ? leftPl.discard[leftPl.discard.length - 1] : null;
      if (topL && shouldOnlineBotPick(topL, actBot.hand, room.jokerRank, room.deadRank, n, room.deck.length)) {
        return applyAction(room, actSeat, 'pick_left', {});
      }
      return applyAction(room, actSeat, 'draw', {});
    }
    if (room.phase === 'CAN_THOK') {
      return applyAction(room, actSeat, 'knock_thok', {});
    }
    if (room.phase === 'DECIDE_DRAWN' && room.drawnCard) {
      var test6 = actBot.hand.concat([room.drawnCard]);
      var bestD = chooseOnlineBotDiscardIdx(test6, room.jokerRank, room.deadRank, n, null, true);
      if (bestD === test6.length - 1) {
        return applyAction(room, actSeat, 'discard_drawn', {});
      }
      return applyAction(room, actSeat, 'keep_drawn', {});
    }
    if (room.phase === 'DISCARD') {
      var dIdx = chooseOnlineBotDiscardIdx(actBot.hand, room.jokerRank, room.deadRank, n, room.pickedCardId, false);
      var discCard = actBot.hand[dIdx] || actBot.hand[0];
      if (discCard) {
        return applyAction(room, actSeat, 'discard', { cardId: discCard.id });
      }
    }
    return { ok: true };
  }

  if (action === 'borrow') {
    return { error: 'โหมดออนไลน์ไม่มีการกู้หนี้ — หมดเงินจะถูกดีดออกจากห้องครับ' };
  }

  if (action === 'leave') {
    // Rule #1: Players CANNOT leave mid-round! Only allowed in WAITING or ROUND_END!
    if (room.status === 'PLAYING' && room.phase !== 'ROUND_END') {
      return { error: 'ยังออกจากห้องไม่ได้! กรุณาเล่นให้จบตานี้ก่อนครับ' };
    }
    var prevStarterTok = room.players[room.nextStarterSeat] ? room.players[room.nextStarterSeat].token : null;
    room.players.splice(seat, 1);
    var idx;
    var hasHostLeft = false;
    var newStartIdx = 0;
    for (idx = 0; idx < room.players.length; idx++) {
      room.players[idx].seat = idx;
      if (room.players[idx].isHost) { hasHostLeft = true; }
      if (prevStarterTok && room.players[idx].token === prevStarterTok) { newStartIdx = idx; }
    }
    // Auto-dissolve room immediately if NO real human players remain (empty OR only bots left!)
    if (!hasRealHumanPlayers(room)) {
      return { ok: true, deleted: true };
    }
    if (!hasHostLeft) {
      for (idx = 0; idx < room.players.length; idx++) {
        if (!room.players[idx].isBot) { room.players[idx].isHost = true; break; }
      }
    }
    room.nextStarterSeat = newStartIdx;
    room.lastAction = player.name + ' ออกจากห้องแล้ว';
    room.updatedAt = new Date();

    if (room.phase === 'ROUND_END') {
      var leftSum = getReadyNextSummary(room);
      if (room.lastResult) {
        room.lastResult.aliveAfter = leftSum.totalAlive;
      }
      if (leftSum.totalAlive >= 2 && leftSum.required > 0 && leftSum.ready >= leftSum.required) {
        return startRound(room, 0);
      }
    }
    return { ok: true, deleted: false };
  }

  if (action === 'emote') {
    var emKey = payload && payload.emoteKey;
    var emText = ALLOWED_EMOTES[emKey];
    if (!emText) { return { error: 'ไม่พบสติ๊กเกอร์นี้' }; }
    player.speech = emText;
    room.lastEmote = {
      id: String(Date.now()) + '_' + seat,
      seat: seat,
      name: player.name,
      text: emText,
      ts: Date.now()
    };
    room.updatedAt = new Date();
    return { ok: true };
  }

  if (room.status !== 'PLAYING' || room.phase === 'ROUND_END') {
    return { error: 'ยังไม่ถึงเวลาลงไพ่' };
  }

  // ---- PICK LEFT DISCARD ----
  if (action === 'pick_left') {
    if (room.phase !== 'CHOOSE' || room.turnSeat !== seat) {
      return { error: 'ยังไม่ถึงตาคุณ' };
    }
    var leftSeat = (seat - 1 + n) % n;
    var leftPlayer = room.players[leftSeat];
    if (!leftPlayer || leftPlayer.discard.length === 0) {
      return { error: 'ยังไม่มีไพ่ในกองทิ้งฝั่งซ้าย' };
    }
    if (isJoker(leftPlayer.discard[leftPlayer.discard.length - 1], room.jokerRank)) {
      return { error: 'ห้ามเก็บหรือชนะด้วยไพ่โจ๊กของคนอื่น!' };
    }
    var picked = leftPlayer.discard.pop();
    player.hand.push(picked);
    room.lastAcquireSource = 'pick';
    room.lastFeederSeat = leftSeat;
    room.pickedCardId = picked.id;      // Rule: Cannot re-discard exact card picked on same turn!
    room.turnKnockBlocked = true;       // Rule: Cannot knock from a discard pile!
    room.phase = 'DISCARD';
    player.speech = 'เก็บ ' + cardText(picked);
    room.lastAction = player.name + ' เก็บไพ่ ' + cardText(picked) + ' จาก ' + leftPlayer.name + ' (ห้ามน็อค/ห้ามทิ้งใบเดิม)';
    room.updatedAt = new Date();
    return { ok: true };
  }

  // ---- DRAW CENTER DECK ----
  if (action === 'draw') {
    if (room.phase !== 'CHOOSE' || room.turnSeat !== seat) {
      return { error: 'ยังไม่ถึงตาคุณ' };
    }
    if (room.deck.length === 0) {
      finishDrawRound(room);
      return { ok: true };
    }
    var flipped = room.deck.pop();
    room.drawnCard = flipped;
    room.drawnOwnerSeat = seat;
    room.lastAcquireSource = 'draw';
    room.lastFeederSeat = seat;
    room.pickedCardId = null;
    room.turnKnockBlocked = false;

    var drawnIsJoker = isJoker(flipped, room.jokerRank);
    player.speech = 'เปิดจั่ว ' + cardText(flipped);
    room.winQueue = buildDrawWinQueue(room, seat, flipped);
    var prefix = player.name + ' เปิดไพ่จั่ว ' + cardText(flipped) + (drawnIsJoker ? ' (ไพ่โจ๊ก!) — ' : ' — ');
    activateTopWinQueueCandidate(room, flipped, prefix);
    room.updatedAt = new Date();
    return { ok: true };
  }

  // ---- STEAL KIN / PASS KIN ----
  if (action === 'knock_kin') {
    if (room.phase === 'STEAL_KIN' && room.kinQueue.length > 0 && room.kinQueue[0] === seat && room.drawnCard) {
      var testHand = player.hand.concat([room.drawnCard]);
      var win2 = evaluateWin(testHand, room.jokerRank, room.deadRank, n);
      if (!win2) { return { error: 'ไพ่ยังไม่ครบเงื่อนไขกิน' }; }
      var stolen = room.drawnCard;
      var opener = room.players[room.drawnOwnerSeat];
      player.hand.push(stolen);
      finishWinRound(room, seat, 'kin', win2, room.drawnOwnerSeat,
        player.name + ' กด "กิน" จากไพ่ ' + cardText(stolen) + ' ที่ ' + (opener ? opener.name : 'เพื่อน') + ' เปิดจั่ว');
      return { ok: true };
    }
    return { error: 'ยังไม่สามารถกดกินในจังหวะนี้ได้' };
  }

  if (action === 'pass_kin') {
    if (room.phase === 'CAN_THOK' && room.turnSeat === seat && !room.drawnCard) {
      room.turnKnockBlocked = true;
      room.phase = 'DISCARD';
      player.speech = 'ผ่าน';
      room.lastAction = player.name + ' ผ่านการน็อค เพื่อลุ้นต่อ — กำลังเลือกทิ้ง 1 ใบ';
      room.updatedAt = new Date();
      return { ok: true };
    }
    if (room.phase !== 'STEAL_KIN' || room.kinQueue.length === 0 || room.kinQueue[0] !== seat) {
      return { error: 'ไม่ใช่จังหวะกดผ่านของคุณ' };
    }
    player.speech = 'ผ่าน';
    if (room.winQueue && room.winQueue.length > 0) {
      room.winQueue.shift();
    }
    activateTopWinQueueCandidate(room, room.drawnCard, player.name + ' ผ่าน — ');
    room.updatedAt = new Date();
    return { ok: true };
  }

  // ---- KNOCK THOK ----
  if (action === 'knock_thok') {
    if (room.phase !== 'CAN_THOK' || room.turnSeat !== seat || room.turnKnockBlocked) {
      return { error: 'ไม่สามารถกดถกในจังหวะนี้ได้' };
    }
    var drawn = room.drawnCard;
    var checkHand = drawn ? player.hand.concat([drawn]) : player.hand;
    var winThok = evaluateWin(checkHand, room.jokerRank, room.deadRank, n);
    if (!winThok) { return { error: 'ไพ่ยังไม่ครบเงื่อนไขถก' }; }
    if (drawn) {
      player.hand.push(drawn);
      room.drawnCard = null;
    }
    finishWinRound(room, seat, 'thok', winThok, null,
      player.name + ' เปิดไพ่จั่วเองแล้วน็อคชนะทันที (ถก!)');
    return { ok: true };
  }

  // ---- KEEP DRAWN ----
  if (action === 'keep_drawn') {
    if (room.turnSeat !== seat || !room.drawnCard || (room.phase !== 'DECIDE_DRAWN' && room.phase !== 'CAN_THOK')) {
      return { error: 'ไม่สามารถเก็บไพ่จั่วในจังหวะนี้ได้' };
    }
    var passKnock = !!(payload && payload.passKnock);
    // If drawer passes on CAN_THOK while another player is waiting to steal-กิน, give that player priority!
    if (passKnock && room.phase === 'CAN_THOK' && room.winQueue && room.winQueue.length > 1) {
      room.winQueue.shift();
      activateTopWinQueueCandidate(room, room.drawnCard, player.name + ' ผ่าน — ');
      room.updatedAt = new Date();
      return { ok: true };
    }
    var kept = room.drawnCard;
    var wasThok = (room.phase === 'CAN_THOK' && !passKnock);
    if (passKnock) { room.turnKnockBlocked = true; }
    player.hand.push(kept);
    room.drawnCard = null;
    room.drawnOwnerSeat = null;
    room.winQueue = [];
    room.kinQueue = [];

    if (wasThok && !room.turnKnockBlocked && evaluateWin(player.hand, room.jokerRank, room.deadRank, n)) {
      room.phase = 'CAN_THOK';
      room.lastAction = player.name + ' เก็บไพ่เข้ามือ (พร้อมถก!)';
    } else {
      room.phase = 'DISCARD';
      room.lastAction = player.name + (passKnock ? ' ผ่านการน็อค เก็บไพ่เล่นต่อ...' : ' เก็บไพ่จั่วเข้ามือ กำลังเลือกทิ้ง 1 ใบ...');
    }
    room.updatedAt = new Date();
    return { ok: true };
  }

  // ---- DISCARD DRAWN ----
  if (action === 'discard_drawn') {
    if (room.turnSeat !== seat || !room.drawnCard || (room.phase !== 'DECIDE_DRAWN' && room.phase !== 'CAN_THOK')) {
      return { error: 'ไม่สามารถทิ้งไพ่จั่วในจังหวะนี้ได้' };
    }
    // If drawer passes on CAN_THOK by discarding while another player is waiting to steal-กิน!
    if (room.phase === 'CAN_THOK' && room.winQueue && room.winQueue.length > 1) {
      room.winQueue.shift();
      activateTopWinQueueCandidate(room, room.drawnCard, player.name + ' ผ่าน — ');
      room.updatedAt = new Date();
      return { ok: true };
    }
    var thrown = room.drawnCard;
    room.drawnCard = null;
    room.drawnOwnerSeat = null;
    room.winQueue = [];
    room.kinQueue = [];
    player.discard.push(thrown);
    player.speech = 'ทิ้ง ' + cardText(thrown);
    room.lastAction = player.name + ' ทิ้งไพ่ ' + cardText(thrown) + ' ที่จั่วขึ้นมา';
    advanceTurn(room);
    room.updatedAt = new Date();
    return { ok: true };
  }

  // ---- DISCARD FROM HAND ----
  if (action === 'discard') {
    var canDiscardHand = (room.phase === 'DISCARD' || (room.phase === 'CAN_THOK' && !room.drawnCard));
    if (room.turnSeat !== seat || !canDiscardHand) {
      return { error: 'ยังไม่ถึงจังหวะทิ้งไพ่' };
    }
    var cardId = payload && payload.cardId;
    if (room.pickedCardId && cardId === room.pickedCardId) {
      return { error: 'ห้ามทิ้งไพ่ที่เพิ่งเก็บจากกองทิ้งในรอบนี้! (กันส่งไพ่ต่อ)' };
    }
    var cIdx = -1;
    var k;
    for (k = 0; k < player.hand.length; k++) {
      if (player.hand[k].id === cardId) { cIdx = k; break; }
    }
    if (cIdx === -1) {
      return { error: 'ไม่พบไพ่ใบนี้ในมือของคุณ' };
    }
    var discarded = player.hand.splice(cIdx, 1)[0];
    player.discard.push(discarded);
    player.speech = 'ทิ้ง ' + cardText(discarded);
    room.lastAction = player.name + ' ทิ้งไพ่ ' + cardText(discarded);
    advanceTurn(room);
    room.updatedAt = new Date();
    return { ok: true };
  }

  return { error: 'ไม่รู้จักคำสั่ง: ' + action };
}

function sanitizeRoomForSeat(room, mySeat) {
  var n = room.players.length;
  var leftSeat = n > 0 ? (mySeat - 1 + n) % n : 0;
  var leftPlayer = room.players[leftSeat];
  var myPlayer = room.players[mySeat];

  var playersPublic = room.players.map(function (pl) {
    var topDisc = pl.discard.length > 0 ? pl.discard[pl.discard.length - 1] : null;
    return {
      seat: pl.seat,
      name: pl.name,
      avatar: pl.avatar || sanitizeAvatar(null, pl.seat),
      isHost: !!pl.isHost,
      isBot: !!pl.isBot,
      readyNext: !!pl.readyNext,
      speech: pl.speech || '',
      cash: pl.cash,
      debt: 0,
      wins: pl.wins,
      cardCount: pl.hand.length,
      discardTop: topDisc,
      discardCount: pl.discard.length,
      hand: (pl.seat === mySeat || room.phase === 'ROUND_END') ? pl.hand : null
    };
  });

  var readySum = getReadyNextSummary(room);
  var needsBotStep = false;
  if (room.status === 'PLAYING' && room.phase !== 'ROUND_END') {
    if (room.phase === 'STEAL_KIN' && room.kinQueue.length > 0 && room.players[room.kinQueue[0]] && room.players[room.kinQueue[0]].isBot) {
      needsBotStep = true;
    } else if (room.phase !== 'STEAL_KIN' && room.players[room.turnSeat] && room.players[room.turnSeat].isBot) {
      needsBotStep = true;
    }
  }

  return {
    code: room.code,
    version: room.version,
    status: room.status,
    maxPlayers: room.maxPlayers,
    settings: room.settings,
    roundNum: room.roundNum,
    nextStarterSeat: room.nextStarterSeat,
    turnSeat: room.turnSeat,
    turnStartedAt: room.turnStartedAt || Date.now(),
    phase: room.phase,
    canLeaveNow: (room.status === 'WAITING' || room.phase === 'ROUND_END'),
    nextReadyCount: readySum.ready,
    nextReadyRequired: readySum.required,
    myReadyNext: !!(myPlayer && myPlayer.readyNext),
    needsBotStep: needsBotStep,
    deckCount: room.deck.length,
    jokerCard: room.jokerCard,
    jokerRank: room.jokerRank,
    deadRank: room.deadRank,
    drawnCard: room.drawnCard,
    drawnOwnerSeat: room.drawnOwnerSeat,
    pickedCardId: (room.turnSeat === mySeat) ? (room.pickedCardId || null) : null,
    winPreview: (room.winQueue && room.winQueue.length > 0 && room.winQueue[0].seat === mySeat) ? room.winQueue[0] : null,
    hasWaitingStealer: !!(room.winQueue && room.winQueue.length > 1 && room.winQueue[0].seat === mySeat),
    kinPromptSeat: (room.phase === 'STEAL_KIN' && room.kinQueue.length > 0) ? room.kinQueue[0] : null,
    lastTongBonus: room.lastTongBonus || null,
    lastEmote: room.lastEmote || null,
    lastAction: room.lastAction,
    lastResult: room.lastResult,
    mySeat: mySeat,
    leftSeat: leftSeat,
    leftDiscardTop: (leftPlayer && leftPlayer.discard.length > 0) ? leftPlayer.discard[leftPlayer.discard.length - 1] : null,
    leftDiscardCount: leftPlayer ? leftPlayer.discard.length : 0,
    myDiscardTop: (myPlayer && myPlayer.discard.length > 0) ? myPlayer.discard[myPlayer.discard.length - 1] : null,
    myDiscardCount: myPlayer ? myPlayer.discard.length : 0,
    myHand: myPlayer ? myPlayer.hand : [],
    players: playersPublic
  };
}

module.exports = {
  BET_RATES: BET_RATES,
  getBetRate: getBetRate,
  genRoomCode: genRoomCode,
  getDeadRank: getDeadRank,
  getRankStrength: getRankStrength,
  findOpeningTong: findOpeningTong,
  canPairStandard: canPairStandard,
  evaluateWin: evaluateWin,
  createRoomDoc: createRoomDoc,
  joinRoom: joinRoom,
  findPlayerByToken: findPlayerByToken,
  hasRealHumanPlayers: hasRealHumanPlayers,
  hasAliveHumanPlayers: hasAliveHumanPlayers,
  applyAction: applyAction,
  sanitizeRoomForSeat: sanitizeRoomForSeat
};
