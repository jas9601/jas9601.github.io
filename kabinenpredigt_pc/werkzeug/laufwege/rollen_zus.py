import json,sys,numpy as np
D=[d for f in sys.argv[2:] for d in json.load(open(f))];KE=['H','B','Hg','Box','Pa','KP','Sch','Dr','Zk']
for g in sys.argv[1].split(','):
    E=[d for d in D if d['g']==g];R={}
    for d in E:R.setdefault(d['r'],[]).append(d)
    F=[]
    for x in KE:
        m0=np.mean([d[x] for d in E]);b=sum(len(r)*(np.mean([d[x] for d in r])-m0)**2 for r in R.values());w=sum(((np.array([d[x] for d in r])-np.mean([d[x] for d in r]))**2).sum() for r in R.values());F.append('%s %.1f'%(x,(b/(len(R)-1))/(w/(len(E)-len(R)))))
    print(g,len(E),'F:',' '.join(F))
    for k,r in sorted(R.items()):print('  %-5s %2d '%(k,len(r))+' '.join('%s %5.1f'%(x,np.mean([d[x] for d in r])) for x in KE))
