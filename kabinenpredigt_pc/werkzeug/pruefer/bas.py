import json,glob,collections as C,sys
R=[]
for f in glob.glob('/tmp/co_%s*.json'%(sys.argv[1] if len(sys.argv)>1 else '')): R+=json.load(open(f))
n=len(R);print('Spiele',n);S=C.Counter();tm=C.Counter();ns=0
for r in R:
    for t in r['pl']:
        for p in t:
            if p[2] is not None: S[p[0]]+=1;ns+=1
            if p[1]: tm[int((p[1])//60//15)*15]+=1
print('Wechsel je Spiel %.1f'%(ns/n),{k:round(100*v/ns) for k,v in S.most_common()},'Minute',sorted(tm.items()))
T=C.Counter();Sh=C.Counter();E=C.Counter()
for r in R:
    for e in r['ev']:
        m=min(89,(e[3])//60 if e[2]==2 else min(44,e[3]//60)) ;q=m//15*15;Sh[q]+=1
        if e[0]=='goal': T[q]+=1
    for k,v in r['et'].items(): E[k]+=v
g=sum(T.values());print('Tore je Viertelstunde %',[(q,round(100*T[q]/g)) for q in range(0,90,15)],'Schuesse',[(q,round(100*Sh[q]/sum(Sh.values()))) for q in range(0,90,15)])
print({k:round(v/n,2) for k,v in E.most_common()})
print({k:round(sum(sum(r['st'][k]) for r in R)/n,2) for k in ('sh','sot','xg','ec','fo','off','pa','tk')})
f=[r['F'][-1][1] for r in R];print('Kraft am Ende',round(sum(sum(x) for x in f)/2/n,1));h=sum(1 for r in R if r['sc'][0]>r['sc'][1]);d=sum(1 for r in R if r['sc'][0]==r['sc'][1]);print('Heim/X/Aus',round(h/n*100),round(d/n*100),round((n-h-d)/n*100))
