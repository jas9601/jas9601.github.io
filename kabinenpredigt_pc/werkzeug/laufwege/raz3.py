import json,glob
for p in ['EX','E3','G3','D3']:
  for r in ['.03','.9']:
    R=[x for f in glob.glob(f'/tmp/hz/ra_{p}_{r}_1000.json') for x in json.load(open(f))];n=len(R)
    if not n: continue
    m=lambda f:sum(map(f,R))/n
    print(p,r,n,'Gast S/U/N %.0f/%.0f/%.0f'%tuple(100*m(lambda x,o=o:(x['sc'][1]>x['sc'][0])-(x['sc'][1]<x['sc'][0])==o) for o in(1,0,-1)),'Tore %.2f:%.2f'%(m(lambda x:x['sc'][0]),m(lambda x:x['sc'][1])),'xG %.2f:%.2f'%(m(lambda x:x['st']['xg'][0]),m(lambda x:x['st']['xg'][1])),'Passquote %.1f/%.1f'%tuple(100*sum(x['st']['po'][i] for x in R)/sum(x['st']['pa'][i] for x in R) for i in(0,1)),'Paesse %.0f/%.0f'%tuple(m(lambda x,i=i:x['st']['pa'][i]) for i in(0,1)))
