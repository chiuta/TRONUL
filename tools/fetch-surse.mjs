// TRONUL — surse publice oficiale, altele decât OpenStreetMap. Apache-2.0 — Alexio.
// Utilizare: node tools/fetch-surse.mjs <director>    → <director>/surse.json
//
// 1. API-uri oficiale vii (descărcate la fiecare rulare):
//    - Primăria Sectorului 1 București — platforma „Aproape”: https://aproape.primariasector1.ro/toalete
//      API: /api/v1/locuri?platforma=toalete (nume, adresă, coordonate, tip automat/cu personal, PMR, masă de înfășat, program)
// 2. Lista curată manual (surse/curate.json): locații publicate de primării și presă, geocodate — cu sursa fiecărui rând.
//
// Fiecare rând are același format ca în osm/*.json (vezi fetch-osm.mjs), cu id „s<sursă>_<n>” și, în plus, pe poziția 10 sursa (URL).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { F } from './fetch-osm.mjs';

const UA = 'TRONUL/1.0 (+https://tronul.fediverse.ro)';
const clean = (s, n = 60) => String(s || '').replace(/\s+/g, ' ').replace(/[<>&"'`]/g, '').trim().slice(0, n);

/* „Non-stop, 24/7” → 24/7 · „Program: 06:00–22:00” → Mo-Su 06:00-22:00 · „08:00–20:00 (L–S), închis duminica” → Mo-Sa 08:00-20:00 */
export function hoursFromText(t) {
  if (!t) return '';
  if (/non.?stop|24\s*\/\s*7/i.test(t)) return '24/7';
  const spans = [...t.matchAll(/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*(?:\(([^)]*)\))?/g)];
  if (!spans.length) return clean(t, 80);
  const day = s => ({ L: 'Mo', Ma: 'Tu', Mi: 'We', J: 'Th', V: 'Fr', S: 'Sa', D: 'Su' })[s] || '';
  const parts = spans.map(([, a, b, d]) => {
    let days = 'Mo-Su';
    if (d) { const m = d.match(/(L|Ma|Mi|J|V|S|D)\s*[–-]\s*(L|Ma|Mi|J|V|S|D)/); if (m) days = `${day(m[1])}-${day(m[2])}`; }
    return `${days} ${a}-${b}`;
  });
  return parts.join('; ');
}

export function sector1Rows(list) {
  return list.filter(x => x.status !== 'closed' && Number.isFinite(x.lat) && Number.isFinite(x.lng)).map((x, i) => {
    const d = x.d || x.detail || {};
    let flags = 0;
    if (d.masaInfasat) flags |= F.CHANGING;
    const hours = hoursFromText(d.program);
    if (hours === '24/7') flags |= F.ALLDAY;
    return [+x.lat.toFixed(6), +x.lng.toFixed(6), 'ss1_' + clean(String(x.id || i), 40).replace(/[^a-zA-Z0-9_-]/g, ''),
      clean(x.name), 0, d.pmr ? 1 : -1, flags, hours, '', 'Primăria Sectorului 1', 'https://aproape.primariasector1.ro/toalete'];
  });
}

async function sector1() {
  const r = await fetch('https://aproape.primariasector1.ro/api/v1/locuri?platforma=toalete', { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (!Array.isArray(j) || j.length < 5) throw new Error('răspuns neașteptat');
  return sector1Rows(j);
}

export function curatedRows(curate) {
  return curate.filter(c => Number.isFinite(c.lat) && Number.isFinite(c.lon)).map(c => {
    let flags = 0;
    if (c.pmr) { /* în coloana 5 */ }
    if (c.baby) flags |= F.CHANGING;
    if (c.inside) flags |= F.INSIDE;
    if (c.hours === '24/7') flags |= F.ALLDAY;
    return [+c.lat.toFixed(6), +c.lon.toFixed(6), 'sc_' + c.id, clean(c.name), c.fee ?? -1, c.pmr == null ? -1 : (c.pmr ? 1 : 0), flags, c.hours || '', c.charge || '', clean(c.operator, 40), c.source];
  });
}

if (process.argv[1]?.endsWith('fetch-surse.mjs')) {
  const dir = process.argv[2] || 'public';
  mkdirSync(dir, { recursive: true });
  let rows = [];
  const sources = [];
  try { const s1 = await sector1(); rows.push(...s1); sources.push({ name: 'Primăria Sectorului 1 — Aproape', url: 'https://aproape.primariasector1.ro/toalete', n: s1.length, live: true }); console.log(`Sector 1: ${s1.length}`); }
  catch (e) {
    console.error(`Sector 1: ${e.message} — folosesc copia din surse/raw-sector1.txt`);
    try {
      const raw = readFileSync(new URL('../surse/raw-sector1.txt', import.meta.url), 'utf8').trim().split('\n').map(l => l.split('|'));
      const s1 = sector1Rows(raw.map(([name, addr, lat, lng, tip, pmr, masa, program, status], i) => ({ id: 'raw' + i, name, addr, lat: +lat, lng: +lng, status, d: { tip, pmr: pmr === '1', masaInfasat: masa === '1', program } })));
      rows.push(...s1); sources.push({ name: 'Primăria Sectorului 1 — Aproape (copie)', url: 'https://aproape.primariasector1.ro/toalete', n: s1.length, live: false });
    } catch {}
  }
  try {
    const curate = JSON.parse(readFileSync(new URL('../surse/curate.json', import.meta.url), 'utf8'));
    const c = curatedRows(curate); rows.push(...c);
    sources.push({ name: 'Listă curată (primării, presă)', url: 'https://github.com/chiuta/TRONUL/blob/main/surse/curate.json', n: c.length, live: false });
    console.log(`curate: ${c.length}`);
  } catch (e) { console.error(`curate.json: ${e.message}`); }
  writeFileSync(`${dir}/surse.json`, JSON.stringify({ at: Date.now(), sources, p: rows }));
  console.log(`surse.json: ${rows.length} rânduri`);
}
