"""Baut die statischen HTML-Seiten aus _dev/pages/*.html + gemeinsamem Header/Footer.

Jede Quelldatei beginnt mit einem Kopfblock:
    <!--
    title: Seitentitel
    description: Meta-Beschreibung
    nav: Menüpunkt, der als aktuell markiert wird (optional)
    out: Zieldatei (optional, Standard = gleicher Name)
    noindex: true (optional)
    -->
Aufruf: python _dev/build.py
"""
import glob, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.radius-ernaehrung.ch'
IMG = json.load(open(os.path.join(ROOT, '_dev', 'images.json')))

NAV = [
    ('Home', 'index.html'), ('Über uns', 'ueber-uns.html'), ('Zuweisende', 'zuweisende.html'),
    ('Angebot', 'angebot.html'), ('RADIUS Care', 'radius-care.html'), ('Standort Wauwil', 'standort-wauwil.html'),
    ('Standort Menziken', 'standort-menziken.html'), ('Webinare', 'webinare.html'),
    ('Partnerschaften', 'partnerschaften.html'), ('Impressum', 'impressum.html'),
    ('Datenschutzbestimmungen', 'datenschutz.html'),
]


def picture(name, alt, sizes='100vw', cls='', lazy=True, attrs=''):
    """<picture> mit WebP + JPG/PNG-Fallback, srcset, width/height."""
    m = IMG[name]
    w0, h0 = m['ratio']
    ws = m['widths']
    ext = m['ext']
    big = ws[-1]
    h = round(h0 * big / w0)
    webp = ', '.join(f'assets/img/{name}-{w}.webp {w}w' for w in ws)
    fall = ', '.join(f'assets/img/{name}-{w}.{ext} {w}w' for w in ws)
    load = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    c = f' class="{cls}"' if cls else ''
    return (f'<picture><source type="image/webp" srcset="{webp}" sizes="{sizes}">'
            f'<img src="assets/img/{name}-{ws[0]}.{ext}" srcset="{fall}" sizes="{sizes}" '
            f'width="{big}" height="{h}" alt="{html.escape(alt)}"{c}{load}{attrs}></picture>')


def picture_ad(desk, mob, alt, sizes_d='100vw', sizes_m='100vw', lazy=True):
    """<picture> mit eigenem Bildausschnitt für Handy (< 640 px)."""
    md, mm = IMG[desk], IMG[mob]
    def ss(name, m, ext):
        return ', '.join(f'assets/img/{name}-{w}.{ext} {w}w' for w in m['widths'])
    big = md['widths'][-1]
    h = round(md['ratio'][1] * big / md['ratio'][0])
    q = '(max-width: 639.98px)'
    load = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    return (f'<picture>'
            f'<source media="{q}" type="image/webp" srcset="{ss(mob, mm, "webp")}" sizes="{sizes_m}">'
            f'<source media="{q}" srcset="{ss(mob, mm, mm["ext"])}" sizes="{sizes_m}">'
            f'<source type="image/webp" srcset="{ss(desk, md, "webp")}" sizes="{sizes_d}">'
            f'<img src="assets/img/{desk}-{md["widths"][0]}.{md["ext"]}" srcset="{ss(desk, md, md["ext"])}" sizes="{sizes_d}" '
            f'width="{big}" height="{h}" alt="{html.escape(alt)}"{load}></picture>')


def expand(body):
    # {{imgad desktop|mobil|alt|sizes_desktop|sizes_mobil|eager}}
    def rep_ad(mo):
        p = mo.group(1).split('|') + [''] * 6
        return picture_ad(p[0], p[1], p[2], p[3] or '100vw', p[4] or '100vw', p[5] != 'eager')
    body = re.sub(r'\{\{imgad ([^}]+)\}\}', rep_ad, body)
    # {{img name|alt|sizes|class|eager}}
    def rep(mo):
        parts = mo.group(1).split('|')
        name, alt = parts[0], parts[1] if len(parts) > 1 else ''
        sizes = parts[2] if len(parts) > 2 and parts[2] else '100vw'
        cls = parts[3] if len(parts) > 3 else ''
        lazy = not (len(parts) > 4 and parts[4] == 'eager')
        return picture(name, alt, sizes, cls, lazy)
    return re.sub(r'\{\{img ([^}]+)\}\}', rep, body)


HEADER = '''<a class="skip-link" href="#inhalt">Weiter zum Hauptinhalt</a>
<header class="site-header">
  <div class="raster">
    <a class="logo" href="index.html" aria-label="RADIUS Praxis für Ernährung – zur Startseite">
      <picture><source type="image/webp" srcset="assets/img/logo-radius-313.webp 313w, assets/img/logo-radius-626.webp 626w" sizes="(max-width: 639px) 56vw, 313px"><img src="assets/img/logo-radius-313.png" srcset="assets/img/logo-radius-313.png 313w, assets/img/logo-radius-626.png 626w" sizes="(max-width: 639px) 56vw, 313px" width="313" height="162" alt="RADIUS Praxis für Ernährung" fetchpriority="high"></picture>
    </a>
    <button class="menu-toggle" type="button" aria-label="Menü öffnen" aria-expanded="false" aria-controls="menu">
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><path d="M180 138.25V151H20v-12.75h160z"/><path d="M180 49v12.75H20V49h160z"/><path d="M180 93.625v12.75H20v-12.75h160z"/></svg>
    </button>
  </div>
</header>
<div class="menu-overlay" hidden></div>
<nav class="menu" id="menu" aria-label="Hauptmenü" hidden>
  <button class="menu-close" type="button" aria-label="Menü schliessen">
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false"><path d="M166.333 38.892 160.442 33 99.667 93.775 38.892 33 33 38.892l60.775 60.775L33 160.442l5.892 5.891 60.775-60.775 60.775 60.775 5.891-5.891-60.775-60.775 60.775-60.775Z" fill-rule="evenodd"/></svg>
  </button>
  <ul>
{items}
  </ul>
</nav>'''

FOOTER = '''<footer class="site-footer">
  <div class="raster">
    <address>
      <span>RADIUS Praxis für Ernährung</span>
      <span>Glasiweg 3a</span>
      <span>6242 Wauwil</span>
      <span><a href="mailto:radius@hin.ch">radius@hin.ch</a></span>
      <span><a href="tel:+41419805555">041 980 55 55</a></span>
    </address>
    <address>
      <span>RADIUS Praxis für Ernährung</span>
      <span>Spitalstrasse 1</span>
      <span>5737 Menziken</span>
      <span><a href="mailto:radius@hin.ch">radius@hin.ch</a></span>
      <span><a href="tel:+41627653131">062 765 31 31</a></span>
    </address>
    <p class="footer-links"><a href="impressum.html">Impressum</a></p>
  </div>
</footer>'''

HEAD = '''<!DOCTYPE html>
<html lang="de-CH">
<head>
<meta charset="utf-8">{base}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{description}">{robots}
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_CH">
<meta property="og:site_name" content="Radius Ernährung">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{site}/assets/img/og-image.jpg">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="assets/img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="#A2B9AF">
<link rel="preload" href="assets/fonts/geist-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css?v={ver}">
<script src="assets/js/main.js?v={ver}" defer></script>
</head>
<body class="{bodyclass}">
'''


def build():
    ver = str(int(max(os.path.getmtime(os.path.join(ROOT, p)) for p in ('assets/css/style.css', 'assets/js/main.js'))))[-6:]
    outs = []
    for src in sorted(glob.glob(os.path.join(ROOT, '_dev', 'pages', '*.html'))):
        raw = open(src, encoding='utf-8').read()
        mo = re.match(r'\s*<!--(.*?)-->\s*', raw, re.S)
        meta = dict(re.findall(r'^\s*(\w+):\s*(.*?)\s*$', mo.group(1), re.M)) if mo else {}
        body = raw[mo.end():] if mo else raw
        out = meta.get('out', os.path.basename(src))
        items = '\n'.join(
            f'    <li><a href="{href}"' + (' aria-current="page"' if label == meta.get('nav') else '') + f'>{label}</a></li>'
            for label, href in NAV)
        canonical = SITE + '/' + ('' if out == 'index.html' else out)
        page = HEAD.format(
            title=html.escape(meta.get('title', 'Radius Ernährung'), quote=True),
            description=html.escape(meta.get('description', ''), quote=True),
            robots='\n<meta name="robots" content="noindex, follow">' if meta.get('noindex') == 'true' else '',
            base='\n<base href="/">' if meta.get('base') == 'root' else '',
            canonical=canonical, site=SITE, ver=ver, bodyclass=meta.get('bodyclass', ''),
        )
        page += HEADER.format(items=items) + '\n<main id="inhalt">\n' + expand(body).strip() + '\n</main>\n' + FOOTER + '\n</body>\n</html>\n'
        open(os.path.join(ROOT, out), 'w', encoding='utf-8', newline='\n').write(page)
        outs.append((out, meta.get('noindex') == 'true'))
        print('gebaut:', out)
    return outs


def seo(outs):
    import datetime
    heute = datetime.date.today().isoformat()
    NL = '\n'
    urls = ''.join(
        f'  <url><loc>{SITE}/{"" if o == "index.html" else o}</loc><lastmod>{heute}</lastmod></url>' + NL
        for o, noindex in outs if not noindex and o != '404.html')
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline=NL).write(
        '<?xml version="1.0" encoding="UTF-8"?>' + NL + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + NL + urls + '</urlset>' + NL)
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8', newline=NL).write(
        'User-agent: *' + NL + 'Disallow: /assets/php/' + NL + NL + 'Sitemap: ' + SITE + '/sitemap.xml' + NL)
    print('gebaut: sitemap.xml, robots.txt')


if __name__ == '__main__':
    seo(build())
