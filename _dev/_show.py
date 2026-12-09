import json,sys
f=sys.argv[1]; raw=open(f,encoding='utf-8').read()
d=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
print('H',d['H'],'vw',d['vw'])
for t in d['texts']: print('T',t['b'],t['tag'],repr(t['t'][:45]),t['ff'][:14],t['fs'],t['fw'],t['lh'],t['ls'],t['c'],t['ta'][:2],t['td'][:4])
for i in d['imgs']: print('I',i['b'],i['fit'],i['pos'],i['src'].split('/media/')[-1][:160])
for b in d['bgs']:
  if len(sys.argv)<3: print('B',b['b'],b['bg'],b['br'],b['bs'][:40],b['bd'],b['bgi'][:80])
for l in d['links']: print('L',repr(l['t'][:30]),l['h'][:120],l['tg'])
