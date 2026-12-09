"""Match every Wix media image used on the captured pages against ./originals/ by visual similarity."""
import glob, json, os, re, sys, urllib.request, io
from PIL import Image, ImageOps, ImageChops, ImageStat

S = sys.argv[1]  # scratchpad dir with thumbs/
os.makedirs(f"{S}/wix", exist_ok=True)

media = {}  # id -> list of usages
for f in sorted(glob.glob('_referenz/data/*.json')):
    raw = open(f, encoding='utf-8').read()
    try:
        d = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
    except Exception:
        continue
    page = os.path.basename(f)[:-5]
    srcs = [i['src'] for i in d['imgs']] + re.findall(r'static\.wixstatic\.com/media/[^"\') ]+', raw)
    for i in d['imgs']:
        m = re.search(r'/media/([^/]+?)(?:/v1/(.*?)/([^/?]+))?$', i['src'].split('?')[0])
        if not m:
            continue
        media.setdefault(m.group(1), []).append({'page': page, 'box': i['b'], 'ops': m.group(2) or '', 'name': m.group(3) or '', 'alt': i['alt']})

def key(im):
    im = ImageOps.exif_transpose(im).convert('L').resize((24, 24))
    return im

orig = {}
for p in glob.glob(f"{S}/thumbs/*.png"):
    name = os.path.basename(p)[:-4]
    im = Image.open(p)
    orig[name] = (im.size[0] / im.size[1], key(im))

result = {}
for mid, uses in media.items():
    fn = f"{S}/wix/{mid}.png"
    if not os.path.exists(fn):
        url = f"https://static.wixstatic.com/media/{mid}/v1/fit/w_256,h_256,q_90/{mid}"
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
            Image.open(io.BytesIO(data)).convert('RGB').save(fn)
        except Exception as e:
            print('DLFAIL', mid, e)
            continue
    im = Image.open(fn)
    ar = im.size[0] / im.size[1]
    k = key(im)
    scores = []
    for name, (oar, ok) in orig.items():
        if abs(oar - ar) / ar > 0.04:
            continue
        diff = ImageStat.Stat(ImageChops.difference(k, ok)).mean[0]
        scores.append((diff, name))
    scores.sort()
    best = scores[:3]
    result[mid] = {'uses': uses, 'ar': round(ar, 3), 'best': best}
    print(mid, round(ar, 3), [(round(a, 1), b) for a, b in best], '|', sorted({u['page'] for u in uses}), uses[0]['name'][:40])
json.dump(result, open('_referenz/image-matches.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
