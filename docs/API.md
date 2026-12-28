# TRONUL — API și formate de date

## Fișiere statice (GitHub Pages, `app/`)

| Fișier | Conținut |
|---|---|
| `osm/index.json` | `{ source, at, total, free, paid, files: { B: { b: [sud, vest, nord, est], n, at }, … } }` |
| `osm/<JUDEȚ>.json` | `{ at, p: [rând, …] }` — vezi formatul rândului mai jos |
| `osm/localitati.json` | `{ at, p: [[nume, județ, lat, lon], …] }` — pentru căutarea după localitate |
| `reports.json` | `{ at, toilets: { id: { s, t, n, score, total, fee?, gone? } }, added: [rând cu 11 elemente] }` |
| `../version.json` | `{ app: "TRONUL", version, updatedAt, url }` — pentru actualizarea automată |

### Rândul unei toalete

```
[lat, lon, id, nume, taxă, scaunRulant, steaguri, program, preț, operator, (voturi)]
```

- `id` — `n123` / `w123` / `r123` (nod/cale/relație OSM), `x<lat4>_<lon4>` (adăugată de utilizatori), `demo0` (mod demo)
- `taxă` — `1` cu plată · `0` gratuit · `-1` necunoscut
- `scaunRulant` — `1` accesibil · `0` inaccesibil · `-1` necunoscut
- `steaguri` (bitmask) — `1` masă de înfășat · `2` unisex · `4` bărbați · `8` femei · `16` în incinta altui loc · `32` doar pentru clienți · `64` în interior · `128` non-stop
- `program` — `opening_hours` din OSM, netratat (≤ 80 caractere)
- `voturi` — doar pentru cele adăugate: numărul de confirmări

### Starea unei toalete (`reports.json` → `toilets[id]`)

| Câmp | Semnificație |
|---|---|
| `s` | ultima stare raportată: `ok`, `dirty`, `paper`, `queue`, `closed`, `gone` |
| `t` | momentul ultimei stări (ms Unix) |
| `n` | numărul de rapoarte pe tip, ex. `{ ok: 4, dirty: 1 }` |
| `score` | scor de curățenie 0–100 (−1 = prea puține date); afișat ca 1–5 coroane |
| `total` | rapoarte luate în calcul (ultimele 90 de zile) |
| `fee` | `1`/`0` dacă cineva a raportat „acum e cu plată/gratuită” |
| `gone` | `true` dacă ≥ 3 rapoarte „nu mai există” depășesc rapoartele de funcționare — ascunsă de pe hartă |

## Rapoarte prin Nostr (fără server)

Eveniment `kind 4818`, tag `t = tronul-toalete`, tag `expiration` (+6 h), `nonce` cu 12 biți de dovadă de lucru,
cheie nouă la fiecare eveniment. Conținut JSON:

- stare: `{ "k": "ok|dirty|paper|queue|closed|gone|paid|free|confirm", "i": "<id toaletă>" }`
- toaletă nouă: `{ "k": "new", "la": 44.43612, "lo": 26.10273, "f": 0|1, "n": "nume ≤ 40" }` — id derivat: `x444361_261027`

Relee implicite: `relay.damus.io`, `nos.lol`, `relay.primal.net`. Rapoartele din afara României sunt ignorate.

## Serverul opțional (`server/server.js`)

| Metodă și cale | Descriere |
|---|---|
| `GET /health` | `{ ok, uptime, toilets, clients }` |
| `GET /api/version` | `{ app: "TRONUL", version, demo, node }` |
| `GET /api/toilets?bbox=sud,vest,nord,est` | `{ toilets: [rând…], reports: { id: stare } }` — OSM din `public/osm/` + adăugate + demo, max 3000 |
| `GET /api/status/:id` | starea unei toalete (404 dacă nu are rapoarte) |
| `POST /api/report` | `{ id, type, device }` sau `{ type: "new", lat, lon, fee, name, device }` sau `{ type: "confirm", id, device }` |
| `GET /api/stream` | SSE: `{ ev: "hello" }` la conectare, apoi `{ ev: "report", toilet }` la fiecare raport |

Reguli: un raport pe minut pe dispozitiv pe toaletă; 20 de cereri POST pe minut pe IP; o toaletă nouă devine vizibilă
după 2 dispozitive distincte. Persistență în `TRONUL_DATA` (scriere atomică la 15 s și la oprire).
