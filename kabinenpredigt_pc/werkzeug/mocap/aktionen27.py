"""Laufschleifen hinken nicht mehr: linker und rechter Standfuss gleiten im Koerperraum gleich schnell nach hinten, naemlich genau mit dem Lauftempo (vorher links 2,2 und rechts 3,8 m/s bei 3,1 m/s Lauftempo, der Standfuss rutschte also). Nur die Zeit wird verzerrt, keine Haltung veraendert. live_alles26 -> live_alles27"""
import sys;q10=open('/home/claude/unreal/mocap/aktionen10.py').read();exec(q10[:q10.index("WE={}")].replace("live_alles9","live_alles26"))
import glatt,haft
import match,pickle as pk_
# Seitschritt: die alten Schleifen (Mixamo) traten fast auf der Stelle. Jetzt echte Aufnahme CMU 69_44, seitlich rund 0,7 m/s, gespiegelt fuer die andere Seite
qs=open('/home/claude/unreal/mocap/schleifen.py').read();CLIP=None;dreh_=dreh;cl_=cl
exec(qs[qs.index("NP=32;"):qs.index("if __name__=='__main__' or True:")]);Ro=Rt
C_,_x=pk_.load(open('/home/claude/unreal/mocap/db.pkl','rb'));del _x;TAB=[list(t) for t in TAB];mt={t[0]:t for t in TAB}
for name,sp in(('sgl',0),('sgr',1)):
    c=[c for c in C_ if c['f']=='69_44' and c['ra']==1.15 and c['sp']==sp][0];X=match.uebertrage(s,None,fest=c)[560:650];cl=lambda n:X;JJ,QQ,T,v,ri=schleife(name,0,None,22,52);jp=lage(X[:3])[0];B=glatt._zus(s,jp,QQ,JJ);B=[(F[0],F[1]-np.array([0,min(0,min(tief(G) for G in B)-.008),0])) for F in B];B=gelenk.boden(s,B);t=mt[name];TT[t[1]:t[1]+33]=B+[B[0]];t[3]=round(float(v),3);t[4]=round(float(T),3);t[5]=round(float(ri),1);print(name,t)
cl=cl_
def kreis(a,sg): return gf(a,sg,axis=0,mode='wrap')
neu=[];TAB=[list(t) for t in TAB]
for t in TAB:
    n,a,L,v,T,ri=t[:6]
    if n in('sgl','sgr'):   # Aufnahme: Standfuss wandert sauber mit .65 bis .71 m/s nach hinten, nur Hoehe und Tempoangabe richtigstellen
        B=[(F[0].copy(),F[1].copy()) for F in TT[a:a+32]];d=np.array([np.sin(np.radians(ri)),np.cos(np.radians(ri))]);vs=[];Z={}
        for k in 'lr':
            X=np.array([pkt(s,F,'ball_'+k) for F in B]);w=-((np.roll(X,-1,0)-np.roll(X,1,0))[:,[0,2]]/(2*T/32)@d);m=w>.5;vs+=w[m].tolist();y=X[:,1];st=np.interp(np.arange(32),np.concatenate([np.where(m)[0]-32,np.where(m)[0],np.where(m)[0]+32]),np.tile(y[m],3));g=kreis(m.astype(float),1.0);Z[k]=st-.014
        dh=min(Z['l'].mean(),Z['r'].mean())
        for i,F in enumerate(B):
            F[1][:]=F[1]-np.array([0,dh,0])
            for k in 'lr': K_=pkt(s,F,'calf_'+k);H_=pkt(s,F,'thigh_'+k);Z_=pkt(s,F,'foot_'+k)-np.array([0,Z[k][i]-dh,0]);haft.glied(s,F,'thigh_'+k,'calf_'+k,'foot_'+k,Z_,K_+(K_-(H_+Z_)/2)*2,1.)
        TT[a:a+33]=B+[B[0]];t[3]=round(float(np.mean(vs)),3);print(n,'Tempo',t[3],'tiefer um',round(dh,3),'Zehen',[(np.array([pkt(s,F,'ball_'+k)[1] for F in B])*100).round(1).tolist() for k in 'lr']);continue
    if v<.4 or L!=33: continue
    B=[(F[0].copy(),F[1].copy()) for F in TT[a:a+32]]
    for k in 'lr':   # jeder Fuss erreicht wirklich den Rasen (vorher blieb einer bis 5 cm in der Luft)
        y=np.array([pkt(s,F,'ball_'+k)[1] for F in B]);dh=y.min()-.014
        if n in('sgl','sgr'): dh=min(min(pkt(s,F,'ball_'+q)[1] for q in 'lr') for F in B0)-.014 if 0 else 0
        if abs(dh)<.004: continue
        for F,h in zip(B,y):
            w=np.exp(-((h-y.min())/.07)**2);K_=pkt(s,F,'calf_'+k);H_=pkt(s,F,'thigh_'+k);Z_=pkt(s,F,'foot_'+k)-np.array([0,dh*w,0]);haft.glied(s,F,'thigh_'+k,'calf_'+k,'foot_'+k,Z_,K_+(K_-(H_+Z_)/2)*2,1.)
    jp,Q,J=glatt._zer(s,B);N=32;dt=T/N;d=np.array([np.sin(np.radians(ri)),np.cos(np.radians(ri))]);r=np.full(N,np.nan);vor=[]
    for k in 'lr':
        X=J[:,nm.index('ball_'+k)];y=X[:,1]-X[:,1].min();V=(np.roll(X,-1,0)-np.roll(X,1,0))[:,[0,2]]/(2*dt);w=-(V@d);m=y<.025
        vor.append(round(float(w[m].mean()),2))
        for i in np.where(m)[0]: r[i]=w[i]/v if np.isnan(r[i]) else (r[i]+w[i]/v)/2
    g=np.where(~np.isnan(r))[0]
    if len(g)<4: print(n,'zu wenig Kontakt');continue
    # Kontaktbilder je Fuss gemeinsam behandeln, dazwischen weich
    xx=np.concatenate([g-N,g,g+N]);r=np.interp(np.arange(N),xx,np.tile(r[g],3));r=np.clip(kreis(r,1.2),.55,1.75);T2=float((r*dt).sum());u=np.concatenate([[0],np.cumsum(r*dt)]);tz=np.linspace(0,T2,N+1)[:-1];f=np.interp(tz,u,np.arange(N+1))
    JJ=[];QQ=[]
    for x in f:
        i=int(x)%N;k=(i+1)%N;w=x-int(x);q1=Q[k].copy();sg=np.sign((Q[i]*q1).sum(1));sg[sg==0]=1;q=Q[i]*(1-w)+q1*sg[:,None]*w;QQ.append(q/np.linalg.norm(q,axis=1,keepdims=True));JJ.append(J[i]*(1-w)+J[k]*w)
    C=glatt._zus(s,jp,np.array(QQ),np.array(JJ));J2=np.array(JJ);nach=[]
    for k in 'lr':
        X=J2[:,nm.index('ball_'+k)];y=X[:,1]-X[:,1].min();V=(np.roll(X,-1,0)-np.roll(X,1,0))[:,[0,2]]/(2*T2/N);nach.append(round(float(-(V@d)[y<.025].mean()),2))
    TT[a:a+33]=C+[C[0]];t[4]=round(T2,4);print('%-7s v %.2f  links/rechts vorher %s nachher %s  Dauer %.3f -> %.3f'%(n,v,vor,nach,T,T2))
TAB=[tuple(t) for t in TAB];pickle.dump((TT,TAB,AKT),open('/tmp/live_alles27.pkl','wb'))
