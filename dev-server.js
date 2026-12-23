'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');
var roomsHandler = require('./api/rooms');
var transferHandler = require('./api/transfer');

var PORT = parseInt(process.env.PORT, 10) || 8080;
var ROOT = __dirname;

var MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.appcache': 'text/cache-manifest; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav'
};

var server = http.createServer(function (req, res) {
  var rawUrl = req.url || '/';
  var qIdx = rawUrl.indexOf('?');
  var pathname = qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx);

  if (pathname === '/api/rooms' || pathname === '/api/rooms/') {
    roomsHandler(req, res);
    return;
  }
  if (pathname === '/api/transfer' || pathname === '/api/transfer/') {
    transferHandler(req, res);
    return;
  }

  if (pathname === '/') { pathname = '/index.html'; }
  var safeRel = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  var filePath = path.join(ROOT, safeRel);
  if (filePath.indexOf(ROOT) !== 0) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, function (err, data) {
    if (err) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }
    var ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    if (ext === '.appcache' || ext === '.js' || ext === '.css' || ext === '.html' || ext === '.json') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', function () {
  console.log('Phasom Sip Dev Server (Static + /api/rooms) running on http://localhost:' + PORT);
  console.log('Storage mode:', process.env.MONGODB_URI ? 'MongoDB Atlas' : 'Local In-Memory (set MONGODB_URI for MongoDB)');
});
