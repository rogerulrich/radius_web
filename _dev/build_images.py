"""Erzeugt Web-Bilder (WebP + JPG/PNG-Fallback) aus ./originals bzw. ./_dev/wix-downloads.

Aufruf:  python _dev/build_images.py
Jeder Eintrag in IMAGES: name -> (quelle, crop(x,y,w,h)|None, max. Anzeigebreite in CSS-px)
Erzeugt Breiten 1x/2x (max. 2000px) und gibt die Bildmasse für width/height aus.
"""
import json, os, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'img')
os.makedirs(OUT, exist_ok=True)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from images_manifest import IMAGES  # noqa: E402

MAXW = 2000
manifest = {}
for name, spec in IMAGES.items():
    src, crop, disp = spec['src'], spec.get('crop'), spec['w']
    path = os.path.join(ROOT, src)
    im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    alpha = im.mode in ('RGBA', 'LA', 'P') and spec.get('alpha', src.lower().endswith('.png'))
    im = im.convert('RGBA' if alpha else 'RGB')
    if crop:
        x, y, w, h = crop
        im = im.crop((x, y, x + w, y + h))
    W, H = im.size
    widths = sorted({min(W, MAXW, int(disp * f)) for f in (1, 2)} | ({min(W, MAXW, 800)} if disp > 800 else set()))
    widths = [w for w in widths if w >= 16]
    files = []
    for w in widths:
        h = round(H * w / W)
        r = im.resize((w, h), Image.LANCZOS) if w != W else im
        base = os.path.join(OUT, f'{name}-{w}')
        r.save(base + '.webp', 'WEBP', quality=spec.get('q', 80), method=6)
        if alpha:
            r.save(base + '.png', 'PNG', optimize=True)
        else:
            r.save(base + '.jpg', 'JPEG', quality=spec.get('q', 82), optimize=True, progressive=True)
        files.append(w)
    manifest[name] = {'widths': files, 'ratio': [W, H], 'ext': 'png' if alpha else 'jpg', 'src': src}
    print(f'{name:28s} {W}x{H} -> {files}')

json.dump(manifest, open(os.path.join(ROOT, '_dev', 'images.json'), 'w'), indent=1)
