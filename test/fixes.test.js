// Teste pentru corecturile din 1.6.1 (funcțiile din pagină sunt extrase din index.html)
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const os = require('node:os');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const between = (from, to) => { const a = html.indexOf(from), b = html.indexOf(to, a); assert.ok(a >= 0 && b > a, from); return html.slice(a, b); };
const run = (code, ctx = {}) => vm.runInNewContext(code, { Intl, WeakMap, Map, Set, ...ctx });

test('program: fusul toaletei, PH în liste, reguli separate prin virgulă', () => {
  const isOpen = run(between("const DAYS = ['Mo'", '/* ===================== încredere') + 'isOpen', { DATA: {} });
  const at = (h, tz = 'Europe/Athens') => isOpen(h, new Date('2026-12-28T06:30:00Z'), tz); // luni, 08:30 la Atena
  assert.equal(at('Mo-Fr 08:00-09:00'), true);
  assert.equal(at('Mo-Fr 08:00-09:00', 'Europe/Paris'), false);
  assert.equal(at('Mo,PH 08:00-09:00'), true);
  assert.equal(at('PH,Mo 08:00-09:00'), true);
  assert.equal(at('PH 08:00-09:00'), null);
  assert.equal(at('Mo-Su 08:00-09:00; PH off'), true);
  assert.equal(at('Mo-Fr 08:00-09:00, Sa 10:00-12:00'), true);
  assert.equal(at('Sa 10:00-12:00, Mo 08:00-09:00'), true);
  assert.equal(at('Mo,We 08:00-09:00'), true);
  assert.equal(at('Mo-Su 00:00-23:00; Mo off'), false);
});

test('căutare: alte nume, litere speciale, exact întâi', () => {
  const s = run(between('const FOLD', 'let placesLoading') + '({ norm, indexPlaces, searchPlaces })');
  assert.equal(s.norm('Łódź Ørsta Đakovo Straße'), 'lodz orsta dakovo strasse');
  const list = s.indexPlaces([['Parisu', 'B', 1, 1], ['Αθήνα', 'GR', 38, 23.7, ['Athens', 'Atena']], ['Paris', 'FR', 48.8, 2.3]]);
  assert.equal(s.searchPlaces(list, 'paris')[0].p[1], 'FR');
  assert.equal(s.searchPlaces(list, 'athens')[0].label, 'Athens · Αθήνα');
});

test('localități: aliasurile se păstrează', async () => {
  const { toPlaces } = await import('../tools/fetch-osm.mjs');
  assert.deepEqual(toPlaces([{ type: 'node', lat: 38, lon: 23.7, tags: { name: 'Αθήνα', 'name:en': 'Athens', int_name: 'Athens', 'name:ro': 'Atena' } }]),
    [['Αθήνα', '', 38, 23.7, ['Athens', 'Atena']]]);
});

test('zona: toată lumea, fără (0,0) și coordonate imposibile', () => {
  require('../public/nostr.js');
  const { inArea } = globalThis.TronulNostr;
  for (const [la, lo] of [[16.24, -61.53], [14.6, -61.07], [18.07, -63.08], [4.93, -52.33], [-20.88, 55.45], [-12.78, 45.23]]) assert.ok(inArea(la, lo), `${la},${lo}`);
  assert.ok(inArea(40.7, -74) && inArea(-33.9, 151.2) && !inArea(0, 0) && !inArea(91, 0) && !inArea(0, 181));
});

test('CI: nu se publică fără regiunile din indexul publicat; restaurarea se reîncearcă', async t => {
  const { checkComplete } = await import('../tools/fetch-osm.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tronul-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  let calls = 0;
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => (++calls < 3 ? { ok: false, status: 503 } : { ok: true, json: async () => ({ files: { B: {} } }) }));
  const pause = async () => {};
  await assert.rejects(checkComplete(dir, { pause }), /: B$/);
  assert.equal(calls, 3);
  fs.writeFileSync(path.join(dir, 'B.json'), JSON.stringify({ p: [[44, 26]] }));
  await checkComplete(dir, { pause });
  fetchMock.mock.mockImplementation(async () => ({ ok: false, status: 503 }));
  await assert.rejects(checkComplete(dir, { pause }), /503/);
  fetchMock.mock.mockImplementation(async () => ({ ok: false, status: 404 }));
  await checkComplete(dir, { pause }); // nimic publicat încă
});

test('server: peste limită, eșantion din toată zona', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tronul-'));
  fs.mkdirSync(path.join(dir, 'osm'));
  const files = {};
  for (const [c, lat] of [['AA', 40], ['BB', 60]]) {
    fs.writeFileSync(path.join(dir, 'osm', c + '.json'), JSON.stringify({ p: Array.from({ length: 30 }, (_, i) => [lat, 10, c + i]) }));
    files[c] = { b: [lat, 10, lat, 10], n: 30 };
  }
  fs.writeFileSync(path.join(dir, 'osm', 'index.json'), JSON.stringify({ files }));
  Object.assign(process.env, { TRONUL_PUBLIC: dir, TRONUL_DATA: path.join(dir, 'd.json'), PORT: '18799', HOST: '127.0.0.1' });
  const { inBbox, server } = require('../server/server.js');
  try {
    const out = inBbox([30, 0, 70, 20], new Set(), 10);
    assert.equal(out.length, 10); assert.equal(out.total, 60); assert.equal(out.truncated, true);
    assert.deepEqual([...new Set(out.map(t => t[0]))], [40, 60]);
  } finally { server.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
