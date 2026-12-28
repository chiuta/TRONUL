# Changelog — TRONUL

Formatul urmează [Keep a Changelog](https://keepachangelog.com/ro/1.1.0/); versiunile respectă [Semantic Versioning](https://semver.org/lang/ro/).

## 1.8.0 — 2026-12-29
- Extindere la toată lumea: toalete și orașe din OpenStreetMap, aduse treptat (câteva săptămâni până la acoperirea completă), rapoarte oriunde.
- Rulări suplimentare de 40 de minute de trei ori pe zi; datele din afara SEE se reîmprospătează la 30 de zile.
- „Deschis acum” în afara Europei folosește un fus orar aproximat din orașele de referință ale țării.

## 1.7.0 — 2026-12-29
- „Manierele tronului” în Setări, după afișe văzute într-o toaletă.
- Două rapoarte noi: „Apa curge întruna” și „Fără huse de colac”.
- Reparat: în fișa toaletei apărea mereu prima glumă în română.
- O glumă nouă despre locul unde merge și împăratul pe jos.

## 1.6.1 — 2026-12-29
- 7 surse oficiale europene (date deschise, cu licență și atribuire): Berlin, Paris, München, Viena, Dortmund, Copenhaga, Haga.
- URGENȚĂ: nu mai propune puncte aflate la peste 10 km; spune când zona nu are încă date.
- O regiune care nu s-a putut descărca nu mai rămâne goală toată sesiunea; se reîncearcă.
- Căutare de localități și după numele în engleză, română și internațional; ł ø đ ß; potrivirile exacte primele. Numele noi apar după următoarea rulare a GitHub Actions.
- Toaletele adăugate în afara zonei acoperite sunt refuzate din aplicație; departamentele de peste mări ale Franței sunt în zonă.
- Server: peste 20 000 de puncte întoarce un eșantion din toată zona și totaluri pe regiuni; lista de moderare se citește o dată pe cerere.
- Offline: limba activă se păstrează în cache; datele descărcate rămân la actualizarea aplicației.
- Program de funcționare: în fusul orar al toaletei; PH în liste de zile; reguli separate prin virgulă.
- CI: dacă cache-ul s-a pierdut, fișierele publicate se recuperează cu reîncercări și site-ul nu se publică fără regiunile deja publicate.
- Mărunte: redesenare după încărcarea limbii, linkurile partajate așteaptă datele regiunii, etichete traduse.

## 1.6.0 — 2026-12-29
- Extindere la Spațiul Economic European și Elveția: toalete din OpenStreetMap pentru încă 30 de țări (se completează în câteva rulări zilnice), căutare de orașe, raportare în toată zona.
- 26 de limbi (traducerile noi nu au fost încă verificate de vorbitori nativi).
- Harta pornește pe Europa; la zoom mic arată totaluri pe regiuni fără să descarce datele.
- În afara României există doar puncte confirmate din OpenStreetMap (fără puncte presupuse și fără stratul Overture).

## 1.5.0 — 2026-12-28
- Anti-abuz: praguri noi pentru toalete adăugate, „nu mai există” și „închisă”; moderare; serverul numără adrese IP, nu identificatorul trimis de client.
- Etichete de sursă corecte; punctele presupuse ascunse lângă cele confirmate; „accesibilitate necunoscută” afișată.
- Serverul include stratul Overture; export pentru verificare OSM; plan de testare.

## 1.4.0 — 2026-12-28
- Strat Overture Maps (benzinării, mall-uri, lanțuri fast-food, toalete publice), fără dubluri cu OpenStreetMap.
- docs/CERERE-544.md: model de cerere pentru listele primăriilor.

## 1.3.0 — 2026-12-28
- Harta pornește pe toată România; punctele se grupează după nivelul de zoom (inel colorat: gratuit / cu plată / necunoscut).
- Surse noi din OpenStreetMap: popasuri și spații de servicii, piețe, orice loc notat cu toalete.

## 1.2.0 — 2026-12-28
- Benzinării, mall-uri, fast-food-uri de lanț, hipermarketuri, gări, autogări și aeroporturi din OpenStreetMap, marcate „probabil (neconfirmat)”; filtrul „Doar confirmate”.
- Băi publice (amenity=public_bath).
- 15 locații oficiale noi: Pitești și Piatra Neamț.
- Corectat: rapoartele pentru locurile cu „Sursă oficială” erau respinse.

## [1.1.0] — 2026-12-28

### Adăugat
- Strat de **surse publice oficiale** (`surse.json`, `tools/fetch-surse.mjs`): API-ul Primăriei Sectorului 1 (23 de toalete, zilnic) și lista curată `surse/curate.json` (48 de locații: PMB, Sector 2/6, Metrorex, Cluj-Napoca, Timișoara, Brașov, Iași), cu sursa fiecărui rând; marcaj auriu și link către sursă în fișă; registrul surselor în `docs/SURSE.md`.

## [1.0.0] — 2026-12-28

### Adăugat
- **Aplicația PWA single-file** (`public/index.html`): hartă Leaflet cu randare pe canvas, filtre (gratuit, cu plată,
  deschis acum, accesibil, masă de înfășat, doar publice, non-stop), buton **URGENȚĂ** (cel mai apropiat tron deschis,
  distanță, minute pe jos, linie pe hartă), fișă cu navigare (Google Maps, Waze, Apple Maps, `geo:`, link OSM),
  rapoarte de stare (7 tipuri) cu scor de curățenie în coroane, „Adaugă un tron” cu confirmare de către a doua persoană,
  căutare după localitate, 5 limbi (RO, EN, HU, DE, FR), panou de accesibilitate (temă, contrast, text mare, fără
  animații), instalare PWA, scurtătură `?urgent=1`, partajare `?t=<id>`, actualizare automată, offline (service worker).
- **Rapoarte fără server** prin relee publice Nostr (`public/nostr.js`): cheie nouă per raport, dovadă de lucru 12 biți,
  expirare 6 h, validare strictă (doar România).
- **Date OpenStreetMap pe județe** (`tools/fetch-osm.mjs`): `amenity=toilets` + locuri cu `toilets=yes`, taxă, preț,
  scaun rulant, program, masă de înfășat, operator; nume după strada cea mai apropiată; lista localităților.
- **Memoria colectivă** (`tools/aggregate.mjs`): rapoartele de pe relee → `reports.json` (ultima stare, scor, toalete
  adăugate confirmate), cu stare păstrată în cache-ul GitHub Actions.
- **Server opțional** Node ≥ 24 fără dependențe (`server/server.js`): `/api/toilets`, `/api/report`, `/api/status/:id`,
  SSE `/api/stream`, anti-duplicat, rate-limit, mod demo, persistență atomică.
- **Pagina de prezentare** (`site/index.html`) cu telefon animat, statistici live, RO/EN, linkuri directe spre orașe.
- CI (teste, test de fum, Docker), publicare GitHub Pages cu date OSM zilnice și rapoarte orare; Dockerfile,
  docker-compose, systemd, nginx, note YunoHost; README în română și engleză; `docs/API.md`.
