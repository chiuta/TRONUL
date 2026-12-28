[**English**](README.md) · [Română](README.ro.md)

# TRONUL — where is the nearest toilet? 🚽👑

**Version: 1.0.0 · Last updated: 28 December 2026**

> *Everyone deserves a throne.* ("Tron" is Romanian for throne — and, with a smile, for the seat we are all equal on.)

TRONUL is a community app that shows the **public toilets** around you — **free and paid**, wheelchair
accessible, with changing tables, open right now — and takes you to the nearest one with a single
button: **EMERGENCY**. It starts in **Bucharest** and covers Romania county by county and, since 1.6.0, the whole EEA and Switzerland. It is the
sister of [LIBER](https://liber.fediverse.ro) (free parking spots), built on the same philosophy: no
accounts, no ads, no tracking.

App: **https://tronul.fediverse.ro/app/** · Landing page: **https://tronul.fediverse.ro**

It is made of parts that also work on their own:

- **`public/index.html`** — a single-file progressive web app (PWA): map, filters (free / paid / open
  now / accessible / changing table / public only / 24-7), the **EMERGENCY** button, a detail sheet per
  toilet with navigation (Google Maps, Waze, Apple Maps, `geo:`), anonymous reports, "Add a throne",
  26 languages, accessibility panel, light/dark theme,
  auto-update, offline operation.
- **`public/nostr.js`** — **serverless** report transport: public Nostr relays, fresh key per report,
  proof of work, 6-hour expiry (NIP-01/13/40, BIP-340 Schnorr, zero dependencies).
- **`tools/fetch-osm.mjs`** — daily download from **OpenStreetMap** of public toilets (`amenity=toilets`)
  and venues with a toilet (`toilets=yes`: malls, fuel stations, train stations, libraries, cafés…),
  one file per county or foreign region, with the nearest street name for unnamed ones.
- **`tools/fetch-surse.mjs`** — **official public sources** beyond OSM: the Sector 1 city hall API ("Aproape", daily) + a curated list from city halls and press (Bucharest/PMB, Metrorex, Cluj-Napoca, Timișoara, Brașov, Iași), each row with its source — see `docs/SURSE.md`. On the map: golden ring, "Official source" badge.
- **`tools/aggregate.mjs`** — the "collective memory": hourly aggregation of relay reports into
  `reports.json` (latest status, cleanliness score in crowns 👑, user-added toilets once confirmed).
- **`server/server.js`** — an **optional** Node.js ≥ 24 server with **zero dependencies**: reports,
  live SSE stream, per-toilet history, duplicate suppression, rate limiting, demo mode.

Licence: **Apache-2.0**. Author: **Alexio**. Trade-free.

---

## The problem

When you need a toilet, you need it **now**. Map apps show you cafés, not toilets; dedicated apps want
an account, are full of ads, or hold data years out of date; the city hall has a PDF. Nobody tells you
whether it is **free or paid**, **open right now**, **reachable with a wheelchair or a pram**, or whether
the last visitor found it **without paper**.

TRONUL answers one question, in three seconds, asking nothing of you: *where is the nearest throne and
what is it like?*

## How it works

1. **Base data.** Daily, GitHub Actions queries OpenStreetMap county by county (Bucharest and Ilfov
   first) and publishes `app/osm/<COUNTY>.json`. Each row:
   `[lat, lon, id, name, fee, wheelchair, flags, hours, charge, operator]`
   (fee: 1 paid / 0 free / −1 unknown; flags: changing table, unisex, men, women, inside a venue,
   customers only, indoor, 24/7). Unnamed toilets get the nearest street: "Toaletă · Strada Academiei".
2. **Open now.** OSM `opening_hours` are interpreted client-side for the common formats
   (`Mo-Fr 08:00-20:00; Sa 09:00-14:00`, `24/7`); otherwise shown verbatim.
3. **EMERGENCY.** Your position (which never leaves the phone) → the nearest toilet that is not closed
   now and not reported gone → distance, walking minutes, a golden line on the map, navigation buttons.
   Also a home-screen shortcut (`app/?urgent=1`).
4. **Reports.** Seven buttons: *clean & working*, *dirty*, *no paper/soap*, *queue*, *closed/broken*,
   *gone*, *now paid / now free*. Reports go out anonymously over public Nostr relays (after your consent
   on the first report) **or** to a TRONUL server if you configured one. The displayed status is the
   **latest report** (marked LIVE under 6 h); the **cleanliness score** 👑 comes from all reports, older
   ones weighing less (half-life 14 days).
5. **Add a throne.** Drop 🚽 exactly where it is, choose free/paid, optionally a name. It appears for
   everyone once **another person confirms**; until then only you see it, as "pending". Added toilets are
   published in `reports.json` so they can be carried into OpenStreetMap.
6. **Serverless.** Everything above runs on GitHub Pages: static files + Nostr relays + GitHub Actions.
   The Node server is a bonus for instant reports (SSE) or a self-hosted instance.

## Privacy

- **No accounts, no e-mail, no phone number, no tracking cookies.**
- **Your position never leaves the phone.** A report holds only the toilet id and the status. An added
  toilet holds the *toilet's* position, not yours.
- On relays: **a fresh key for every report**, so reports from the same phone cannot be linked.
- On the server: a random locally generated id, of which the server keeps only a truncated hash for
  duplicate suppression. IPs are used for rate limiting in memory and never written to disk.
- Map tiles come from openstreetmap.org; routes open in the navigation app you choose.

## Quick start

```bash
git clone https://github.com/chiuta/TRONUL.git && cd TRONUL
npm test              # tests (Node ≥ 24)
npm run demo          # http://localhost:8787 with 6 fictional toilets in central Bucharest
npm run fetch-osm     # real toilets from OpenStreetMap → public/osm/ (takes a few minutes)
npm start             # normal server; data in data/tronul-data.json
```

Without a server: just open `public/index.html` (OSM data must be in `public/osm/`).

Docker: `docker compose up -d` (or `TRONUL_DEMO=1 docker compose up`). systemd/nginx/YunoHost: `deploy/`.

## Layout

```
public/            the app (index.html, nostr.js, sw.js, manifest, icons, osm/, reports.json)
server/server.js   optional zero-dependency server
tools/             fetch-osm.mjs (OSM per county) · aggregate.mjs (Nostr reports → reports.json)
site/              landing page (root of tronul.fediverse.ro)
test/              node:test suites
docs/API.md        server API and data formats
deploy/            systemd, nginx, YunoHost
.github/workflows  CI, Docker, GitHub Pages, daily OSM data, hourly reports
```

## Coverage

All 41 counties + Bucharest, in the order B, IF, PH, CL, AG, GR, DB, IL, TR, BZ, then the rest. Each daily
run refreshes counties older than 20 h within a 14-minute budget; the rest wait for the next run, and
already-published files are reused.

## Contributing

The best contribution is **in OpenStreetMap**: add `amenity=toilets` with `fee`, `charge`, `wheelchair`,
`opening_hours`, `changing_table` — TRONUL picks them up the next day. For code: open an issue or a PR;
the style is "one file, zero dependencies, everything explained in comments".

## Thanks

To OpenStreetMap contributors, the Leaflet authors, the operators of public Nostr relays, and everyone
who leaves a word for the next person.

## Trust and moderation (1.5)

A user-added toilet needs 3 votes over at least 2 days; "gone" reports only warn, and hiding is a moderator decision (`surse/moderare.json`). Presumed points are hidden within 300 m of a confirmed one. Sources are labelled operator/city hall, press or unverified. Data layers include Overture Maps. Behind a proxy set `TRONUL_TRUST_PROXY=1`.
