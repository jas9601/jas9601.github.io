import pickle,numpy as np
from db import fu
C,X=pickle.load(open('db.pkl','rb'));o=0;R=[]
for c in C:
    n=c['n'];x=X[c['o']:c['o']+n]
    if c['ra'] not in(1.,1.15): continue
    hs=c['hs'];ys=c['ys']
    v=np.gradient(hs,axis=0)*30;sp=np.hypot(v[:,0],v[:,1])*.93;ri=np.degrees(np.angle(np.exp(1j*(np.arctan2(v[:,0],v[:,1])-ys))));yr=np.abs(np.gradient(ys))*30
    for nm,lo,hi,vl,vh in(('seitlangsam',75,105,.5,1.3),('seitschnell',75,105,1.6,3.2),('rueck',165,181,1.6,3.0)):
        m=(np.abs(ri)>lo)&(np.abs(ri)<=hi)&(sp>vl)&(sp<vh)&(yr<.8);k=0
        for i in range(n+1):
            if i<n and m[i]: k+=1
            else:
                if k>=30: s=slice(i-k,i);R.append((nm,k,c['f'],c['ra'],c['sp'],i-k,i,round(float(sp[s].mean()),2),round(float(sp[s].std()),2),round(float(ri[s].mean()))))
                k=0
for nm in('seitlangsam','seitschnell','rueck'):
    L=sorted([r for r in R if r[0]==nm],key=lambda r:-r[1]);print(nm,len(L));[print('  ',r) for r in L[:14]]
