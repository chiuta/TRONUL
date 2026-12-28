#!/usr/bin/env python3
"""TRONUL — locuri din Overture Maps (© Overture Maps Foundation; CDLA-Permissive-2.0 / Apache-2.0 / CC0).
Utilizare: python3 tools/fetch-overture.py <director_app>   → <director_app>/overture.json
Rulează după fetch-osm: ce e deja în osm/*.json nu se dublează. Cere pachetul duckdb."""
import glob, json, math, re, sys, time, urllib.request
import duckdb

B = 'https://overturemaps-us-west-2.s3.amazonaws.com/'
CHAINS = re.compile(r"mc ?donald|kfc|burger ?king|popeyes|taco bell|subway", re.I)
KIND = {'gas_station': 'Benzinărie', 'shopping_mall': 'Mall', 'fast_food_restaurant': 'Fast-food'}
# format rând: vezi fetch-osm.mjs
INSIDE, CUSTOMERS, PRESUMED, BATH = 16, 32, 256, 512

def listing(prefix, tag):
    x = urllib.request.urlopen(B + '?list-type=2&delimiter=/&prefix=' + prefix, timeout=60).read().decode()
    return re.findall(rf'<{tag}>(.*?)</{tag}>', x)

def clean(s, n=60):
    return re.sub(r'[<>&"\'`]', '', re.sub(r'\s+', ' ', s or '')).strip()[:n]

def classify(cat, name, brand, conf):
    """(nume afișat, steaguri) sau None dacă locul nu e destul de sigur."""
    name, brand = clean(name), clean(brand)
    if cat == 'public_restroom':
        ok = conf >= 0.5 and re.search(r'toalet|\bwc\b', name, re.I) and not re.search(r'[iî]nchirier', name, re.I)
        return (name, 0) if ok else None
    if cat == 'public_bath_house':
        return (name, BATH) if conf >= 0.7 else None
    if cat not in KIND or conf < 0.75:
        return None
    if cat == 'fast_food_restaurant' and not CHAINS.search(f'{brand} {name}'):
        return None
    kind, label = KIND[cat], brand or name
    return (clean(f'{kind} · {label}') if label else kind, INSIDE | CUSTOMERS | PRESUMED)

def dedupe(rows, known, metres=80):
    """Scoate rândurile aflate la mai puțin de `metres` de un loc deja cunoscut sau deja păstrat."""
    grid, out, step = {}, [], 0.002
    def cell(la, lo): return int(la // step), int(lo // step)
    def near(la, lo):
        y, x = cell(la, lo)
        return any(math.hypot((b - lo) * 0.7, a - la) * 111200 < metres
                   for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b in grid.get((y + i, x + j), []))
    def add(la, lo): grid.setdefault(cell(la, lo), []).append((la, lo))
    for r in known: add(r[0], r[1])
    for r in rows:
        if not near(r[0], r[1]):
            out.append(r); add(r[0], r[1])
    return out

def main(app):
    rel = sorted(p.split('/')[-2] for p in listing('release/', 'Prefix') if p.count('/') == 2)[-1]
    files = [B + k.replace('=', '%3D') for k in listing(f'release/{rel}/theme=places/type=place/', 'Key')]
    c = duckdb.connect(); c.execute('install httpfs; load httpfs')
    q = f"""select id, bbox.ymin, bbox.xmin, names."primary", brand.names."primary", taxonomy."primary", confidence
      from read_parquet({files!r})
      where bbox.xmin between 20.2 and 29.8 and bbox.ymin between 43.5 and 48.4 and addresses[1].country = 'RO'
        and coalesce(operating_status, 'open') = 'open'
        and taxonomy."primary" in ('gas_station','shopping_mall','fast_food_restaurant','public_restroom','public_bath_house')
      order by confidence desc, id"""
    rows = []
    for i, lat, lon, name, brand, cat, conf in c.execute(q).fetchall():
        k = classify(cat, name, brand, conf or 0)
        if k:
            rows.append([round(lat, 6), round(lon, 6), 'sov_' + i.replace('-', '')[:32], k[0], -1, -1, k[1], '', '', clean(brand, 40)])
    known = []
    for f in glob.glob(f'{app}/osm/??.json'):
        known += json.load(open(f, encoding='utf8'))['p']
    rows = dedupe(rows, known)
    if len(rows) < 100:
        sys.exit(f'răspuns incomplet: {len(rows)} rânduri')
    json.dump({'at': int(time.time() * 1000), 'release': rel, 'source': '© Overture Maps Foundation', 'p': rows},
              open(f'{app}/overture.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(f'Overture {rel}: {len(rows)} locuri noi (față de {len(known)} din OpenStreetMap)')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'public')
