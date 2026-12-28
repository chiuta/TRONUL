// „Memoria colectivă”: adună rapoartele de pe releele Nostr în starea fiecărei toalete + toaletele adăugate de oameni.
// Utilizare: node tools/aggregate.mjs <stare.json> <reports.json public>
// Starea completă stă în cache-ul GitHub Actions; public ajung doar toaletele cu rapoarte și cele adăugate confirmate.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import '../public/nostr.js';
const N = globalThis.TronulNostr;
export const MIN_CONFIRM = 3;            // o toaletă nouă apare public după 3 rapoarte (new + confirm) ...
export const MIN_DAYS = 2;               // ... din cel puțin 2 zile diferite. Cheile Nostr sunt de unică folosință: pragul scumpește abuzul, nu îl exclude.
export const GONE_MIN = 5, GONE_DAYS = 3, GONE_WINDOW = 30 * 86400_000;

/* „nu mai există” doar semnalează; ascunderea o decide moderatorul (surse/moderare.json) */
export function goneReported(log, now = Date.now()) {
  const recent = log.filter(([t]) => now - t < GONE_WINDOW);
  const gone = recent.filter(([, k]) => k === 'gone');
  const alive = recent.filter(([, k]) => ['ok', 'dirty', 'paper', 'covers', 'flush', 'queue'].includes(k)).length;
  return gone.length >= GONE_MIN && new Set(gone.map(([t]) => Math.floor(t / 86400_000))).size >= GONE_DAYS && gone.length > alive;
}
export const KEEP_DAYS = 90;             // rapoartele mai vechi de 90 de zile se uită
export const PUBLISHED = 'https://tronul.fediverse.ro/app/reports.json';

/* starea „de acum”: ultimul raport de stare contează cel mai mult; cele din ultimele 6 h sunt „live” */
const STATUS = ['ok', 'dirty', 'paper', 'covers', 'flush', 'queue', 'closed', 'gone'];

export function merge(state, reports, now = Date.now()) {
  state.toilets ||= {}; state.added ||= {}; state.seen ||= {};
  for (const [id, t] of Object.entries(state.seen)) if (now - t > 2 * N.TTL * 1000) delete state.seen[id];
  let added = 0;
  for (const r of reports) {
    if (state.seen[r.id]) continue;
    state.seen[r.id] = r.t; added++;
    if (r.type === 'new') {
      const a = state.added[r.toilet] ||= { lat: r.lat, lon: r.lon, fee: r.fee, name: r.name, votes: [] };
      if (r.name && !a.name) a.name = r.name;
      a.votes.push(r.t);
      continue;
    }
    const c = state.toilets[r.toilet] ||= { n: {}, log: [] };
    if (r.type === 'confirm') { const a = state.added[r.toilet]; if (a) a.votes.push(r.t); continue; }
    c.n[r.type] = (c.n[r.type] || 0) + 1;
    c.log.push([r.t, r.type]);
    if (c.log.length > 200) c.log.splice(0, c.log.length - 200);
  }
  // uită ce e prea vechi
  const cutoff = now - KEEP_DAYS * 86400_000;
  for (const [id, c] of Object.entries(state.toilets)) {
    c.log = c.log.filter(([t]) => t >= cutoff);
    if (!c.log.length) delete state.toilets[id];
  }
  return added;
}

/* scorul de curățenie 0..100 din rapoartele de stare, cu ponderi care scad în timp (jumătate la 14 zile) */
export function cleanScore(log, now = Date.now()) {
  let good = 0, bad = 0;
  for (const [t, k] of log) {
    const w = Math.pow(0.5, (now - t) / (14 * 86400_000));
    if (k === 'ok' || k === 'free' || k === 'paid') good += w * (k === 'ok' ? 1 : 0.2);
    else if (k === 'dirty' || k === 'paper' || k === 'flush') bad += w;
    else if (k === 'closed' || k === 'queue') bad += w * 0.5;
    else if (k === 'gone') bad += w * 2;
  }
  if (good + bad < 0.3) return -1;
  return Math.round(100 * (good + 0.5) / (good + bad + 1));
}

export function publicView(state, now = Date.now(), mod = {}) {
  const hidden = new Set(mod.hide || []);
  const toilets = {};
  for (const [id, c] of Object.entries(state.toilets || {})) {
    const sorted = [...c.log].sort((a, b) => a[0] - b[0]);
    const lastStatus = [...sorted].reverse().find(([, k]) => STATUS.includes(k));
    const lastFee = [...sorted].reverse().find(([, k]) => k === 'free' || k === 'paid');
    const n = {}; for (const [, k] of sorted) n[k] = (n[k] || 0) + 1;
    const out = { n, score: cleanScore(sorted, now), total: sorted.length };
    if (lastStatus) { out.s = lastStatus[1]; out.t = lastStatus[0]; }
    if (lastFee) out.fee = lastFee[1] === 'paid' ? 1 : 0;
    if (sorted.filter(([t, k]) => k === 'closed' && now - t < 6 * 3600_000).length >= 2) out.closed2 = true;
    if (goneReported(sorted, now)) out.goneReported = true;
    if (hidden.has(id)) out.gone = true;
    toilets[id] = out;
  }
  const added = [];
  for (const [id, a] of Object.entries(state.added || {})) {
    const days = new Set(a.votes.map(t => Math.floor(t / 86400_000)));
    if (!hidden.has(id) && a.votes.length >= MIN_CONFIRM && days.size >= MIN_DAYS) added.push([a.lat, a.lon, id, a.name || '', a.fee, -1, 0, '', '', '', a.votes.length]);
  }
  for (const id of hidden) toilets[id] ||= { n: {}, total: 0, score: -1, gone: true };
  return { at: new Date(now).toISOString(), toilets, added };
}

export function seed(pub) {
  const toilets = {}, added = {};
  for (const [id, v] of Object.entries(pub.toilets || {})) {
    const log = []; const base = Date.now() - 20 * 86400_000;
    for (const [k, n] of Object.entries(v.n || {})) for (let i = 0; i < n; i++) log.push([base, k]);
    if (v.s && v.t) log.push([v.t, v.s]);
    toilets[id] = { n: { ...v.n }, log };
  }
  for (const a of pub.added || []) added[a[2]] = { lat: a[0], lon: a[1], fee: a[4], name: a[3], votes: Array.from({ length: a[10] || MIN_CONFIRM }, (_, i) => Date.now() - (i + 1) * 86400_000) };
  return { toilets, added, seen: {} };
}

function fetchRelay(url) {
  return new Promise(done => {
    const out = []; let ws;
    const end = () => { try { ws.close(); } catch {} done(out); };
    const timer = setTimeout(end, 15000);
    try { ws = new WebSocket(url); } catch { clearTimeout(timer); return done(out); }
    ws.onopen = () => ws.send(JSON.stringify(['REQ', 'agg', { kinds: [N.KIND], '#t': [N.TAG], since: Math.floor(Date.now() / 1000) - N.TTL, limit: 5000 }]));
    ws.onmessage = m => { let d; try { d = JSON.parse(m.data); } catch { return; } if (d[0] === 'EVENT') out.push(d[2]); else if (d[0] === 'EOSE') { clearTimeout(timer); end(); } };
    ws.onerror = () => { clearTimeout(timer); end(); };
  });
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [stateFile, outFile] = process.argv.slice(2);
  let state = {};
  try { state = JSON.parse(readFileSync(stateFile, 'utf8')); }
  catch {
    // cache pierdut: pornim de la ce e deja publicat
    try { state = seed(await (await fetch(PUBLISHED)).json()); }
    catch { console.log('fără stare anterioară'); }
  }
  const relays = process.env.TRONUL_RELAYS?.split(',') || N.RELAYS;
  const raw = new Map((await Promise.all(relays.map(fetchRelay))).flat().map(e => [e.id, e]));
  const reports = (await Promise.all([...raw.values()].map(e => N.readEvent(e)))).filter(Boolean);
  const added = merge(state, reports);
  for (const f of [stateFile, outFile]) mkdirSync(dirname(f), { recursive: true });
  writeFileSync(stateFile, JSON.stringify(state));
  let mod = {};
  try { mod = JSON.parse(readFileSync(new URL('../surse/moderare.json', import.meta.url), 'utf8')); } catch (e) { console.error('moderare.json:', e.message); }
  const pub = publicView(state, Date.now(), mod);
  writeFileSync(outFile, JSON.stringify(pub));
  console.log(`evenimente ${raw.size}, valide ${reports.length}, noi ${added}, toalete cu rapoarte ${Object.keys(pub.toilets).length}, adăugate ${pub.added.length}`);
  process.exit(0);
}
