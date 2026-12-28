// TRONUL — toaletele publice din OpenStreetMap, câte un fișier pe județ. Apache-2.0 — Alexio.
// Utilizare: node tools/fetch-osm.mjs <director>   (date © OpenStreetMap, licență ODbL)
// Reîmprospătează doar județele mai vechi de 20 h, în limita a TRONUL_BUDGET_MIN minute; restul rămân pentru rularea următoare.
// Apoi, cu timpul rămas (dacă TRONUL_EUROPE nu e „0”), restul SEE și Elveția (tools/regions.json): cele lipsă sau cele mai
// vechi primele, reîmprospătate după 6 zile. Acolo se iau doar date confirmate (fără locuri „probabile”).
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
const OVERPASS = 'https://overpass-api.de/api/interpreter';
export const COUNTRIES = JSON.parse(readFileSync(new URL('./regions.json', import.meta.url), 'utf8'));
// un fișier pe regiune („DE-BY”) sau pe țară („MT”; „ISL”, „HRV”, „GRC” unde codul de 2 litere e al unui județ)
// w = restul lumii (reîmprospătat mai rar); teritoriile n-au admin_level=2, deci acolo căutăm doar după cod
const countryArea = (cc, w) => `area["ISO3166-1"="${cc}"]${w ? '' : '["admin_level"="2"]'}`;
export const REGIONS = COUNTRIES.flatMap(({ cc, code = cc, split, w }) => split
  ? split.map(s => ({ code: `${cc}-${s}`, cc, w, area: `area["ISO3166-2"="${cc}-${s}"]` }))
  : [{ code, cc, w, area: countryArea(cc, w) }]);
const ZONES = JSON.parse(readFileSync(new URL('./zones.json', import.meta.url), 'utf8'));
// fusul orar al unei regiuni: cel mai apropiat oraș de referință din tzdata din aceeași țară (aproximare)
export function zoneOf(cc, [lat, lon]) {
  const k = Math.cos(lat * Math.PI / 180);
  const d = ([a, b]) => Math.hypot(a - lat, (((b - lon) % 360 + 540) % 360 - 180) * k);
  return (ZONES[cc] || []).reduce((best, z) => !best || d(z) < d(best) ? z : best, null)?.[2];
}
const EU_TTL = 6 * 86400_000, WORLD_TTL = 30 * 86400_000, PLACES_EU = 'localitati-eu.json', TRIES = 'incercari.state';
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

// în afara României: doar toalete, băi publice și locuri notate cu toilets=yes (fără „probabile” și fără străzi)
export function queryAbroad(area) {
  return `[out:json][timeout:180];${area}->.a;`
    + '(nwr["amenity"="toilets"]["access"!~"^(private|no)$"](area.a);'
    + 'nwr["toilets"="yes"](area.a);'
    + 'nwr["amenity"="public_bath"]["access"!~"^(private|no)$"](area.a););out center tags;';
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

export function toList(elements, { abroad = false } = {}) {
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
    const kind = abroad ? '' : venueKind(t), presumed = !isToilet && !inside && !!kind; // abroad: fără nume românești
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
    let name = clean(t.name || (abroad ? '' : t['name:ro']));
    if (presumed || inside) name = name || clean(t.brand) || kind || '';
    if (presumed && kind && !name.toLowerCase().includes(kind.toLowerCase())) name = clean(`${kind} · ${name}`);
    if (isBath && !abroad) name = name || 'Baie publică';
    if (!name && !abroad) {
      const street = nearest(lat, lon);
      name = street ? `Toaletă · ${street}` : (t.operator ? `Toaletă · ${clean(t.operator, 40)}` : '');
    }
    out.push([+lat.toFixed(6), +lon.toFixed(6), id, name, tri(feeTag), tri(presumed ? t['toilets:wheelchair'] : t.wheelchair ?? t['toilets:wheelchair']), flags, hours, clean(t.charge, 30), clean(t.operator, 40)]);
  }
  return out;
}

async function overpass(q) {
  const r = await fetch(OVERPASS, { method: 'POST', headers: { 'User-Agent': UA }, body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout(200_000) });
  if (!r.ok) throw Object.assign(new Error(`Overpass HTTP ${r.status}`), { status: r.status, retryAfter: Number(r.headers?.get('retry-after')) || 0 });
  const j = await r.json();
  if (j.remark) throw new Error(`răspuns incomplet: ${j.remark}`);
  return j.elements;
}
async function download(c) {
  const p = toList(await overpass(query(c)));
  if (!p.length) throw new Error('răspuns incomplet: 0 toalete');
  return p;
}

// pauza după un eșec: 30 s; la 429/504 se dublează cu fiecare eșec consecutiv (maxim 5 min) și respectă Retry-After
export function backoffMs(e, failures) {
  if (e.status !== 429 && e.status !== 504) return 30_000;
  return Math.max((e.retryAfter || 0) * 1000, Math.min(30_000 * 2 ** (failures - 1), 300_000));
}

/* alte nume după care se caută (ex. „Athens” pentru „Αθήνα”) */
export const PLACES_FORMAT = 2;
export function aliases(tags) {
  const name = clean(tags.name);
  return [...new Set(['name:en', 'name:ro', 'int_name'].map(k => clean(tags[k])).filter(a => a && a !== name))];
}
const placeRow = (e, group) => {
  const a = aliases(e.tags);
  return [clean(e.tags.name), group, +e.lat.toFixed(4), +e.lon.toFixed(4), ...(a.length ? [a] : [])];
};

/* toate localitățile (orașe, comune, sate), cu județul lor — pentru căutarea după localitate */
export function toPlaces(elements) {
  const out = []; let county = '';
  for (const e of elements) {
    if (e.type === 'area') county = String(e.tags?.['ISO3166-2'] || '').slice(3);
    else if (e.tags?.name && e.lat) out.push(placeRow(e, county));
  }
  return out;
}
async function places(dir, pause) {
  const file = `${dir}/localitati.json`;
  let old = read(file);
  if (!old) { old = await published('localitati.json', pause); if (old) writeFileSync(file, JSON.stringify(old)); }
  if (old?.v === PLACES_FORMAT && Date.now() - old.at < 7 * 86400_000) return;
  const q = '[out:json][timeout:180];area["ISO3166-2"~"^RO-"]->.all;foreach.all->.a(.a out tags;node(area.a)["place"~"^(city|town|village)$"];out;);';
  try {
    const p = toPlaces(await overpass(q));
    if (p.length < 5000) throw new Error(`răspuns incomplet: ${p.length}`);
    writeFileSync(file, JSON.stringify({ v: PLACES_FORMAT, at: Date.now(), p }));
    console.log(`localități: ${p.length}`);
  } catch (e) { console.error(`localități: ${e.message}`); }
}

const sleep = ms => new Promise(res => setTimeout(res, ms));
const read = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
export function writeIndex(dir) {
  const files = {}; let total = 0, free = 0, paid = 0;
  for (const { code: c, cc } of [...COUNTIES.map(code => ({ code, cc: 'RO' })), ...REGIONS]) {
    const d = read(`${dir}/${c}.json`); if (!d?.p?.length) continue;
    const la = d.p.map(x => x[0]), lo = d.p.map(x => x[1]);
    const mean = a => +(a.reduce((s, v) => s + v, 0) / a.length).toFixed(5);
    const tz = REGIONS.find(r => r.code === c)?.w ? zoneOf(cc, [mean(la), mean(lo)]) : undefined;
    files[c] = { tz, b: [Math.min(...la), Math.min(...lo), Math.max(...la), Math.max(...lo)], n: d.p.length, at: d.at, c: [mean(la), mean(lo)], cc };
    total += d.p.length; free += d.p.filter(x => x[4] === 0).length; paid += d.p.filter(x => x[4] === 1).length;
  }
  writeFileSync(`${dir}/index.json`, JSON.stringify({ source: '© OpenStreetMap contributors, ODbL', at: Date.now(), total, free, paid, files }));
  return Object.keys(files).length;
}

// fișier deja publicat; 404 = nu există, restul erorilor se reîncearcă
async function fetchPublished(name, pause = sleep, tries = 3) {
  let error;
  for (let i = 0; i < tries; i++) {
    if (i) await pause(5000 * i);
    try {
      const r = await fetch(PUBLISHED + name, { signal: AbortSignal.timeout(60_000) });
      if (r.ok) return await r.json();
      if (r.status === 404) return null;
      error = new Error(`HTTP ${r.status}`);
    } catch (e) { error = e; }
  }
  throw new Error(`${PUBLISHED}${name}: ${error.message}`);
}
const published = (name, pause) => fetchPublished(name, pause).catch(e => { console.error(e.message); return null; });

// dacă starea din cache s-a pierdut, recuperăm ce e deja publicat (ca să nu dispară de pe site)
async function restoreAbroad(dir, pause) {
  const missing = REGIONS.filter(r => !read(`${dir}/${r.code}.json`));
  const index = missing.length ? await published('index.json', pause) : null;
  const names = missing.filter(r => index?.files?.[r.code]).map(r => `${r.code}.json`);
  if (!read(`${dir}/${PLACES_EU}`)) names.push(PLACES_EU);
  for (const name of names) { const d = await published(name, pause); if (d) writeFileSync(`${dir}/${name}`, JSON.stringify(d)); }
}

// înainte de publicare: toate regiunile din indexul publicat trebuie să existe local (altfel aruncă eroare)
export async function checkComplete(dir, { pause = sleep } = {}) {
  const index = await fetchPublished('index.json', pause, 4);
  const known = new Set([...COUNTIES, ...REGIONS.map(r => r.code)]);
  const missing = Object.keys(index?.files || {}).filter(c => known.has(c) && !read(`${dir}/${c}.json`)?.p?.length);
  if (missing.length) throw new Error(`lipsesc regiuni deja publicate: ${missing.join(' ')}`);
}

// o țară: orașele ei, în localitati-eu.json = { at: { cc: moment }, p: [[nume, cc, lat, lon]] }
async function placesAbroad(dir, cc) {
  const els = await overpass(`[out:json][timeout:180];area["ISO3166-1"="${cc}"]["admin_level"="2"]->.a;node(area.a)["place"~"^(city|town)$"];out;`);
  const p = els.filter(e => e.tags?.name && e.lat).map(e => placeRow(e, cc));
  const all = read(`${dir}/${PLACES_EU}`) || { at: {}, p: [] };
  if (!p.length && all.p.some(x => x[1] === cc)) throw new Error('răspuns incomplet: 0 localități');
  all.at[cc] = Date.now();
  (all.v ||= {})[cc] = PLACES_FORMAT;
  all.p = all.p.filter(x => x[1] !== cc).concat(p);
  writeFileSync(`${dir}/${PLACES_EU}`, JSON.stringify(all));
  console.log(`localități ${cc}: ${p.length}`);
}

async function regionAbroad(dir, { code, area }) {
  const p = toList(await overpass(queryAbroad(area)), { abroad: true });
  const file = `${dir}/${code}.json`;
  if (!p.length && read(file)?.p?.length) throw new Error('răspuns incomplet: 0 toalete');
  writeFileSync(file, JSON.stringify({ v: FORMAT, at: Date.now(), p }));
  if (p.length) console.log(`${code}: ${p.length} toalete`);
  else console.warn(`${code}: prima descărcare a întors 0 toalete — verifică zona din tools/regions.json`);
}

// ce e de reîmprospătat în afara României: localitățile întâi (puține, necesare la căutare), apoi regiunile,
// nedescărcate întâi și apoi după vechime; un eșec din ultimele 20 h trimite elementul la coadă
export function queue(dir, now = Date.now()) {
  const tries = read(`${dir}/${TRIES}`) || {}, places = read(`${dir}/${PLACES_EU}`) || {};
  const jobs = COUNTRIES.map(({ cc, w }) => ({ key: `places-${cc}`, rank: w ? 2 : 0, ttl: w ? WORLD_TTL : EU_TTL, at: places.v?.[cc] === PLACES_FORMAT ? places.at[cc] : 0, run: () => placesAbroad(dir, cc) }))
    .concat(REGIONS.map(r => { const d = read(`${dir}/${r.code}.json`); return { key: r.code, rank: r.w ? 2 : 1, ttl: r.w ? WORLD_TTL : EU_TTL, at: d?.v === FORMAT ? d.at : 0, run: () => regionAbroad(dir, r) }; }));
  // în lume alternăm: o regiune, o listă de orașe (în ordinea din regions.json)
  const pos = new Map();
  for (const kind of [false, true]) jobs.filter(j => j.rank === 2 && j.key.startsWith('places-') === kind).forEach((j, i) => pos.set(j, i * 2 + kind));
  return jobs.filter(j => now - j.at >= j.ttl)
    .map(j => ({ ...j, last: Math.max(j.at, tries[j.key] || 0), failed: tries[j.key] > j.at && now - tries[j.key] < 20 * 3600_000 ? 1 : 0 }))
    .sort((a, b) => a.failed - b.failed || a.rank - b.rank || a.last - b.last || (pos.get(a) ?? 0) - (pos.get(b) ?? 0));
}

export async function run(dir, { budgetMin = 12, europe = true, pause = sleep } = {}) {
  mkdirSync(dir, { recursive: true });
  const end = Date.now() + budgetMin * 60_000;
  const wait = ms => pause(Math.max(0, Math.min(ms, end - Date.now())));
  let failures = 0;
  await places(dir, pause);
  for (const c of COUNTIES) {
    const file = `${dir}/${c}.json`;
    let old = read(file);
    if (!old) { old = await published(`${c}.json`, pause); if (old) writeFileSync(file, JSON.stringify(old)); }
    if (old?.v === FORMAT && Date.now() - old.at < 20 * 3600_000) continue;
    if (Date.now() > end || failures >= 5) continue;
    try {
      const p = await download(c);
      writeFileSync(file, JSON.stringify({ v: FORMAT, at: Date.now(), p }));
      console.log(`${c}: ${p.length} toalete`); failures = 0;
      await pause(5000);
    } catch (e) { console.error(`${c}: ${e.message}`); failures++; await wait(backoffMs(e, failures)); }
  }
  await restoreAbroad(dir, pause);
  if (europe && failures < 5) { // dacă Overpass tocmai ne-a refuzat de 5 ori la rând, nu mai insistăm
    failures = 0;
    for (const job of queue(dir)) {
      if (Date.now() >= end || failures >= 5) break;
      try { await job.run(); failures = 0; await wait(5000); }
      catch (e) {
        console.error(`${job.key}: ${e.message}`); failures++;
        writeFileSync(`${dir}/${TRIES}`, JSON.stringify({ ...read(`${dir}/${TRIES}`), [job.key]: Date.now() }));
        await wait(backoffMs(e, failures));
      }
    }
  }
  const n = writeIndex(dir);
  console.log(`fișiere disponibile: ${n}/${COUNTIES.length + REGIONS.length} (județe: ${COUNTIES.filter(c => read(`${dir}/${c}.json`)?.p?.length).length}/${COUNTIES.length})`);
}

if (process.argv[1]?.endsWith('fetch-osm.mjs')) {
  if (process.argv[2] === '--check') await checkComplete(process.argv[3] || 'public/osm');
  else await run(process.argv[2] || 'public/osm', {
    budgetMin: Number(process.env.TRONUL_BUDGET_MIN) || 12,
    europe: process.env.TRONUL_EUROPE !== '0',
  });
}
