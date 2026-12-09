"""Nebeneinander-Vergleich Original (links) vs. neu (rechts).
Aufruf: python _dev/compare.py <original.png> <neu.png> <ausgabe.png> [breite] [crop_y0 crop_y1 in Seiten-px (Original-Skala)]
"""
import sys
from PIL import Image, ImageDraw

a = Image.open(sys.argv[1]).convert('RGB')
b = Image.open(sys.argv[2]).convert('RGB')
W = int(sys.argv[4]) if len(sys.argv) > 4 else 600


def norm(im):
    return im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)


a, b = norm(a), norm(b)
if len(sys.argv) > 6:
    y0, y1 = float(sys.argv[5]), float(sys.argv[6])
    a = a.crop((0, int(y0 * a.height), W, int(y1 * a.height)))
    b = b.crop((0, int(y0 * b.height), W, int(y1 * b.height)))
H = max(a.height, b.height)
out = Image.new('RGB', (W * 2 + 20, H + 30), 'white')
out.paste(a, (0, 30)); out.paste(b, (W + 20, 30))
d = ImageDraw.Draw(out)
d.text((5, 8), 'ORIGINAL (Wix)  h=%d' % a.height, fill='red')
d.text((W + 25, 8), 'NEU  h=%d' % b.height, fill='green')
out.save(sys.argv[3])
