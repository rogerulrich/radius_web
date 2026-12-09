import json,sys
f=sys.argv[1]; raw=open(f,encoding='utf-8').read()
d=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
off=int(sys.argv[2]) if len(sys.argv)>2 else 0
print('H',d['H'])
items=[]
for t in d['texts']:
    b=t['b']; items.append((b[1],'T',f"{b[0]-off},{b[1]},{b[2]},{b[3]} {t['ff'][:10]} {t['fs']}/{t['lh']} w{t['fw']} ls{t['ls']} {t['c']} {t['ta'][:2]} {t['td'][:4]} | {t['t'][:60]}"))
for i in d['imgs']:
    b=i['b']; items.append((b[1],'I',f"{b[0]-off},{b[1]},{b[2]},{b[3]} {i['fit']} {i['pos']} {i['src'].split('/media/')[-1][:150]}"))
for b in d['bgs']:
    x=b['b']
    if x[2]>=150: items.append((x[1],'B',f"{x[0]-off},{x[1]},{x[2]},{x[3]} {b['bg']} r{b['br']} {b['bd']} {b['bs'][:30]}"))
for y,k,s in sorted(items,key=lambda z:(z[0],z[1])):
    if y<190 and k!='I': continue
    print(k,s)
for l in d['links']:
    if 'radius-ernaehrung.ch/' in l['h'] and l['h'].rstrip('/').split('/')[-1] in ('team-1','about-6','services-4','team-3','contact-5','kopie-von-standort-wauwil','about-5','kopie-von-zuweisende','general-5','kopie-von-impressum',''): continue
    print('L',repr(l['t'][:40]),l['h'][:140],l['tg'])
