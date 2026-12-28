#!/usr/bin/env node
/* TRONUL — server opțional, fără dependențe (Node ≥ 24). Apache-2.0 — Alexio.
 * Servește aplicația (public/), adună rapoarte anonime despre starea toaletelor, le împinge live prin SSE
 * și ține un istoric pe toaletă. Nu e obligatoriu: aplicația merge și fără server (date statice + relee Nostr).
 *
 * Variabile de mediu: PORT (8787) · HOST (0.0.0.0) · TRONUL_DATA (data/tronul-data.json) · TRONUL_PUBLIC (public)
 *                     TRONUL_DEMO=1 (toalete fictive, marcate DEMO, în jurul Pieței Universității) · TRONUL_ORIGIN (CORS) */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const pkg = require('../package.json');
const PORT = Number(process.env.PORT) || 8787, HOST = process.env.HOST || '0.0.0.0';
const PUBLIC = path.resolve(process.env.TRONUL_PUBLIC || path.join(__dirname, '..', 'public'));
const DATA = path.resolve(process.env.TRONUL_DATA || path.join(__dirname, '..', 'data', 'tronul-data.json'));
const DEMO = process.env.TRONUL_DEMO === '1';
const TRUST_PROXY = process.env.TRONUL_TRUST_PROXY === '1';
function moderation() { try { return new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'surse', 'moderare.json'), 'utf8')).hide || []); } catch { return new Set(); } }
const ORIGIN = process.env.TRONUL_ORIGIN || '*';
const TYPES = ['ok', 'dirty', 'paper', 'covers', 'flush', 'queue', 'closed', 'gone', 'paid', 'free', 'confirm', 'new'];
const STATUS = ['ok', 'dirty', 'paper', 'covers', 'flush', 'queue', 'closed', 'gone'];
const LIVE_MS = 6 * 3600_000, KEEP_MS = 90 * 86400_000, RATE = 20;

/* ---------- stare ---------- */
let state = { toilets: {}, added: {}, savedAt: 0 };
try { state = Object.assign(state, JSON.parse(fs.readFileSync(DATA, 'utf8'))); } catch {}
let dirty = false;
function save() {
  if (!dirty) return; dirty = false;
  try {
    fs.mkdirSync(path.dirname(DATA), { recursive: true });
    const tmp = DATA + '.tmp'; state.savedAt = Date.now();
    fs.writeFileSync(tmp, JSON.stringify(state)); fs.renameSync(tmp, DATA);
  } catch (e) { console.error('salvare eșuată:', e.message); }
}
setInterval(save, 15_000).unref();
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { save(); process.exit(0); });

const hashDevice = d => crypto.createHash('sha256').update(String(d || '')).digest('hex').slice(0, 16);
const newId = (la, lo) => 'x' + Math.round(la * 1e4) + '_' + Math.round(lo * 1e4);
/* SEE + Elveția: Europa continentală și insulele ei, Canare, Madeira, Azore */
const inArea = (la, lo) => (la >= 34.5 && la <= 71.5 && lo >= -25 && lo <= 34.7) || (la >= 27.4 && la <= 40 && lo >= -31.5 && lo <= -13)
  // regiunile ultraperiferice franceze: Guadelupa, Martinica, Saint-Martin, Guyana, Réunion, Mayotte
  || (la >= 15.8 && la <= 16.6 && lo >= -61.9 && lo <= -60.9) || (la >= 14.3 && la <= 14.95 && lo >= -61.3 && lo <= -60.75) || (la >= 17.9 && la <= 18.15 && lo >= -63.2 && lo <= -62.9)
  || (la >= 2 && la <= 5.9 && lo >= -54.7 && lo <= -51.5) || (la >= -21.45 && la <= -20.8 && lo >= 55.15 && lo <= 55.9) || (la >= -13.1 && la <= -12.55 && lo >= 44.95 && lo <= 45.35);
const clean = (s, n = 40) => String(s || '').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

function cleanScore(log, now = Date.now()) {
  let good = 0, bad = 0;
  for (const [t, k] of log) {
    const w = Math.pow(0.5, (now - t) / (14 * 86400_000));
    if (k === 'ok') good += w; else if (k === 'free' || k === 'paid') good += w * .2;
    else if (k === 'dirty' || k === 'paper' || k === 'flush') bad += w; else if (k === 'closed' || k === 'queue') bad += w * .5; else if (k === 'gone') bad += 2 * w;
  }
  return good + bad < .3 ? -1 : Math.round(100 * (good + .5) / (good + bad + 1));
}
function view(id, now = Date.now(), mod = moderation()) {
  const hidden = mod.has(id);
  const c = state.toilets[id] || (hidden ? { log: [] } : null); if (!c) return null;
  const log = c.log.filter(([t]) => now - t < KEEP_MS);
  const last = [...log].reverse().find(([, k]) => STATUS.includes(k));
  const fee = [...log].reverse().find(([, k]) => k === 'free' || k === 'paid');
  const n = {}; for (const [, k] of log) n[k] = (n[k] || 0) + 1;
  const o = { id, n, total: log.length, score: cleanScore(log, now) };
  if (last) { o.s = last[1]; o.t = last[0]; o.live = now - last[0] < LIVE_MS; }
  if (fee) o.fee = fee[1] === 'paid' ? 1 : 0;
  const recent = log.filter(([t]) => now - t < 30 * 86400_000), gone = recent.filter(([, k]) => k === 'gone');
  if (gone.length >= 5 && new Set(gone.map(([t]) => Math.floor(t / 86400_000))).size >= 3 && gone.length > recent.filter(([, k]) => ['ok', 'dirty', 'paper', 'covers', 'flush', 'queue'].includes(k)).length) o.goneReported = true;
  if (log.filter(([t, k]) => k === 'closed' && now - t < LIVE_MS).length >= 2) o.closed2 = true;
  if (hidden) o.gone = true;
  return o;
}
function addedList(mod = moderation()) {
  // server: 3 adrese diferite (hash IP), în cel puțin 2 zile
  return Object.entries(state.added).filter(([id, a]) => !mod.has(id) && a.devs.length >= 3 && new Set(a.votes.map(t => Math.floor(t / 86400_000))).size >= 2)
    .map(([id, a]) => [a.lat, a.lon, id, a.name || '', a.fee, -1, 0, '', '', '', a.votes.length]);
}
function report(body, dev) {
  const type = body.type; if (!TYPES.includes(type)) throw new Error('tip necunoscut');
  const now = Date.now();
  if (type === 'new') {
    const la = Number(body.lat), lo = Number(body.lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo) || !inArea(la, lo)) throw new Error('coordonate invalide');
    const id = newId(la, lo);
    const a = state.added[id] ||= { lat: +la.toFixed(5), lon: +lo.toFixed(5), fee: body.fee ? 1 : 0, name: clean(body.name), votes: [], devs: [] };
    if (!a.devs.includes(dev)) { a.devs.push(dev); a.votes.push(now); }
    if (!a.name && body.name) a.name = clean(body.name);
    dirty = true; return { ok: true, id, votes: a.votes.length, visible: addedList().some(x => x[2] === id) };
  }
  const id = String(body.id || '');
  if (!/^(n|w|r)\d{1,12}$|^x-?\d{1,7}_-?\d{1,7}$|^demo\d+$|^s[a-z0-9]*_[A-Za-z0-9_-]{1,40}$/.test(id)) throw new Error('id invalid');
  if (type === 'confirm') {
    const a = state.added[id]; if (!a) throw new Error('nimic de confirmat');
    if (!a.devs.includes(dev)) { a.devs.push(dev); a.votes.push(now); dirty = true; }
    return { ok: true, id, votes: a.votes.length };
  }
  const c = state.toilets[id] ||= { log: [], last: {} };
  if (now - (c.last[dev] || 0) < 60_000) throw new Error('prea repede — un raport pe minut pentru același loc');
  c.last[dev] = now; for (const [d, t] of Object.entries(c.last)) if (now - t > 86400_000) delete c.last[d];
  c.log.push([now, type]); if (c.log.length > 500) c.log.splice(0, c.log.length - 500);
  dirty = true;
  const v = view(id, now); broadcast({ ev: 'report', toilet: v });
  return { ok: true, toilet: v };
}

/* ---------- date statice (OSM pe județe + demo) ---------- */
const osmCache = new Map();
function osm(c) {
  if (osmCache.has(c)) return osmCache.get(c);
  let d = null; try { d = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'osm', c + '.json'), 'utf8')).p; } catch {}
  osmCache.set(c, d || []); return d || [];
}
let demo = [];
if (DEMO) {
  const names = ['Toaletă · Piața Universității', 'Toaletă · Parcul Cișmigiu', 'Toaletă · Pasaj Universitate', 'WC public · Bd. Magheru', 'Toaletă · Grădina Icoanei', 'Toaletă · Piața Romană'];
  demo = names.map((n, i) => [44.4361 + (Math.sin(i * 1.7) * .006), 26.1027 + (Math.cos(i * 1.3) * .008), 'demo' + i, n + ' (DEMO)', i % 3 === 0 ? 1 : 0, i % 2, i % 2 ? 1 : 0, i % 3 === 1 ? '24/7' : 'Mo-Su 07:00-22:00', i % 3 === 0 ? '2 RON' : '', 'DEMO']);
  console.log('mod DEMO: 6 toalete fictive în centrul Bucureștiului');
}
const LIMIT = 20000;
/* peste limită: eșantion uniform din toate sursele (nu primele fișiere), plus totaluri pe regiuni */
function inBbox(bbox, mod = moderation(), limit = LIMIT) {
  const [s, w, n, e] = bbox, out = [...demo], regions = [];
  let index = {}; try { index = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'osm', 'index.json'), 'utf8')).files || {}; } catch {}
  const add = list => { for (const t of list) out.push(t); };
  for (const [c, f] of Object.entries(index)) if (!(f.b[2] < s || f.b[0] > n || f.b[3] < w || f.b[1] > e)) { add(osm(c)); regions.push({ code: c, c: f.c || [(f.b[0] + f.b[2]) / 2, (f.b[1] + f.b[3]) / 2], n: f.n }); }
  for (const f of ['surse.json', 'surse-eu.json', 'overture.json']) try { add(JSON.parse(fs.readFileSync(path.join(PUBLIC, f), 'utf8')).p || []); } catch {}
  add(addedList(mod));
  const hit = out.filter(t => t[0] >= s && t[0] <= n && t[1] >= w && t[1] <= e);
  if (hit.length <= limit) return hit;
  const sample = Array.from({ length: limit }, (_, i) => hit[Math.floor(i * hit.length / limit)]);
  return Object.assign(sample, { truncated: true, total: hit.length, regions });
}

/* ---------- SSE ---------- */
const clients = new Set();
function broadcast(msg) { const s = `data: ${JSON.stringify(msg)}\n\n`; for (const r of clients) r.write(s); }
setInterval(() => { for (const r of clients) r.write(': ping\n\n'); }, 25_000).unref();

/* ---------- HTTP ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.css': 'text/css; charset=utf-8', '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const rate = new Map();
function limited(ip) {
  const now = Date.now(), r = rate.get(ip) || { t: now, n: 0 };
  if (now - r.t > 60_000) { r.t = now; r.n = 0; }
  r.n++; rate.set(ip, r); return r.n > RATE;
}
setInterval(() => { const now = Date.now(); for (const [ip, r] of rate) if (now - r.t > 120_000) rate.delete(ip); }, 60_000).unref();
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': ORIGIN, 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
function readBody(req) {
  return new Promise((ok, no) => { let b = ''; req.on('data', d => { b += d; if (b.length > 4096) { no(new Error('prea mare')); req.destroy(); } }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch { no(new Error('JSON invalid')); } }); req.on('error', no); });
}
function serveStatic(req, res, p) {
  let file = path.normalize(path.join(PUBLIC, decodeURIComponent(p)));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('404 — aici nu e niciun tron.'); }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  // X-Forwarded-For e crezut doar în spatele unui proxy declarat; luăm ultima valoare (cea adăugată de proxy)
  const ip = (TRUST_PROXY && (req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress || '?';
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return res.end(); }
  try {
    if (p === '/health') return json(res, 200, { ok: true, uptime: process.uptime(), toilets: Object.keys(state.toilets).length, clients: clients.size });
    if (p === '/api/version') return json(res, 200, { app: 'TRONUL', version: pkg.version, demo: DEMO, node: process.version });
    if (p === '/api/toilets' && req.method === 'GET') {
      const bbox = (url.searchParams.get('bbox') || '').split(',').map(Number);
      if (bbox.length !== 4 || bbox.some(x => !Number.isFinite(x))) return json(res, 400, { error: 'bbox=sud,vest,nord,est' });
      const mod = moderation(), list = inBbox(bbox, mod), reports = {}, now = Date.now();
      for (const t of list) { const v = view(t[2], now, mod); if (v) reports[t[2]] = v; }
      const aggregate = list.truncated ? { truncated: true, total: list.total, regions: list.regions } : {};
      return json(res, 200, { toilets: list, reports, ...aggregate, source: '© OpenStreetMap contributors (ODbL) + rapoarte TRONUL' });
    }
    if (p.startsWith('/api/status/') && req.method === 'GET') {
      const v = view(p.slice(12)); return v ? json(res, 200, v) : json(res, 404, { error: 'fără rapoarte' });
    }
    if (p === '/api/report' && req.method === 'POST') {
      if (limited(ip)) return json(res, 429, { error: 'prea multe rapoarte — respiră, revino într-un minut' });
      const body = await readBody(req);
      return json(res, 200, report(body, hashDevice(ip)));
    }
    if (p === '/api/stream') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'Access-Control-Allow-Origin': ORIGIN, 'X-Accel-Buffering': 'no' });
      res.write(`data: ${JSON.stringify({ ev: 'hello', app: 'TRONUL', version: pkg.version })}\n\n`);
      clients.add(res); req.on('close', () => clients.delete(res)); return;
    }
    if (p.startsWith('/api/')) return json(res, 404, { error: 'necunoscut' });
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return serveStatic(req, res, p);
  } catch (e) { return json(res, 400, { error: e.message }); }
});
server.listen(PORT, HOST, () => console.log(`TRONUL ${pkg.version} 🚽👑 ascultă pe http://${HOST}:${PORT}${DEMO ? ' (DEMO)' : ''}`));
module.exports = { state, server, report, view, cleanScore, inBbox };
