# Echte Spiele (Metrica 1 und 2): Fussschuesse aus dem Strafraum, Zaehlweise wie drei.js
import pandas as pd,numpy as np,io,contextlib
src=open('metr.py').read().split("Z=['0-17'")[0];exec(src)
def inD(u,v,a,e):
    t=(e-v)/(105-v);return .02<t<1 and u+(30.3-u)*t-.4<a<u+(37.7-u)*t+.4
R0=[]
for g in(1,2):
    per,fr,H,_=lade(g,'Home');_,_,W,_=lade(g,'Away');ev=pd.read_csv(R%(g,g,'RawEventsData'));ev.columns=['Team','Type','Subtype','Per','F0','T0','F1','T1','Von','Zu','X0','Y0','X1','Y1'];ix={f:i for i,f in enumerate(fr)}
    for r in ev[ev.Type=='SHOT'].itertuples():
        st=str(r.Subtype)
        if 'HEAD' in st: continue
        sx,sy=r.X0*105,r.Y0*68;De=W if r.Team=='Home' else H;rt=1 if sx>52.5 else -1;v=sx if rt>0 else 105-sx;u=sy if rt>0 else 68-sy
        # Elfmeter/Freistoss: Ereignis direkt davor SET PIECE
        pv=ev[(ev.index<r.Index)].tail(1);sp=len(pv) and pv.iloc[0].Type=='SET PIECE' and ('PENALTY' in str(pv.iloc[0].Subtype) or 'FREE' in str(pv.iloc[0].Subtype))
        if np.hypot(u-34,105-v)>16 or sp: continue
        i=ix[int(r.F0)];Z=[]
        for k,p in De.items():
            q=p[i]
            if np.isnan(q[0]):continue
            e,a=(q[0],q[1]) if rt>0 else (105-q[0],68-q[1]);Z.append((a,e))
        tw=max(Z,key=lambda q:q[1]);F=[q for q in Z if q is not tw]
        R0.append(dict(g=g,min=round(r.T0/60),st=st,v=round(v,1),u=round(u,1),D=sum(inD(u,v,*q) for q in F),tor=sum(q[1]>v for q in F),nah=sum(np.hypot(q[0]-u,q[1]-v)<5 for q in F),n2=sum(np.hypot(q[0]-u,q[1]-v)<2 for q in F),box=sum(q[1]>88.5 and abs(q[0]-34)<20.2 for q in F)))
d=pd.DataFrame(R0);print(d.to_string());print(len(d),d[['D','tor','nah','n2','box','v']].mean().round(2).to_dict(),'ohne',round((d.D==0).mean()*100))
