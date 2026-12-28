// TRONUL — toaletele publice din OpenStreetMap, câte un fișier pe județ. Apache-2.0 — Alexio.
// Utilizare: node tools/fetch-osm.mjs <director>   (date © OpenStreetMap, licență ODbL)
// Reîmprospătează doar județele mai vechi de 20 h, în limita a TRONUL_BUDGET_MIN minute; restul rămân pentru rularea următoare.
//
// Un rând = [lat, lon, id, nume, taxă, scaun rulant, steaguri, program, preț, operator]
//   taxă:          1 = cu plată, 0 = gratuit, -1 = necunoscut
//   scaun rulant:  1 = accesibil, 0 = inaccesibil, -1 = necunoscut
//   steaguri (bitmask): 1 masă de înfășat · 2 unisex · 4 bărbați · 8 femei · 16 în incinta altui loc (toilets=yes)
//                       32 doar pentru clienți · 64 în interior · 128 non-stop (24/7)
//                       256 probabil (loc care de regulă are toaletă; neconfirmată în OSM) · 512 baie publică
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// București, Ilfov și împrejurimile primele, apoi restul țării
export const COUNTIES = 'B IF PH CL AG GR DB IL TR BZ AB AR BC BH BN BR BT BV CJ CS CT CV DJ GJ GL HD HR IS MH MM MS NT OT SB SJ SM SV TL TM VL VN VS'.split(' ');
export const PUBLISHED = 'https://tronul.fediverse.ro/app/osm/';
const UA = 'TRONUL/1.0 (+https://tronul.fediverse.ro)';

export const F = { CHANGING: 1, UNISEX: 2, MALE: 4, FEMALE: 8, INSIDE: 16, CUSTOMERS: 32, INDOOR: 64, ALLDAY: 128, PRESUMED: 256, BATH: 512 };
export const FORMAT = 3; // schimbat → toate județele se descarcă din nou

// locuri care de regulă au toaletă pentru clienți / călători, chiar dacă OSM nu o notează
const CHAINS = /mc ?donald|kfc|burger ?king|subway|mesopotamia/i;
const HYPER = /kaufland|carrefour|auchan|dedeman|leroy|hornbach|selgros|metro|ikea|jumbo|brico/i;
export function venueKind(t) {
  if (t.toilets === 'no') return '';
  if (t.amenity === 'fuel') return 'Benzinărie';
  if (t.shop === 'mall' || t.shop === 'department_store') return 'Mall';
  const who = `${t.brand || ''} ${t.name || ''}`;
  if (t.amenity === 'fast_food' && CHAINS.test(who)) return 'Fast-food';
  if ((t.shop === 'supermarket' || t.shop === 'doityourself' || t.shop === 'furniture' || t.shop === 'wholesale') && HYPER.test(who)) return 'Hipermarket';
  if (t.railway === 'station' && t.station !== 'subway') return 'Gară';
  if (t.amenity === 'bus_station') return 'Autogară';
  if (t.aeroway === 'terminal') return 'Aeroport';
  if (t.amenity === 'marketplace') return 'Piață';
  if (t.highway === 'services' || t.highway === 'rest_area') return 'Popas';
  return '';
}

function query(c) {
  const area = `area["ISO3166-2"="RO-${c}"]->.a;`;
  return `[out:json][timeout:180];${area}`
    + '(nwr["amenity"="toilets"]["access"!~"^(private|no)$"](area.a);'
    + 'nwr["toilets"="yes"]["amenity"~"^(fuel|cafe|restaurant|fast_food|pub|bar|library|townhall|community_centre|marketplace|bus_station|hospital|clinic|pharmacy|place_of_worship|theatre|cinema|university|college)$"](area.a);'
    + 'nwr["toilets"="yes"]["shop"~"^(mall|supermarket|department_store)$"](area.a);'
    + 'nwr["toilets"="yes"]["railway"="station"](area.a);'
    + 'nwr["toilets"="yes"]["public_transport"="station"](area.a);'
    + 'nwr["toilets"="yes"]["tourism"~"^(museum|information|attraction)$"](area.a);'
    + 'nwr["toilets"="yes"]["leisure"~"^(park|sports_centre|swimming_pool|beach_resort)$"](area.a);'
    + 'nwr["toilets"="yes"](area.a);'
    + 'nwr["amenity"="public_bath"]["access"!~"^(private|no)$"](area.a);)->.p;.p out center tags;'
    + '(nwr["amenity"~"^(fuel|bus_station)$"](area.a);'
    + 'nwr["amenity"="marketplace"](area.a);'
    + 'nwr["highway"~"^(services|rest_area)$"](area.a);'
    + 'nwr["amenity"="fast_food"]["brand"~"Mc ?Donald|KFC|Burger ?King|Subway|Mesopotamia",i](area.a);'
    + 'nwr["shop"~"^(mall|department_store)$"](area.a);'
    + 'nwr["shop"~"^(supermarket|doityourself|furniture|wholesale)$"]["name"~"Kaufland|Carrefour|Auchan|Dedeman|Leroy|Hornbach|Selgros|Metro|IKEA|Jumbo|Brico",i](area.a);'
    + 'nwr["railway"="station"](area.a);'
    + 'nwr["aeroway"="terminal"](area.a);)->.v;.v out center tags;'
    + 'way(around.p:150)["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|living_street|service|pedestrian|footway)$"]["name"];out tags geom;';
}

/* indexul segmentelor de stradă pe o grilă, ca să găsim repede strada cea mai apropiată */
const STEP = .004, K = Math.cos(45.5 * Math.PI / 180);
function segDist(lat, lon, a, b) {
  const px = (lon - a.lon) * K, py = lat - a.lat, dx = (b.lon - a.lon) * K, dy = b.lat - a.lat;
  const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - t * dx, py - t * dy);
}
const yes = v => v === 'yes' || v === 'designated' || v === 'limited';
const tri = v => v == null ? -1 : (yes(v) ? 1 : 0);
const clean = (s, n = 60) => String(s || '').replace(/\s+/g, ' ').replace(/[<>&"'`]/g, '').trim().slice(0, n);

export function toList(elements) {
  const grid = new Map();
  for (const w of elements) if (w.tags?.highway && w.geometry) for (let i = 1; i < w.geometry.length; i++) {
    const a = w.geometry[i - 1], b = w.geometry[i];
    for (let y = Math.floor(Math.min(a.lat, b.lat) / STEP); y <= Math.floor(Math.max(a.lat, b.lat) / STEP); y++)
      for (let x = Math.floor(Math.min(a.lon, b.lon) / STEP); x <= Math.floor(Math.max(a.lon, b.lon) / STEP); x++) {
        const k = y + '_' + x; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([a, b, w.tags.name]);
      }
  }
  const nearest = (lat, lon) => {
    let best = '', min = 150 / 111_200;
    const y0 = Math.floor(lat / STEP), x0 = Math.floor(lon / STEP);
    for (let y = y0 - 1; y <= y0 + 1; y++) for (let x = x0 - 1; x <= x0 + 1; x++)
      for (const [a, b, name] of grid.get(y + '_' + x) || []) { const d = segDist(lat, lon, a, b); if (d < min) { min = d; best = name; } }
    return best;
  };
  const out = [], ids = new Set();
  const known = []; // toalete și băi notate explicit; un loc „probabil” lipit de una dintre ele nu se mai adaugă
  for (const e of elements) if (['toilets', 'public_bath'].includes(e.tags?.amenity)) known.push([e.lat ?? e.center?.lat, e.lon ?? e.center?.lon]);
  const nearKnown = (la, lo) => known.some(([a, b]) => Math.hypot((b - lo) * K, a - la) * 111_200 < 30);
  for (const e of elements) {
    const t = e.tags; if (!t) continue;
    const isBath = t.amenity === 'public_bath';
    const isToilet = t.amenity === 'toilets' || isBath, inside = !isToilet && t.toilets === 'yes';
    const kind = venueKind(t), presumed = !isToilet && !inside && !!kind;
    if (!isToilet && !inside && !presumed) continue;
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (!lat) continue;
    if (presumed && (t.access === 'private' || t.access === 'no' || nearKnown(lat, lon))) continue;
    const id = e.type[0] + e.id; if (ids.has(id)) continue; ids.add(id);
    const feeTag = presumed ? undefined : inside ? (t['toilets:fee'] ?? t.fee) : t.fee;
    const access = presumed ? 'customers' : inside ? t['toilets:access'] : t.access;
    let flags = 0;
    if (yes(t.changing_table) || yes(t['toilets:changing_table'])) flags |= F.CHANGING;
    if (yes(t.unisex)) flags |= F.UNISEX;
    if (yes(t.male)) flags |= F.MALE;
    if (yes(t.female)) flags |= F.FEMALE;
    if (inside) flags |= F.INSIDE;
    if (access === 'customers' || (inside && !access && !isToilet && !['fuel', 'bus_station', 'townhall', 'library', 'park', 'marketplace'].includes(t.amenity || t.leisure))) flags |= F.CUSTOMERS;
    if (yes(t.indoor) || t.level) flags |= F.INDOOR;
    if (presumed) flags |= F.PRESUMED | F.INSIDE;
    if (isBath) flags |= F.BATH;
    const hours = clean(t.opening_hours, 80);
    if (hours === '24/7') flags |= F.ALLDAY;
    let name = clean(t.name || t['name:ro']);
    if (presumed || inside) name = name || clean(t.brand) || kind || '';
    if (presumed && kind && !name.toLowerCase().includes(kind.toLowerCase())) name = clean(`${kind} · ${name}`);
    if (isBath) name = name || 'Baie publică';
    if (!name) {
      const street = nearest(lat, lon);
      name = street ? `Toaletă · ${street}` : (t.operator ? `Toaletă · ${clean(t.operator, 40)}` : '');
    }
    out.push([+lat.toFixed(6), +lon.toFixed(6), id, name, tri(feeTag), tri(presumed ? t['toilets:wheelchair'] : t.wheelchair ?? t['toilets:wheelchair']), flags, hours, clean(t.charge, 30), clean(t.operator, 40)]);
  }
  return out;
}

async function download(c) {
  const r = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'User-Agent': UA },
    body: new URLSearchParams({ data: query(c) }),
    signal: AbortSignal.timeout(200_000),
  });
  if (!r.ok) throw new Error(`Overpass HTTP ${r.status}`);
  const j = await r.json();
  const p = toList(j.elements);
  if (j.remark || !p.length) throw new Error(`răspuns incomplet: ${j.remark || '0 toalete'}`);
  return p;
}

/* toate localitățile (orașe, comune, sate), cu județul lor — pentru căutarea după localitate */
export function toPlaces(elements) {
  const out = []; let county = '';
  for (const e of elements) {
    if (e.type === 'area') county = String(e.tags?.['ISO3166-2'] || '').slice(3);
    else if (e.tags?.name && e.lat) out.push([e.tags.name, county, +e.lat.toFixed(4), +e.lon.toFixed(4)]);
  }
  return out;
}
async function places(dir) {
  const file = `${dir}/localitati.json`;
  let old = read(file);
  if (!old) try { const r = await fetch(PUBLISHED + 'localitati.json'); if (r.ok) { old = await r.json(); writeFileSync(file, JSON.stringify(old)); } } catch {}
  if (old && Date.now() - old.at < 7 * 86400_000) return;
  const q = '[out:json][timeout:180];area["ISO3166-2"~"^RO-"]->.all;foreach.all->.a(.a out tags;node(area.a)["place"~"^(city|town|village)$"];out;);';
  try {
    const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'User-Agent': UA }, body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout(200_000) });
    if (!r.ok) throw new Error(`Overpass HTTP ${r.status}`);
    const j = await r.json(), p = toPlaces(j.elements);
    if (j.remark || p.length < 5000) throw new Error(`răspuns incomplet: ${j.remark || p.length}`);
    writeFileSync(file, JSON.stringify({ at: Date.now(), p }));
    console.log(`localități: ${p.length}`);
  } catch (e) { console.error(`localități: ${e.message}`); }
}

const sleep = ms => new Promise(res => setTimeout(res, ms));
const read = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
export function writeIndex(dir) {
  const files = {}; let total = 0, free = 0, paid = 0;
  for (const c of COUNTIES) {
    const d = read(`${dir}/${c}.json`); if (!d?.p?.length) continue;
    const la = d.p.map(x => x[0]), lo = d.p.map(x => x[1]);
    files[c] = { b: [Math.min(...la), Math.min(...lo), Math.max(...la), Math.max(...lo)], n: d.p.length, at: d.at };
    total += d.p.length; free += d.p.filter(x => x[4] === 0).length; paid += d.p.filter(x => x[4] === 1).length;
  }
  writeFileSync(`${dir}/index.json`, JSON.stringify({ source: '© OpenStreetMap contributors, ODbL', at: Date.now(), total, free, paid, files }));
  return Object.keys(files).length;
}

if (process.argv[1]?.endsWith('fetch-osm.mjs')) {
  const dir = process.argv[2] || 'public/osm';
  mkdirSync(dir, { recursive: true });
  const end = Date.now() + (Number(process.env.TRONUL_BUDGET_MIN) || 12) * 60_000;
  let failures = 0;
  await places(dir);
  for (const c of COUNTIES) {
    const file = `${dir}/${c}.json`;
    let old = read(file);
    if (!old) try { const r = await fetch(PUBLISHED + c + '.json'); if (r.ok) { old = await r.json(); writeFileSync(file, JSON.stringify(old)); } } catch {}
    if (old?.v === FORMAT && Date.now() - old.at < 20 * 3600_000) continue;
    if (Date.now() > end || failures >= 5) continue;
    try {
      const p = await download(c);
      writeFileSync(file, JSON.stringify({ v: FORMAT, at: Date.now(), p }));
      console.log(`${c}: ${p.length} toalete`); failures = 0;
      await sleep(5000);
    } catch (e) { console.error(`${c}: ${e.message}`); failures++; await sleep(30_000); }
  }
  console.log(`județe disponibile: ${writeIndex(dir)}/${COUNTIES.length}`);
}
