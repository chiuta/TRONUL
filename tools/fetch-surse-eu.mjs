// TRONUL — seturi deschise oficiale de toalete din orașe europene → surse-eu.json. Apache-2.0 — Alexio.
// Utilizare: node tools/fetch-surse-eu.mjs <director> [director_osm]   (implicit <director>/osm)
//
// Licențele (texte citite la 29 decembrie 2026) și atribuirea sunt în SOURCES; vezi și NOTICE și docs/SURSE.md.
// Rândurile au formatul din surse.json (vezi fetch-surse.mjs), cu id „seu_<sursă>_<coordonate>” și URL-ul setului pe poziția 10.
// Ce e deja în OpenStreetMap (la cel mult NEAR_OSM metri) nu se dublează. Dacă o sursă nu poate fi descărcată,
// rămân rândurile ei din fișierul anterior.
//
// Madrid NU e inclus: licența (CC BY 4.0) e declarată în catalog, dar datos.madrid.es refuză descărcarea automată
// (HTTP 403, „Access Denied”). Refuzul nu se ocolește.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { F } from './fetch-osm.mjs';

const UA = 'TRONUL/1.0 (+https://tronul.fediverse.ro)';
export const NEAR_OSM = 40; // metri
const clean = (s, n = 60) => String(s ?? '').replace(/\s+/g, ' ').replace(/[<>&"'`]/g, '').trim().slice(0, n);
const money = v => v > 0 ? `${v.toFixed(2).replace('.', ',')} €` : '';

/* „Mo-Sa 07:00-22:00 \n So 10:00-22:00” → „Mo-Sa 07:00-22:00; Su 10:00-22:00”; text care nu se înțelege în întregime rămâne ca atare */
export function hoursEU(text) {
  const raw = clean(text, 80);
  if (!raw) return '';
  if (/^(24 ?h|24\/24 ?h|24\/7|durchgehend|00:00 ?- ?24:00( uhr)?)$/i.test(raw)) return '24/7';
  const de = { Mo: 'Mo', Di: 'Tu', Mi: 'We', Do: 'Th', Fr: 'Fr', Sa: 'Sa', So: 'Su' };
  const parts = String(text).split(/\n|;/).map(s => s.trim()).filter(Boolean).map(line => {
    const m = line.match(/^(?:(Mo|Di|Mi|Do|Fr|Sa|So)(?:\s*-\s*(Mo|Di|Mi|Do|Fr|Sa|So))?\.?:?\s+|täglich\s+)?(\d{1,2})[:.h](\d{2})(?: uhr)?\s*(?:-|–|bis)\s*(\d{1,2})[:.h](\d{2})(?: uhr)?$/i);
    if (!m) return null;
    const day = d => de[d[0].toUpperCase() + d.slice(1).toLowerCase()];
    const days = m[1] ? day(m[1]) + (m[2] ? '-' + day(m[2]) : '') + ' ' : '';
    return `${days}${m[3].padStart(2, '0')}:${m[4]}-${m[5].padStart(2, '0')}:${m[6]}`;
  });
  return parts.length && parts.every(Boolean) ? parts.join('; ') : raw;
}

/* Paris folosește intervale de un minut („23h57 - 23h58”) ca substituent: le ignorăm */
function hoursParis(t) {
  const m = String(t || '').match(/^(\d\d)h(\d\d)\s*-\s*(\d\d)h(\d\d)$/);
  if (m) { const len = (m[3] * 60 + +m[4] - (m[1] * 60 + +m[2]) + 1440) % 1440; if (len <= 60) return ''; }
  return hoursEU(t);
}

function row(key, url, lat, lon, { name = '', fee = -1, wc = -1, flags = 0, hours = '', charge = '', operator = '' }) {
  lat = Number(lat); lon = Number(lon);
  if (!(Math.abs(lat) > 0 && Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return null;
  if (hours === '24/7') flags |= F.ALLDAY;
  return [+lat.toFixed(6), +lon.toFixed(6), `seu_${key}_${Math.round(lat * 1e5)}_${Math.round(lon * 1e5)}`, clean(name) || 'WC', fee, wc, flags, hours, clean(charge, 30), clean(operator, 40), url];
}
const point = f => { const [lon, lat] = f.geometry?.coordinates || []; return [lat, lon]; };
const yesNo = (v, yes, no) => v === yes ? 1 : v === no ? 0 : -1;

export const SOURCES = [
  {
    key: 'berlin', name: 'Öffentliche Toiletten Berlin', min: 300,
    attribution: 'Land Berlin (gdi.berlin.de)', licence: 'dl-de/zero-2-0', licenceUrl: 'https://www.govdata.de/dl-de/zero-2-0',
    url: 'https://gdi.berlin.de/services/wfs/toiletten?service=WFS&version=2.0.0&request=GetCapabilities',
    data: 'https://gdi.berlin.de/services/wfs/toiletten?service=WFS&version=2.0.0&request=GetFeature&typeNames=toiletten:toiletten&outputFormat=application/json&srsName=EPSG:4326',
    parse: (j, s) => j.features.filter(f => f.properties.kategorie !== 'Veranstaltungstoilette').map(f => {
      const p = f.properties, price = p.nutzungsentgelt == null ? NaN : Number(p.nutzungsentgelt);
      let flags = 0;
      if (p.wickeltisch === 'ja') flags |= F.CHANGING;
      if (p.kabinen === 'unisex') flags |= F.UNISEX;
      if (p.kategorie === 'Pissoir') flags |= F.MALE;
      return row(s.key, s.url, ...point(f), { name: `WC · ${p.standort || p.bezirk || ''}`, fee: price === 0 ? 0 : price > 0 ? 1 : -1, wc: yesNo(p.barrierefrei, 'ja', 'nein'), flags, hours: hoursEU(p.oeffnungszeiten), charge: money(price), operator: p.betreiber });
    }),
  },
  {
    key: 'paris', name: 'Sanisettes — Toilettes publiques', min: 300,
    attribution: 'Ville de Paris', licence: 'ODbL 1.0', licenceUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
    url: 'https://opendata.paris.fr/explore/dataset/sanisettesparis/',
    data: 'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/sanisettesparis/exports/geojson',
    parse: (j, s) => j.features.filter(f => f.properties.statut !== 'Hors service').map(f => {
      const p = f.properties;
      let flags = 0;
      if (p.relais_bebe === 'Oui') flags |= F.CHANGING;
      if (/^urinoir/i.test(p.type || '')) flags |= /femme/i.test(p.type) ? F.FEMALE : F.MALE;
      return row(s.key, s.url, ...point(f), { name: `${p.type || 'WC'} · ${p.adresse || ''}`, wc: yesNo(p.acces_pmr, 'Oui', 'Non'), flags, hours: hoursParis(p.horaire) });
    }),
  },
  {
    key: 'muenchen', name: 'WC-Standorte der Landeshauptstadt München', min: 100, merge: 8,
    attribution: 'Landeshauptstadt München', licence: 'dl-de/by-2-0', licenceUrl: 'https://www.govdata.de/dl-de/by-2-0',
    url: 'https://opendata.muenchen.de/dataset/wc_finder',
    data: 'https://geoportal.muenchen.de/geoserver/gsm_wfs/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=gsm_wfs:wc_finder_opendata&outputFormat=application/json&srsName=EPSG:4326',
    parse: (j, s) => j.features.filter(f => !/^defekt/i.test(f.properties.zustand || '')).map(f => {
      const p = f.properties, price = p.preis == null ? NaN : Number(p.preis), kind = p.kategorie || '';
      let flags = 0;
      if (Number(p.wickeln) === 1) flags |= F.CHANGING;
      if (/männlich/.test(kind)) flags |= F.MALE;
      if (/weiblich/.test(kind)) flags |= F.FEMALE;
      if (/unisex/.test(kind)) flags |= F.UNISEX;
      return row(s.key, s.url, ...point(f), { name: `WC · ${[p.strasse, p.hausnr].filter(Boolean).join(' ') || p.name || ''}`, fee: price === 0 ? 0 : price > 0 ? 1 : -1, wc: /barrierefrei/.test(kind) ? 1 : -1, flags, hours: hoursEU(p.oeffnungszeiten), charge: money(price), operator: p.zustaendiges_referat });
    }),
  },
  {
    key: 'wien', name: 'Öffentliche WC Anlagen Standorte Wien', min: 150,
    attribution: 'Stadt Wien – data.wien.gv.at', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://www.data.gv.at/katalog/dataset/146384fc-3f64-4482-a78a-2f082411a27d',
    data: 'https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:WCANLAGE2OGD&srsName=EPSG:4326&outputFormat=json',
    parse: (j, s) => j.features.filter(f => f.properties.AKTIV_TXT !== 'NEIN').map(f => {
      const p = f.properties, kind = p.KATEGORIE || '', staff = p.PERSONALBETREUUNG || '';
      let flags = 0;
      if (/wickel/i.test(p.AUSSTATTUNG || '')) flags |= F.CHANGING;
      if (/unisex/i.test(kind)) flags |= F.UNISEX;
      if (/^pissoir$/i.test(kind)) flags |= F.MALE;
      const price = staff.match(/^nein - (\d+,\d\d) ?€/);
      // „Wintersperre” = închis iarna, fără date exacte: nu pretindem că e deschis
      const hours = /wintersperre|vorübergehend/i.test(p.EINSCHRAENKUNGEN || '') ? clean(p.EINSCHRAENKUNGEN, 80) : hoursEU(p.OEFFNUNGSZEIT);
      return row(s.key, s.url, ...point(f), { name: `WC · ${[p.STRASSE, p.ORTSANGABE].filter(Boolean).join(', ')}`, fee: price ? 1 : /^nein - gratis/.test(staff) ? 0 : -1, wc: /barrierefrei/i.test(kind) ? 1 : -1, flags, hours, charge: price ? `${price[1]} €` : '', operator: p.ABTEILUNG });
    }),
  },
  {
    key: 'dortmund', name: 'Öffentliche Toiletten Dortmund', min: 80,
    attribution: 'Stadt Dortmund, Vermessungs- und Katasteramt', licence: 'dl-de/zero-2-0', licenceUrl: 'https://www.govdata.de/dl-de/zero-2-0',
    url: 'https://open-data.dortmund.de/explore/dataset/offentliche-toiletten/',
    data: 'https://open-data.dortmund.de/api/v2/catalog/datasets/offentliche-toiletten/exports/geojson',
    parse: (j, s) => j.features.map(f => {
      const p = f.properties, info = p.i_zusinfo || '';
      let flags = 0;
      if (p.objektzusa === 'Nette Toilette') flags |= F.INSIDE; // toaletă dintr-un local, deschisă publicului
      if (/pissoir/i.test(`${p.bezeichnung} ${info}`)) flags |= F.MALE;
      const wc = /behindertengerecht/i.test(p.objektart) || /Rollstuh[a-z]*: ?Ja/i.test(info) ? 1 : -1;
      const hours = info.match(/^Öffnungszeiten: (.*)$/);
      return row(s.key, s.url, ...point(f), { name: p.objektname || [p.strasse, p.hausnummer].filter(Boolean).join(' '), fee: /^kostenlos$/i.test(p.i_beschr || '') ? 0 : -1, wc, flags, hours: hours ? hoursEU(hours[1]) : '' });
    }),
  },
  {
    key: 'copenhagen', name: 'Toiletter TMF', min: 60,
    attribution: 'Københavns Kommune', licence: 'CC0 1.0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    url: 'https://www.opendata.dk/city-of-copenhagen/toiletter-tmf',
    data: 'https://wfs-kbhkort.kk.dk/k101/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=k101:toilet_puma_agg_andre_kk&srsname=EPSG:4326&outputFormat=application/json',
    parse: (j, s) => j.features.filter(f => f.properties.status === 'IDrift').map(f => {
      const p = f.properties;
      return row(s.key, s.url, ...point(f), { name: `WC · ${p.toilet_lokalitet || p.vejnavn_husnummer || ''}`, wc: yesNo(p.handicapadgang, 'Ja', 'Nej') });
    }),
  },
  {
    key: 'denhaag', name: 'Openbare toiletten Den Haag', min: 35,
    attribution: 'Gemeente Den Haag', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    url: 'https://data.europa.eu/data/datasets/openbaretoiletten',
    data: 'https://den-haag-opendata.opendatasoft.com/api/explore/v2.1/catalog/datasets/openbaretoiletten/exports/json',
    parse: (j, s) => j.map(p => {
      let flags = 0;
      if (p.verschoontafel === 'ja') flags |= F.CHANGING;
      if (p.alleen_mannen === 'ja') flags |= F.MALE;
      if (p.soort === 'Opengesteld') flags |= F.INSIDE; // dintr-o clădire, deschisă publicului
      return row(s.key, s.url, p.geo_point_2d?.lat, p.geo_point_2d?.lon, { name: p.omschrijving || p.adres, wc: yesNo(p.rolstoel_toegankelijk, 'ja', 'nee'), flags, hours: hoursEU(p.openingstijden) });
    }),
  },
];

const metres = (a, b) => Math.hypot((b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), b[0] - a[0]) * 111_200;

/* aceeași locație de mai multe ori în același set (ex. München: un rând pentru femei, unul pentru bărbați) */
export function mergeSame(rows, within = 1) {
  const out = [];
  for (const r of rows) {
    const o = out.find(x => metres(x, r) <= within);
    if (!o) { out.push([...r]); continue; }
    o[4] = o[4] === 1 || r[4] === 1 ? 1 : Math.max(o[4], r[4]);
    o[5] = Math.max(o[5], r[5]); o[6] |= r[6]; o[7] ||= r[7]; o[8] ||= r[8];
  }
  return out;
}

/* scoate ce e deja în OSM. Nu contează locurile „probabile” și băile; toaletele din localuri (INSIDE) din OSM
 * acoperă doar rândurile oficiale care sunt și ele în localuri. */
export function dedupeOsm(rows, osm, within = NEAR_OSM) {
  const STEP = .002, grid = new Map(), cell = x => [Math.floor(x[0] / STEP), Math.floor(x[1] / STEP)];
  for (const o of osm) {
    if (o[6] & (F.PRESUMED | F.BATH)) continue;
    const k = cell(o).join(); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(o);
  }
  return rows.filter(r => {
    const [y, x] = cell(r);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of grid.get(`${y + i},${x + j}`) || [])
      if (!(o[6] & F.INSIDE && !(r[6] & F.INSIDE)) && metres(r, o) <= within) return false;
    return true;
  });
}

const read = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
function osmRows(dir) {
  const out = [];
  let names = []; try { names = readdirSync(dir); } catch {}
  for (const n of names) if (/^[A-Z]{1,3}(-[A-Z0-9]+)?\.json$/.test(n)) for (const r of read(`${dir}/${n}`)?.p || []) out.push(r);
  return out;
}

export async function run(dir, { osmDir = `${dir}/osm`, sources = SOURCES, get = fetch, now = Date.now() } = {}) {
  mkdirSync(dir, { recursive: true });
  const file = `${dir}/surse-eu.json`, old = read(file), osm = osmRows(osmDir);
  const rows = [], meta = [];
  let fresh = 0;
  for (const s of sources) {
    const before = old?.sources?.find(x => x.key === s.key);
    const info = { key: s.key, name: s.name, url: s.url, attribution: s.attribution, licence: s.licence, licenceUrl: s.licenceUrl };
    let got;
    try {
      const r = await get(s.data, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(90_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const all = s.parse(await r.json(), s).filter(Boolean);
      // prea puține față de minimul sursei sau de data trecută = răspuns incomplet
      if (all.length < s.min || all.length < (before?.total || 0) / 2) throw new Error(`răspuns incomplet: ${all.length} rânduri`);
      const merged = mergeSame(all, s.merge);
      got = { rows: dedupeOsm(merged, osm), total: all.length, at: now };
      info.dup = merged.length - got.rows.length;
      fresh++;
    } catch (e) {
      console.error(`${s.key}: ${e.message}`);
      if (!before) continue;
      const prev = old.p.filter(x => x[2].startsWith(`seu_${s.key}_`));
      got = { rows: dedupeOsm(prev, osm), total: before.total, at: before.at };
      info.dup = (before.dup || 0) + prev.length - got.rows.length;
    }
    rows.push(...got.rows);
    meta.push({ ...info, n: got.rows.length, total: got.total, at: got.at });
    console.log(`${s.key}: ${got.rows.length} rânduri (${info.dup} deja în OSM)`);
  }
  if (!meta.length) { console.error('surse-eu.json: nicio sursă disponibilă, fișierul nu se scrie'); return null; }
  const out = { at: fresh ? now : old.at, sources: meta, p: rows };
  writeFileSync(file, JSON.stringify(out));
  console.log(`surse-eu.json: ${rows.length} rânduri (${fresh}/${sources.length} surse descărcate acum)`);
  return out;
}

if (process.argv[1]?.endsWith('fetch-surse-eu.mjs')) {
  const dir = process.argv[2] || 'public';
  await run(dir, process.argv[3] ? { osmDir: process.argv[3] } : {});
}
