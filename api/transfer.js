'use strict';

var crypto = require('crypto');
var db = require('./_lib/db');

var TRANSFER_TTL_MS = 15 * 60 * 1000; // 15 minutes
var localMemTransfers = global.__phasomsipMemTransfers || (global.__phasomsipMemTransfers = {});

function useMemoryFallback() {
  return (!process.env.MONGODB_URI && !process.env.VERCEL);
}

function gen6DigitCode() {
  return String(100000 + Math.floor(Math.random() * 900000));
}

function genCancelToken() {
  return crypto.randomBytes(16).toString('hex');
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
      if (raw.length > 131072) { reject(new Error('BODY_TOO_LARGE')); }
    });
    req.on('end', function () {
      if (!raw) { resolve({}); return; }
      try { resolve(JSON.parse(raw)); }
      catch (e) { reject(new Error('INVALID_JSON')); }
    });
    req.on('error', reject);
  });
}

function pruneMemTransfers() {
  var now = Date.now();
  var k;
  for (k in localMemTransfers) {
    if (localMemTransfers.hasOwnProperty(k)) {
      var rec = localMemTransfers[k];
      if (!rec || rec.expiresAtMs <= now) {
        delete localMemTransfers[k];
      }
    }
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method Not Allowed' });
    return;
  }

  try {
    var body = await readJsonBody(req);
    var action = String(body.action || '').trim();

    // 1. CREATE one-time 6-digit transfer code (sender immediately wipes local profile!)
    if (action === 'create') {
      var bundle = body.bundle;
      if (!bundle || typeof bundle !== 'object' || !bundle.data || typeof bundle.data !== 'object') {
        sendJson(res, 400, { error: 'ข้อมูลโปรไฟล์ไม่ถูกต้อง' });
        return;
      }
      var cancelToken = genCancelToken();
      var now = new Date();
      var expiresAt = new Date(now.getTime() + TRANSFER_TTL_MS);
      var tries, code = null;

      if (useMemoryFallback()) {
        pruneMemTransfers();
        for (tries = 0; tries < 10; tries++) {
          var cand = gen6DigitCode();
          if (!localMemTransfers[cand]) {
            localMemTransfers[cand] = {
              code: cand,
              cancelToken: cancelToken,
              bundle: JSON.parse(JSON.stringify(bundle)),
              createdAt: now,
              expiresAt: expiresAt,
              expiresAtMs: expiresAt.getTime()
            };
            code = cand;
            break;
          }
        }
      } else {
        var col = await db.getTransfersCollection();
        for (tries = 0; tries < 10; tries++) {
          var candCode = gen6DigitCode();
          try {
            await col.insertOne({
              code: candCode,
              cancelToken: cancelToken,
              bundle: bundle,
              createdAt: now,
              expiresAt: expiresAt
            });
            code = candCode;
            break;
          } catch (dupErr) {
            if (dupErr && dupErr.code === 11000) { continue; }
            throw dupErr;
          }
        }
      }

      if (!code) {
        sendJson(res, 500, { error: 'สร้างรหัสย้ายเครื่องไม่สำเร็จ กรุณาลองอีกครั้ง' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        code: code,
        cancelToken: cancelToken,
        expiresAt: expiresAt.getTime()
      });
      return;
    }

    // 2. CLAIM one-time 6-digit code (ATOMIC delete-on-read -> IMPOSSIBLE to duplicate!)
    if (action === 'claim') {
      var claimCode = String(body.code || '').replace(/\D/g, '').slice(0, 6);
      if (claimCode.length !== 6) {
        sendJson(res, 400, { error: 'กรุณากรอกรหัสย้ายเครื่อง 6 หลักให้ครบครับ' });
        return;
      }
      var claimedDoc = null;
      if (useMemoryFallback()) {
        pruneMemTransfers();
        if (localMemTransfers[claimCode]) {
          claimedDoc = localMemTransfers[claimCode];
          delete localMemTransfers[claimCode];
        }
      } else {
        var colClaim = await db.getTransfersCollection();
        var resDoc = await colClaim.findOneAndDelete({
          code: claimCode,
          expiresAt: { $gt: new Date() }
        });
        claimedDoc = (resDoc && resDoc.value !== undefined) ? resDoc.value : resDoc;
      }

      if (!claimedDoc || !claimedDoc.bundle) {
        sendJson(res, 404, { error: 'ไม่พบรหัสนี้ (อาจถูกใช้ย้ายไปแล้ว หรือหมดอายุ 15 นาทีครับ)' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        bundle: claimedDoc.bundle
      });
      return;
    }

    // 3. CANCEL & RECLAIM on old device (ONLY succeeds if new device has NOT claimed it yet!)
    if (action === 'cancel') {
      var cCode = String(body.code || '').replace(/\D/g, '').slice(0, 6);
      var cTok = String(body.cancelToken || '').trim();
      if (cCode.length !== 6 || !cTok) {
        sendJson(res, 400, { error: 'ข้อมูลสำหรับยกเลิกไม่ครบ' });
        return;
      }
      var reclaimedDoc = null;
      if (useMemoryFallback()) {
        pruneMemTransfers();
        if (localMemTransfers[cCode] && localMemTransfers[cCode].cancelToken === cTok) {
          reclaimedDoc = localMemTransfers[cCode];
          delete localMemTransfers[cCode];
        }
      } else {
        var colCancel = await db.getTransfersCollection();
        var cRes = await colCancel.findOneAndDelete({
          code: cCode,
          cancelToken: cTok,
          expiresAt: { $gt: new Date() }
        });
        reclaimedDoc = (cRes && cRes.value !== undefined) ? cRes.value : cRes;
      }

      if (!reclaimedDoc || !reclaimedDoc.bundle) {
        sendJson(res, 409, { error: 'เครื่องใหม่รับเซฟไปแล้ว หรือรหัสหมดอายุแล้ว ไม่สามารถดึงกลับได้ครับ!' });
        return;
      }
      sendJson(res, 200, {
        ok: true,
        bundle: reclaimedDoc.bundle
      });
      return;
    }

    sendJson(res, 400, { error: 'ไม่รู้จักคำสั่งนี้' });
  } catch (err) {
    if (err && err.message === 'MISSING_MONGODB_URI') {
      sendJson(res, 503, { error: 'ยังไม่ได้ตั้งค่า MONGODB_URI ใน Vercel Environment Variables' });
      return;
    }
    console.error('[api/transfer]', err);
    sendJson(res, 500, { error: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์: ' + (err && err.message ? err.message : 'unknown') });
  }
};
