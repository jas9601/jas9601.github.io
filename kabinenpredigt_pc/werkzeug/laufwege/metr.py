import pandas as pd,numpy as np,warnings;warnings.filterwarnings('ignore')
R='/home/claude/metrica-sports/sample-data/data/Sample_Game_%d/Sample_Game_%d_%s.csv'
def lade(g,t):
    h=pd.read_csv(R%(g,g,'RawTrackingData_%s_Team'%t),header=None,skiprows=2,nrows=1).iloc[0].tolist();d=pd.read_csv(R%(g,g,'RawTrackingData_%s_Team'%t),skiprows=3,header=None).astype(float).values
    n=[(h[i],i) for i in range(3,len(h)) if isinstance(h[i],str)];pl=[x for x in n if x[0]!='Ball'];b=[x for x in n if x[0]=='Ball'][0][1]
    return d[:,0],d[:,1].astype(int),{k:d[:,i:i+2]*[105,68]-[0,0] for k,i in pl},d[:,b:b+2]*[105,68]
Z=['0-17','17-35','35-52','52-70','70-87','87-105'];A=[dict(n=0,lh=0,ta=0,oa=0,sep=[],wi=0,li=0,wo=0,lo=0) for _ in Z];MW=[[],[]];TB=[[0]*6,[0]*6];runs=0;rl=[];rv=[];rk={};net=0;poss=0
SP=[];
for g in (1,2):
    per,fr,H,ball=lade(g,'Home');_,_,W,_=lade(g,'Away');ev=pd.read_csv(R%(g,g,'RawEventsData'));P={**H,**W};team={**{k:0 for k in H},**{k:1 for k in W}};names=list(P);X=np.stack([P[k] for k in names],1)  # T,n,2
    tm=np.array([team[k] for k in names]);F0=fr[0];
    # Torwart: am weitesten hinten im Mittel erste Minute; Angriffsrichtung je Halbzeit
    richt={};gk={}
    for h in(1,2):
        idx=np.where(per==h)[0][:1500]
        for t in(0,1):
            m=np.nanmean(X[idx][:,tm==t,0],0);nn=[names[i] for i in np.where(tm==t)[0]];left=np.nanmean(m)<52.5;richt[h,t]=1 if left else -1;k=np.nanargmin(m) if left else np.nanargmax(m);gk[h,t]=nn[k]
    gks=set(gk.values());isgk=np.array([k in gks for k in names]);print(g,gk)
    # Ballbesitz-Zeitleiste
    pos=np.full(len(fr),-1);play=np.zeros(len(fr),bool);car=np.full(len(fr),-1);starts=[];last=None;on=False;ls=0;cur=-1;cp=-1
    E=[]
    for r in ev.itertuples():
        t=0 if r.Team=='Home' else 1;s=int(r._5);e=int(r._7);ty=r.Type
        if ty=='SET PIECE': E.append((s,'on',t,None))
        elif ty=='BALL OUT': E.append((e,'off',t,None))
        elif ty=='PASS': E.append((s,'frei',t,None,r.From));E.append((e,'ball',t,r.To))
        elif ty=='RECOVERY': E.append((s,'ball',t,r.From))
        elif ty=='SHOT': E.append((s,'frei',t,None,r.From)); 
        if ty=='SHOT' and ('GOAL' in str(r.Subtype) or 'OUT' in str(r.Subtype)): E.append((e,'off',t,None))
        if ty=='FAULT RECEIVED': E.append((s,'off',t,None))
    E.sort(key=lambda a:a[0]);i=0;ix={k:j for j,k in enumerate(names)};lc=None
    for j in range(len(fr)):
        while i<len(E) and E[i][0]<=fr[j]:
            a=E[i];i+=1
            if a[1]=='on': on=True;cur=a[2];cp=-1;lc=None
            elif a[1]=='off': on=False;cp=-1;lc=None
            elif a[1]=='frei': 
                if len(a)>4 and a[4] in ix and ix[a[4]]!=lc and on: starts.append((j,ix[a[4]])) if False else None
                cp=-1
            elif a[3] in ix: cp=ix[a[3]];cur=a[2];on=True;(starts.append((j,cp)) if cp!=lc else None);lc=cp
        pos[j]=cur;play[j]=on;car[j]=cp
    net+=play.sum()/25/60;poss+=len(starts)
    def tT(t,h,xy): return xy if richt[h,t]==1 else np.array([105,68])-xy
    for j,c in starts:
        t=tm[c];h=int(per[j]);q=tT(t,h,X[j]);ok=~np.isnan(q[:,0]);v=q[c]
        if np.isnan(v[0]): continue
        at=ok&(tm==t)&~isgk;df=ok&(tm!=t)&~isgk;z=A[max(0,min(5,int(v[0]//17.5)))];z['n']+=1;z['lh']+=105-q[df,0].max();z['ta']+=(q[at,0]>v[0]+.01).sum();z['oa']+=(q[ok&(tm!=t),0]>v[0]).sum();z['sep'].append(np.min(np.hypot(*(q[df]-v).T)))
        for k,m,a in(('wi',at,1),('li',at,0),('wo',df,1),('lo',df,0)): z[k]+=np.ptp(q[m,a])
        SP.append((h,j))
    # Laeufe mit 5 Hz, Tempo ueber 0,4 s geglaettet
    s5=np.arange(0,len(fr)-10,5);
    V=np.full((len(s5),len(names)),np.nan)
    for a,j in enumerate(s5):
        if j>=5 and per[j-5]==per[j+5]: V[a]=np.hypot(*((X[j+5]-X[j-5])/.4).T)
    for n in range(len(names)):
        if isgk[n]: continue
        q=None
        for a,j in enumerate(s5):
            v=V[a,n];
            if v<12: MW[0 if play[j] else 1].append(v)
            if play[j] and pos[j]>=0 and car[j]!=n and v<12: TB[0 if pos[j]==tm[n] else 1][0 if v<1 else 1 if v<2 else 2 if v<4 else 3 if v<5.5 else 4 if v<7 else 5]+=1
            o=play[j] and pos[j]==tm[n] and car[j]!=n and v>(3.6 if q else 4.17) and v<12
            if o:
                if q is None:q=[0,0,X[j,n].copy(),per[j]]
                q[0]+=.2;q[1]+=v*.2
            elif q is not None:
                if q[0]>=.7 and q[1]>5:
                    runs+=1;rl.append(q[1]);rv.append(q[1]/q[0]*3.6);d=(X[j,n]-q[2])*richt[int(q[3]),tm[n]];w=abs(np.degrees(np.arctan2(d[1],d[0])));k='vor' if w<30 else 'schraegvor' if w<65 else 'quer' if w<115 else 'zurueck';rk[k]=rk.get(k,0)+1
                q=None
print('Ballbesitze %.0f Netto %.1f Laeufe %.0f Laenge %.1f Tempo %.1f'%(poss/2,net/2,runs/2,np.mean(rl),np.mean(rv)),{k:v//2 for k,v in rk.items()},'je Nettominute %.1f'%(runs/net))
for n,z in zip(Z,A):
    f=lambda k:'%.1f'%(z[k]/z['n']);print(n.ljust(7),'n %4d'%(z['n']/2),'letzte Linie',f('lh'),'vor Ball',f('ta'),'Gegner vor',f('oa'),'Abstand','/'.join('%.1f'%np.quantile(z['sep'],p) for p in(.1,.25,.5,.75)),'| B',f('wi'),'L',f('li'),'| gegen B',f('wo'),'L',f('lo'))

for n,x in zip(('mit Ball','gegen Ball'),TB): print(n,' / '.join('%.1f'%(100*q/sum(x)) for q in x))

print('Mittel Tempo laeuft %.2f ruht %.2f, km je Team %.1f'%(np.mean(MW[0]),np.mean(MW[1]),(sum(MW[0])+sum(MW[1]))*.2/1000/4))
x=np.array(MW[1]);print('ruht',[round(100*np.mean((x>=a)&(x<b)),1) for a,b in((0,.5),(.5,1),(1,2),(2,3),(3,4),(4,99))])
