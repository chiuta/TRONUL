// TRONUL — listă pentru verificare MANUALĂ înainte de orice editare în OpenStreetMap. Apache-2.0 — Alexio.
// Utilizare: node tools/export-osm-review.mjs [reports.json] > verificare.csv
import { readFileSync } from 'node:fs';
const src = process.argv[2] || 'https://tronul.fediverse.ro/app/reports.json';
const d = src.startsWith('http') ? await (await fetch(src)).json() : JSON.parse(readFileSync(src, 'utf8'));
const q = s => `"${String(s ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
console.log('tip,id,lat,lon,nume,rapoarte,link');
for (const a of d.added || []) console.log(['nouă', a[2], a[0], a[1], a[3], a[10], `https://www.openstreetmap.org/#map=19/${a[0]}/${a[1]}`].map(q).join(','));
for (const [id, v] of Object.entries(d.toilets || {})) {
  const m = id.match(/^([nwr])(\d+)$/); if (!m || !(v.goneReported || v.n?.paid || v.n?.free)) continue;
  console.log([v.goneReported ? 'dispărută?' : 'taxă', id, '', '', '', v.total, `https://www.openstreetmap.org/${{ n: 'node', w: 'way', r: 'relation' }[m[1]]}/${m[2]}`].map(q).join(','));
}
