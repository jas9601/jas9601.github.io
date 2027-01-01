"""Laufschleifen aus echten Spielen (SkillCorner opendata-bodypose, MIT). live_alles28 -> live_alles29. aktionen29.py pose_*.bin
Je Tempo werden die besten Zyklen mehrerer Spieler phasengleich gemittelt (mittelt das Messrauschen von rund 10 cm weg), danach Zeitverzerrung und Bodenkontakt wie in aktionen27"""
import sys;DAT=[x for x in sys.argv[1:] if x.endswith('.bin')];NUR=[x for x in sys.argv[1:] if not x.endswith('.bin')];q10=open('/home/claude/unreal/mocap/aktionen10.py').read();exec(q10[:q10.index("WE={}")].replace("live_alles9","live_alles28"))
import glatt,haft,match,pickle as pk_;sys.path.insert(0,'/home/claude/pose');import haltung3d as H3,katalog,io,contextlib
qs=open('/home/claude/unreal/mocap/schleifen.py').read();dreh_=dreh;cl_=cl;exec(qs[qs.index("NP=32;"):qs.index("if __name__=='__main__' or True:")])
still=lambda f:contextlib.redirect_stdout(io.StringIO())
Z=[];FO={}
for p in DAT:
    for i,f in enumerate(H3.laden(p)):
        if f['n']<30: continue
        for a in katalog.zyklen(f,katalog.merk(f)): a['f']=(p,i);FO[p,i]=f;Z.append(a)
ZIEL=dict([('v2.0',('vor',2.0)),('v2.5',('vor',2.55)),('v3.1',('vor',3.1)),('v3.6',('vor',3.6)),('v4.2',('vor',4.17)),('v4.7',('vor',4.72)),('v5.3',('vor',5.28)),('sprint',('vor',6.4)),('rjog',('rueck',3.1)),('geh',('vor',1.3))])
NZ=64;TAUSCH=list(range(33))
for a_,b_ in((7,8),(11,12),(13,14),(15,16),(17,18),(19,20),(23,24),(25,26),(27,28),(29,30),(31,32)): TAUSCH[a_],TAUSCH[b_]=b_,a_
def roh(a,ri=0.):
    """Ein Doppelschritt als 33 Punkte + Hueftmitte, Laufrichtung +z, auf NZ Phasen"""
    f=FO[a['f']];v=max(0,a['ab']-10);b=min(f['n'],a['bis']+11);d=H3.punkte(f,v,b,1.1);W=d['W3']+0;H=d['H3']+0;i,j=a['ab']-v,a['bis']-v
    w=H[j]-H[i];y=np.arctan2(w[0],w[2])-np.radians(ri);c,q=np.cos(y),np.sin(y);D=np.array([[c,0,-q],[0,1,0],[q,0,c]]);W=W@D.T;H=H@D.T
    t=np.linspace(i,j,NZ+1);X=np.concatenate([H[:,None],W],1);k=np.clip(t.astype(int),0,len(X)-2);u=(t-k)[:,None,None];X=X[k]*(1-u)+X[k+1]*u;X=X[:-1]-(X[-1]-X[0])*(np.linspace(0,1,NZ+1)[:-1,None,None]-.5)*np.array([1,1,1.])
    X[:,0,1]-=min(X[:,0,1]+np.minimum(X[:,1+31,1],X[:,1+32,1]));return X   # X[:,0]: Hueftmitte ohne gleichmaessigen Weg
def sammeln(n,art,v,K=10):
    W=[a for a in Z if a['art']==art and abs(a['v']-v)<(.34 if art=='vor' and v<5 else .8) and a['naht']<.5 and .4<a['t']<1.5];W.sort(key=lambda a:a['naht']+a['err']*2+abs(a['v']-v)*.4);E=[];wer={};tm=np.median([a['t'] for a in W]) if W else 0
    for a in W:
        if len(E)>=K: break
        if wer.get(a['wer'],0)>=3 or abs(a['t']-tm)>.14*tm: continue
        wer[a['wer']]=wer.get(a['wer'],0)+1;E.append((roh(a,180. if art=='rueck' else 0.),None,a['t'],a['v'],0,a))
    return E
def phase(A,B):   # B so schieben, dass es zu A passt (Arme und Beine)
    p=[1+q for q in(15,16,25,26,27,28)];g=[((A[:,p]-np.roll(B,k,0)[:,p])**2).sum() for k in range(-10,11)];return np.roll(B,int(np.argmin(g))-10,0)
def mittel(E,sym=True):
    w=np.array([1/(.08+e[5]['naht']) for e in E]);w/=w.sum();R=E[0][0];P=np.array([phase(R,e[0]) for e in E]);M=(P*w[:,None,None,None]).sum(0);P=np.array([phase(M,e[0]) for e in E]);M=(P*w[:,None,None,None]).sum(0)
    ausschlag=[float(np.ptp(M[:,16,2])),float(np.mean([np.ptp(p[:,16,2]) for p in P]))]
    if sym: S_=M[:,[0]+[1+q for q in TAUSCH]]*[-1,1,1];M=(M+phase(M,np.roll(S_,NZ//2,0)))/2
    T=float(sum(w*[e[2] for e in E]));v=float(sum(w*[e[3] for e in E]));X=np.tile(M,(3,1,1));W=X[:,1:]
    d=dict(W3=W,H3=X[:,0]*[1,1,0],fps=NZ/T,f=np.ones(len(W)),v=np.ones(W.shape[:2]))
    import koerper
    with still(0): c=koerper.aufnahme(d);X=match.uebertrage(s,None,fest=c)
    jp,Q,J=lage(X);L=T*30;JJ=[];QQ=[];n0=int(round(L))
    for k in range(32): a_,b_=abt(J,Q,n0+k/32*L);JJ.append(a_);QQ.append(b_)
    return np.array(JJ),np.array(QQ),T,v,ausschlag
def kreis(a,sg): return gf(a,sg,axis=0,mode='wrap')
def spiegelbar(JJ,QQ): return JJ,QQ
def messe(B,T,ri):
    d=np.array([np.sin(np.radians(ri)),np.cos(np.radians(ri))]);o=[]
    for k in 'lr': X=np.array([pkt(s,F,'ball_'+k) for F in B]);y=X[:,1]-X[:,1].min();V=(np.roll(X,-1,0)-np.roll(X,1,0))[:,[0,2]]/(2*T/len(B));m=y<.03;w=-(V@d)[m];o.append((round(float(w.mean()),2),round(float(w.std()),2),int(m.sum())))
    return o
TAB=[list(t) for t in TAB];mt={t[0]:t for t in TAB};BILD={}
for n,(art,v) in ZIEL.items():
    if NUR and n not in NUR: continue
    E=sammeln(n,art,v)
    if len(E)<(2 if art=='vor' else 1): print(n,'zu wenige Zyklen',len(E));continue
    JJ,QQ,T,ve,aus=mittel(E);print('   Handausschlag gemittelt %.2f einzeln %.2f'%tuple(aus));ri=0. if art=='vor' else 180.;jp=lage(cl('neutral-idle__neutral-idle')[:3])[0];B=glatt._zus(s,jp,QQ,JJ)
    y0=np.mean([np.unwrap([blick(s,F)])[0] for F in B]) ;B=dreh(B,-y0,(0,0),(0,0))
    k0=int(np.argmax([pkt(s,F,'foot_l')[2]-pkt(s,F,'pelvis')[2] for F in B]));B=B[k0:]+B[:k0]
    for _ in range(2):
        for k in 'lr':
            y=np.array([pkt(s,F,'ball_'+k)[1] for F in B]);dh=y.min()-.014
            for F,h in zip(B,y): w=np.exp(-((h-y.min())/.09)**2);K_=pkt(s,F,'calf_'+k);H_=pkt(s,F,'thigh_'+k);Z_=pkt(s,F,'foot_'+k)-np.array([0,dh*w,0]);haft.glied(s,F,'thigh_'+k,'calf_'+k,'foot_'+k,Z_,K_+(K_-(H_+Z_)/2)*2,1.)
    vorher=messe(B,T,ri)
    # Standfuss: gleitet gleichmaessig mit dem Lauftempo nach hinten und bleibt seitlich am Fleck
    d=np.array([np.sin(np.radians(ri)),np.cos(np.radians(ri))])
    for k in 'lr':
        X=np.array([pkt(s,F,'ball_'+k) for F in B]);y=X[:,1]-X[:,1].min();V=-((np.roll(X,-1,0)-np.roll(X,1,0))[:,[0,2]]/(2*T/32))@d;m=(y<.035)&(V>.45*ve);m=np.where(m)[0]
        if len(m)<2: continue
        mi=int(m[np.argmin(y[m])]);r=lambda i:(i-mi+16)%32-16;I=sorted(set(r(i) for i in m));a=b=0
        while a-1 in I: a-=1
        while b+1 in I: b+=1
        so=np.zeros((32,2));g=np.zeros(32);ce=(a+b)/2;cw=np.mean([X[(mi+i)%32][[0,2]]+d*ve*(i-ce)*T/32 for i in range(a,b+1)],0)
        for i in range(a,b+1): so[(mi+i)%32]=cw-d*ve*(i-ce)*T/32-X[(mi+i)%32][[0,2]];g[(mi+i)%32]=1
        ix_=np.where(g>0)[0];x3=np.r_[ix_-32,ix_,ix_+32];D=np.stack([np.interp(np.arange(32),x3,np.tile(so[ix_,c],3)) for c in(0,1)],1);wg=np.maximum(kreis(g,2.2)*1.4,g).clip(0,1);D=kreis(D,1.)*wg[:,None];D[ix_]=so[ix_]*.85+D[ix_]*.15
        for i,F in enumerate(B): K_=pkt(s,F,'calf_'+k);H_=pkt(s,F,'thigh_'+k);Z_=pkt(s,F,'foot_'+k)+np.array([D[i,0],0,D[i,1]]);haft.glied(s,F,'thigh_'+k,'calf_'+k,'foot_'+k,Z_,K_+(K_-(H_+Z_)/2)*2,1.)
    with still(0): B=gelenk.gelenke(s,B,False)
    with still(0): B=gelenk.boden(s,B)
    t=mt[n];B=[(np.array(F[0]),np.array(F[1])) for F in B];print('%-7s %d Zyklen von %d Spielern  v %.2f (alt %.2f)  Doppelschritt %.3f s (alt %.3f)  Standfuss l/r vorher %s nachher %s'%(n,len(E),len(set(e[5]['wer'] for e in E)),ve,t[3],T,t[4],vorher,messe(B,T,ri)))
    for i,F in enumerate(B):   # Finger locker wie bisher
        A_=TT[t[1]+i]
        for k in 'lr':
            h=nm.index('hand_'+k);DR=F[0][h]@np.linalg.inv(A_[0][h]);dt_=F[1][h]-DR@A_[1][h]
            for j,x in enumerate(nm):
                if x and x.endswith('_'+k) and x.split('_')[0] in('thumb','index','middle','ring','pinky'): F[0][j]=DR@A_[0][j];F[1][j]=DR@A_[1][j]+dt_
    BILD[n]=([(F[0].copy(),F[1].copy()) for F in TT[t[1]:t[1]+32]],B);TT[t[1]:t[1]+33]=B+[B[0]];t[3]=round(ve,3);t[4]=round(T,4);t[5]=ri
    if 'j'+n in mt: pass
if 'aufrecht' in NUR:   # bis genug echte Sprints da sind: alter Sprint lehnt 39 Grad, echte Spieler rund 10
    PAR=s.f.m.par if hasattr(s.f.m,'par') else None;AHN=[set(s._ahn(j,s.f.m.par)) for j in range(len(nm))]
    for n in('sprint','jsprint'):
        t=mt[n]
        for i in range(t[1],t[1]+33):
            F=(TT[i][0].copy(),TT[i][1].copy())
            for kn,gr in(('spine_01',9.),('spine_02',7.),('spine_03',5.),('neck_01',-9.),('head',-6.)):
                j0=nm.index(kn);p0=pkt(s,F,kn);M=Ro.from_rotvec([np.radians(-gr),0,0]).as_matrix()
                for j in range(len(nm)):
                    if j==j0 or j0 in AHN[j]: F[0][j]=M@F[0][j];F[1][j]=M@(F[1][j]-p0)+p0
            TT[i]=F
        X=TT[t[1]:t[1]+32];print(n,'Vorlage jetzt %.0f Grad'%np.degrees(np.mean([np.arctan2(*(pkt(s,F,'neck_01')-pkt(s,F,'pelvis'))[[2,1]]) for F in X])))
TAB=[tuple(t) for t in TAB];pk_.dump((TT,TAB,AKT),open('/tmp/live_alles29.pkl','wb'));pk_.dump(BILD,open('/tmp/ja/bild29.pkl','wb'))
