(() => {
  const r = (n) => Math.round(n);
  const vis = (el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const sy = window.scrollY;
  const box = (el) => { const b = el.getBoundingClientRect(); return [r(b.left), r(b.top + sy), r(b.width), r(b.height)]; };
  const out = { url: location.href, vw: innerWidth, H: document.body.scrollHeight, title: document.title, texts: [], imgs: [], bgs: [], links: [], fonts: [], buttons: [], svgs: [] };
  // text blocks: leaf-ish elements with direct text
  document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span,a,li,button,label').forEach(el => {
    if (!vis(el)) return;
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
    if (!own) return;
    const s = getComputedStyle(el);
    out.texts.push({ tag: el.tagName, t: own.slice(0, 80), b: box(el), ff: s.fontFamily.split(',')[0], fs: s.fontSize, fw: s.fontWeight, fst: s.fontStyle, lh: s.lineHeight, ls: s.letterSpacing, c: s.color, ta: s.textAlign, td: s.textDecorationLine });
  });
  document.querySelectorAll('img').forEach(el => {
    if (!vis(el)) return;
    const s = getComputedStyle(el);
    out.imgs.push({ src: el.currentSrc || el.src, alt: el.alt, b: box(el), fit: s.objectFit, pos: s.objectPosition, radius: getComputedStyle(el.parentElement).borderRadius, clip: s.clipPath !== 'none' ? s.clipPath : '' });
  });
  document.querySelectorAll('wow-image,[data-testid="bgMedia"],section,[data-testid="columns"],[data-mesh-id] > div, div').forEach(el => {
    const s = getComputedStyle(el);
    const bg = s.backgroundColor;
    const bgi = s.backgroundImage;
    if (!vis(el)) return;
    const b = el.getBoundingClientRect();
    if (b.width < 100 || b.height < 30) return;
    if ((bg && bg !== 'rgba(0, 0, 0, 0)') || (bgi && bgi !== 'none') || s.borderRadius !== '0px' || s.boxShadow !== 'none' || (s.borderTopWidth !== '0px' && s.borderTopStyle !== 'none')) {
      out.bgs.push({ id: el.id, b: box(el), bg, bgi: bgi === 'none' ? '' : bgi.slice(0, 200), br: s.borderRadius, bs: s.boxShadow === 'none' ? '' : s.boxShadow, bd: s.borderTopWidth !== '0px' ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : '' });
    }
  });
  document.querySelectorAll('a[href]').forEach(a => { if (vis(a) || a.closest('nav')) out.links.push({ t: a.innerText.trim().slice(0, 50), h: a.getAttribute('href'), tg: a.target || '' }); });
  document.querySelectorAll('svg').forEach(el => { if (!vis(el)) return; const b = el.getBoundingClientRect(); if (b.width < 15) return; out.svgs.push({ b: box(el), vb: el.getAttribute('viewBox'), fill: getComputedStyle(el).fill, html: el.outerHTML.length < 3000 ? el.outerHTML : el.outerHTML.slice(0, 300) }); });
  for (const ss of document.styleSheets) { try { for (const rule of ss.cssRules) { if (rule.type === 5) out.fonts.push(rule.cssText.slice(0, 400)); } } catch (e) {} }
  out.fonts = [...new Set(out.fonts)];
  return JSON.stringify(out);
})()
