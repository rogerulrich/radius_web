(async()=>{const S=[["Ihre Ernährungsberatung in Wauwil und Menziken",49,400],["Eine Anpassung der Ernährung kann in verschiedenen Krankheitssituationen",32,700],["Melinda Wessner & Jolanda Arnold",50,400],["Die passende Ernährung für sich zu finden ist gar nicht mal so einfach!",26,700],["RADIUS Praxis für Ernährung Glasiweg 3a 6242 Wauwil",16,400]];
const c=document.createElement('canvas').getContext('2d');const fams=window.__FAMS||['helvetica-w01-light'];const out={};
for(const f of fams){out[f]=S.map(([s,px,w])=>{c.font=`${w} ${px}px "${f}"`;return Math.round(c.measureText(s).width)})}
return JSON.stringify(out)})()
