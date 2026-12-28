# Surse oficiale / deschise de toalete publice — SEE și Elveția

Verificare făcută la 29 decembrie 2026. Se notează doar ce a fost deschis efectiv:
- „Fișă” = înregistrarea din data.europa.eu, citită prin API (nu neapărat pagina HTML a editorului).
- „Înregistrări” = numărate din fișierul descărcat, dacă nu scrie „din metadate”.
- Unde un server a refuzat (403/429) sau a resetat conexiunea, nu s-a ocolit. Resetările pot veni din mediul de cercetare; de reîncercat din rețeaua aplicației.
- Licențele sunt cele declarate în catalog; textele lor nu au fost recitite. Se confirmă înainte de integrare. ODbL și CC BY cer atribuire (ODbL și partajare în aceleași condiții).

## Primele 8 de integrat

Criterii: licență deschisă, fișier citibil automat descărcat cu succes, coordonate, volum.

| # | Sursă | Înreg. | Licență | Format |
|---|---|---|---|---|
| 1 | Berlin | 537 | dl-de/zero 2.0 | GeoJSON (WFS) |
| 2 | Paris | 611 | ODbL | GeoJSON |
| 3 | München | 324 | dl-de/by 2.0 | GeoJSON (WFS) |
| 4 | Viena | 273 | CC BY 4.0 | GeoJSON (WFS) |
| 5 | Dortmund | 152 | dl-de/zero 2.0 | GeoJSON |
| 6 | Madrid | 130 | CC BY 4.0 | CSV |
| 7 | Copenhaga | 118 | CC0 | GeoJSON (WFS) |
| 8 | Den Haag | 70 | CC BY 4.0 | JSON |

Următorii: Gent (272) și Bruxelles-oraș (154), cu licență deschisă, dar exportul nu a fost descărcat; SBB/CH (618), fără coordonate proprii; Regiunea Bruxelles (XLSX, de curățat).

## Țări fără rezultat utilizabil

| Țară | Ce s-a întâmplat |
|---|---|
| Bulgaria | nimic în data.europa.eu; data.egov.bg răspunde 403 |
| Cipru | nimic în data.europa.eu; adresa de API încercată pe data.gov.cy dă 404 |
| Islanda | nimic găsit; adresa de API încercată pe opingogn.is dă 404 |
| Letonia | data.gov.lv: 2 rezultate la „tualet”, ambele statistici de locuințe |
| Liechtenstein | nimic în data.europa.eu; portalul încercat nu a răspuns |
| Lituania | nimic în data.europa.eu; data.gov.lt dă eroare 500 |
| Malta | nimic în data.europa.eu; open.data.gov.mt afișează verificare anti-bot (Cloudflare) |
| Ungaria | nimic în data.europa.eu; opendata.hu nu a răspuns |
| România | niciun set de toalete în data.europa.eu |

Slovacia (un singur set, cu link mort) și Slovenia (doar WMS) au fișe, dar nu date utilizabile acum. „Nimic găsit” înseamnă în căutările făcute, nu că datele nu există.

## Seturi găsite, pe țări

### Austria

#### WC-Anlagen Standorte Wien — Stadt Wien
- Țara: AT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/146384fc-3f64-4482-a78a-2f082411a27d
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.data.gv.at/katalog/dataset/146384fc-3f64-4482-a78a-2f082411a27d
- URL direct/API: https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:WCANLAGE2OGD&srsName=EPSG:4326&outputFormat=json
- Format: GeoJSON (WFS), CSV, SHP, GML · Licență: CC BY 4.0
- Înregistrări: 273 (numărate)
- Câmpuri: BEZIRK, STRASSE, ORTSANGABE, AKTIV, OEFFNUNGSZEIT, EINSCHRAENKUNGEN, PERSONALBETREUUNG, KATEGORIE, AUSSTATTUNG, geometrie
- Data din catalog: 2025-11-20

#### Toalete publice Linz — Stadt Linz
- Țara: AT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/461b3bd7-346d-4401-91d6-8009538c54a1
- URL direct/API: https://data.linz.gv.at/katalog/Freizeit/toiletten/WC_Anlagen.csv
- Format: CSV · Licență: CC BY 4.0
- Înregistrări: 68 (rânduri)
- Câmpuri: Art, nume, X, Y, barrierefrei, Euro-Key, Öffnungszeiten, Wickeltisch, Wintersperre
- Data din catalog: 2023-01-16
- Observații: Sistemul de coordonate al X/Y trebuie verificat.

#### Öffentliche WC-Anlagen Graz — Stadt Graz
- Țara: AT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/oeffentliche-wc-anlagen-graz
- URL direct/API: https://geodaten.graz.at/webshare/OGD/Kategorien/Bevoelkerung_Gesellschaft/CSV/Oeffentliche_WC_Anlagen_Graz.csv
- Format: CSV, SHP, GPKG · Licență: CC BY 4.0
- Înregistrări: 48
- Câmpuri: XCoord, YCoord, NAME, ANSCHRIFT, PLZ, ORT, KATEGORIE, PHI, LAM
- Data din catalog: 2026-05-27

### Belgia

#### Toalete publice în Regiunea Bruxelles-Capitală — Garance (datastore.brussels)
- Țara: BE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/753a0fec-a990-11ee-8c97-00090ffe0001
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://datastore.brussels/web/data/dataset/753a0fec-a990-11ee-8c97-00090ffe0001
- URL direct/API: https://urbisdownload.datastore.brussels/PartnersOpenData/Garance/publicToilets.xlsx
- Format: XLSX · Licență: CC BY 4.0
- Înregistrări: fișier descărcat; 2 foi cu 940 și 999 de rânduri XML (pot include rânduri goale) — numărul real de toalete trebuie verificat
- Câmpuri: Adresse, Commune, Latitude, Longitude, Prix, Heures ouverture, Accessibilité PMR, Table à langer, Mixte, Gestion
- Data din catalog: 2023-09-14

#### Toalete și urinoare publice — Ville de Bruxelles
- Țara: BE
- URL direct/API: https://opendata.brussels.be/api/explore/v2.1/catalog/datasets/toilettes-urinoirs-publics-openbare-toiletten-urinoirs-vbx (+ /exports/geojson, nedescărcat)
- Format: API Opendatasoft · Licență: CC BY 4.0
- Înregistrări: 154 (din metadate)
- Câmpuri: type, management, pricing, prm (accesibilitate), address, floor, geo_point_2d, last_update
- Data din catalog: 2026-12-28

#### Publiek sanitair Gent — Stad Gent
- Țara: BE
- URL direct/API: https://data.stad.gent/api/explore/v2.1/catalog/datasets/publiek-sanitair-gent (+ /exports/geojson, nedescărcat)
- Format: API Opendatasoft · Licență: Modellicentie Gratis Hergebruik (reutilizare gratuită, Flandra)
- Înregistrări: 272 (din metadate)
- Câmpuri: agent, identifier, name, source, geopoint
- Data din catalog: 2026-12-14

#### Toilettes publiques Verviers — Ville de Verviers
- Țara: BE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-www-odwb-be-explore-dataset-toilettes-publiques-verviers-
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.odwb.be/explore/dataset/toilettes-publiques-verviers/information/
- URL direct/API: https://www.odwb.be/api/explore/v2.1/catalog/datasets/toilettes-publiques-verviers/exports/geojson
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: 16
- Câmpuri: geo_point_2d, nom, description, horaire, commune
- Data din catalog: 2026-12-14

#### Toilettes publiques Liège — Stad Luik (Liège)
- Țara: BE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-www-odwb-be-explore-dataset-toilettes-publiques-
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.odwb.be/explore/dataset/toilettes-publiques/information/
- URL direct/API: https://www.odwb.be/api/explore/v2.1/catalog/datasets/toilettes-publiques/exports/geojson
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: necontorizat (răspuns 429, nu am insistat)
- Câmpuri: neverificate
- Data din catalog: 2019-06-06

### Croația

#### Javni WC-i — Grad Zagreb
- Țara: HR
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/javni-wc-i~~1
- URL direct/API: https://services8.arcgis.com/Usi0jGQwMmBUpFjr/arcgis/rest/services/javni_wc/FeatureServer/replicafilescache/javni_wc_-4667436749754589776.geojson
- Format: GeoJSON, CSV, KML, SHP, XLSX · Licență: Otvorena dozvola (licența deschisă HR)
- Înregistrări: 26
- Câmpuri: naziv, adresa, naplata (taxă), nadlezan, geometrie
- Data din catalog: nedeclarată

### Cehia

#### Toalete publice — Městská část Praha 8
- Țara: CZ
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-api-opendata-praha-eu-lod-catalog-c6c81445-bf68-43c5-a53d-732a3a02e824
- URL direct/API: https://storage.golemio.cz/lkod/praha-8/c6c81445-bf68-43c5-a53d-732a3a02e824/f0888804-41d9-471b-85ef-da6cd17f19ad-zachodky-2017.csv
- Format: CSV · Licență: condiții de utilizare proprii (link în fișă), necitite
- Înregistrări: 4
- Câmpuri: typ WC, poplatek, latitudine, longitudine, správce
- Data din catalog: nedeclarată

#### Toalete publice — Městská část Praha 11
- Țara: CZ
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-api-opendata-praha-eu-lod-catalog-92a9e69c-9bc7-445c-9759-9a1910018071
- URL direct/API: https://storage.golemio.cz/lkod/praha-11/92a9e69c-9bc7-445c-9759-9a1910018071/konverze_9_ds-ozp_seznam-verejne-pristupnych-verejnych-toalet-na-praze-11-.csv
- Format: CSV · Licență: condiții de utilizare proprii (link în fișă), necitite
- Înregistrări: 8
- Câmpuri: typ, lokalita, latitudine, longitudine, popis, provozovatel
- Data din catalog: nedeclarată

#### Toalete publice — Statutární město Plzeň
- Țara: CZ
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-plzen-eu-public-opendata-dataset-134
- URL direct/API: https://opendata.plzen.eu/public/opendata/download-file/392
- Format: SHP (ZIP) · Licență: condiții de utilizare proprii (link în fișă), necitite
- Înregistrări: 71
- Câmpuri: OBEJKT, NAZEV, ADRESA + geometrie SHP
- Data din catalog: nedeclarată

### Danemarca

#### Toilets TMF — Københavns Kommune
- Țara: DK
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/647ccf8f-4eba-4a33-81d3-0613e1550186~~1
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.opendata.dk/city-of-copenhagen/toiletter-tmf
- URL direct/API: https://wfs-kbhkort.kk.dk/k101/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=k101:toilet_puma_agg_andre_kk&srsname=EPSG:4326&outputFormat=application/json
- Format: GeoJSON, CSV · Licență: CC0
- Înregistrări: 118
- Câmpuri: toilet_lokalitet, vejnavn_husnummer, postnummer, toilet_betegnelse, handicapadgang, status, longitude, latitude
- Data din catalog: 2025-01-27

#### Offentlige toiletter — Frederiksberg Kommune
- Țara: DK
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/34b00d76-4881-40b1-8ba0-aedf1732dd11
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.opendata.dk/city-of-frederiksberg/offentlige-toiletter-frederiksberg
- URL direct/API: https://gc2ekstern.frederiksberg.dk/api/v2/sql/frederiksberg?format=geojson&q=select%20%2A%20from%20byrum.toiletter_offentlige&srs=4326
- Format: GeoJSON · Licență: CC BY 4.0
- Înregistrări: 28
- Câmpuri: navn, ejer, handikapvenlig, åbningstid, adresse, betaling
- Data din catalog: 2026-04-14

Aarhus: există o fișă (https://data.europa.eu/data/datasets/7907a967-f8cc-442b-9d58-f2ec988ac432~~1), dar fără distribuție descărcabilă în catalog.

### Elveția

#### Toalete din stații (accesibilitate) — SKI Business Plattform (atlas) / opentransportdata.swiss
- Țara: CH
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/toilet-v2-oevch
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.opentransportdata.swiss/dataset/toilet-v2
- URL direct/API: https://data.opentransportdata.swiss/dataset/bc740b09-42ba-425b-9986-490d8938135c/resource/0feadbd6-6d39-43f5-bf46-23be85f72e16/download/actual-date-toilet.csv
- Format: CSV · Licență: opendata.swiss „terms_by” (atribuire obligatorie)
- Înregistrări: 618
- Câmpuri: sloid, parentNumberServicePoint, designation, wheelchairToilet, validFrom, validTo, status
- Data din catalog: 2026-12-21
- Observații: Pagina https://data.opentransportdata.swiss/dataset/toilet-v2 a fost deschisă. Fără coordonate în coloanele văzute: trebuie unită cu setul de puncte de serviciu. URL-ul resursei se schimbă: se citește din pagină.

#### WC publice — Stadt Zürich, Tiefbauamt
- Țara: CH
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/649dfb58-ea86-414f-bc81-0a5ef4dcaea7-stadt-zurich
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.stadt-zuerich.ch/dataset/geo_zueri_wc
- URL direct/API: https://www.stadt-zuerich.ch/geodaten/download/Zueri_WC?format=10009
- Format: JSON, CSV, GPKG, WFS · Licență: opendata.swiss „terms_open” (utilizare liberă)
- Înregistrări: necontorizat (conexiune resetată din mediul de cercetare)
- Câmpuri: neverificate
- Data din catalog: 2026-12-17

#### WC publice — Ville de Genève
- Țara: CH
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/vdg_wc_public-ville-geneve
- URL direct/API: https://extract.sitg.ge.ch/files/VDG_WC_PUBLIC-geojson.zip
- Format: GeoJSON, CSV, GPKG (ZIP) · Licență: opendata.swiss „terms_open” (utilizare liberă)
- Înregistrări: necontorizat (conexiune resetată din mediul de cercetare)
- Câmpuri: neverificate
- Data din catalog: 2026-12-14

#### WC publice — Stadt Luzern
- Țara: CH
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/61760c6f-7f44-4188-a9f6-a7d58e85533f-8371-stadt-luzern
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.stadtluzern.ch/politikverwaltung/stadtverwaltung/dienstabteilungenbereiche/7768
- URL direct/API: https://map.stadtluzern.ch/ogd/ogddownload/gis/toilette/toilette/toilette_gpkg.zip
- Format: GPKG, DXF (ZIP) · Licență: opendata.swiss „terms_open” (utilizare liberă)
- Înregistrări: necontorizat (conexiune resetată din mediul de cercetare)
- Câmpuri: neverificate
- Data din catalog: 2022-05-18

### Estonia

#### Avalikud tualetid — Tartu Linnavalitsus
- Țara: EE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/oai-andmed-eesti-ee-05ac82e4-2c6e-49c7-8a11-ee018f19ee17
- URL direct/API: https://gis.tartulv.ee/arcgis/rest/services/Haljastus/HP_avalikud_tualetid/MapServer/0/query?where=1%3D1&outFields=*&f=geojson
- Format: GeoJSON (ArcGIS REST) · Licență: nedeclarată — de cerut editorului
- Înregistrări: 26
- Câmpuri: Asukoht, Omanik, Invapaas (acces PMR), Markus, geometrie
- Data din catalog: 2021-02-09
- Observații: Catalogul dă doar adresa WSDL; interogarea REST de mai sus am derivat-o din ea și a răspuns.

### Finlanda

#### Toalete publice în API-ul Service Map — Orașul Helsinki (Service Map)
- Țara: FI
- URL direct/API: https://api.hel.fi/servicemap/v2/search/?q=yleis%C3%B6vessa&type=unit&page_size=200
- Format: JSON (REST) · Licență: neverificată (hri.fi a răspuns 403 la fișa cu licența)
- Înregistrări: 54 rezultate la căutarea „yleisövessa”
- Câmpuri: name (fi/sv/en), street_address, municipality, location, department
- Data din catalog: nedeclarată

### Franța

#### Sanisettes — Ville de Paris
- Țara: FR
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-paris-fr-explore-dataset-sanisettesparis-~~1
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://opendata.paris.fr/explore/dataset/sanisettesparis/
- URL direct/API: https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/sanisettesparis/exports/geojson
- Format: GeoJSON, CSV, SHP · Licență: ODbL
- Înregistrări: 611
- Câmpuri: type, statut, adresse, arrondissement, horaire, acces_pmr, relais_bebe, url_fiche_equipement, geo_point_2d
- Data din catalog: 2026-12-20

#### Toilettes publiques de France — CipherBliss (din OpenStreetMap)
- Țara: FR
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/671e16a147e85e6f023eb2d1
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.data.gouv.fr/datasets/toilettes-publiques-de-france
- URL direct/API: https://static.data.gouv.fr/resources/toilettes-publiques-de-france/9deec98a-05d8-4d15-9eaa-b3d93cf61f35/20261228-083859/toilettes-france-openstreetmap.csv
- Format: CSV, GeoJSON · Licență: ODbL
- Înregistrări: 46 423
- Câmpuri: osm_id, lat, lon, name, commune, fee, wheelchair, access, changing_table, check_date …
- Data din catalog: 2026-12-28
- Observații: Derivat din OSM: dublează stratul OSM existent, nu e sursă oficială. URL-ul se schimbă săptămânal (se ia din https://www.data.gouv.fr/api/1/datasets/toilettes-publiques-de-france/).

#### Sanitaires du réseau RATP — RATP
- Țara: FR
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-data-iledefrance-mobilites-fr-explore-dataset-sanitaires-reseau-ratp-
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.iledefrance-mobilites.fr/explore/dataset/sanitaires-reseau-ratp/
- URL direct/API: https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/sanitaires-reseau-ratp/exports/geojson
- Format: GeoJSON, CSV · Licență: nedeclarată în fișă — de verificat
- Înregistrări: 48
- Câmpuri: ligne, station, accessible_au_public, tarif_gratuit_payant, accessibilite_pmr, localisation, gestionnaire
- Data din catalog: 2023-12-26

Multe alte orașe și comune franceze au fișe în data.europa.eu (nedescărcate): Nantes, Rennes, Bordeaux, Grenoble, Dijon, Mulhouse, Lyon și comunele din metropolă, Antibes, Angers, Blagnac, Colmar, Soissons, Châteauroux, Quiberon, Île-de-France.

### Germania

#### Öffentliche Toiletten — Land Berlin (gdi.berlin.de)
- Țara: DE
- URL direct/API: https://gdi.berlin.de/services/wfs/toiletten?service=WFS&version=2.0.0&request=GetFeature&typeNames=toiletten:toiletten&outputFormat=application/json&srsName=EPSG:4326
- Format: GeoJSON (WFS) · Licență: Datenlizenz Deutschland – Zero 2.0 (din GetCapabilities)
- Înregistrări: 537
- Câmpuri: bezirk, standort, kategorie, betreiber, modelltyp, oeffnungszeiten, nutzungsentgelt, zahlungsart, barrierefrei, barrierearm, wickeltisch, kabinen
- Data din catalog: nedeclarată
- Observații: Descriere câmpuri (link din căutare, nedeschis): https://gdi.berlin.de/data/toiletten/docs/Datenformatbeschreibung_Oeffentliche_Toiletten.pdf. Portalul daten.berlin.de a răspuns 403 și nu a fost folosit.

#### WC-Finder — Landeshauptstadt München
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/80832bca-499b-4b24-bb41-9e77f0ef31ee
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://opendata.muenchen.de/dataset/wc_finder
- URL direct/API: https://geoportal.muenchen.de/geoserver/gsm_wfs/ows?service=WFS&version=1.1.0&request=GetFeature&typeName=gsm_wfs:wc_finder_opendata&outputFormat=application/json
- Format: GeoJSON, CSV (WFS) · Licență: dl-de/by 2.0
- Înregistrări: 324
- Câmpuri: name, strasse, hausnr, plz, oeffnungszeiten, kategorie, preis, wickeln, zustand, einschraenkungen, atribute detaliate de accesibilitate
- Data din catalog: 2026-08-24

#### Öffentliche Toiletten — Stadt Dortmund
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/offentliche-toiletten-dortmund
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://open-data.dortmund.de/explore/dataset/offentliche-toiletten/
- URL direct/API: https://open-data.dortmund.de/api/v2/catalog/datasets/offentliche-toiletten/exports/geojson
- Format: GeoJSON, CSV · Licență: dl-de/zero 2.0
- Înregistrări: 152
- Câmpuri: bezeichnung, objektart, objektname, strasse, hausnummer, ort, link, geometrie
- Data din catalog: 2026-12-17

#### Toiletten Köln — AWB Köln
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/1fd84a83-cf04-4774-86e3-f605c1cbb6df
- URL direct/API: http://www.awbkoeln.de/geodaten/toiletten/
- Format: XML · Licență: dl-de/zero 2.0
- Înregistrări: 180
- Câmpuri: name, type, street, zipcode, city, coordinates, opening, description, infrastructure
- Data din catalog: 2025-11-27
- Observații: Doar HTTP.

#### Öffentliche Toiletten — Stadt Münster
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/36938acf-ffce-43a8-b64a-853597de4af8
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://www.stadt-muenster.de/ordnungsamt/allgemeines-ordnungswesen/oeffentliche-toiletten.html
- URL direct/API: https://www.stadt-muenster.de/ows/mapserv706/poiserv?REQUEST=GetFeature&SERVICE=WFS&VERSION=1.0.0&TYPENAME=ms:Toiletten&OUTPUTFORMAT=KML&EXCEPTIONS=XML&MAXFEATURES=1000
- Format: KML, GeoJSON, CSV, WFS · Licență: neclară: fișa marchează „other-closed” pe majoritatea distribuțiilor
- Înregistrări: 28
- Câmpuri: BARRIEREFREI, program pe zile, geometrie
- Data din catalog: 2026-09-16

#### Öffentliche Toiletten — Stadt Leipzig
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/40b51765-e068-4a23-995a-6246d9244f68
- URL direct/API: https://geodaten.leipzig.de/open_data/organisationseinheit/Amt_fuer_Geoinformation_und_Bodenordnung/Toilettenstandorte/Oeffentliche_Toiletten_Stadt_Leipzig.csv
- Format: CSV · Licență: dl-de/by 2.0
- Înregistrări: 21
- Câmpuri: Betreiber, Ort, Ortsteil, Oeffnungszeiten, Ausstattung, Entgelt, lat, long
- Data din catalog: 2024-07-12

#### Standorte öffentliche Toiletten — Hansestadt Lübeck
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-luebeck-de-eigenbetrieb-ebl-standorte-oeffentliche-toiletten
- URL direct/API: https://umap.openstreetmap.de/de/datalayer/49064/57a0cf52-c5dc-4085-b33f-5f2ef1933ed9/
- Format: GeoJSON · Licență: ODbL
- Înregistrări: 27
- Câmpuri: name, description, geometrie
- Data din catalog: 2026-09-16

#### WC-Anlagen mit Trinkbrunnen — BUKEA Hamburg
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/12f7001b-6611-4ca9-83d5-47660cfcfa40
- URL direct/API: https://geodienste.hamburg.de/download?url=https://geodienste.hamburg.de/wfs_wc_mit_trinkbrunnen&f=json
- Format: GeoJSON, CSV, GML · Licență: dl-de/by 2.0
- Înregistrări: necontorizat (conexiune resetată)
- Câmpuri: neverificate
- Data din catalog: 2026-10-28
- Observații: Doar toaletele cu cișmea.

#### Standorte öffentlicher Toiletten (2017) — Landeshauptstadt Düsseldorf
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/b75ef892-68ef-445d-a134-5b810439631d
- URL direct/API: https://opendata.duesseldorf.de/sites/default/files/Standorte%20%C3%B6ffentlicher%20Toiletten%20D%C3%BCsseldorf%202017_0.geojson
- Format: GeoJSON, CSV, KML · Licență: neclară („other-closed” / dl-zero, contradictoriu)
- Înregistrări: necontorizat (conexiune resetată)
- Câmpuri: neverificate
- Data din catalog: 2026-06-09

#### Toiletten in Kiel — Landeshauptstadt Kiel
- Țara: DE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/6f2a05b5-5d19-40b5-9d04-f16348a369be
- URL direct/API: https://ims.kiel.de/geodatenextern/services/Stadtplan/LHKielWmsWfs/MapServer/WFSServer?request=GetFeature&service=WFS&typeName=Toiletten&outputFormat=geoJSON
- Format: GeoJSON, CSV, GML (WFS) · Licență: CC BY 4.0
- Înregistrări: necontorizat (URL-ul a întors o pagină HTML)
- Câmpuri: neverificate
- Data din catalog: 2026-04-29

Alte fișe germane văzute în catalog, nedescărcate: Frankfurt, Freiburg, Rostock, Gelsenkirchen, Neuss, Moers, Wesel, Soest, Würzburg, Trier, Duisburg, Norderstedt, Rastatt, Chemnitz.

### Grecia

#### WC — Δήμος Χανίων (Chania)
- Țara: GR
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/gis-chania-wms-chaniavec-ugs_poi_wc
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.gov.gr/dataset/gis-chania-wms-chaniavec-ugs_poi_wc
- URL direct/API: https://gisservices.chania.gr/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=chaniavec%3Augs_poi_wc&outputFormat=application%2Fjson
- Format: GeoJSON, CSV, KML, SHP · Licență: CC BY 4.0
- Înregistrări: 7
- Câmpuri: fid, name_gr, geometrie
- Data din catalog: 2026-11-26

### Irlanda

#### Public toilets — Dublin City Council
- Țara: IE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/8ec3d217-855c-435d-9953-715b194c11c7
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.smartdublin.ie/dataset/public-toilets-dcc
- URL direct/API: https://data.smartdublin.ie/dataset/8ec3d217-855c-435d-9953-715b194c11c7/resource/8796f653-4517-495a-b8b5-cb47157deaac/download/public-toilets-dcc-2021-updated.csv
- Format: CSV, GeoJSON, KML · Licență: CC BY 4.0
- Înregistrări: 28
- Câmpuri: Location, Opening Hours, Lat, Long
- Data din catalog: 2026-09-22

#### Public toilets — Dún Laoghaire-Rathdown
- Țara: IE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/4caded40-7960-4060-a977-78114c7d2e41
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.smartdublin.ie/dataset/public-toilets-dlr
- URL direct/API: https://data.smartdublin.ie/dataset/4caded40-7960-4060-a977-78114c7d2e41/resource/81f448ac-4f04-4c21-901b-c09cb339fcb1/download/public-toilets-dlr.geojson
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: 21
- Câmpuri: Location, Opening Hours, Latitude, Longitude
- Data din catalog: 2026-09-22

#### Public toilets — Fingal County Council
- Țara: IE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/88f1e199-0d5a-4229-af3c-0c39d40c6356
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.smartdublin.ie/dataset/public_toilets_fcc
- URL direct/API: https://data.fingal.ie/api/download/v1/items/6d875e42f6084423a04bb20f272d8ab5/geojson?layers=0
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: 32
- Câmpuri: Town, Location, Wheelchair_Accessible, Opening_Hours, FullTime_Seasonal, lon/lat
- Data din catalog: 2026-11-25

#### Public toilets — Galway City Council
- Țara: IE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/8205f4e0-950c-4c31-abca-28ee424f7060
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://galway-city-council-opendata-galwaycityco.hub.arcgis.com/datasets/853bcfa435a14b2bab21a5d993dc6b0a_0
- URL direct/API: https://galway-city-council-opendata-galwaycityco.hub.arcgis.com/api/download/v1/items/853bcfa435a14b2bab21a5d993dc6b0a/geojson?layers=0
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: 7
- Câmpuri: LOCATION, TYPE, WCHAIRACCE, OPENINGHRS, CHARGE, Lat, Long
- Data din catalog: 2026-12-21

### Italia

#### Bagni pubblici — Comune di Bologna
- Țara: IT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/c_a944-bagni-pubblici
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://opendata.comune.bologna.it/explore/dataset/bagni-pubblici#
- URL direct/API: https://opendata.comune.bologna.it/api/v2/catalog/datasets/bagni-pubblici/exports/geojson
- Format: GeoJSON, CSV · Licență: CC BY 4.0
- Înregistrări: 34
- Câmpuri: tipologia, costo, orari, accessibile, quartiere, geo_point_2d
- Data din catalog: 2026-12-09

#### Bagni pubblici — Comune di Bari
- Țara: IT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/c_a662-9aa47033-61ab-41e2-aedd-f995776160cd
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://opendata.comune.bari.it/dataset/bagni-pubblici#
- URL direct/API: https://opendata.comune.bari.it/dataset/adc861b8-fc2e-4544-b876-fe1322ced611/resource/c086e78f-d592-4e91-83e7-215bd845cf90/download/bagni-pubblici.csv
- Format: CSV, XLSX · Licență: CC BY 4.0
- Înregistrări: 16
- Câmpuri: Ubicazione, Quartiere, lat, lon, zile și orar vară/iarnă
- Data din catalog: 2023-09-19

#### Bagni pubblici — Città di Torino
- Țara: IT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/0000051
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://aperto.comune.torino.it/dataset/bagni-pubblici#
- URL direct/API: http://geoportale.comune.torino.it/geodati/zip/bagni_pubblici_csv.zip
- Format: CSV (ZIP) · Licență: CC BY 4.0
- Înregistrări: 7
- Câmpuri: WKT_GEOM, DENOMINAZ, INDIRIZZO, ACC_DISAB, TARIFFE
- Data din catalog: 2016-01-01
- Observații: Date vechi (2016).

### Luxemburg

#### WC public — Ville d’Esch-sur-Alzette
- Țara: LU
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/wc-public-de-la-ville-desch-sur-alzette
- URL direct/API: https://download.data.public.lu/resources/wc-public-de-la-ville-desch-sur-alzette/20260605-104637/vde-wc-public.zip
- Format: SHP (ZIP) · Licență: CC0
- Înregistrări: 10
- Câmpuri: CLASSE + geometrie
- Data din catalog: 2018-10-30

### Norvegia

#### Offentlige toalett — Stavanger (arhiva datahotellet)
- Țara: NO
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/http-resource-api-fellesdatakatalog-digdir-no-v1-union-graphs-ea654341-b155-423f-97e6-e64946187d34-oai-pmh-records-a8a3011e-a3ed-3fc4-9329-f0dacc997f70
- URL direct/API: https://datahotellet.github.io/dataset-archive/datasets/stavanger/offentligetoalett/dataset.csv
- Format: CSV · Licență: NLOD 2.0
- Înregistrări: 13
- Câmpuri: plassering, adresse, pris, program, rullestol, stellerom, latitude, longitude
- Data din catalog: 2016-02-29
- Observații: Arhivă din 2016.

### Polonia

#### Szalety publiczne — Urząd Miasta Kielce
- Țara: PL
- URL direct/API: https://api.dane.gov.pl/resources/2909670 (resursa GeoJSON; lista: https://api.dane.gov.pl/1.4/datasets/42758/resources)
- Format: GeoJSON, FlatGeobuf · Licență: neverificată
- Înregistrări: necontorizat (conexiune resetată la serverul dane.kielce.eu)
- Câmpuri: neverificate
- Data din catalog: date din 2026-11-01

### Portugalia

#### Sanitários públicos — Câmara Municipal de Oeiras
- Țara: PT
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/67a5e919a3ee7360b61cd5b5
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://oeirasinterativa.oeiras.pt/dadosabertos/dataset/mobiliario-urbano-sanitarios-publicos
- URL direct/API: https://oeirasinterativa.oeiras.pt/dadosabertos/dataset/10ac0b13-706d-410b-afe4-0bd806bfe844/resource/c2c1ed27-de4d-42a6-a52e-02e9155e7da2/download/sanitarios_publicos.geojson
- Format: GeoJSON, WFS · Licență: CC BY 4.0
- Înregistrări: necontorizat (eroare HTTP 517)
- Câmpuri: neverificate
- Data din catalog: nedeclarată

### România

Căutarea în data.europa.eu nu a găsit niciun set de toalete publice românesc. Sursele deja folosite sunt în `SURSE.md`.

### Slovacia

#### Verejné WC — Mesto Prešov
- Țara: SK
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/b1ef6324-0667-42fe-b5c8-f4f597eadde5
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://data.gov.sk/dataset/verejne-wc-mesta-presov-geo-data
- URL direct/API: http://egov.presov.sk/GeoDataKatalog/verejne_wc.json
- Format: GeoJSON, KML, SHP · Licență: nedeclarată
- Înregistrări: 0 — URL-ul răspunde 404
- Câmpuri: neverificate
- Data din catalog: 2017-10-03

### Slovenia

#### Javna stranišča — Mestna občina Maribor
- Țara: SI
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/javna-stranisca-in-stranisca-za-invalide-na-obmocju-mestne-obcine-maribor
- URL direct/API: https://prostor.maribor.si/ows/public/wms?REQUEST=GetCapabilities (nedeschis)
- Format: doar WMS (imagine) · Licență: nedeclarată
- Înregistrări: necontorizat
- Câmpuri: neverificate
- Data din catalog: nedeclarată

### Spania

#### Aseos públicos operativos — Ayuntamiento de Madrid
- Țara: ES
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-datos-madrid-es-dataset-300103-0-aseos-publicos-operativos
- URL direct/API: https://datos.madrid.es/dataset/300103-0-aseos-publicos-operativos/resource/300103-3-aseos-publicos-operativos-csv/download/aseos-nov.csv
- Format: CSV, XLSX · Licență: CC BY 4.0
- Înregistrări: 130
- Câmpuri: CODIGO, DISTRITO, DIRECCION, FECHA PUESTA EN SERVICIO, LATITUD, LONGITUD
- Data din catalog: 2026-12-16

#### Aseos públicos — Ayuntamiento de Gijón
- Țara: ES
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-gijon-es-catalogo-aseos-publicos
- URL direct/API: https://opendata.gijon.es/descargar.php?id=750&tipo=kML
- Format: KML · Licență: CC BY 3.0 ES
- Înregistrări: 18
- Câmpuri: Descripcion, Latitud, longitud
- Data din catalog: 2019-04-01

#### Lavabos públics — Ayuntamiento de Barcelona
- Țara: ES
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-ajuntament-barcelona-cat-data-dataset-lavabos-publics
- URL direct/API: https://opendata-ajuntament.barcelona.cat/data/dataset/830265fe-c8c5-44b5-9aae-a80afceb02b6/resource/d4333031-e42c-4d1a-9ad6-6254359b8f37/download
- Format: CSV, JSON · Licență: CC BY 4.0
- Înregistrări: necontorizat (403, nu am ocolit)
- Câmpuri: neverificate
- Data din catalog: 2023-10-11

### Suedia

#### Toalett — Stockholms stad
- Țara: SE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-resources-stockholm-se-data-0071a8d7-afc9-4c21-bbcb-b5f48e109696
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://dataportalen.stockholm.se/dataportalen/GetMetaDataById?id=TKGataToalett
- URL direct/API: https://openstreetgs.stockholm.se/geoservice/api/wfs/?version=1.0.0&request=GetFeature&typeName=od_gis:Toalett&outputFormat=application/json
- Format: GeoJSON (WFS) · Licență: nedeclarată în fișă — de verificat
- Înregistrări: 92
- Câmpuri: Placering, Huvudman, Drift, Typ, Modell, Stadsdelsnämnder, geometrie
- Data din catalog: 2026-04-28

#### Offentliga toaletter — Malmö stad
- Țara: SE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-api-malmo-se-dataset-82b9290d-bd82-4611-ae28-161f95c71339
- URL direct/API: https://opendata-api.malmo.se/dataset/82b9290d-bd82-4611-ae28-161f95c71339/resource/247860ce-9413-405e-ab54-39892cdb0349/download/offentliga_toaletter.csv
- Format: CSV, GeoJSON, GPKG · Licență: CC0
- Înregistrări: 52
- Câmpuri: name, description, opens, closes, fee, rwc, amenities, street, geom_wkt
- Data din catalog: 2026-12-20

#### Fritidstoaletter (zone de agrement) — Umeå kommun
- Țara: SE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-opendata-umea-se-api-v2-catalog-datasets-fritidstoaletter
- Pagina editorului, declarată în fișă (nedeschisă dacă nu se spune altfel): https://opendata.umea.se/explore/dataset/fritidstoaletter/
- URL direct/API: https://opendata.umea.se/api/explore/v2.1/catalog/datasets/fritidstoaletter/exports/csv?use_labels=true
- Format: CSV · Licență: CC0
- Înregistrări: 60
- Câmpuri: Geo Point, Typ, Namn, Område, Utrustning, Tillgänglighetsanpassad
- Data din catalog: 2026-12-15

#### Offentliga toaletter — Helsingborgs stad
- Țara: SE
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/https-datakatalog-helsingborg-se-store-3-resource-400
- URL direct/API: https://oppnadata.helsingborg.se/sbf/regioner_och_stader/offentliga_toaletter/offentliga_toaletter.csv
- Format: CSV, GeoJSON, GPKG · Licență: CC BY 4.0
- Înregistrări: necontorizat (403, nu am ocolit)
- Câmpuri: neverificate
- Data din catalog: 2022-04-21

Alte fișe suedeze nedescărcate: Södertälje, Tomelilla, Skara, Skövde, Trelleborg, Gävle.

### Țările de Jos

#### Openbare toiletten — Gemeente Den Haag
- Țara: NL
- Fișă (deschisă prin API-ul catalogului): https://data.europa.eu/data/datasets/openbaretoiletten
- URL direct/API: https://den-haag-opendata.opendatasoft.com/api/explore/v2.1/catalog/datasets/openbaretoiletten/exports/json
- Format: JSON, CSV, KML, SHP · Licență: CC BY 4.0
- Înregistrări: 70
- Câmpuri: soort, adres, latitude, longitude, openbaar, rolstoel_toegankelijk, openingstijden, verschoontafel, alleen_mannen
- Data din catalog: nedeclarată

Amsterdam: nu am confirmat un set (indexul api.data.amsterdam.nl a expirat la prima încercare, iar a doua căutare nu a găsit un nume cu „toilet”/„sanitair”).
