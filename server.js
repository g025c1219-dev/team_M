const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  const requested = pathname === '/' ? '/index.html' : pathname;
  const file = path.resolve(ROOT, '.' + requested);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, 'index.html')) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(file).toLowerCase();
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ noServer: true });
const waiting = new Map(); // queue key -> socket
const clients = new Map();

server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/' && req.url !== '/ws') { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
});

function send(ws, data) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function cleanName(value) {
  return String(value || 'PLAYER').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 8) || 'PLAYER';
}
function randomGame() { return crypto.randomInt(0, 10); }
function randomSeed() { return crypto.randomInt(1, 0x7fffffff); }
function startMatch(match) {
  match.scores.clear();
  match.nextRequests.clear();
  match.game = randomGame();
  match.seed = randomSeed();
  for (const player of match.players) {
    const opponent = match.players.find(p => p !== player);
    send(player, { t: 'start', g: match.game, seed: match.seed, opp: opponent.name, points: player.points || 0 });
  }
}
function pair(a, b) {
  if (!a || !b || a.readyState !== WebSocket.OPEN || b.readyState !== WebSocket.OPEN) return false;
  const match = { players: [a, b], scores: new Map(), nextRequests: new Set(), game: 0, seed: 0 };
  a.queueKey = null; b.queueKey = null;
  a.match = match; b.match = match;
  startMatch(match);
  return true;
}
function leaveQueue(ws) {
  const key = ws.queueKey;
  if (key && waiting.get(key) === ws) waiting.delete(key);
  ws.queueKey = null;
}
function finishMatch(match) {
  if (match.scores.size !== 2) return;
  const [a, b] = match.players;
  const sa = match.scores.get(a), sb = match.scores.get(b);
  if (!sa || !sb) return;
  const low = !!sa.low;
  const av = Number(sa.v), bv = Number(sb.v);
  const tie = av === bv;
  const aWins = tie ? [a.name, b.name] : ((low ? av < bv : av > bv) ? [a.name] : [b.name]);
  const aGain = tie ? 1 : (aWins.includes(a.name) ? 3 : 0);
  const bGain = tie ? 1 : (aWins.includes(b.name) ? 3 : 0);
  a.points = (a.points || 0) + aGain;
  b.points = (b.points || 0) + bGain;
  send(a, { t: 'result', tie, me: tie || aWins.includes(a.name), a: [{ n: a.name, v: av }, { n: b.name, v: bv }], wins: aWins, gain: aGain, points: a.points });
  send(b, { t: 'result', tie, me: tie || aWins.includes(b.name), a: [{ n: a.name, v: av }, { n: b.name, v: bv }], wins: aWins, gain: bGain, points: b.points });
  // 試合終了後は両者をマッチング待機可能な状態に戻す。ポイントは接続中保持する。
  a.match = null;
  b.match = null;
}

wss.on('connection', ws => {
  ws.name = 'PLAYER';
  ws.points = 0;
  clients.set(ws, true);
  ws.on('message', raw => {
    let data;
    try { data = JSON.parse(raw.toString()); } catch { return; }
    if (!data || typeof data.t !== 'string') return;

    if (data.t === 'join') {
      if (ws.match || ws.queueKey) return;
      ws.name = cleanName(data.name);
      const code = String(data.code || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 12);
      const key = code ? 'room:' + code : 'random';
      const other = waiting.get(key);
      if (other && other !== ws && other.readyState === WebSocket.OPEN) {
        waiting.delete(key);
        ws.queueKey = null;
        pair(other, ws);
      } else {
        waiting.set(key, ws);
        ws.queueKey = key;
        send(ws, { t: 'wait', points: ws.points || 0 });
      }
      return;
    }

    if (data.t === 'score' && ws.match) {
      const match = ws.match;
      if (match.scores.has(ws)) return;
      const value = Number(data.v);
      if (!Number.isFinite(value)) return;
      match.scores.set(ws, { v: Math.max(-1000000, Math.min(1000000, value)), low: data.low ? 1 : 0 });
      finishMatch(match);
      return;
    }

    if (data.t === 'next' && ws.match) {
      const match = ws.match;
      match.nextRequests.add(ws);
      if (match.nextRequests.size === 2) startMatch(match);
    }
  });

  ws.on('close', () => {
    clients.delete(ws);
    leaveQueue(ws);
    const match = ws.match;
    if (match) {
      const other = match.players.find(p => p !== ws);
      if (other) {
        other.match = null;
        send(other, { t: 'left' });
      }
      for (const p of match.players) p.match = null;
    }
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`RANDOM ARCADE is running: http://localhost:${PORT}`);
});
