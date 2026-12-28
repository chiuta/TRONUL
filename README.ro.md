[English](README.md) · [**Română**](README.ro.md)

# TRONUL — unde e cea mai apropiată toaletă? 🚽👑

**Versiune: 1.0.0 · Ultima actualizare: 28 decembrie 2026**

> *Fiecare are dreptul la un tron.*

TRONUL este o aplicație comunitară care îți arată **toaletele publice** din jur — **gratuite și cu
plată**, accesibile cu scaunul rulant, cu masă de înfășat, deschise acum — și te duce la cea mai
apropiată cu un singur buton: **URGENȚĂ**. Pornește din **București** și se întinde treptat pe tot
teritoriul României, județ cu județ, iar din 1.6.0 acoperă tot Spațiul Economic European și Elveția. E sora aplicației [LIBER](https://liber.fediverse.ro) (locuri de
parcare libere), construită pe aceeași filosofie: fără conturi, fără reclame, fără urmărire.

Aplicație: **https://tronul.fediverse.ro/app/** · Prezentare: **https://tronul.fediverse.ro**

Este alcătuită din părți care merg și separat:

- **`public/index.html`** — o aplicație web progresivă (PWA) într-un singur fișier: hartă, filtre
  (gratuit / cu plată / deschis acum / accesibil / masă de înfășat / doar publice / non-stop), butonul
  **URGENȚĂ**, fișa fiecărei toalete cu navigare (Google Maps, Waze, Apple Maps, `geo:`), rapoarte
  anonime, „Adaugă un tron”, 26 de limbi, panou de
  accesibilitate, temă deschisă/închisă, actualizare automată, funcționare offline.
- **`public/nostr.js`** — transportul rapoartelor **fără server**: relee publice Nostr, cheie nouă la
  fiecare raport, dovadă de lucru, expirare 6 h (NIP-01/13/40, Schnorr BIP-340, zero dependențe).
- **`tools/fetch-osm.mjs`** — descarcă zilnic din **OpenStreetMap** toaletele publice (`amenity=toilets`)
  și locurile care au toaletă (`toilets=yes`: malluri, benzinării, gări, biblioteci, cafenele…), câte un
  fișier pe județ, cu numele străzii pentru cele fără nume.
- **`tools/fetch-surse.mjs`** — **surse publice oficiale** dincolo de OSM: API-ul Primăriei Sectorului 1 („Aproape”, zilnic) + o listă curată din primării și presă (București/PMB, Metrorex, Cluj-Napoca, Timișoara, Brașov, Iași), cu sursa fiecărui rând — vezi `docs/SURSE.md`. Pe hartă: inel auriu, eticheta „Sursă oficială”.
- **`tools/aggregate.mjs`** — „memoria colectivă”: adună orar rapoartele de pe relee în `reports.json`
  (ultima stare, scor de curățenie în coroane 👑, toalete adăugate de oameni și confirmate).
- **`server/server.js`** — server **opțional** Node.js ≥ 24, **zero dependențe**: rapoarte, flux live
  SSE, istoric pe toaletă, anti-duplicat, rate-limit, mod demo.

Licență: **Apache-2.0**. Autor: **Alexio**. Trade-free.

---

## Problema

Când ai nevoie de o toaletă, ai nevoie **acum**. Aplicațiile de hărți îți arată cafenele, nu toalete;
cele dedicate cer cont, sunt pline de reclame sau au date vechi de ani; site-urile primăriilor au un PDF.
Nimeni nu îți spune dacă e **gratuită sau cu plată**, dacă e **deschisă acum**, dacă **ai cu ce intra cu
căruciorul** sau dacă ultimul vizitator a găsit-o **fără hârtie**.

TRONUL răspunde la o singură întrebare, în trei secunde, fără să-ți ceară nimic: *unde e cel mai apropiat
tron și cum e acolo?*

## Cum funcționează

1. **Date de bază.** Zilnic, GitHub Actions interoghează OpenStreetMap pe fiecare județ (Bucureștiul și
   Ilfovul primele) și publică `app/osm/<JUDEȚ>.json`. Fiecare rând:
   `[lat, lon, id, nume, taxă, scaun rulant, steaguri, program, preț, operator]`
   (taxă: 1 cu plată / 0 gratuit / −1 necunoscut; steaguri: masă de înfășat, unisex, bărbați, femei,
   în incintă, doar pentru clienți, în interior, non-stop). Toaletele fără nume primesc numele străzii
   celei mai apropiate: „Toaletă · Strada Academiei”.
2. **Deschis acum.** Programul din OSM (`opening_hours`) e interpretat în aplicație pentru formatele
   uzuale (`Mo-Fr 08:00-20:00; Sa 09:00-14:00`, `24/7`); când nu se poate interpreta, se afișează ca atare.
3. **URGENȚĂ.** Poziția ta (care nu pleacă de pe telefon) → cea mai apropiată toaletă care nu e închisă
   acum și nu a fost raportată dispărută → distanță, minute pe jos, linie aurie pe hartă, butoane de
   navigare. Există și ca scurtătură pe ecranul principal (`app/?urgent=1`).
4. **Rapoarte.** Șapte butoane: *curată & funcțională*, *murdară*, *fără hârtie/săpun*, *coadă*,
   *închisă/defectă*, *nu mai există*, *acum e cu plată / gratuită*. Rapoartele pleacă anonim prin relee
   publice Nostr (după acordul tău, la primul raport) **sau** către un server TRONUL, dacă ai setat unul.
   Starea afișată este cea a **ultimului raport** (marcată LIVE sub 6 h); **scorul de curățenie** 👑 se
   calculează din toate rapoartele, cele vechi contând mai puțin (înjumătățire la 14 zile).
5. **Adaugă un tron.** Pui 🚽 pe hartă exact unde e, alegi gratuit/cu plată, opțional un nume. Apare
   pentru toată lumea după ce **încă o persoană confirmă**; până atunci îl vezi doar tu, ca „în așteptare”.
   Lista toaletelor adăugate e publicată în `reports.json` ca să poată fi dusă în OpenStreetMap.
6. **Fără server.** Totul de mai sus rulează pe GitHub Pages: fișiere statice + relee Nostr + GitHub
   Actions. Serverul Node este un bonus pentru cine vrea rapoarte instantanee (SSE) sau o instalare proprie.

## Încredere și moderare (1.5)

- Toaletă adăugată: apare după 3 voturi din cel puțin 2 zile. Rapoartele prin relee folosesc chei de unică folosință, deci pragul scumpește abuzul, dar nu îl exclude.
- „Nu mai există”: doar un avertisment (minim 5 rapoarte în 3 zile, în 30 de zile). Ascunderea o face moderatorul în `surse/moderare.json`.
- Punctele presupuse se ascund când există una confirmată la cel mult 300 m.
- Surse: „Primărie / operator”, „Din presă” sau „Sursă neverificată”.
- Surse de date: OpenStreetMap, Sector 1, listă curată și Overture Maps (`overture.json`, și în modul server).
- Server în spatele unui proxy: setați `TRONUL_TRUST_PROXY=1`.
- Testare: `docs/TESTARE.md`.

## Confidențialitate

- **Fără conturi, fără e-mail, fără telefon, fără cookie-uri de urmărire.**
- **Poziția ta nu pleacă niciodată de pe telefon.** Un raport conține doar identificatorul toaletei și
  starea. O toaletă adăugată conține poziția *toaletei*, nu a ta.
- Pe relee: **cheie nouă la fiecare raport**, deci rapoartele aceluiași telefon nu pot fi legate între ele.
- Pe server: un identificator aleatoriu generat local, din care serverul păstrează doar un hash trunchiat,
  pentru anti-duplicat. IP-urile sunt folosite pentru rate-limit, în memorie, și nu sunt scrise pe disc.
- Harta vine de la openstreetmap.org (tile-uri); rutele se deschid în aplicația de navigație pe care o alegi.

## Pornire rapidă

```bash
git clone https://github.com/chiuta/TRONUL.git && cd TRONUL
npm test              # teste (Node ≥ 24)
npm run demo          # http://localhost:8787 cu 6 toalete fictive în centrul Bucureștiului
npm run fetch-osm     # toaletele reale din OpenStreetMap → public/osm/ (durează câteva minute)
npm start             # server normal; datele în data/tronul-data.json
```

Fără server: deschide pur și simplu `public/index.html` (datele OSM trebuie să fie în `public/osm/`).

Docker: `docker compose up -d` (sau `TRONUL_DEMO=1 docker compose up`). systemd/nginx/YunoHost: `deploy/`.

## Structura

```
public/            aplicația (index.html, nostr.js, sw.js, manifest, icoane, osm/, reports.json)
server/server.js   server opțional, zero dependențe
tools/             fetch-osm.mjs (OSM pe județe) · aggregate.mjs (rapoarte Nostr → reports.json)
site/              pagina de prezentare (rădăcina tronul.fediverse.ro)
test/              teste node:test
docs/API.md        API-ul serverului și formatul datelor
deploy/            systemd, nginx, YunoHost
.github/workflows  CI, Docker, GitHub Pages, date OSM zilnice, rapoarte orare
```

## Acoperire

Toate cele 41 de județe + București, în ordinea: B, IF, PH, CL, AG, GR, DB, IL, TR, BZ, apoi restul.
Fiecare rulare zilnică reîmprospătează județele mai vechi de 20 h în limita a 14 minute; restul rămân
pentru rularea următoare, iar fișierele deja publicate sunt refolosite. Linkuri directe pe pagina de
prezentare: București, Cluj-Napoca, Timișoara, Iași, Constanța, Brașov, Craiova, Galați, Oradea, Sibiu,
Ploiești, Bacău, Vălenii de Munte, Fundulea, Mioveni.

## Contribuții

Cea mai bună contribuție e **în OpenStreetMap**: adaugă `amenity=toilets` cu `fee`, `charge`,
`wheelchair`, `opening_hours`, `changing_table` — TRONUL le preia a doua zi. Pentru cod: deschide un
issue sau un PR; stilul e „un fișier, zero dependențe, totul explicat în comentarii”.

## Mulțumiri

Contributorilor OpenStreetMap, autorilor Leaflet, operatorilor releelor Nostr publice, și tuturor celor
care lasă o vorbă pentru următorul.
