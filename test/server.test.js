// Teste pentru server/server.js — pornește serverul pe un port liber, în mod DEMO, cu date temporare
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

let base, srv, state;
before(async () => {
  process.env.PORT = '0';
  process.env.TRONUL_DEMO = '1';
  process.env.TRONUL_TRUST_PROXY = '1';
  process.env.TRONUL_DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'tronul-')), 'data.json');
  ({ server: srv, state } = require('../server/server.js'));
  await new Promise(r => srv.once('listening', r).listening && r());
  base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => srv.close());

test('/health și /api/version', async () => {
  const h = await (await fetch(base + '/health')).json();
  assert.equal(h.ok, true);
  const v = await (await fetch(base + '/api/version')).json();
  assert.equal(v.app, 'TRONUL'); assert.equal(v.demo, true);
});

test('/api/toilets cu bbox întoarce toaletele demo', async () => {
  const r = await (await fetch(base + '/api/toilets?bbox=44.40,26.05,44.48,26.15')).json();
  assert.ok(Array.isArray(r.toilets)); assert.ok(r.toilets.length >= 6);
  assert.ok(r.toilets.every(t => t.length >= 10));
  const bad = await fetch(base + '/api/toilets?bbox=1,2');
  assert.equal(bad.status, 400);
});

test('POST /api/report → stare live, anti-duplicat, status', async () => {
  const post = (b, dev = 'test-dev') => fetch(base + '/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': 'ip-' + dev }, body: JSON.stringify({ ...b, device: dev }) });
  const r1 = await (await post({ id: 'demo0', type: 'dirty' })).json();
  assert.equal(r1.ok, true); assert.equal(r1.toilet.s, 'dirty'); assert.equal(r1.toilet.live, true);
  const r2 = await (await post({ id: 'demo0', type: 'ok' })).json();
  assert.ok(r2.error); // același dispozitiv, sub un minut
  const r3 = await (await post({ id: 'demo0', type: 'ok' }, 'alt-dev')).json();
  assert.equal(r3.toilet.s, 'ok'); assert.equal(r3.toilet.total, 2);
  const s = await (await fetch(base + '/api/status/demo0')).json();
  assert.equal(s.s, 'ok');
  const bad = await (await post({ id: 'DROP TABLE', type: 'ok' })).json();
  assert.ok(bad.error);
  const unknown = await (await post({ id: 'n1', type: 'teleport' })).json();
  assert.ok(unknown.error);
});

test('toaletă nouă: 3 adrese în 2 zile; schimbarea câmpului „device” nu ajută', async () => {
  const post = (b, ip, dev = ip) => fetch(base + '/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip }, body: JSON.stringify({ ...b, device: dev }) }).then(r => r.json());
  const a = await post({ type: 'new', lat: 44.4500, lon: 26.0900, fee: 0, name: 'WC <nou>' }, 'ip1');
  assert.equal(a.ok, true); assert.equal(a.visible, false);
  assert.equal((await post({ type: 'confirm', id: a.id }, 'ip1', 'alt-nume')).votes, 1);
  await post({ type: 'confirm', id: a.id }, 'ip2');
  assert.equal((await post({ type: 'confirm', id: a.id }, 'ip3')).votes, 3);
  const get = async () => (await (await fetch(base + '/api/toilets?bbox=44.40,26.05,44.48,26.15')).json()).toilets.find(t => t[2] === a.id);
  assert.equal(await get(), undefined); // toate în aceeași zi
  state.added[a.id].votes[0] -= 2 * 86400_000;
  assert.equal((await get())[3], 'WC nou');
  const abroad = await post({ type: 'new', lat: 40.71, lon: -74.0 }, 'd1');
  assert.ok(abroad.error);
});

test('SSE /api/stream trimite „hello”', async () => {
  const ac = new AbortController();
  const res = await fetch(base + '/api/stream', { signal: ac.signal });
  const reader = res.body.getReader();
  const { value } = await reader.read();
  assert.match(new TextDecoder().decode(value), /"ev":"hello"/);
  ac.abort();
});

test('fișiere statice: index.html, 404 cu umor, fără ieșire din public/', async () => {
  const idx = await fetch(base + '/');
  assert.equal(idx.status, 200); assert.match(idx.headers.get('content-type'), /text\/html/);
  const nf = await fetch(base + '/nu-exista');
  assert.equal(nf.status, 404); assert.match(await nf.text(), /tron/);
  const esc = await fetch(base + '/..%2f..%2fpackage.json');
  assert.notEqual(esc.status, 200);
});
