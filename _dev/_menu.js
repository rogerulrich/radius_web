(() => {
  // Styles des geöffneten Wix-Menüs auslesen
  const out = { items: [], containers: [] };
  const links = [...document.querySelectorAll('a')].filter(a => /team-1|about-6|services-4/.test(a.href) && a.getBoundingClientRect().width > 0);
  const nav = links.length ? links[0].closest('nav') || links[0].parentElement.parentElement : null;
  document.querySelectorAll('nav a, [data-testid*="menu"] a').forEach(a => {
    const b = a.getBoundingClientRect(); if (!b.width) return;
    const s = getComputedStyle(a); const sp = a.querySelector('span, p, div') || a;
    const ss = getComputedStyle(sp);
    out.items.push({ t: a.innerText.trim(), b: [b.left, b.top, b.width, b.height].map(Math.round), color: ss.color, ff: ss.fontFamily.split(',')[0], fs: ss.fontSize, ls: ss.letterSpacing, lh: ss.lineHeight, fw: ss.fontWeight, ta: ss.textAlign, bg: s.backgroundColor, aria: a.getAttribute('aria-current') });
  });
  let el = nav;
  for (let i = 0; el && i < 8; i++, el = el.parentElement) {
    const s = getComputedStyle(el); const b = el.getBoundingClientRect();
    out.containers.push({ tag: el.tagName, id: el.id, b: [b.left, b.top, b.width, b.height].map(Math.round), bg: s.backgroundColor, pos: s.position, op: s.opacity, tr: s.transition.slice(0, 120) });
  }
  // alle Vollbild-Elemente mit Hintergrund
  out.overlays = [...document.querySelectorAll('div')].filter(d => { const b = d.getBoundingClientRect(); const s = getComputedStyle(d); return b.width >= innerWidth - 1 && b.height >= innerHeight - 1 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && (s.position === 'fixed' || s.position === 'absolute'); }).map(d => ({ id: d.id, cls: d.className.toString().slice(0, 50), bg: getComputedStyle(d).backgroundColor, op: getComputedStyle(d).opacity }));
  out.close = [...document.querySelectorAll('button, [role=button], [aria-label]')].filter(b => /close|schlie/i.test((b.getAttribute('aria-label') || '') + b.innerText) && b.getBoundingClientRect().width > 0).map(b => { const r = b.getBoundingClientRect(); return { label: b.getAttribute('aria-label'), b: [r.left, r.top, r.width, r.height].map(Math.round), color: getComputedStyle(b).color, svg: (b.querySelector('svg') || {}).outerHTML?.slice(0, 600) }; });
  return JSON.stringify(out);
})()
