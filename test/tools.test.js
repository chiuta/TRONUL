// Teste pentru tools/fetch-osm.mjs și tools/aggregate.mjs
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');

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
  assert.equal(pub.added.length, 1); // doar cea cu 2 voturi din ore diferite
  assert.equal(pub.added[0][3], 'WC parc');
  assert.equal(A.cleanScore([], now), -1);
  assert.ok(A.cleanScore([[now, 'ok'], [now, 'ok'], [now, 'ok']], now) > A.cleanScore([[now, 'dirty'], [now, 'dirty']], now));
  const seeded = A.seed(pub);
  assert.ok(seeded.toilets.n1.log.length >= 3);
  assert.ok(seeded.added['x444361_261027']);
});
