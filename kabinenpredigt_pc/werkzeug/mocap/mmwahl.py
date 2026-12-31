"""Welche Aufnahmen braucht das Spiel wirklich? Laufwege echter Szenen gegen die ganze Datenbank, Haeufigkeit je Aufnahme"""
import numpy as np,match,pickle,collections,time
D=match.db();C=D['C'];a=np.fromfile('/tmp/mm1.bin',np.float32).reshape(-1,24);a=a[np.lexsort((a[:,1],a[:,2],a[:,0]))];rng=np.random.default_rng(1)
# nur Tempi 1.0 bis 1.3 zulassen, keine Ballaufnahmen
ra=np.array([c['ra'] for c in C])[D['cid']];D['ok']&=(ra<1.35)&~D['kick'];D['ok']&=np.array([not c['f'].startswith('mx_') for c in C])[D['cid']]
from scipy.ndimage import gaussian_filter1d as gf
Z=collections.Counter();S_=[];KEY=[(q,k) for q in range(40) for k in range(22) if k%11];rng.shuffle(KEY);t0=time.time();n=0
for q,k in KEY:
    if time.time()-t0>900: break
    b=a[(a[:,0]==q)&(a[:,2]==k)]
    if len(b)<240 or (b[:,3]<1).any(): continue
    i=rng.integers(0,len(b)-239);b=b[i:i+240];p=gf(b[:,4:6].astype(float),2,axis=0)/.93;y=gf(np.unwrap(b[:,6].astype(float)),3);S=match.suche(p,y,takt=6);n+=1
    for j,(t,c,f) in enumerate(S):
        e=S[j+1][0] if j+1<len(S) else len(p);Z[(c,f//60)]+=e-t
        if e-t>60: Z[(c,f//60+1)]+=e-t-60
    S_.append((q,k,i,S))
pickle.dump((Z,S_),open('/tmp/mmwahl.pkl','wb'));tot=sum(Z.values());L=Z.most_common();print(n,'Wege',tot,'Bilder, Bloecke',len(L));c=np.cumsum([x[1] for x in L])/tot;print([(i,round(float(c[min(i,len(c)-1)]),2)) for i in(20,50,100,150,200,300)])
F=collections.Counter()
for (c,_),v in Z.items(): F[C[c]['f']]+=v
print(F.most_common(30));print('Wechsel je Sekunde',round(sum(len(s[3]) for s in S_)/n/8,2))
