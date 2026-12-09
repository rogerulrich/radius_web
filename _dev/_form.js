(() => {
  const out = [];
  const f = document.querySelector('form');
  if (!f) return 'noform';
  f.scrollIntoView();
  const r0 = window.scrollY;
  f.querySelectorAll('input,textarea,select,label,button,legend,[role=radiogroup],[role=group],span,p,div[data-testid]').forEach(e => {
    const b = e.getBoundingClientRect(); if (!b.width) return;
    const cs = getComputedStyle(e);
    const t = (e.tagName==='INPUT'||e.tagName==='TEXTAREA'||e.tagName==='SELECT') ? `[${e.type||''} name=${e.name} ph=${e.placeholder||''} val=${e.value||''} req=${e.required}]` : (e.children.length ? '' : (e.textContent||'').trim().slice(0,60));
    if (!t && !['INPUT','BUTTON','TEXTAREA','SELECT'].includes(e.tagName)) return;
    out.push(`${e.tagName} ${Math.round(b.x)},${Math.round(b.y+window.scrollY)},${Math.round(b.width)},${Math.round(b.height)} ${cs.fontFamily.slice(0,20)} ${cs.fontSize} c=${cs.color} bg=${cs.backgroundColor} bd=${cs.borderTopWidth} ${cs.borderTopColor} ${cs.borderBottomWidth} ${cs.borderBottomColor} rad=${cs.borderRadius} | ${t}`);
  });
  return out.join('\n');
})()
