// Teste pentru tools/fetch-osm.mjs și tools/aggregate.mjs
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

test('fetch-osm: toList transformă elementele Overpass în rânduri compacte', async () => {
  const { toList, F } = await import('../tools/fetch-osm.mjs');
  const elements = [
    { type: 'node', id: 1, lat: 44.4361, lon: 26.1027, tags: { amenity: 'toilets', fee: 'yes', charge: '2 RON', wheelchair: 'yes', opening_hours: '24/7', changing_table: 'yes', unisex: 'yes' } },
    { type: 'way', id: 2, center: { lat: 44.44, lon: 26.11 }, tags: { amenity: 'fuel', name: 'Benzinăria X', toilets: 'yes', 'toilets:fee': 'no' } },
    { type: 'node', id: 3, lat: 44.45, lon: 26.12, tags: { amenity: 'toilets', access: 'private' } },
    { type: 'node', id: 4, lat: 44.4362, lon: 26.1028, tags: { amenity: 'toilets' } },
    { type: 'way', id: 9, tags: { highway: 'residential', name: 'Strada Academiei' }, geometry: [{ lat: 44.4355, lon: 26.1027 }, { lat: 44.437, lon: 26.1027 }] },
  ];
  const rows = toList(elements);
  assert.equal(rows.length, 4); // access=private nu e filtrat aici (filtrul e în interogare), dar e inclus; ok
  const t = rows.find(r => r[2] === 'n1');
  assert.equal(t[3], 'Toaletă · Strada Academiei');
  assert.equal(t[4], 1); assert.equal(t[5], 1);
  assert.ok(t[6] & F.CHANGING); assert.ok(t[6] & F.UNISEX); assert.ok(t[6] & F.ALLDAY);
  assert.equal(t[8], '2 RON');
  const fuel = rows.find(r => r[2] === 'w2');
  assert.equal(fuel[3], 'Benzinăria X'); assert.equal(fuel[4], 0); assert.ok(fuel[6] & F.INSIDE); assert.ok(!(fuel[6] & F.CUSTOMERS));
});

test('aggregate: merge + publicView + scor de curățenie', async () => {
  const A = await import('../tools/aggregate.mjs');
  const now = Date.now();
  const state = {};
  const reports = [
    { id: 'a', t: now - 3600_000, type: 'ok', toilet: 'n1' },
    { id: 'b', t: now - 1800_000, type: 'dirty', toilet: 'n1' },
    { id: 'c', t: now - 600_000, type: 'paid', toilet: 'n1' },
    { id: 'd', t: now - 7200_000, type: 'new', toilet: 'x444361_261027', lat: 44.4361, lon: 26.1027, fee: 0, name: 'WC parc' },
    { id: 'e', t: now - 100_000, type: 'confirm', toilet: 'x444361_261027' },
    { id: 'f', t: now - 50_000, type: 'new', toilet: 'x444400_261100', lat: 44.44, lon: 26.11, fee: 1, name: '' },
  ];
  assert.equal(A.merge(state, reports, now), 6);
  assert.equal(A.merge(state, reports, now), 0); // deja văzute
  const pub = A.publicView(state, now);
  assert.equal(pub.toilets.n1.s, 'dirty'); assert.equal(pub.toilets.n1.fee, 1); assert.equal(pub.toilets.n1.total, 3);
  assert.ok(pub.toilets.n1.score >= 0 && pub.toilets.n1.score <= 100);
  assert.equal(pub.added.length, 0); // 2 voturi nu ajung
  const later = now + 86400_000;
  A.merge(state, [{ id: 'g', t: later, type: 'confirm', toilet: 'x444361_261027' }], later);
  const pub2 = A.publicView(state, later);
  assert.equal(pub2.added[0][3], 'WC parc'); // 3 voturi, 2 zile
  assert.equal(A.publicView(state, later, { hide: ['x444361_261027', 'n5'] }).added.length, 0);
  assert.equal(A.publicView(state, later, { hide: ['n5'] }).toilets.n5.gone, true);
  const day = 86400_000, gone = n => Array.from({ length: n }, (_, i) => [now - (i % 3) * day, 'gone']);
  assert.equal(A.goneReported(gone(4), now), false);
  assert.equal(A.goneReported(gone(5), now), true);
  assert.equal(A.goneReported(Array.from({ length: 50 }, () => [now, 'gone']), now), false); // o singură zi
  assert.equal(A.goneReported(gone(9), now + 40 * day), false); // expiră
  assert.equal(A.cleanScore([], now), -1);
  assert.ok(A.cleanScore([[now, 'ok'], [now, 'ok'], [now, 'ok']], now) > A.cleanScore([[now, 'dirty'], [now, 'dirty']], now));
  const seeded = A.seed(pub2);
  assert.ok(seeded.toilets.n1.log.length >= 3);
  assert.ok(seeded.added['x444361_261027']);
});

test('fetch-surse: program în text → opening_hours, rânduri Sector 1 și curate', async () => {
  const S = await import('../tools/fetch-surse.mjs');
  assert.equal(S.hoursFromText('Non-stop, 24/7'), '24/7');
  assert.equal(S.hoursFromText('Program: 06:00–22:00'), 'Mo-Su 06:00-22:00');
  assert.equal(S.hoursFromText('Program: 08:00–20:00 (L–S), închis duminica'), 'Mo-Sa 08:00-20:00');
  assert.equal(S.hoursFromText('Program: 06:00–22:00 (L–V), 07:00–22:00 (S–D)'), 'Mo-Fr 06:00-22:00; Sa-Su 07:00-22:00');
  const rows = S.sector1Rows([{ id: 'toalete-6', name: 'Parc <X>', lat: 44.45, lng: 26.08, status: 'open', d: { tip: 'personal', pmr: true, masaInfasat: true, program: 'Non-stop, 24/7' } }, { id: 'c', name: 'Închisă', lat: 44.4, lng: 26.1, status: 'closed', d: {} }]);
  assert.equal(rows.length, 1); assert.equal(rows[0][2], 'ss1_toalete-6'); assert.equal(rows[0][3], 'Parc X'); assert.equal(rows[0][5], 1); assert.equal(rows[0][6], 1 | 128); assert.equal(rows[0][7], '24/7');
  const c = S.curatedRows([{ id: 'a', name: 'WC', lat: 45.6, lon: 25.5, fee: 1, charge: '1 RON', pmr: true, inside: true, source: 'https://x' }]);
  assert.equal(c[0][2], 'sc_a'); assert.equal(c[0][4], 1); assert.equal(c[0][8], '1 RON'); assert.ok(c[0][6] & 16); assert.equal(c[0][10], 'https://x');
});

test('fetch-osm: benzinării, mall-uri și fast-food intră ca „probabile”, fără dubluri lângă o toaletă notată', async () => {
  const { toList, venueKind, F } = await import('../tools/fetch-osm.mjs');
  const rows = toList([
    { type: 'node', id: 1, lat: 44.4, lon: 26.1, tags: { amenity: 'toilets' } },
    { type: 'node', id: 2, lat: 44.40005, lon: 26.1, tags: { amenity: 'fuel', brand: 'OMV' } },
    { type: 'node', id: 3, lat: 44.41, lon: 26.1, tags: { amenity: 'fuel', brand: 'Petrom' } },
    { type: 'node', id: 4, lat: 44.42, lon: 26.1, tags: { amenity: 'fast_food', brand: "McDonald's", name: "McDonald's" } },
    { type: 'node', id: 5, lat: 44.43, lon: 26.1, tags: { shop: 'mall', name: 'AFI', toilets: 'no' } },
    { type: 'node', id: 6, lat: 44.44, lon: 26.1, tags: { amenity: 'public_bath' } },
  ]);
  assert.deepEqual(rows.map(r => r[2]), ['n1', 'n3', 'n4', 'n6']);
  assert.equal(rows[1][3], 'Benzinărie · Petrom'); assert.equal(rows[1][4], -1);
  assert.ok(rows[1][6] & F.PRESUMED); assert.ok(rows[1][6] & F.CUSTOMERS);
  assert.ok(rows[3][6] & F.BATH); assert.ok(!(rows[3][6] & F.PRESUMED));
  assert.equal(venueKind({ amenity: 'restaurant' }), '');
});

test('fetch-osm: regiunile acoperă cele 30 de țări, cu coduri unice, diferite de județe', async () => {
  const { COUNTIES, COUNTRIES, REGIONS } = await import('../tools/fetch-osm.mjs');
  const expected = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT SK SI ES SE IS LI NO CH';
  assert.deepEqual(COUNTRIES.filter(c => !c.w).map(c => c.cc).sort(), expected.split(' ').sort());
  const codes = REGIONS.map(r => r.code);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual(codes.filter(c => COUNTIES.includes(c)), []);
  assert.ok(codes.includes('DE-BY')); assert.ok(codes.includes('MT')); assert.ok(codes.includes('ISL'));
  for (const c of ['US-CA', 'JP-13', 'GB-ENG', 'NZ']) assert.ok(codes.includes(c), c);
  assert.equal(new Set(COUNTRIES.map(c => c.cc)).size, COUNTRIES.length); // nicio țară de două ori
});

test('fetch-osm: în străinătate doar date confirmate, fără nume românești', async () => {
  const { toList, queryAbroad, F } = await import('../tools/fetch-osm.mjs');
  const rows = toList([
    { type: 'node', id: 1, lat: 48.2, lon: 16.3, tags: { amenity: 'toilets', operator: 'MA 48' } },
    { type: 'node', id: 2, lat: 48.21, lon: 16.3, tags: { amenity: 'fuel', brand: 'OMV' } },
    { type: 'node', id: 3, lat: 48.22, lon: 16.3, tags: { amenity: 'fuel', brand: 'BP', toilets: 'yes' } },
    { type: 'node', id: 4, lat: 48.23, lon: 16.3, tags: { amenity: 'public_bath' } },
  ], { abroad: true });
  assert.deepEqual(rows.map(r => [r[2], r[3]]), [['n1', ''], ['n3', 'BP'], ['n4', '']]);
  assert.ok(rows.every(r => !(r[6] & F.PRESUMED)));
  const q = queryAbroad('area["ISO3166-2"="AT-9"]');
  assert.ok(!/fuel|highway|aeroway/.test(q)); assert.match(q, /"access"!~"\^\(private\|no\)\$"/);
});

test('fetch-osm: rulare fără rețea — România întâi, secvențial, date vechi păstrate, index compatibil', async t => {
  const { run, queue, backoffMs, COUNTIES, REGIONS, FORMAT } = await import('../tools/fetch-osm.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'tronul-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const put = (name, d) => writeFileSync(join(dir, name), JSON.stringify(d));
  const get = name => JSON.parse(readFileSync(join(dir, name), 'utf8'));
  const row = (lat, lon, fee) => [lat, lon, 'n1', '', fee, -1, 0, '', '', ''];
  for (const c of COUNTIES) put(`${c}.json`, { v: FORMAT, at: Date.now(), p: [row(45, 25, 0)] });
  put('localitati.json', { v: 2, at: Date.now(), p: [] });
  put('BG.json', { v: FORMAT, at: 1, p: [row(42, 23, 1), row(44, 25, -1)] });

  const asked = []; let active = 0, max = 0;
  t.mock.method(console, 'log', () => {}); t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url, opt) => {
    if (!opt?.body) return { ok: false, status: 404 };
    const q = opt.body.get('data'); asked.push(q);
    max = Math.max(max, ++active); await null; active--;
    if (q.includes('="BG"')) return { ok: false, status: 429, headers: new Headers({ 'retry-after': '90' }) };
    return { ok: true, json: async () => ({ elements: [{ type: 'node', id: 7, lat: 47.5, lon: 19, tags: { amenity: 'toilets' } }] }) };
  });
  const pauses = [];
  await run(dir, { budgetMin: 30, pause: async ms => { pauses.push(ms); } });

  assert.equal(max, 1);
  assert.ok(asked.every(q => !q.includes('"RO-'))); // județele erau proaspete
  assert.ok(pauses.includes(90_000));
  assert.equal(get('BG.json').at, 1); // eșec: datele vechi rămân
  assert.equal(get('HU.json').p.length, 1);
  const i = get('index.json');
  assert.equal(i.total, COUNTIES.length + 2 + REGIONS.length - 1);
  assert.deepEqual(i.files.BG.c, [43, 24]); assert.equal(i.files.BG.cc, 'BG');
  assert.deepEqual(i.files.B.b, [45, 25, 45, 25]); assert.equal(i.files.B.cc, 'RO');
  assert.equal(i.files['AT-9'].cc, 'AT');
  assert.deepEqual(queue(dir).map(j => j.key).sort(), ['BG', 'places-BG']); // doar ce a eșuat mai e de făcut

  const before = asked.length;
  await run(dir, { europe: false, pause: async () => {} });
  assert.equal(asked.length, before);
  assert.equal(backoffMs({ status: 504 }, 3), 120_000);
  assert.equal(backoffMs({ status: 500 }, 3), 30_000);
});

test('fetch-osm: coada ia întâi ce lipsește, apoi ce e mai vechi', async t => {
  const { queue, FORMAT } = await import('../tools/fetch-osm.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'tronul-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'BG.json'), JSON.stringify({ v: FORMAT, at: 5, p: [] }));
  writeFileSync(join(dir, 'HU.json'), JSON.stringify({ v: FORMAT, at: Date.now(), p: [] }));
  writeFileSync(join(dir, 'incercari.state'), JSON.stringify({ SK: 10 }));
  const keys = queue(dir).map(j => j.key);
  assert.ok(keys[0].startsWith('places-')); // localitățile înaintea regiunilor
  assert.equal(keys.find(k => !k.startsWith('places-')), 'AT-1');
  assert.ok(!keys.includes('HU'));
  assert.ok(keys.indexOf('BG') < keys.indexOf('US-CA')); // SEE înaintea lumii
  assert.ok(keys.indexOf('BG') < keys.indexOf('SK')); // mai vechiul întâi
  assert.ok(keys.indexOf('places-US') < keys.indexOf('US-NY'));
});
