# TRONUL pe YunoHost (note)

Cea mai simplă cale: aplicația e statică, deci merge perfect ca **„Custom Webapp”** (my_webapp) —
copiază conținutul lui `public/` (plus `osm/*.json` și `reports.json` generate de `tools/`) în directorul webapp-ului.

Pentru rapoarte live prin server propriu: instalează Node ≥ 24 (`ynh_install_nodejs`), rulează `server/server.js`
ca serviciu systemd (vezi `tronul.service`) și pune în nginx-ul YunoHost blocul pentru `/api/stream` din `nginx.conf`
(`proxy_buffering off`). În aplicație, la Setări → „Server propriu”, pune adresa.
