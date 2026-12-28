# Surse publice pentru toaletele din TRONUL

TRONUL combină trei straturi: **OpenStreetMap** (zilnic, pe județe — `osm/*.json`), **surse publice oficiale** (`surse.json`,
marcate pe hartă cu inel auriu și eticheta „Sursă oficială”) și **rapoartele oamenilor** (`reports.json`).
Rândurile din `surse.json` au aceeași structură ca cele OSM, plus, pe poziția 10, URL-ul sursei. Pozițiile marcate
`approx` în `surse/curate.json` sunt geocodate după reper (parc, piață, stradă), nu după cabina exactă — un raport „curată/funcțională” de la fața locului le confirmă.

## API-uri și liste oficiale (descărcate automat)

| Sursă | Ce oferă | Stare |
|---|---|---|
| **Primăria Sectorului 1 — „Aproape”** — https://aproape.primariasector1.ro/toalete · API `GET /api/v1/locuri?platforma=toalete` | 23 toalete: nume, adresă, coordonate, tip (automat / cu personal), PMR, masă de înfășat, program | folosit zilnic (`tools/fetch-surse.mjs`); copie de rezervă în `surse/raw-sector1.txt` |

## Seturi deschise din orașe europene (`surse-eu.json`)

`tools/fetch-surse-eu.mjs` rulează în CI doar la rularea zilnică sau manuală. Celelalte rulări republică ultima copie
din cache (sau cea din repo). Dacă o sursă eșuează sau răspunde incomplet, rămân rândurile anterioare.
Un rând aflat la cel mult 40 m de o toaletă din OpenStreetMap nu se adaugă (nu contează locurile „probabile” și băile).
Atribuirea apare pe hartă, în detaliile fiecărui punct și în Setări; textul complet e în `NOTICE`.

| Set | Licență | Declarată de |
|---|---|---|
| Berlin | dl-de/zero 2.0 | GetCapabilities al serviciului WFS |
| Paris | ODbL 1.0 | metadatele portalului opendata.paris.fr |
| München | dl-de/by 2.0 | pagina setului și data.europa.eu |
| Viena | CC BY 4.0 | data.europa.eu |
| Dortmund | dl-de/zero 2.0 | metadatele portalului open-data.dortmund.de |
| Copenhaga | CC0 1.0 | pagina opendata.dk și data.europa.eu |
| Den Haag | CC BY 4.0 | data.europa.eu (metadatele portalului nu declară licență) |

**Neintegrat: Madrid.** Catalogul declară CC BY 4.0, dar datos.madrid.es refuză descărcarea automată (HTTP 403).
Refuzul nu se ocolește; de cerut acces editorului.

## Surse consultate pentru lista curată (`surse/curate.json`)

### București
- **PMB — „București Rezilient”** (https://bucuresti-rezilient.pmb.ro, categoria *Toalete publice*: Automată / Ecologică / WC, cu stare și program). Site-ul refuză accesul automat (403); din rezumatul public: A.N.P.H. Calea Victoriei 194 (ecologică, non-stop), Baraj Băneasa, Baraj Floreasca, Parc Titanii – str. Prisaca Dornei (automată). **De reluat manual** din browser pentru lista completă (~110 toalete ecologice + 18 automate).
- **spotmedia.ro** — toaletele zidite PMB (Pasajul Universitate, Pasajul Basarab), toaleta subterană Sector 6 din Parcul Drumul Taberei, inventarul pe primării (ecologice mobile: PMB 110, S1 13, S2 15, S5 60, S6 25; automate: PMB 18, S1 11, S2 52, S6 22).
- **InfoCons** (studii 2018–2024) — numărul toaletelor pe sectoare și administratori (ALPAB, Administrația Străzilor), programul non-stop la Sector 1 și Piața Veteranilor (Sector 6).
- **Metrorex** — stațiile cu grupuri sanitare pentru călători: Piața Victoriei 2, Piața Unirii 1, Nicolae Grigorescu (lista oficială „Toalete MTX”), plus toate stațiile M5 (Râul Doamnei – Eroilor 2), construite cu grupuri sanitare (economica.net).
- Sector 2 (accesibile, non-stop): Parc Circului, Parc Pantelimon, Arena Națională, zona Bisericii Popa Soare. Sector 6: Splaiul Independenței 290, Str. Lujerului 1 (non-stop, după Google Maps).

### Cluj-Napoca
- Primăria Cluj-Napoca / RADP — toalete automate racordabile (bugetare participativă „Toalete pentru Toți”, 2018; 2020; 2023; buget 2024): Piața Mihai Viteazul, Parcul Central „Simion Bărnuțiu”, Parcul Rozelor, Baza Sportivă Gheorgheni, loc de joacă Bd. 1 Decembrie 1918, Parcul Între Lacuri, Piața 1 Mai, Parcul Detunata, Piața Mărăști; toalete mai vechi în Parcul I.L. Caragiale și pe Str. Primăverii (hotnews.ro, actualdecluj.ro, newsweek.ro, files.primariaclujnapoca.ro).

### Timișoara
- Horticultura SA / Primăria Timișoara — toalete inteligente (1 leu / 15 min): Parcul Civic, Parcul Pădurice; planificată Piața 700 (g4media.ro, puterea.ro). Orașul mai are ~109 toalete ecologice în 11 locații (digi24).

### Brașov
- Primăria Brașov — WC public Piața Sfatului (1 leu), WC Agrement Tâmpa (1 leu), WC în piețele agroalimentare (0,50 lei) — Anexa taxe locale; 28 de toalete automate contractate, primele 6: Parcul Tractorul, Piața Sf. Ioan, Parcul Trandafirilor, Livada Poștei, parcul de pe Berzei, pietonala Uranus; următoarele: Poiana Brașov, Spitalul Județean, Parcul Timiș-Triaj, Parcul Fartec, Centrul Civic, lacul Noua (g4media.ro, antena3.ro).

### Iași
- Primăria Iași — toaletă subterană Copou (2008); 6 toalete automate (2018) în zone centrale, în mare parte nefuncționale; 8 toalete modulare în curs de instalare în 2026 (bzi.ro, digi24.ro). **De completat** când Primăria publică locațiile.

### Alte orașe
- Piatra Neamț — regulament toalete publice (primariapn.ro, 2024) — de extras locațiile.
- Constanța, Oradea, Sibiu, Craiova, Galați, Ploiești, Bacău — deocamdată doar stratul OpenStreetMap; orice listă oficială se adaugă în `surse/curate.json` (un rând = `{id, name, lat, lon, fee, charge, pmr, hours, operator, source, city, approx}`).

## Agregatoare (derivate tot din OSM, nefolosite ca sursă)
toilet.zone, toiletmap.app, toiletten-finder.de, harta.biz, allinmap.app — utile doar pentru comparație.
