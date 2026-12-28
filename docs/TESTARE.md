# Testare pe teren și pe telefon

## Teren (București)
`TEST-TEREN.csv`: 25 puncte confirmate și 25 presupuse, alese aleator din datele publicate la 28 decembrie 2026.
La fiecare: există toaleta, se poate folosi fără consumație, taxa, programul, accesul cu scaun rulant.
Publicați rata de succes separat pentru „confirmat” și „presupus”.

## Telefon (Android și iOS)
- [ ] instalare pe ecranul principal
- [ ] pornire fără internet, după o primă vizită
- [ ] butonul urgent, cu locația permisă și refuzată
- [ ] diferența dintre punctele presupuse și confirmate, în soare
- [ ] TalkBack / VoiceOver: filtre, fișa unei toalete, raportare

## Cereri 544/2001
Modelul este în `CERERE-544.md`; trimiterea o face o persoană, în nume propriu.

## Înapoi în OpenStreetMap
`node tools/export-osm-review.mjs > verificare.csv`, apoi fiecare rând se verifică pe teren și se editează manual.
