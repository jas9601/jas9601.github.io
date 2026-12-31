"""Bewegungen von Jascha (31.12.2026, Handyvideos), ausgelesen mit pose/lesen.py, handlesen.py, koerper.py und roh28.py. live_alles27 -> live_alles28. aktionen28.py [bild]"""
import sys,os,glob;BILDER='bild' in sys.argv;q23=open('/home/claude/unreal/mocap/aktionen23.py').read();exec(q23[:q23.index("Z=null(cl('pointing")].replace("live_alles22","live_alles27"))
import haft
ROH={}
for f in glob.glob('/tmp/ja/roh*_*.pkl'): z=os.path.basename(f)[3:-4].split('_');ROH[int(z[0])]=pickle.load(open(f,'rb'))
KLH=.0;a_,l_,_,_=AKT['sitzk'];SITZ=pkt(s,TT[a_],'pelvis')[1];FUSSV=pkt(s,TT[a_],'foot_l')[2];print('Sitzhoehe Bank',SITZ.round(3))
MITTE=[nm.index(x) for x in('spine_01','spine_02','spine_03')];AB_={x:ab(nm.index(x)) for x in('spine_01','neck_01','thigh_l','thigh_r')}
def beine(F,z):
    for k in 'lr': K_=pkt(s,F,'calf_'+k);H_=pkt(s,F,'thigh_'+k);haft.glied(s,F,'thigh_'+k,'calf_'+k,'foot_'+k,z[k],K_+(K_-(H_+z[k])/2)*2,1.)
def lehne(B,gr=17.):
    """Die Schale der Bank faengt den Ruecken: weiter als gr Grad lehnt sich keiner zurueck"""
    w=[]
    for F in B: v=pkt(s,F,'neck_01')-pkt(s,F,'pelvis');y=blick(s,F);w.append(np.degrees(np.arctan2(-(v[0]*np.sin(y)+v[2]*np.cos(y)),v[1])))
    w=gf(np.maximum(np.array(w)-gr,0),3,mode='nearest')
    for F,x in zip(B,w):
        if x>.3: y=blick(s,F);drehe(F,ab(nm.index('spine_01')),pkt(s,F,'spine_01'),Rt.from_rotvec(np.array([np.cos(y),0,-np.sin(y)])*np.radians(x)).as_matrix());drehe(F,AB_['neck_01'],pkt(s,F,'neck_01'),Rt.from_rotvec(np.array([np.cos(y),0,-np.sin(y)])*np.radians(-x*.8)).as_matrix())
    return B
_g=cl('standard-idle__standard-idle')[0];SOHLE={k:pkt(s,_g,'foot_'+k)[1]-tief(_g) for k in 'lr'};print('Knoechelhoehe',SOHLE)
def fussruhe(B,ruhig=.16,flug=()):
    """Standfuss steht: solange er tief und langsam ist, bleibt er am selben Fleck und dreht sich nicht"""
    n=len(B);Z={}
    for k in 'lr':
        J=np.array([pkt(s,F,'foot_'+k) for F in B]);v=np.linalg.norm(np.gradient(gf(J,3,axis=0,mode='nearest'),axis=0),axis=1)*30;m=(v<ruhig)&(J[:,1]<np.percentile(J[:,1],15)+.09);N_=J.copy();g=np.zeros(n);i=0;fi=ab(nm.index('foot_'+k));fk=nm.index('foot_'+k);R0=np.array([F[0][fk] for F in B])/s.sc;Rz=R0.copy()
        while i<n:
            if not m[i]: i+=1;continue
            j=i
            while j<n and m[j]: j+=1
            if j-i>=6:
                c=np.median(J[i:j],axis=0);knie_=np.median([pkt(s,F,'calf_'+k)[1] for F in B[i:j]])-c[1]
                if knie_>.25 and abs(c[1]-SOHLE[k])<.24: c[1]=SOHLE[k]   # der hintere Fuss steht im Bild hoeher, steht aber genauso auf dem Boden
                N_[i:j]=c;q=Rt.from_matrix(R0[i:j]).mean().as_matrix();Rz[i:j]=q;g[i:j]=1
            i=j
        # weich hinein und hinaus
        st=np.where(g>.5)[0];d=(np.stack([np.interp(np.arange(n),st,(N_-J)[st,x]) for x in range(3)],1) if len(st) else 0*J);d=gf(d,1.6,axis=0,mode='nearest');wd=gf(g,2.2,mode='nearest');Z[k]=(J+d,fi,R0,Rz,wd)
    for i,F in enumerate(B):
        beine(F,{k:Z[k][0][i] for k in 'lr'})
        for k in 'lr':
            _,fi,R0,Rz,wd=Z[k]
            if wd[i]>.01: Ist=F[0][nm.index('foot_'+k)]/s.sc;Soll=Rz[i];D=Rt.from_rotvec(Rt.from_matrix(Soll@Ist.T).as_rotvec()*wd[i]).as_matrix();drehe(F,fi,pkt(s,F,'foot_'+k),D)
    return B
def schnitt(nr,t0,t1,sitz=False,dreh0=None,nach=None,flug=False,yr=None):
    A,T,_=ROH[nr];B=kop(T[int((t0-A)*30):int((t1-A)*30)]);y=blick(s,B[0] if yr is None else B[int((yr-t0)*30)]);p=pkt(s,B[0],'pelvis');B=dreh(B,-y,(p[0],p[2]),(0,0))
    if sitz:   # Huefte ruht auf der Bank: Ort beruhigen, Hoehe der Bank, Fuesse bleiben am Boden
        P=np.array([pkt(s,F,'pelvis') for F in B]);sit=P[:,1]<np.percentile(P[:,1],20)+.10;w=gf(sit.astype(float),4,mode='nearest');zi=np.stack([gf(P[:,0],12,mode='nearest')*.35,np.full(len(P),SITZ),gf(P[:,2],12,mode='nearest')*.35],1)
        for i,F in enumerate(B): d=(zi[i]-P[i])*w[i];z={k:pkt(s,F,'foot_'+k)+d*[1,0,1] for k in 'lr'};F[1][:]=F[1]+d;beine(F,z)
        B=lehne(B)
    if not flug: P=np.array([tief(F) for F in B]);P=gf(P,3,mode='nearest');B=[(F[0],F[1]-np.array([0,P[i],0])) for i,F in enumerate(B)]
    B=fussruhe(B)
    if not sitz:   # am Ende steht er wieder da, wo er angefangen hat; verschoben wird nur, waehrend er sich ohnehin bewegt
        P=np.array([pkt(s,F,'pelvis') for F in B])[:,[0,2]];E_=P[-1]-P[0]
        if np.hypot(*E_)>.06: v=np.linalg.norm(np.gradient(gf(P,3,axis=0,mode='nearest'),axis=0),axis=1)**1.5+1e-6;w=np.cumsum(v)/v.sum();B=[(F[0],F[1]-np.array([E_[0]*w[i],0,E_[1]*w[i]])) for i,F in enumerate(B)]
    B=kopfhaende(B);B=nach(B) if nach else B;B=gelenk.gelenke(s,B,False,frei=range(0,len(B)) if nach else ());B=gelenk.boden(s,B);h=np.array([tief(F) for F in B]);h=np.minimum(gf(h,2,mode='nearest'),h+.012) if not flug else np.minimum(h,0);return [(F[0],F[1]-np.array([0,h[i]-.002,0])) for i,F in enumerate(B)]
def kopfhaende(B):
    """Haende am Kopf: die Tiefe ist im Video unsicher (eine Hand lag vor, eine hinter dem Kopf). Beide liegen gleich weit vorn, seitlich am Gesicht, nicht darin"""
    n=len(B);kf=nm.index('head');X={};W_={}
    for q in 'lr':
        X[q]=np.array([(F[0][kf]/s.sc).T@(pkt(s,F,'middle_01_'+q)-pkt(s,F,'head')-F[0][kf][:,1]/s.sc*.09) for F in B]);W_[q]=np.linalg.norm(X[q],axis=1)
    ho_=np.maximum(np.abs(X['l'][:,1]),np.abs(X['r'][:,1]));w=np.clip((.40-np.maximum(W_['l'],W_['r']))/.08,0,1)*np.clip((.19-ho_)/.05,0,1);w=gf(w,2.5,mode='nearest')
    if w.max()<.3: return B
    z=gf(np.clip((X['l'][:,2]+X['r'][:,2])/2,-.03,.10),4,mode='nearest')
    for i,F in enumerate(B):
        if w[i]<.02: continue
        M=F[0][kf]/s.sc;c=pkt(s,F,'head')+M[:,1]*.09
        for q,sg in(('l',1),('r',-1)):
            y=np.clip(X[q][i,1],-.10,.09);r=.118;x=sg*max(.045,np.sqrt(max(r*r-z[i]**2,.0))*.9 if z[i]<.07 else .05);zz=z[i] if z[i]<.07 else .115;Zm=c+M@np.array([x,y,zz]);h=pkt(s,F,'hand_'+q);m=pkt(s,F,'middle_01_'+q);ri=nz_(M[:,1]*.9-M[:,0]*sg*.35+M[:,2]*(-.1));Zh=Zm-ri*np.linalg.norm(m-h);gelenk._arm(s,F,q,h*(1-w[i])+Zh*w[i]);handdreh(s,F,q,ri,c-Zm,w[i])
    return B
def nz_(v): return v/(np.linalg.norm(v)+1e-9)
def handdreh(s,F,q,ri,no,w):
    """Finger zeigen nach ri, Handflaeche nach no"""
    i=nm.index('hand_'+q);_,_,_,f0,p0,_,_=gelenk.masse(s,q);M=F[0][i]/s.sc;a=nz_(ri);b=nz_(no-(no@a)*a);A1=np.stack([a,b,np.cross(a,b)],1);f=nz_(M@f0);p=M@p0;p=nz_(p-(p@f)*f);A0=np.stack([f,p,np.cross(f,p)],1);D=Rt.from_rotvec(Rt.from_matrix(A1@A0.T).as_rotvec()*w).as_matrix();drehe(F,ab(i),pkt(s,F,'hand_'+q),D)
def verschraenkt(B,t0,t1):
    """Arme verschraenkt: rechter Unterarm vorn, Hand am linken Oberarm, linke Hand unter dem rechten Arm"""
    i3=nm.index('spine_03');n=len(B)
    for i,F in enumerate(B):
        w=float(np.interp(i,[t0-9,t0+5,t1-5,t1+9],[0,1,1,0]));w=w*w*(3-2*w)
        if w<.01: continue
        M=F[0][i3]/s.sc;c=(pkt(s,F,'upperarm_l')+pkt(s,F,'upperarm_r'))/2
        for q,z,ri,no in(('r',[.115,-.205,.215],[.85,.30,-.25],[.2,-.1,-1]),('l',[-.085,-.245,.165],[-.9,.05,-.30],[-.1,.1,-1])):
            Z=c+M@np.array(z);h=pkt(s,F,'hand_'+q);gelenk._arm(s,F,q,h*(1-w)+Z*w);handdreh(s,F,q,M@np.array(ri),M@np.array(no),w)
    return B
def zitter(B): J=np.array([[pkt(s,F,k) for k in('head','hand_l','hand_r','foot_l','foot_r')] for F in B]);a=J-gf(J,2.5,axis=0,mode='nearest');return (np.sqrt((a**2).sum(2).mean(0))*1000).round(1)
#    Name      Video von  bis   Sitz  Blick zu Beginn
PLAN=[('sitz5',3,10.8,17.2,1),('sitz6',3,22.6,29.2,1),('sitz7',3,30.2,35.6,1),('sitz8',3,46.0,55.2,1),('sitz9',3,57.2,66.8,1),('sitzu',3,17.0,20.6,1),('sitzw',3,36.6,45.6,1),('sitzo',3,67.6,81.2,1),('sitzx1',3,94.6,103.2,1),('sitzx2',3,104.8,112.6,1),('sitzx3',3,114.8,122.4,1),
 ('anweis2',3,130.8,135.4,0),('anweis3',3,135.9,141.2,0),('anweis4',3,143.6,148.6,0),('anweis5',3,162.6,166.8,0),('anweis6',3,168.8,175.2,0),('uhrT',3,141.4,144.4,0),('klageT2',3,187.0,194.6,0),('klageT3',3,199.4,206.0,0),('klageT5',3,223.6,227.0,0),
 ('sitzj2',2,20.0,31.5,1),
 ('frust7',4,11.7,17.0,0,12.4),('frust8',4,21.5,25.0,0,24.4),('jubs1',4,33.9,41.0,0,36.0),('jubs3',4,58.4,62.0,0,59.6),('beschw',4,86.9,92.6,0,87.4),('puste1',4,103.4,109.4,0),('puste2',4,109.2,115.4,0),('schuh',4,130.8,139.8,0),
 ('pfiff1',7,6.6,10.4,0),('pfiff2',7,11.4,15.4,0),('karte_g',7,25.6,30.4,0,27.4,42),('karte_r',7,34.8,40.4,0,36.6,33),('raus',7,52.7,57.2,0,53.0),('vorteil',7,80.0,83.4,0,81.2),('elfer',7,91.6,96.2,0),('varz',7,105.2,112.2,0),
 ('mauer',8,34.6,48.6,0),('schrei',8,58.6,63.6,0),('kniet1',8,65.0,74.8,0),('kniet2',8,75.8,80.3,0,77.5),('kniet3',8,87.4,98.8,0),('dirig',9,28.4,39.6,0),('eckhop',9,39.4,43.0,2),('hopp1',8,4.0,8.4,2),('hopp2',8,9.4,12.4,2)]
for z in PLAN:
    n,nr,t0,t1,si=z[:5];yr=z[5] if len(z)>5 else None;K_=z[6] if len(z)>6 else 0
    if nr not in ROH: continue
    B=schnitt(nr,t0,t1,si==1,flug=si==2,yr=yr,nach=(lambda B:verschraenkt(B,12,len(B)+20)) if n=='sitz6' else None);dazu(n,B,K_,0);P=np.array([pkt(s,F,'pelvis') for F in B]);print('%-8s %4d Bilder, Huefte %.2f bis %.2f, Zittern mm Kopf/Haende/Fuesse %s, Arm im Koerper cm %s'%(n,len(B),P[:,1].min(),P[:,1].max(),zitter(B).tolist(),[x[0] for x in gelenk.durchdringung(s,B)]),flush=True)
pickle.dump((TT,TAB,AKT),open('/tmp/live_alles28.pkl','wb'));print(len(TT),len(AKT))
