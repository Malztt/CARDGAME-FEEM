'use strict';

var db = require('./_lib/db');
var engine = require('./_lib/engine');

// Optional in-memory store ONLY for local dev-server testing when MONGODB_URI is not set
var localMemRooms = global.__phasomsipMemRooms || (global.__phasomsipMemRooms = {});
var lastGhostSweepMs = 0;

function useMemoryFallback() {
  return (!process.env.MONGODB_URI && !process.env.VERCEL);
}

async function deleteRoomByCode(code) {
  if (!code) { return; }
  if (useMemoryFallback()) {
    delete localMemRooms[code];
    return;
  }
  var col = await db.getRoomsCollection();
  await col.deleteOne({ code: code });
}

// Periodically dissolve any empty, bot-only, or abandoned rooms so zero ghost rooms ever linger!
async function sweepEmptyAndBotOnlyRooms() {
  var nowMs = Date.now();
  if (nowMs - lastGhostSweepMs < 20000) { return; }
  lastGhostSweepMs = nowMs;
  var brokeCutoff = new Date(nowMs - 90 * 1000);       // 90s after ROUND_END if ALL humans are broke (0 ฿)
  var waitCutoff = new Date(nowMs - 30 * 60 * 1000);   // 30m idle WAITING room

  if (useMemoryFallback()) {
    var k;
    for (k in localMemRooms) {
      if (!localMemRooms.hasOwnProperty(k)) { continue; }
      var rm = localMemRooms[k];
      var upd = rm && rm.updatedAt ? new Date(rm.updatedAt).getTime() : 0;
      if (!engine.hasRealHumanPlayers(rm)) {
        delete localMemRooms[k];
      } else if (rm.phase === 'ROUND_END' && !engine.hasAliveHumanPlayers(rm) && upd < brokeCutoff.getTime()) {
        delete localMemRooms[k];
      } else if (rm.status === 'WAITING' && upd < waitCutoff.getTime()) {
        delete localMemRooms[k];
      }
    }
    return;
  }
  try {
    var col = await db.getRoomsCollection();
    await col.deleteMany({
      $or: [
        // 0 players OR only bots remaining (no human player at all!)
        { players: { $not: { $elemMatch: { isBot: { $ne: true } } } } },
        // ROUND_END where every human hit 0 Baht (kicked out) and > 90s passed -> only bots left!
        {
          phase: 'ROUND_END',
          updatedAt: { $lt: brokeCutoff },
          players: { $not: { $elemMatch: { isBot: { $ne: true }, cash: { $gt: 0 } } } }
        },
        // Abandoned WAITING room > 30 mins
        { status: 'WAITING', updatedAt: { $lt: waitCutoff } }
      ]
    });
  } catch (e) {
    // Non-fatal background cleanup
  }
}

async function loadRoom(code) {
  if (useMemoryFallback()) {
    var r = localMemRooms[code];
    return r ? JSON.parse(JSON.stringify(r)) : null;
  }
  var col = await db.getRoomsCollection();
  return col.findOne({ code: code });
}

async function insertRoom(doc) {
  if (useMemoryFallback()) {
    if (localMemRooms[doc.code]) {
      var err = new Error('DUPLICATE');
      err.code = 11000;
      throw err;
    }
    localMemRooms[doc.code] = JSON.parse(JSON.stringify(doc));
    return true;
  }
  var col = await db.getRoomsCollection();
  await col.insertOne(doc);
  return true;
}

async function saveRoomAtomic(room, expectedVersion, shouldDelete) {
  if (useMemoryFallback()) {
    var existing = localMemRooms[room.code];
    if (!existing || existing.version !== expectedVersion) { return false; }
    if (shouldDelete) {
      delete localMemRooms[room.code];
      return true;
    }
    room.version = expectedVersion + 1;
    localMemRooms[room.code] = JSON.parse(JSON.stringify(room));
    return true;
  }
  var col = await db.getRoomsCollection();
  if (shouldDelete) {
    await col.deleteOne({ code: room.code });
    return true;
  }
  var nextDoc = Object.assign({}, room, { version: expectedVersion + 1 });
  delete nextDoc._id;
  var res = await col.updateOne(
    { code: room.code, version: expectedVersion },
    { $set: nextDoc }
  );
  if (res.modifiedCount === 1) {
    room.version = expectedVersion + 1;
    return true;
  }
  return false;
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise(function (resolve, reject) {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }
    var raw = '';
    req.on('data', function (chunk) {
      raw += chunk;
      if (raw.length > 65536) { reject(new Error('BODY_TOO_LARGE')); }
    });
    req.on('end', function () {
      if (!raw) { resolve({}); return; }
      try { resolve(JSON.parse(raw)); }
      catch (e) { reject(new Error('INVALID_JSON')); }
    });
    req.on('error', reject);
  });
}

function getQuery(req) {
  if (req.query && typeof req.query === 'object') {
    return req.query;
  }
  var q = {};
  var url = req.url || '';
  var idx = url.indexOf('?');
  if (idx === -1) { return q; }
  var pairs = url.slice(idx + 1).split('&');
  var i, parts;
  for (i = 0; i < pairs.length; i++) {
    parts = pairs[i].split('=');
    if (parts[0]) {
      q[decodeURIComponent(parts[0])] = decodeURIComponent(parts[1] || '');
    }
  }
  return q;
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  try {
    // ---- GET: Fast Poll Room State ----
    if (req.method === 'GET') {
      var q = getQuery(req);
      var code = String(q.code || '').trim();
      var token = String(q.token || '').trim();
      var since = parseInt(q.since, 10) || 0;

      if (!code || !token) {
        sendJson(res, 400, { error: 'กรุณาระบุรหัสห้องและสิทธิ์ผู้เล่น' });
        return;
      }

      var room = await loadRoom(code);
      if (!room) {
        sendJson(res, 404, { error: 'ไม่พบห้อง ' + code + ' (อาจถูกยุบหรือหมดอายุแล้ว)' });
        return;
      }

      if (!engine.hasRealHumanPlayers(room)) {
        await deleteRoomByCode(code);
        sendJson(res, 404, { error: 'ห้อง ' + code + ' ถูกยุบแล้ว (ไม่มีผู้เล่นเหลืออยู่ในห้อง)' });
        return;
      }

      var pl = engine.findPlayerByToken(room, token);
      if (!pl) {
        sendJson(res, 403, { error: 'คุณไม่ได้อยู่ในห้องนี้แล้ว' });
        return;
      }

      if (since > 0 && room.version === since) {
        sendJson(res, 200, { unchanged: true, version: room.version });
        return;
      }

      sendJson(res, 200, {
        unchanged: false,
        room: engine.sanitizeRoomForSeat(room, pl.seat)
      });
      return;
    }

    // ---- POST: Create / Join / Action ----
    if (req.method === 'POST') {
      var body = await readJsonBody(req);
      var action = String(body.action || '').trim();

      // 1. Create Room
      if (action === 'create') {
        sweepEmptyAndBotOnlyRooms();
        var reqCash = (typeof body.cash === 'number') ? body.cash : parseInt(body.cash, 10);
        if (isNaN(reqCash) || reqCash <= 0) {
          sendJson(res, 400, { error: 'เงินในกระเป๋าหมด (0 ฿) ไม่สามารถสร้างห้องออนไลน์ได้ — ไปเล่นโหมดปกติเก็บเงินก่อนนะ!' });
          return;
        }
        var tries;
        var created = null;
        for (tries = 0; tries < 8; tries++) {
          var newCode = engine.genRoomCode();
          var doc = engine.createRoomDoc(newCode, body.name, {
            cash: reqCash,
            bet: body.bet,
            mode: body.mode,
            maxPlayers: parseInt(body.maxPlayers, 10) || 4,
            avatar: body.avatar
          });
          try {
            await insertRoom(doc);
            created = doc;
            break;
          } catch (dupErr) {
            if (dupErr && dupErr.code === 11000) { continue; }
            throw dupErr;
          }
        }
        if (!created) {
          sendJson(res, 500, { error: 'สร้างรหัสห้องไม่สำเร็จ กรุณาลองอีกครั้ง' });
          return;
        }
        sendJson(res, 200, {
          code: created.code,
          token: created.players[0].token,
          seat: 0,
          room: engine.sanitizeRoomForSeat(created, 0)
        });
        return;
      }

      // 2. Join Room
      if (action === 'join') {
        var joinCode = String(body.code || '').replace(/\D/g, '').slice(0, 6);
        if (!joinCode) {
          sendJson(res, 400, { error: 'กรุณากรอกรหัสห้อง 4 หลัก' });
          return;
        }
        var attempt;
        for (attempt = 0; attempt < 3; attempt++) {
          var roomToJoin = await loadRoom(joinCode);
          if (!roomToJoin) {
            sendJson(res, 404, { error: 'ไม่พบห้องเลข ' + joinCode });
            return;
          }
          if (!engine.hasRealHumanPlayers(roomToJoin)) {
            await deleteRoomByCode(joinCode);
            sendJson(res, 404, { error: 'ห้องเลข ' + joinCode + ' ถูกยุบไปแล้ว (ไม่มีผู้เล่นเหลืออยู่)' });
            return;
          }
          var expectedVer = roomToJoin.version;
          var joinCash = (typeof body.cash === 'number') ? body.cash : parseInt(body.cash, 10);
          var joined = engine.joinRoom(roomToJoin, body.name, body.avatar, joinCash);
          if (joined.error) {
            sendJson(res, 400, { error: joined.error });
            return;
          }
          var saved = await saveRoomAtomic(roomToJoin, expectedVer, false);
          if (saved) {
            sendJson(res, 200, {
              code: roomToJoin.code,
              token: joined.token,
              seat: joined.seat,
              room: engine.sanitizeRoomForSeat(roomToJoin, joined.seat)
            });
            return;
          }
        }
        sendJson(res, 409, { error: 'มีผู้เล่นเข้าพร้อมกัน กรุณากดเข้าห้องอีกครั้ง' });
        return;
      }

      // 3. In-Room Game Actions
      var actCode = String(body.code || '').trim();
      var actToken = String(body.token || '').trim();
      if (!actCode || !actToken || !action) {
        sendJson(res, 400, { error: 'ข้อมูลคำสั่งไม่ครบ' });
        return;
      }

      var retry;
      for (retry = 0; retry < 3; retry++) {
        var curRoom = await loadRoom(actCode);
        if (!curRoom) {
          sendJson(res, 404, { error: 'ไม่พบห้อง ' + actCode });
          return;
        }
        if (!engine.hasRealHumanPlayers(curRoom)) {
          await deleteRoomByCode(actCode);
          sendJson(res, 404, { error: 'ห้อง ' + actCode + ' ถูกยุบไปแล้ว (ไม่มีผู้เล่นเหลืออยู่)' });
          return;
        }
        var actor = engine.findPlayerByToken(curRoom, actToken);
        if (!actor) {
          sendJson(res, 403, { error: 'ไม่มีสิทธิ์ในห้องนี้' });
          return;
        }
        var prevVer = curRoom.version;
        var resAct = engine.applyAction(curRoom, actor.seat, action, body);
        if (resAct.error) {
          sendJson(res, 400, {
            error: resAct.error,
            room: engine.sanitizeRoomForSeat(curRoom, actor.seat)
          });
          return;
        }
        var shouldDissolve = !!resAct.deleted || !engine.hasRealHumanPlayers(curRoom);
        var ok = await saveRoomAtomic(curRoom, prevVer, shouldDissolve);
        if (ok) {
          if (shouldDissolve || action === 'leave') {
            sweepEmptyAndBotOnlyRooms();
            sendJson(res, 200, { ok: true, left: true, deleted: shouldDissolve });
          } else {
            sendJson(res, 200, {
              ok: true,
              room: engine.sanitizeRoomForSeat(curRoom, actor.seat)
            });
          }
          return;
        }
      }

      sendJson(res, 409, { error: 'มีการเคลื่อนไหวพร้อมกัน กรุณาลองอีกครั้ง' });
      return;
    }

    sendJson(res, 405, { error: 'Method Not Allowed' });
  } catch (err) {
    if (err && err.message === 'MISSING_MONGODB_URI') {
      sendJson(res, 503, {
        error: 'ยังไม่ได้ตั้งค่า MONGODB_URI ใน Vercel Environment Variables (โหมดเล่นกับบอทยังเล่นได้ปกติ)'
      });
      return;
    }
    console.error('[api/rooms]', err);
    sendJson(res, 500, { error: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์: ' + (err && err.message ? err.message : 'unknown') });
  }
};
