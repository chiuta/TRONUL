// Teste fără rețea pentru tools/fetch-surse-eu.mjs
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const load = () => import('../tools/fetch-surse-eu.mjs');
const feat = (lat, lon, properties) => ({ geometry: { type: 'Point', coordinates: [lon, lat] }, properties });
const one = async (key, data) => { const { SOURCES } = await load(); const s = SOURCES.find(x => x.key === key); return s.parse(data, s).filter(Boolean); };

test('surse-eu: fiecare sursă are licență, atribuire și adrese https', async () => {
  const { SOURCES } = await load();
  assert.equal(SOURCES.length, 7);
  assert.equal(new Set(SOURCES.map(s => s.key)).size, 7);
  for (const s of SOURCES) for (const k of ['attribution', 'licence', 'licenceUrl', 'url', 'data']) {
    assert.ok(s[k], `${s.key}.${k}`);
    if (/url|data/i.test(k)) assert.ok(s[k].startsWith('https://'), `${s.key}.${k}`);
  }
});

test('surse-eu: programul german se traduce doar dacă e înțeles în întregime', async () => {
  const { hoursEU } = await load();
  assert.equal(hoursEU('24h'), '24/7');
  assert.equal(hoursEU('00:00-24:00 Uhr'), '24/7');
  assert.equal(hoursEU('Mo-Sa 07:00-22:00\nSo 10:00-22:00'), 'Mo-Sa 07:00-22:00; Su 10:00-22:00');
  assert.equal(hoursEU('Täglich 06:00 Uhr bis 24:00 Uhr'), '06:00-24:00');
  assert.equal(hoursEU('April-Oktober'), 'April-Oktober');
});

test('surse-eu: conversia rândurilor pentru cele 7 seturi', async () => {
  const { F } = await import('../tools/fetch-osm.mjs');
  const [b] = await one('berlin', { features: [feat(52.52, 13.41, { standort: 'Alex', nutzungsentgelt: 0.5, barrierefrei: 'nein', wickeltisch: 'ja', kabinen: 'unisex', oeffnungszeiten: '24h', betreiber: 'Wall GmbH' }), feat(52.5, 13.4, { kategorie: 'Veranstaltungstoilette' })] });
  assert.match(b[2], /^seu_berlin_\d+_\d+$/);
  assert.deepEqual([b[4], b[5], b[7], b[8]], [1, 0, '24/7', '0,50 €']);
  assert.ok(b[6] & F.CHANGING && b[6] & F.UNISEX && b[6] & F.ALLDAY);
  assert.ok(b[10].startsWith('https://gdi.berlin.de/'));

  const paris = await one('paris', { features: [feat(48.87, 2.34, { type: 'Sanisette', statut: 'En service', horaire: '23h57 - 23h58', acces_pmr: 'Oui' }), feat(48.8, 2.3, { statut: 'Hors service' })] });
  assert.equal(paris.length, 1);
  assert.deepEqual([paris[0][4], paris[0][5], paris[0][7]], [-1, 1, '']);

  const [m] = await one('muenchen', { features: [feat(48.17, 11.56, { kategorie: 'weiblich', preis: 0, wickeln: 0, zustand: 'voll funktionsfähig' }), feat(48.1, 11.5, { zustand: 'defekt oder nicht zugänglich' })] });
  assert.equal(m[4], 0); assert.ok(m[6] & F.FEMALE);

  const [w] = await one('wien', { features: [feat(48.21, 16.27, { AKTIV_TXT: 'JA', OEFFNUNGSZEIT: '00:00-24:00 Uhr', EINSCHRAENKUNGEN: 'Wintersperre', PERSONALBETREUUNG: 'nein - 0,50 €', KATEGORIE: 'barrierefrei 1' })] });
  assert.deepEqual([w[4], w[5], w[7], w[8]], [1, 1, 'Wintersperre', '0,50 €']);
  assert.ok(!(w[6] & F.ALLDAY));

  const [d] = await one('dortmund', { features: [feat(51.5, 7.46, { objektname: 'Halle', objektzusa: 'Nette Toilette', i_zusinfo: 'Rollstuhleignung: Ja' })] });
  assert.equal(d[5], 1); assert.ok(d[6] & F.INSIDE);

  const c = await one('copenhagen', { features: [feat(55.65, 12.53, { status: 'IDrift', handicapadgang: 'Nej' }), feat(55.6, 12.5, { status: 'IkkeSatIDriftEndnu' })] });
  assert.equal(c.length, 1); assert.equal(c[0][5], 0);

  const h = await one('denhaag', [{ geo_point_2d: { lat: 52.07, lon: 4.31 }, omschrijving: 'Toilet', openingstijden: '24/7', rolstoel_toegankelijk: 'ja', verschoontafel: 'ja' }, { omschrijving: 'fără poziție' }]);
  assert.equal(h.length, 1); assert.ok(h[0][6] & F.CHANGING);
});

test('surse-eu: rândurile din aceeași locație se unesc', async () => {
  const { mergeSame } = await load();
  const r = mergeSame([[48, 11, 'a', 'x', -1, -1, 4, '', ''], [48.00002, 11, 'b', 'y', 1, 1, 8, '24/7', '0,60 €']], 8);
  assert.equal(r.length, 1);
  assert.deepEqual(r[0].slice(2), ['a', 'x', 1, 1, 12, '24/7', '0,60 €']);
});

test('surse-eu: deduplicare față de OSM la pragul de distanță', async () => {
  const { dedupeOsm, NEAR_OSM } = await load();
  const { F } = await import('../tools/fetch-osm.mjs');
  assert.equal(NEAR_OSM, 40);
  const at = (m, flags = 0) => [48 + m / 111200, 11, 'x', '', -1, -1, flags];
  assert.equal(dedupeOsm([at(35)], [at(0)]).length, 0);
  assert.equal(dedupeOsm([at(45)], [at(0)]).length, 1);
  assert.equal(dedupeOsm([at(5)], [at(0, F.PRESUMED)]).length, 1);
  assert.equal(dedupeOsm([at(5)], [at(0, F.BATH)]).length, 1);
  assert.equal(dedupeOsm([at(5)], [at(0, F.INSIDE)]).length, 1);
  assert.equal(dedupeOsm([at(5, F.INSIDE)], [at(0, F.INSIDE)]).length, 0);
});

test('surse-eu: la eșec sau răspuns incomplet rămân datele anterioare', async () => {
  const { run } = await load();
  const dir = mkdtempSync(join(tmpdir(), 'tronul-eu-'));
  try {
    const src = key => ({ key, name: key, url: 'https://x.test/' + key, data: 'https://x.test/d/' + key, attribution: 'A', licence: 'CC0', licenceUrl: 'https://x.test/l', min: 2, parse: (j, s) => j.map(([lat, lon]) => [lat, lon, `seu_${s.key}_${lat * 1000}`, 'WC', -1, -1, 0, '', '', '', s.url]) });
    const sources = [src('a'), src('b')];
    const ok = body => async () => ({ ok: true, json: async () => body });
    const down = async () => { throw new Error('fără rețea'); };
    assert.equal(await run(dir, { sources, get: down }), null);
    assert.ok(!existsSync(join(dir, 'surse-eu.json')));

    await run(dir, { sources, get: ok([[1, 1], [2, 2], [3, 3]]), now: 100 });
    const r = await run(dir, { sources, now: 200, get: url => url.endsWith('/a') ? down() : ok([[9, 9], [8, 8]])() });
    assert.deepEqual(r.sources.map(s => [s.key, s.n, s.at]), [['a', 3, 100], ['b', 2, 200]]);
    const r2 = await run(dir, { sources, now: 300, get: ok([[1, 1]]) });
    assert.equal(r2.p.length, 5); assert.equal(r2.at, 200);
    const r3 = await run(dir, { sources, now: 400, get: async () => ({ ok: false, status: 403 }) });
    assert.equal(r3.p.length, 5);

    mkdirSync(join(dir, 'osm'));
    writeFileSync(join(dir, 'osm', 'DE-BE.json'), JSON.stringify({ p: [[1, 1, 'n1', '', -1, -1, 0]] }));
    await run(dir, { sources, now: 500, get: down });
    assert.equal(JSON.parse(readFileSync(join(dir, 'surse-eu.json'), 'utf8')).p.length, 4);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
