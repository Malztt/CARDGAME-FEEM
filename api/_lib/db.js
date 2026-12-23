'use strict';

var cached = global.__phasomsipMongo || (global.__phasomsipMongo = { client: null, promise: null, indexReady: false, transferIndexReady: false });

async function getDb() {
  var uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MISSING_MONGODB_URI');
  }

  var mongodb = require('mongodb');
  var MongoClient = mongodb.MongoClient;

  if (!cached.client) {
    if (!cached.promise) {
      var client = new MongoClient(uri, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 6000
      });
      cached.promise = client.connect().then(function (connected) {
        cached.client = connected;
        return connected;
      }).catch(function (err) {
        cached.promise = null;
        throw err;
      });
    }
    await cached.promise;
  }

  var dbName = process.env.MONGODB_DB || 'phasomsip';
  return cached.client.db(dbName);
}

async function getRoomsCollection() {
  var db = await getDb();
  var col = db.collection('rooms');

  if (!cached.indexReady) {
    cached.indexReady = true;
    try {
      await col.createIndex({ code: 1 }, { unique: true });
      await col.createIndex({ updatedAt: 1 }, { expireAfterSeconds: 86400 }); // auto-clean rooms after 24h
    } catch (e) {
      // Ignore index races across cold starts
    }
  }

  return col;
}

async function getTransfersCollection() {
  var db = await getDb();
  var col = db.collection('transfers');

  if (!cached.transferIndexReady) {
    cached.transferIndexReady = true;
    try {
      await col.createIndex({ code: 1 }, { unique: true });
      await col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // auto-expire unclaimed transfer codes!
    } catch (e) {
      // Ignore index races across cold starts
    }
  }

  return col;
}

module.exports = {
  getRoomsCollection: getRoomsCollection,
  getTransfersCollection: getTransfersCollection
};
