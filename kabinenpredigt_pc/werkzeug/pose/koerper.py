"""33 Punkte -> Aufnahme im gemeinsamen Format (wie mixa.lade), danach match.uebertrage(s,None,fest=c). Bildachsen: x rechts, y runter, z weg; bei uns y hoch, z zur Kamera"""
import sys;sys.path[:0]=['/home/claude/unreal/mocap','/home/claude/unreal/r4'];import numpy as np
from scipy.ndimage import gaussian_filter1d as gf,median_filter
from scipy.spatial.transform import Rotation as Ro
from db import KN
import mixamo
RUHIG=True
ki=KN.index;nz=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
def rahmen(d,h):  # erste Achse d, zweite senkrecht nahe h
    d=nz(d);h=nz(h-(h*d).sum(-1,keepdims=True)*d);return np.stack([d,h,np.cross(d,h)],-1)
def dreh(d0,h0,d,h): d0=np.array(d0,float);h0=np.array(h0,float);return rahmen(d,h)@rahmen(d0[None],h0[None])[0].T
def weich(W,v,sig):
    W=median_filter(W,(3,1,1),mode='nearest');g=np.clip(v,.05,1)[...,None]**2;f=lambda q:gf(W*g,q,axis=0,mode='nearest')/gf(g,q,axis=0,mode='nearest');A=f(sig)
    if not RUHIG or len(W)<60: return A
    # wer sich kaum bewegt, zittert nicht: langsame Punkte staerker glaetten, schnelle bleiben scharf. Mass ist die Rumpflaenge
    B=f(sig*3.4);l=np.median(np.linalg.norm(B[:,11]+B[:,12]-B[:,23]-B[:,24],axis=1))/2 if W.shape[1]>24 else np.median(np.linalg.norm(B[:,9]-B[:,0],axis=1))*5;v=np.linalg.norm(np.gradient(f(sig*1.6),axis=0),axis=2)*30/(l+1e-6);w=np.clip((v-.25)/.75,0,1);w=gf(w,3,axis=0,mode='nearest')[...,None];return A*w+B*(1-w)
def hinweis(h,ref,sig=4):  # Beugeebene: bei fast gestrecktem Gelenk den verlaesslichen Hinweis (ref) nehmen
    s=np.linalg.norm(h,axis=1,keepdims=True);w=np.clip((s-.12)/.25,0,1);x=nz(h)*w+nz(ref)*(1-w)*.6;return nz(gf(x,sig,axis=0,mode='nearest'))
def zweid(d,sig):
    """Bildpunkte sind genauer als die geschaetzte Tiefe: in der Bildebene zaehlen die Pixel, die Tiefe folgt aus den festen Knochenlaengen, nur ihr Vorzeichen kommt aus der Schaetzung"""
    W=weich(d['w'].astype(float),d['v'],sig)*np.array([1,-1,-1.]);p=np.concatenate([d['p'].astype(float),0*d['p'][:,:,:1]],2);p=weich(p,d['v'],sig)[:,:,:2]*np.array([1,-1.]);n=len(W);le=lambda A,a,b:np.linalg.norm(A[:,a]-A[:,b],axis=1)
    PA=[(11,23),(12,24),(23,25),(24,26),(25,27),(26,28),(11,13),(12,14),(13,15),(14,16)];gr=np.array([np.percentile(le(p,a,b),90)/np.median(le(W,a,b)) for a,b in PA]);m=float(np.median(gr));u=p/m;O=np.zeros_like(W);hm=(u[:,23]+u[:,24])/2;hw=(W[:,23]+W[:,24])/2
    def kn(a,b,O,L=None):   # b haengt an a
        L=np.percentile(np.linalg.norm(W[:,b]-W[:,a],axis=1),60) if L is None else L;dx=u[:,b]-u[:,a];r=np.linalg.norm(dx,axis=1);r9=np.percentile(r,96);L=r9 if a in(23,24,25,26) and b in(25,26,27,28) and .82*L<r9<1.3*L else L;dz=W[:,b,2]-W[:,a,2];mg=np.sqrt(np.maximum((.98*L)**2-r*r,0));O[:,b,:2]=O[:,a,:2]+dx;O[:,b,2]=O[:,a,2]+gf(mg*np.tanh(dz/.06) if a in(23,24,25,26) and b in(25,26,27,28) else mg*np.tanh(dz/.06)*.75+dz*.25,sig,mode='nearest')
    for q in(23,24): O[:,q,:2]=u[:,q]-hm;O[:,q,2]=W[:,q,2]-hw[:,2]
    L=np.percentile(np.linalg.norm((W[:,11]+W[:,12])/2-hw,axis=1),60);sm=(u[:,11]+u[:,12])/2;sw=(W[:,11]+W[:,12])/2;dx=sm-hm;r=np.linalg.norm(dx,axis=1);dz=sw[:,2]-hw[:,2];r9=np.percentile(r,94);L=r9 if .82*L<r9<1.3*L else L;z=gf(np.sqrt(np.maximum((.98*L)**2-r*r,0))*np.tanh(dz/.06)*.6+dz*.4,sig,mode='nearest')
    for q in(11,12): O[:,q,:2]=u[:,q]-hm;O[:,q,2]=z+W[:,q,2]-sw[:,2]
    for a,b in((23,25),(24,26),(25,27),(26,28),(27,29),(27,31),(28,30),(28,32),(11,13),(12,14),(13,15),(14,16),(15,17),(15,19),(16,18),(16,20)): kn(a,b,O)
    for q in range(11): O[:,q]=(O[:,11]+O[:,12])/2+W[:,q]-sw
    return O
def sprung(d):
    """Hoehe ueber dem Boden in Metern: die Kamera steht fest, also zeigt der Fuss im Bild, wann er abhebt. Nur kurze Fluege zaehlen, langsames Wandern ist Vor- und Zuruecklaufen"""
    from scipy.ndimage import minimum_filter1d as mf,binary_opening
    fps=float(d['fps']);p=weich(d['p'].astype(float)[:,:,:2],d['v'],1.2);W=d['w'].astype(float);q=[(23,25),(24,26),(25,27),(26,28)];m=np.median([np.percentile(np.linalg.norm(p[:,a]-p[:,b],axis=1),90)/np.median(np.linalg.norm(W[:,a]-W[:,b],axis=1)) for a,b in q])
    fu=-p[:,[27,28,29,30,31,32],1].max(1)/m;hu=-(p[:,23,1]+p[:,24,1])/2/m;k=int(.45*fps);bo=gf(mf(fu,2*k+1,mode='nearest'),k*.5,mode='nearest');h=fu-bo;ab=h>.05
    ab&=~(np.gradient(hu)*fps<-3.5);ab=binary_opening(ab,np.ones(3));z=np.zeros(len(h));i=0
    while i<len(h):
        if not ab[i]: i+=1;continue
        j=i
        while j<len(h) and ab[j]: j+=1
        if j-i<.75*fps: a=max(0,i-2);b=min(len(h),j+2);z[a:b]=np.maximum(z[a:b],np.maximum(h[a:b],0))   # laenger fliegt niemand
        i=j
    if 'sprung' in d:   # nur in den angegebenen Zeitfenstern (Bildnummern) wird wirklich gesprungen
        m=np.zeros(len(z),bool)
        for a_,b_ in d['sprung']: m[max(0,int(a_)):int(b_)]=True
        z[~m]=0
    if z.max()>0: print('Spruenge: hoechster %.0f cm'%(z.max()*100))
    return gf(z,.8,mode='nearest')
def sohle(d,an,fu,vorn):
    """Die Tiefe der Fussspitze ist unsicher, dadurch stand die Figur auf Zehenspitzen. Ist der Knoechel im Bild so tief wie sonst beim Stehen, liegt die Sohle flach auf"""
    from scipy.ndimage import percentile_filter as pf
    fps=float(d['fps']);p=weich(d['p'].astype(float)[:,:,:2],d['v'],1.2);W=d['w'].astype(float);m=np.median([np.percentile(np.linalg.norm(p[:,a]-p[:,b],axis=1),90)/np.median(np.linalg.norm(W[:,a]-W[:,b],axis=1)) for a,b in((23,25),(24,26),(25,27),(26,28))])
    h=-p[:,an,1]/m;h=h-pf(h,25,size=int(3*fps)|1,mode='nearest');w=np.clip((.10-h)/.06,0,1);w=gf(w*w*(3-2*w),1.5,mode='nearest')[:,None];e=fu*np.array([1,0,1.])
    e=nz(nz(e)+1.1*nz(vorn*np.array([1,0,1.])));l=np.linalg.norm(fu,axis=1,keepdims=True);flach=nz(e*2.14+np.array([0,-.46,0]))*l;return flach*w+fu*(1-w)
def aufnahme(d,name='video',sig=1.6,M=None,H=None):
    drei='W3' in d   # echte 3D-Punkte (SkillCorner): keine Kamera zu schaetzen
    W=d['W3'].copy() if drei else zweid(d,sig);n=len(W);DR=np.eye(3);auf=np.ones(n,bool)
    if not drei:
        # Kameraneigung und Vorlehnen herausrechnen: in den aufrechtesten Bildern steht der Koerper senkrecht (deshalb vor und nach jeder Bewegung 2 s ruhig stehen)
        gut=d['f']>.5;v_=(W[:,11]+W[:,12]-W[:,27]-W[:,28])/2;lg=np.where(gut,np.linalg.norm(v_,axis=1),0);auf=lg>np.percentile(lg[gut],88)*.96
        # Kamera: Schulter- und Hueftlinie sind im Stand waagrecht. y = a z + b x ergibt Neigung a und Rollen b. Der Rest der Vorlage ist ein Fehler der geschaetzten Tiefe und wird geschert, nicht gedreht (sonst kippt der Rumpf seitlich weg)
        L_=np.concatenate([W[auf,11]-W[auf,12],W[auf,23]-W[auf,24]]);w_=np.ones(len(L_));
        for _ in range(8): A_=np.stack([L_[:,2],L_[:,0]],1);M_=(A_*w_[:,None]).T@A_+np.diag([.004,.06])*len(L_);ko=np.linalg.solve(M_,(A_*w_[:,None]).T@L_[:,1]);w_=1/(1+((L_[:,1]-A_@ko)/.02)**2)
        kp=float(np.clip(np.arctan(ko[0]),-.3,.3));kr=float(np.clip(np.arctan(ko[1]),-.04,.04));DR=(Ro.from_euler('z',-kr)*Ro.from_euler('x',kp)).as_matrix().T;W=W@DR
        v_=(W[:,11]+W[:,12]-W[:,27]-W[:,28])/2;sx=float(np.clip(np.median(v_[auf,0]/v_[auf,1]),-.1,.1));sz=float(np.clip(np.median(v_[auf,2]/v_[auf,1])-np.tan(np.radians(1.5)),-.35,.35));W=W.copy();W[:,:,2]-=sz*W[:,:,1];W[:,:,0]-=sx*W[:,:,1]*.5
        print('Kamera geneigt %.1f, gerollt %.1f Grad, Tiefe geschert %.1f'%(np.degrees(kp),np.degrees(kr),np.degrees(np.arctan(sz))))
    p=lambda i:W[:,i];mi=lambda a,b:(W[:,a]+W[:,b])/2
    hu=mi(23,24);sc=mi(11,12);R=np.tile(np.eye(3),(n,22,1,1));Y=[0,1.,0];Z=[0,0,1.];X=[1.,0,0]
    qh=p(23)-p(24);qs=p(11)-p(12);hoch=sc-hu
    becken=dreh(X,Y,qh,hoch);brust=dreh(X,Y,qs,hoch);R[:,ki('Hips')]=becken
    rv=Ro.from_matrix(brust@np.swapaxes(becken,1,2)).as_rotvec()
    for k,w in(('LowerBack',.33),('Spine',.66),('Spine1',1.)): R[:,ki(k)]=Ro.from_rotvec(rv*w).as_matrix()@becken
    oh=mi(7,8);qk=p(7)-p(8);vor=p(0)-oh;hh=np.cross(vor,nz(qk));kopf=dreh(X,Z,qk,vor);kipp=Ro.from_rotvec(np.array([1,0,0])*np.radians(-8)).as_matrix();kopf=kopf@kipp   # Nase liegt tiefer als die Ohren
    bl=kopf[:,:,2];ne=np.arcsin(np.clip(bl[:,1],-1,1));kn_=float(np.clip(np.median(ne[auf]),-.6,.6));kopf=kopf@Ro.from_rotvec([kn_,0,0]).as_matrix();print('Kopf im Stand um %.0f Grad geneigt, abgezogen'%np.degrees(kn_))
    R[:,ki('Head')]=kopf;rk=Ro.from_matrix(kopf@np.swapaxes(brust,1,2)).as_rotvec();R[:,ki('Neck1')]=Ro.from_rotvec(rk*.5).as_matrix()@brust
    for q,s,(sh,el,wr,pi,ix,hi,kn,an,fe,ze) in(('Left',1,(11,13,15,17,19,23,25,27,29,31)),('Right',-1,(12,14,16,18,20,24,26,28,30,32))):
        R[:,ki(q+'Shoulder')]=brust;oa=p(el)-p(sh);ua=p(wr)-p(el);b=nz(ua)-(nz(ua)*nz(oa)).sum(1,keepdims=True)*nz(oa);vb=brust[:,:,2]*.7-brust[:,:,1]*.0+brust[:,:,1]*.5
        h=hinweis(b,vb);R[:,ki(q+'Arm')]=dreh([s,0,0],Z,oa,h);hz=mi(pi,ix)-p(wr);quer=p(ix)-p(pi);gu=np.zeros((n,1))
        if H is not None:
            iq=0 if s>0 else 1;hw=weich(H['w'][:,iq].astype(float),np.clip(H['s'][:,iq],0,1)[:,None].repeat(21,1),2.)*np.array([1,-1,-1.])@DR;gu=gf(np.clip((H['s'][:,iq]-.4)*3,0,1),2,mode='nearest')[:,None];hz=nz(hz)*(1-gu)+nz(hw[:,9]-hw[:,0])*gu;quer=nz(quer)*(1-gu)+nz(hw[:,5]-hw[:,17])*gu
        a2=nz(oa)-(nz(oa)*nz(ua)).sum(1,keepdims=True)*nz(ua);h2=hinweis(-a2,h)
        R[:,ki(q+'ForeArm')]=dreh([s,0,0],Z,ua,nz(h2+.25*gf(nz(quer),4,axis=0,mode='nearest')));R[:,ki(q+'Hand')]=dreh([s,0,0],Z,gf(nz(hz)*.7+nz(ua)*.3,2,axis=0,mode='nearest'),nz(h2*(1-.75*gu)+(.45+gu)*gf(nz(quer),3,axis=0,mode='nearest')))
        os=p(kn)-p(hi);us=p(an)-p(kn);fu=(p(ze)-p(an)) if drei else sohle(d,an,p(ze)-p(an),becken[:,:,2]);fz=fu*np.array([1,.3,1.]);b=-(nz(us)-(nz(us)*nz(os)).sum(1,keepdims=True)*nz(os));h=hinweis(b,nz(becken[:,:,2]+.8*nz(fz)));R[:,ki(q+'UpLeg')]=dreh([s*2.58,-7.09,0],Z,os,h)
        o2=nz(os)-(nz(os)*nz(us)).sum(1,keepdims=True)*nz(us);h2=hinweis(o2,h);R[:,ki(q+'Leg')]=dreh([s*2.64,-7.25,0],Z,us,nz(h2+.5*nz(fz)));hoc=np.cross(fz,becken[:,:,0]);ho=nz(-us+.0*hoc);R[:,ki(q+'Foot')]=dreh([s*.17,-.46,2.13],Y,fu,ho);R[:,ki(q+'ToeBase')]=R[:,ki(q+'Foot')]
    # Orte: Laengen aus den Punkten (Median), Bein = 1
    J={'Hips':hu,'Neck1':sc,'Head':oh};bein=np.median([np.linalg.norm(p(a)-p(b),axis=1)+np.linalg.norm(p(b)-p(c),axis=1) for a,b,c in((23,25,27),(24,26,28))]);P=np.zeros((n,22,3))
    for k,v in dict(Hips=hu,LowerBack=hu*.8+sc*.2,Spine=hu*.6+sc*.4,Spine1=hu*.3+sc*.7,Neck1=sc,Head=oh,LeftShoulder=sc*.8+p(11)*.2,LeftArm=p(11),LeftForeArm=p(13),LeftHand=p(15),RightShoulder=sc*.8+p(12)*.2,RightArm=p(12),RightForeArm=p(14),RightHand=p(16),LeftUpLeg=p(23),LeftLeg=p(25),LeftFoot=p(27),LeftToeBase=p(31)*.75+p(27)*.25,RightUpLeg=p(24),RightLeg=p(26),RightFoot=p(28),RightToeBase=p(32)*.75+p(28)*.25).items(): P[:,ki(k)]=v
    for q,an,ze in(('Left',27,31),('Right',28,32)): fu=(p(ze)-p(an)) if drei else sohle(d,an,p(ze)-p(an),becken[:,:,2]);P[:,ki(q+'ToeBase')]=p(an)+fu*.75
    if drei:   # Ort und Hoehe stammen aus dem Spiel
        P[:,:,[0,2]]+=d['H3'][:,None,[0,2]];P[:,:,1]+=gf(d['H3'][:,1],1.2,mode='nearest')[:,None];P[:,:,1]-=np.percentile(np.minimum(P[:,ki('LeftToeBase'),1],P[:,ki('RightToeBase'),1]),12)-.03;return mixamo.fertig(name,R,P/bein,1.,float(d['fps']),False)
    # Boden: tiefster Punkt mit Koerperdicke liegt auf; Standfuss bleibt am Ort
    dick=np.full(22,.09);dick[[ki('LeftToeBase'),ki('RightToeBase')]]=.03;dick[[ki('LeftFoot'),ki('RightFoot')]]=.08;dick[[ki('LeftHand'),ki('RightHand')]]=.04
    y=gf((P[:,:,1]-dick*bein/.9).min(1),2,mode='nearest');P[:,:,1]-=y[:,None];ort=np.zeros((n,2));T=P[:,[ki('LeftToeBase'),ki('RightToeBase')]]
    for t in range(1,n): k=int(np.argmin(T[t,:,1]+T[t-1,:,1]));d_=-(T[t,k]-T[t-1,k])[[0,2]];ort[t]=ort[t-1]+np.clip(d_,-.12,.12)
    P[:,:,1]+=sprung(d)[:,None]*bein/.9
    ort=gf(ort,2.5,axis=0,mode='nearest');P[:,:,0]+=ort[:,:1];P[:,:,2]+=ort[:,1:]
    return mixamo.fertig(name,R,P/bein,1.,float(d['fps']),False)

def haende(s,TT,H):
    """Finger nach dem Video: jeder Finger so weit eingerollt wie gesehen"""
    import gelenk,handlesen;g=handlesen.faustgrad(H);TT=[(R.copy(),T.copy()) for R,T in TT];nm=s.f.m.name;AH=[s._ahn(i,s.f.m.par) for i in range(len(nm))]
    for q,iq in(('l',0),('r',1)):
        for t,F in enumerate(TT):
            w=g[t,iq] if t<len(g) else g[-1,iq];wm=float(w.mean());wm=float(np.clip((wm-.38)/.45,0,1));wm=wm*wm*(3-2*wm)
            if wm>.02: gelenk.faust(s,F,q,wm)
    return TT
