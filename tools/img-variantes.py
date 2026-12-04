#!/usr/bin/env python3
"""Genera variantes -400.webp y -600.webp de las fotos de tienda y variantes.json.
Uso (desde cualquier carpeta): python3 tools/img-variantes.py"""
import json, os
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DIR = os.path.join(ROOT, 'assets', 'tienda', 'productos')
WEB = '/assets/tienda/productos/'
EXT = ('.webp', '.jpg', '.jpeg', '.png')
manifest = {}
for name in sorted(os.listdir(DIR)):
    base, ext = os.path.splitext(name)
    if ext.lower() not in EXT or base.endswith(('-400', '-600', '-800')):
        continue
    path = os.path.join(DIR, name)
    with Image.open(path) as im:
        w, h = im.size
        if w <= 600:
            continue
        v = {}
        for t in (400, 600, 800):
            if t == 800 and w <= 800:
                continue
            out = os.path.join(DIR, f'{base}-{t}.webp')
            if not (os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(path)):
                th = round(h * t / w)
                im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB').resize((t, th), Image.LANCZOS).save(out, 'WEBP', quality=80)
            v[str(t)] = f'{WEB}{base}-{t}.webp'
    manifest[WEB + name] = {'w': w, 'v': v}
with open(os.path.join(DIR, 'variantes.json'), 'w') as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)
    f.write('\n')
print(f'{len(manifest)} fotos con variantes')
