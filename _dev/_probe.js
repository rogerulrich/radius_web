(() => {
  const pick = (el, props) => { const s = getComputedStyle(el); const o = {}; props.forEach(p => { const v = s.getPropertyValue(p); if (v && v !== 'none' && v !== 'normal' && v !== '0px' && v !== 'auto' && v !== 'rgba(0, 0, 0, 0)') o[p] = v.slice(0, 300); }); return o; };
  const P = ['position', 'top', 'z-index', 'background-color', 'background-image', 'border', 'border-top', 'border-radius', 'box-shadow', 'mask-image', '-webkit-mask-image', 'mask-size', 'mask-position', 'clip-path', 'color', 'font-family', 'font-size', 'letter-spacing', 'padding', 'width', 'height', 'transition', 'opacity', 'filter', 'transform'];
  const out = {};
  const hdr = document.querySelector('#SITE_HEADER, header');
  if (hdr) out.header = { tag: hdr.tagName, ...pick(hdr, P), chain: [...Array(4)].reduce((a, _, i) => { let e = hdr; for (let k = 0; k < i; k++) e = e && e.firstElementChild; if (e) a.push(e.className.toString().slice(0, 60) + ' ' + getComputedStyle(e).position); return a; }, []) };
  // all elements with masks / clip / radius around images
  out.masked = [];
  document.querySelectorAll('*').forEach(el => {
    const s = getComputedStyle(el);
    const m = s.webkitMaskImage || s.maskImage;
    if ((m && m !== 'none') || (s.clipPath && s.clipPath !== 'none')) {
      const b = el.getBoundingClientRect(); out.masked.push({ tag: el.tagName, cls: el.className.toString().slice(0, 60), b: [b.left, b.top + scrollY, b.width, b.height].map(Math.round), ...pick(el, P) });
    }
  });
  // buttons / links styled as buttons
  out.buttons = [];
  document.querySelectorAll('a,button,[role=button]').forEach(el => {
    const b = el.getBoundingClientRect(); if (!b.width) return;
    const s = getComputedStyle(el);
    const inner = el.querySelector('span') || el;
    out.buttons.push({ t: el.innerText.trim().slice(0, 30), href: el.getAttribute('href'), b: [b.left, b.top + scrollY, b.width, b.height].map(Math.round), self: pick(el, P), span: pick(inner, ['color', 'font-family', 'font-size', 'letter-spacing', 'font-weight']), dataHook: el.getAttribute('data-testid') || '' });
  });
  out.svgShapes = [...document.querySelectorAll('svg')].filter(s => s.getBoundingClientRect().width > 15).map(s => s.outerHTML.slice(0, 1500));
  return JSON.stringify(out);
})()
