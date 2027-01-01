import sys;sys.path.insert(0,'/home/claude/unreal/r4')
import numpy as np,base64,json,struct,os
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation as Ro
sys.path.append('/home/claude/unreal/mocap')
import kleid,anzug
from kleid import *
from fans import K,SC
os.chdir('/home/claude/unreal/r4')
Z=dict(np.load(os.environ.get('ANIM','/home/claude/unreal/r5/anim.npz')));NM=[str(n) for n in Z['namen']];KX=np.array([[0,1.,0],[0,0,1.],[1.,0,0]])*SC;KI=np.linalg.inv(KX)
enc=lambda a:base64.b64encode(np.asarray(a,np.float32).tobytes()).decode()
def groesse(o):
    # echte Koerpergroessen: Torhueter 1,87-1,96 m, Feldspieler im Schnitt 1,83 m (1,72-1,94)
    r=np.random.default_rng(o['id']*7+3);return 1.87+.09*r.random() if o.get('gk') else float(np.clip(r.normal(1.83,.055),1.72,1.94))
def kraeftig(s):
    # Muskeln wie bei Profis (Umfaenge nachgemessen mit mocap/umfang.py): Wade, Unterarm, Hals, Taille/Brust etwas kraeftiger
    jp=s.f.jp;B=s.B;W=s.W;off=np.zeros(len(B));gl=lambda h,m,b:np.exp(-((h-m)/b)**2)
    def lage(a,b): A,E=np.asarray(jp[a],float),np.asarray(jp[b],float);d=E-A;L=np.linalg.norm(d);d/=L;return ((B-A)@d)/L
    for q in 'lr':
        h=lage('calf_'+q,'foot_'+q);w=np.asarray(W('calf_'+q,'calf_'+q));hin=np.clip(.55-s.nb[:,2]*.6,.25,1.15);off+=w*(gl(h,.27,.24)*.0068*hin+gl(h,.6,.3)*.0012)
        h=lage('thigh_'+q,'calf_'+q);w=np.asarray(W('thigh_'+q,'thigh_'+q));off+=w*gl(h,.5,.28)*.0040
        h=lage('lowerarm_'+q,'hand_'+q);w=np.asarray(W('lowerarm_'+q,'lowerarm_'+q));off+=w*(gl(h,.2,.28)*.0042+.0008)
        h=lage('upperarm_'+q,'lowerarm_'+q);w=np.asarray(W('upperarm_'+q,'upperarm_'+q));off+=w*(gl(h,.15,.25)*.0020)
    h=lage('neck_01','head');w=np.asarray(W('neck_01','neck_01'));off+=w*.0050
    y=B[:,1]/B[:,1].max();w=np.asarray(W('spine_01','spine_03'))+0.;off+=np.clip(w,0,1)*(gl(y,.74,.06)*.0060+gl(y,.62,.05)*.0045)
    off=smooth(np.stack([off,off,off],1),IDX,4)[:,0];s.B=B+s.nb*off[:,None]
class Bind(kleid.Spieler):
    def __init__(s,o):
        super().__init__(o);f=s.f;s.orig=dict(s.T);sc=np.median([np.cbrt(np.linalg.det(M[:,:3]@KI)) for M in Z['%d_m'%o['id']][0]])
        if o['id']<900: sc=groesse(o)/(s.B[:,1].max()-s.B[:,1].min());kraeftig(s)
        vs=None
        if o['id']<900:
            sys.path.insert(0,'/home/claude/unreal/r5');import gesicht;vs=gesicht.anwenden(s,o);s.nb=nrm(s.B,IDX)
        s.sc=sc;s.Q=s.B*sc;s.n=s.nb;B=s.B
        s.T={i:(np.eye(3)*sc,np.zeros(3)) for i in range(len(f.m.name))};s.R=np.stack([np.eye(3)*sc]*len(f.m.name));s.t=np.zeros((len(f.m.name),3));x=f.m.M['body'];s.wt=x['w']/x['w'].sum(1,keepdims=True)
        mk=(ss(.21,.16,np.abs(B[:,0]))*ss(1.10,1.16,B[:,1])*ss(1.45,1.40,B[:,1])*(B[:,2]>-.02))[:,None];s.Qc=s.Q*(1-mk)+(smooth(s.Q,IDX,24)+s.n*.004)*mk;s.nc=nrm(s.Qc,IDX);s.dreh=[]
        ms={k:dict(v) for k,v in s.ms.items()};H=B[:,1].max()
        hR,ht=s.orig[f.m.name.index('head')];hI=np.linalg.inv(hR)
        for q in('hair','eye','brow'):
            P_=(F(ms[q]['pos'],3)-ht)@hI.T
            if vs is not None: P_=P_+vs(P_,q=='eye')
            ms[q]['pos']=enc(P_*sc)
        bp=F(ms['body']['bp'],4)[:,:3];of=np.median(B-bp*H,0);cb=F(ms['cloth']['bp'],4)[:,:3];ms['cloth']['pos']=enc((cb*H+of)*sc);s.ms=ms
    def arme(s,x,nm): s.dreh=[]
class Fang:
    def __init__(s): s.p=[]
    def prim(s,p,n,uv,t,m,uv1=None): s.p.append((np.asarray(p,float),np.asarray(n,float),np.asarray(uv,float),np.asarray(t,int),m,None if uv1 is None else np.asarray(uv1,float)));return 1
    def add(s,n,pr): pass
    def save(s,f): pass
def freidrehen(s,TT):
    # je drittes Bild kleinste Armdrehung suchen, zeitlich glaetten
    f=s.f;nm=f.m.name;x=f.m.M['body'];W=s.W;jp=f.jp;B=s.B;ru=np.where(W('spine','pelvis')>.6)[0][::2];J=x['j'][ru];w=x['w'][ru];N=len(TT);kn=np.arange(0,N,3);iS=nm.index('spine_03');al_=np.radians([0,6,12,18,25,32,40]);be_=np.radians([0,-10,10,-22,22,-35,35,-50,50]);E={}
    def R_(a,w_): a=a/np.linalg.norm(a);k=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(w_)*k+(1-np.cos(w_))*k@k
    for q in 'lr':
        ip,il,ih=[nm.index(b+q) for b in('upperarm_','lowerarm_','hand_')];m=np.where(W('lowerarm_'+q,'hand_'+q)>.5)[0][::12];sg=1 if jp['upperarm_'+q][0]>0 else -1;K=[]
        for fr in kn:
            R,t=TT[fr];pt=lambda i,p:R[i]@p+t[i];S,El,Ha=pt(ip,jp['upperarm_'+q]),pt(ip,jp['lowerarm_'+q]),pt(il,jp['hand_'+q]);V=np.zeros((len(ru),3));Nn=np.zeros((len(ru),3))
            for k in range(4): V+=w[:,k:k+1]*(np.einsum('nij,nj->ni',R[J[:,k]],B[ru])+t[J[:,k]]);Nn+=w[:,k:k+1]*np.einsum('nij,nj->ni',R[J[:,k]],s.nb[ru])
            Nn/=np.linalg.norm(Nn,axis=1,keepdims=True);P=np.zeros((len(m),3))
            for k in range(4): P+=x['w'][m,k:k+1]*(np.einsum('nij,nj->ni',R[x['j'][m,k]],B[m])+t[x['j'][m,k]])
            tr=cKDTree(V);vor=R[iS]@np.array([0,0,1.]);vor/=np.linalg.norm(vor);C=[];PP=[]
            for a in al_:
                A1=R_(vor,a*sg);ax=A1@(El-S)
                for b in be_: A2=R_(ax,b);H2=A2@(A1@(Ha-S))+S;C.append((abs(a)+.4*abs(b)+1.6*abs(H2[1]-Ha[1])+3*max(0,(Ha-H2)@vor),a,b));PP.append((P-S)@(A2@A1).T+S)
            Q=np.concatenate(PP);d,i=tr.query(Q,k=2);v=((Q[:,None]-V[i])*Nn[i]).sum(2).mean(1);v=np.where(d[:,0]<.12,v,.1).reshape(len(C),-1).min(1);C=np.array(C);ok=v>.042*s.sc;K.append(C[ok][np.argmin(C[ok,0]),1:] if ok.any() else C[np.argmax(v),1:])
        K=np.array(K);K=np.stack([np.interp(np.arange(N),kn,gaussian_filter1d(np.maximum(K[:,0],0),1.6,mode='nearest')*1.08),np.interp(np.arange(N),kn,gaussian_filter1d(K[:,1],1.6,mode='nearest'))],1);E[q]=K
        kl=[i for i in range(len(nm)) if ip in s._ahn(i,f.m.par)]
        for fr in range(N):
            R,t=TT[fr];S=R[ip]@jp['upperarm_'+q]+t[ip];El=R[ip]@jp['lowerarm_'+q]+t[ip];vor=R[iS]@np.array([0,0,1.]);A1=R_(vor,K[fr,0]*sg);A=R_(A1@(El-S),K[fr,1])@A1
            for i in kl: R[i]=A@R[i];t[i]=A@(t[i]-S)+S
    return E
def glaetten(roh,sc):
    # Gewichte ueber das Stoffnetz verteilen (kein Zackensaum); Kragen, Buendchen, Saeume uebernehmen die Gewichte des Stoffs darunter
    from scipy.sparse import coo_matrix
    for haupt,band,it in(('Trikot_',('Trikotsaum','Kragen'),45),('Hose_',('Hosensaum','Bund_'),14)):
        I=[i for i,q in enumerate(roh) if haupt in q[4]];Bd=[i for i,q in enumerate(roh) if any(g in q[4] for g in band) and 'Stutzen' not in q[4] and 'Schuh' not in q[4]]
        if not I: continue
        P=np.concatenate([roh[i][0] for i in I]);_,k=np.unique(np.round(P/2e-4).astype(int),axis=0,return_inverse=True);k=k.ravel();n=k.max()+1;of=np.cumsum([0]+[len(roh[i][0]) for i in I]);T=np.concatenate([k[roh[i][3]+of[j]] for j,i in enumerate(I)]);e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr();A.data[:]=1;g=np.maximum(np.asarray(A.sum(1)).ravel(),1);W=np.concatenate([roh[i][6]/roh[i][6].sum(1,keepdims=True) for i in I]);w=np.zeros((n,W.shape[1]));c=np.bincount(k,minlength=n);np.add.at(w,k,W);w/=c[:,None]
        for _ in range(it): w=.35*w+.65*(A@w)/g[:,None]
        for j,i in enumerate(I): roh[i]=roh[i][:6]+(w[k[of[j]:of[j+1]]],)
        X=np.zeros((n,3));np.add.at(X,k,P);X/=c[:,None];be=np.unique(T);tr=cKDTree(X[be])
        for i in Bd: d,q=tr.query(roh[i][0],k=6);h=1/(d+.0015)**2;roh[i]=roh[i][:6]+((w[be][q]*h[:,:,None]).sum(1)/h.sum(1)[:,None],)
def hecht(s,TT,rr,ab=380,tk=409,kurz=.38):
    # Gegentor: Torwart springt zu spaet, der Ball ist schon vorbei
    import parade,match;B=Z['ball'].astype(float);nm=s.f.m.name;ip=nm.index('pelvis');R,t=TT[ab];p=R[ip]@s.f.jp['pelvis']+t[ip];yaw=rr[ab,3];li=np.array([np.cos(yaw),0,-np.sin(yaw)]);o=np.array([p[0],0,p[2]]);k=min(range(388,408),key=lambda i:abs((B[i]-o)@np.array([np.sin(yaw),0,np.cos(yaw)])-.35));z=B[k]-li*kurz;z[1]=max(z[1],.75);print('Hechtsprung: Ball',B[k].round(2),'seitlich',round(float((B[k]-o)@li),2))
    H,I,_=parade.halte(s,'hechtLinks',0,z,len(TT),tk,(p[0],p[2]),yaw);H=match.fein(s,H)[0];aus=list(TT)
    for i in range(ab-4,len(TT)):
        w=min(1,(i-ab+5)/11);w=w*w*(3-2*w)
        if w>=1: aus[i]=H[i];continue
        A,a=TT[i];C,c=H[i];q=Ro.from_matrix(A/s.sc);D=(Ro.from_rotvec((Ro.from_matrix(C/s.sc)*q.inv()).as_rotvec()*w)*q).as_matrix()*s.sc;jp=np.array([s.f.jp.get(n,s.f.jp['pelvis']) for n in nm]);J=(np.einsum('nij,nj->ni',A,jp)+a)*(1-w)+(np.einsum('nij,nj->ni',C,jp)+c)*w;aus[i]=(D,J-np.einsum('nij,nj->ni',D,jp))
    return aus
K3=dict(sh=311,tk=320,yaw=-1.37,ort=(47.35,1.55))
def mische(s,TT,H,ab,n=9):
    nm=s.f.m.name;jp=np.array([s.f.jp.get(q,s.f.jp['pelvis']) for q in nm]);aus=list(TT)
    for i in range(ab-n,len(TT)):
        w=min(1,(i-ab+n+1)/(n+1.));w=w*w*(3-2*w)
        if w>=1: aus[i]=H[i];continue
        A,a=TT[i];C,c=H[i];q=Ro.from_matrix(A/s.sc);D=(Ro.from_rotvec((Ro.from_matrix(C/s.sc)*q.inv()).as_rotvec()*w)*q).as_matrix()*s.sc;J=(np.einsum('nij,nj->ni',A,jp)+a)*(1-w)+(np.einsum('nij,nj->ni',C,jp)+c)*w;aus[i]=(D,J-np.einsum('nij,nj->ni',D,jp))
    return aus
K4=dict(sh=296,tk=304,yaw=-1.34,ort=(48.75,.15),art='sprung',vor=2.35,seit=.95,h=.40)
if 'anim_k4' in os.environ.get('ANIM',''): K3=K4
TRK=[(120,38,224,'tempo'),(150,38,224,'haken'),(258,38,204,'ueber')]
def block3(s,N):
    # Eins gegen eins: Torwart setzt den grossen Block
    sys.path.insert(0,'/home/claude/unreal/mocap');import nachbau,match;k=K3;y=k['yaw'];v=np.array([np.sin(y),0,np.cos(y)]);l=np.array([np.cos(y),0,-np.sin(y)]);o=np.array([k['ort'][0],0,k['ort'][1]]);H,I,_=nachbau.halte(s,k.get('art','block'),0,o+v*k.get('vor',.5)+l*k.get('seit',.82)+np.array([0,k.get('h',.30),0]),N,k['tk'],k['ort'],y,3);return match.fein(s,H)[0],I['treff'],v,l
KARTE=None
def einer(o,TTv=None,rv=None,name=None):
    kleid.Spieler=Bind;anzug.Spieler=Bind;fa=Fang();anzug.Glb=lambda:fa;DUO=anzug.DU;alt=DUO['O'];DUO=dict(DUO);DUO['O']=[o];anzug.DU=DUO;tmp=anzug.unter
    anzug.baue([],'x',lambda q:False);s=Bind(o);f=s.f;nm=f.m.name;x=f.m.M['body'];sc=s.sc;HFa=anzug.HF.get(o['id'])
    ix={n:k for k,n in enumerate(NM)}
    if KARTE and str(name).endswith('900'):
        q=KARTE;import griff;_,E4,n4,_=griff.rechne(s,q);V=E4*sc;fa.p.append((V,np.tile(n4,(4,1)),np.array([[0,0],[1,0],[1,1],[0,1.]]),np.array([[0,1,2],[0,2,3]]),'M_Karte_'+q,None))
    if o['gk']:
        W=s.W;h=(W('hand_l','hand_l')+W('hand_r','hand_r'));fi=sum(np.asarray(W(a,a)) for a in nm if a and any(z in a for z in('index_','middle_','ring_','pinky_','thumb_')));g=np.asarray(h)+np.asarray(fi);nn=s.n;Bu=np.zeros(len(s.B))
        for q_ in 'lr':   # Bund ueber dem Handgelenk
            A_,E_=np.asarray(f.jp['lowerarm_'+q_],float),np.asarray(f.jp['hand_'+q_],float);d_=E_-A_;h_=((s.B-A_)@d_)/(d_@d_);Bu+=np.asarray(W('lowerarm_'+q_,'hand_'+q_))*(h_>.80)*(h_<1.12)
        g=np.maximum(g,Bu);tz=IDX[(g[IDX]>.45).all(1)];hh_=np.zeros(len(s.B));inn_=np.zeros(len(s.B))
        for q_ in 'lr':
            import fest;_,pal_,_=fest.handmass(s,q_);m_=(s.B[:,0]*f.jp['hand_'+q_][0]>0);inn_[m_]=(s.nb@pal_)[m_];A_,E_=np.asarray(f.jp['lowerarm_'+q_],float),np.asarray(f.jp['hand_'+q_],float);d_=E_-A_;hh_[m_]=(((s.B-A_)@d_)/(d_@d_))[m_]
        # Latex dick und weich auf der Innenhand, Rueckhand flacher, Bund eng mit Wulst
        dick=(.0050+.0050*np.clip(np.asarray(h),0,1)+.0022*np.clip(inn_,0,1)+.0030*np.exp(-((hh_-.83)/.03)**2)-.0025*((hh_<1.02)&(hh_>.86)))[:,None];V_=s.Q+nn*dick;ti=inn_[tz].mean(1);tb=hh_[tz].mean(1);bund=tb<1.03
        for ma_,mk_ in(('M_Handschuh',(~bund)&(ti>.12)),('M_HandschuhR',(~bund)&(ti<=.12)),('M_HandschuhB',bund)):
            fa.p.append((V_,nn.copy(),np.asarray(x['uv'],float),tz[mk_],ma_,None))
    # Schuhe: Stutzen sauber umschlossen, Kragen, Zunge, Schnuerung, Stollen
    import schuh;ob=[i for i,p in enumerate(fa.p) if p[4].startswith('M_Schuh_')];so=[i for i,p in enumerate(fa.p) if p[4]=='M_Sohle' and len(p[0])>200];st=[i for i,p in enumerate(fa.p) if p[4].startswith('M_Stutzen_')]
    if len(ob)==1 and len(so)==1 and len(st)==1:
        Fu={};
        for q_ in 'lr': fo_=np.asarray(f.jp['foot_'+q_],float);Fu[1 if fo_[0]>0 else -1]=(fo_,np.asarray(f.jp['ball_'+q_],float))
        po=fa.p[ob[0]];ps=fa.p[so[0]];pk=fa.p[st[0]];P_,n_,T_,G_,Tk_=schuh.passform(np.asarray(po[0],float)/sc,np.asarray(po[3]),np.asarray(pk[0],float)/sc,np.asarray(pk[3]),Fu);X_=schuh.teile(P_,T_,np.asarray(ps[0],float)/sc,np.asarray(ps[3]),Fu);uo=np.stack([(P_[:,2]+.068)/.292,1-(P_[:,1]+.008)/.106],1)
        fa.p[ob[0]]=(P_*sc,n_,uo,T_,po[4],None);fa.p[st[0]]=(pk[0],pk[1],pk[2],Tk_,pk[4],pk[5])
        for q_ in G_: fa.p.append((np.asarray(q_[0])*sc,q_[1],q_[2],np.asarray(q_[3]),'M_SchuhKragen',None))
        for q_ in X_: fa.p.append((q_[0]*sc,q_[1],q_[2],q_[3],q_[4],None))
    if os.environ.get('FRISUR','1')=='1':   # Haare wachsen aus der Kopfhaut
        import frisur;fa.p=[q for q in fa.p if not q[4].startswith(('M_Haar_','M_Straehne_'))];V_,n_,U_,T_=frisur.haare(np.asarray(s.B),np.asarray(s.nb),IDX,o['id'],14000);fa.p.append((V_*sc,n_,U_,T_,'M_Straehne_%d'%o['id'],None))
    if TTv is None:
        M=Z['%d_m'%o['id']];ix={n:k for k,n in enumerate(NM)};N=len(M);TT=[]
        for fr in range(N):
            R=np.zeros((len(nm),3,3));t=np.zeros((len(nm),3))
            for i in range(len(nm)):
                k=next((ix[nm[p]] for p in s._ahn(i,f.m.par) if nm[p] in ix),0);A=M[fr,k];R[i]=A[:,:3]@KI;t[i]=A[:,:3]@KI@f.off+A[:,3]
            TT.append((R,t))
        rr=Z['%d_r'%o['id']]
        if o['id'] not in(901,902):
            sys.path.insert(0,'/home/claude/unreal/mocap');import match,ball;E_=ball.kontakte().get(o['id'],[]);TT=match.uebertrage(s,rr,[(e[0],e[1]) for e in E_],o['id'],None,[e[0] for e in E_ if e[2]>9 and e[4]>12],Z['ball'])
        if o['id']==201 and 'anim_k2' in os.environ.get('ANIM',''): TT=hecht(s,TT,rr)
        if o['id']==201 and ('anim_k3' in os.environ.get('ANIM','') or 'anim_k4' in os.environ.get('ANIM','')): TT=mische(s,TT,block3(s,len(TT))[0],K3['tk']-(24 if K3.get('art')=='sprung' else 16))
        if 'anim_k4' in os.environ.get('ANIM',''):
            import trick
            for tf,wer,opf,art in TRK:
                if o['id'] in(wer,opf): q=Z['%d_r'%wer].astype(float);vo=q[min(tf+4,len(q)-1),[0,2]]-q[max(tf-14,0),[0,2]];vo/=np.linalg.norm(vo);we=np.array(Z['weg_%d'%tf],float);TT=trick.trick(s,TT,tf,art if o['id']==wer else 'opfer',we,vo)
        if 'anim_g' in os.environ.get('ANIM',''):
            import angriff;TT=angriff.spieler(s,o['id'],TT,rr,mische)
        if any(q in os.environ.get('ANIM','') for q in ('anim_k5','anim_k6')):
            import klau;TT=klau.spieler(s,o['id'],TT,rr,mische)
        freidrehen(s,TT)
        import glatt;TT=glatt.weich(s,TT,1.0 if o['id']!=201 else 1.3,[int(e[0]) for e in E_] if o['id'] not in(901,902) else ())
    else: TT=TTv;N=len(TT)
    import glatt;TT=glatt.hoch(s,TT);FPS=60.;Nr=N;N=len(TT)   # 60 Bilder/s, kubisch dazwischen
    JO=[i for i in range(len(nm)) if nm[i] in ix];pos={i:k+1 for k,i in enumerate(JO)};bein=[i for i in JO if any(z in nm[i] for z in('thigh','calf','foot','ball'))];jd=np.array([pos.get(i,0) for i in range(len(nm))]);mapj=np.array([pos.get(next((p for p in s._ahn(i,f.m.par) if p in pos),JO[0])) for i in range(len(nm))])
    WB=np.zeros((len(s.B),len(JO)+1))
    for k in range(4): np.add.at(WB,(np.arange(len(s.B)),mapj[x['j'][:,k]]),x['w'][:,k])
    WB/=WB.sum(1,keepdims=True);hd=pos[nm.index('head')] if nm.index('head') in pos else pos[JO[0]];pv=pos[nm.index('pelvis')];BL=[pos[i] for i in bein];FU=[pos[i] for i in JO if any(z in nm[i] for z in('foot','ball'))]
    fm=np.where(WB[:,FU].sum(1)>.9)[0];tf=cKDTree(s.B[fm]);pr=[];roh=[]
    for p,n,uv,t,m,uv1 in fa.p:
        q=p/sc
        if any(z in m for z in('Haar','Straehne','Auge','Braue')): w=np.zeros((len(q),WB.shape[1]));w[:,hd]=1
        elif 'Schuh' in m or ('Sohle' in m and len(p)!=18): d,i=tf.query(q,k=6);g=1/(d+.004)**2;w=(WB[fm][i]*g[:,:,None]).sum(1);z=np.zeros_like(w);z[:,FU]=w[:,FU];w=z
        elif 'Karte' in m: w=np.zeros((len(q),WB.shape[1]));w[:,pos[nm.index('hand_'+m[-1])]]=1
        elif 'Fahne' in m or ('Sohle' in m and len(p)==18): w=np.zeros((len(q),WB.shape[1]));w[:,pos[nm.index('hand_r')]]=1
        else:
            kk=1 if 'Haut' in m else 4 if 'Stutzen' in m else 8;d,i=s.tree.query(q,k=kk);
            if kk==1: w=WB[i]
            else: g=1/(d+(.0015 if 'Stutzen' in m else .012))**2;w=(WB[i]*g[:,:,None]).sum(1)
            if ('Trikot' in m or 'Kragen' in m): w/=w.sum(1,keepdims=True);b=w[:,BL].sum(1);w[:,BL]*=.92;w[:,pv]+=b*.08
            if os.environ.get('JACKE') and ('Trikot' in m or 'Kragen_Trainer' in m or 'Reiss' in m): w/=w.sum(1,keepdims=True);b=w[:,hd].copy();w[:,hd]=0;w[:,pos[nm.index('neck_01')]]+=b*.35;w[:,pos[nm.index('spine_03')]]+=b*.65   # Stehkragen gehoert zur Jacke, nicht zum Kopf
        roh.append((p,n,uv,t,m,uv1,w))
    glaetten(roh,sc)
    for p,n,uv,t,m,uv1,w in roh:
        o4=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,o4,1);w4/=w4.sum(1,keepdims=True);o4=np.where(w4>0,o4,0);pr.append((p,n,uv,t,m,uv1 if uv1 is not None else uv,o4,w4))
    # GLB mit Skelett und Bewegung
    b=bytearray();bv=[];ac=[]
    def view(a,tg=None):
        while len(b)%4: b.append(0)
        d={'buffer':0,'byteOffset':len(b),'byteLength':a.nbytes}
        if tg: d['target']=tg
        bv.append(d);b.extend(a.tobytes());return len(bv)-1
    def acc(a,ty,ct,tg=None,mm=False):
        a=np.ascontiguousarray(a);d={'bufferView':view(a,tg),'componentType':ct,'count':len(a),'type':ty}
        if mm: a2=a.reshape(len(a),-1);d['min']=a2.min(0).tolist();d['max']=a2.max(0).tolist()
        ac.append(d);return len(ac)-1
    D_={}
    for q in pr: D_.setdefault(q[4],[]).append(q)
    pr=[]
    for m,L in D_.items():   # gleiche Materialien zusammenlegen
        of=np.cumsum([0]+[len(q[0]) for q in L]);pr.append(tuple(np.concatenate([np.asarray(q[k])+(of[i] if k==3 else 0) for i,q in enumerate(L)]) if k!=4 else m for k in range(8)))
    if os.environ.get('SAUM','0')=='1':   # Trikot faellt an der Huefte an statt wie eine Glocke abzustehen: Luft zum Koerper nach unten hin verkleinern, Hosenbund entsprechend enger
        sch_=f.jp["upperarm_l"][1]*sc+.06;KB_=s.B*sc;KB_=KB_[(np.abs(KB_[:,0])<.25)&(KB_[:,1]<sch_)];tB=cKDTree(KB_);zf=np.random.RandomState(o['id']*7);ph_=zf.rand(4)*6.28;zz=.8+zf.rand()*.45
        # Saum hinten so lang wie vorn (echte Trikots sind hinten eher laenger): Saumhoehe je Richtung bestimmen und den unteren Teil darauf strecken
        PT_=np.concatenate([np.asarray(q[0],float) for q in pr if q[4].startswith('M_Trikot')]);PT_=PT_[(sch_-PT_[:,1]>.20)&(np.abs(PT_[:,0])<.21)];wb_=np.linspace(-np.pi,np.pi,181);wp_=np.arctan2(PT_[:,0],PT_[:,2]);hb_=np.full(181,np.nan)
        for n_,x in enumerate(wb_):
            q=np.abs(np.angle(np.exp(1j*(wp_-x))))<.030
            if q.any(): hb_[n_]=PT_[q,1].min()
        ok_=~np.isnan(hb_);hb_=np.interp(wb_,wb_[ok_],hb_[ok_]);hb_=np.convolve(np.r_[hb_[-3:-1],hb_,hb_[1:3]],[.1,.2,.4,.2,.1],'same')[2:-2];zs_=np.nanpercentile(hb_,12);so_=np.minimum(sch_-.22,np.min(hb_)+.30)
        def laenger(p_):
            w_=np.arctan2(p_[:,0],p_[:,2]);h_=np.interp(w_,wb_,hb_);t_=np.clip((so_-p_[:,1])/np.maximum(so_-h_,.05),0,1);return -np.clip(h_-(zs_-.012*np.clip(-np.cos(w_),0,1)),-.03,.14)*t_**1.3
        SCH2=os.environ.get('SCHNITT','2')=='2'
        if SCH2:
            CZ_=float(np.median(PT_[:,2]));ALL_=np.concatenate([np.asarray(q[0],float) for q in pr if q[4].startswith('M_Trikot_')]);rf_=ALL_[(np.abs(sch_-ALL_[:,1]-.30)<.022)&(np.abs(ALL_[:,0])<.225)];WB2=np.linspace(-np.pi,np.pi,73);wr_=np.arctan2(rf_[:,0],rf_[:,2]-CZ_);rr_=np.hypot(rf_[:,0],rf_[:,2]-CZ_);RB2=np.array([np.median(rr_[np.abs(np.angle(np.exp(1j*(wr_-x))))<.13]) if (np.abs(np.angle(np.exp(1j*(wr_-x))))<.13).any() else np.nan for x in WB2]);ok2=~np.isnan(RB2);RB2=np.interp(WB2,WB2[ok2],RB2[ok2]);RB2=np.convolve(np.r_[RB2[-4:-1],RB2,RB2[1:4]],np.ones(5)/5,'same')[3:-3];print('Brust breit %.3f'%(2*RB2.max()))
            wo_=s.W('upperarm_l','lowerarm_l')+s.W('upperarm_r','lowerarm_r');ARMK=s.B[wo_>.6]*sc;WA_=wo_;GB_=cKDTree(s.B*sc);ARMB=cKDTree(ARMK);ARM2={(1 if f.jp['upperarm_'+q][0]>0 else -1):(np.asarray(f.jp['upperarm_'+q],float)*sc,np.asarray(f.jp['lowerarm_'+q],float)*sc) for q in 'lr'}
        FELD_=[]
        for i,q in sorted(enumerate(pr),key=lambda x:not x[1][4].startswith('M_Trikot_')):   # erst das Trikot, dann Kragen und Saum: die Baender folgen genau dem Stoff, an dem sie haengen
            tri=q[4].startswith(('M_Trikot','M_Kragen','M_Trikotsaum'));ho=q[4].startswith(('M_Hose_','Bund_','M_Bund'))
            if not(tri or ho): continue
            p_=np.asarray(q[0],float);d,j=tB.query(p_,k=30);C=KB_[j].mean(1);v=p_-C;v[:,1]*=.15;D_n=np.linalg.norm(v,axis=1);u=v/np.maximum(D_n,1e-6)[:,None];tief=sch_-p_[:,1]
            if tri:
                w=np.clip((tief-.20)/.26,0,1);w=w*w*(3-2*w)*np.clip(np.maximum((tief-.30)/.05,(.235-np.abs(p_[:,0]))/.02),0,1);wi=np.arctan2(p_[:,0],p_[:,2]);falt=.0045*np.sin(5*wi+ph_[0]+p_[:,1]*9)+.003*np.sin(9*wi+ph_[1]-p_[:,1]*14);ziel=.021*zz+falt*np.clip((tief-.3)/.2,0,1);neu=np.where(D_n>ziel,ziel+(D_n-ziel)*.22,D_n)
            else:
                ob=p_[:,1].max();w=np.clip(1-(ob-p_[:,1]-.10)/.10,0,1);ziel=.010;neu=np.where(D_n>ziel,ziel+(D_n-ziel)*.12,D_n)
            z_=u*((neu-D_n)*w)[:,None];
            if tri and SCH2:   # Schnitt nach Jaschas Trikotfotos (31.12.2026): Seiten fallen gerade, der Saum ist nicht weiter als die Brust; Aermel liegen mit 1 bis 2 Fingern Luft am Arm und stehen unten nicht ab
                r_=np.hypot(p_[:,0],p_[:,2]-CZ_);wi2=np.arctan2(p_[:,0],p_[:,2]-CZ_);gr_=np.interp(wi2,WB2,RB2);rk_=np.hypot(C[:,0],C[:,2]-CZ_)+.011;zi_=np.maximum(np.minimum(r_,gr_*(1-.03*np.clip((tief-.35)/.3,0,1))),rk_);t2=np.clip((tief-.24)/.10,0,1)*np.clip(((.25+.09*np.clip((tief-.30)/.06,0,1))-np.abs(p_[:,0]))/.02,0,1);ra_=np.stack([p_[:,0]/np.maximum(r_,1e-6),0*r_,(p_[:,2]-CZ_)/np.maximum(r_,1e-6)],1)
                alt_=p_+z_;rn_=np.hypot(alt_[:,0],alt_[:,2]-CZ_);z_=z_+ra_*(np.minimum(zi_-rn_,0)*t2)[:,None]
                for sq_ in(-1,1):
                    A_,B_=ARM2[sq_];ax_=(B_-A_)/np.linalg.norm(B_-A_);ta_=((p_-A_)@ax_)/np.linalg.norm(B_-A_);am_=(p_[:,0]*sq_>0)*np.clip((WA_[GB_.query(p_,k=16)[1]].mean(1)-.55)/.35,0,1);da_,ja_=ARMB.query(p_,k=12);ca_=ARMK[ja_].mean(1);va_=p_-ca_;va_-=(va_@ax_)[:,None]*ax_;dn_=np.linalg.norm(va_,axis=1);zl_=.0135;ne_=np.where(dn_>zl_,zl_+(dn_-zl_)*.30,dn_);wa_=np.clip((ta_-.20)/.22,0,1)*am_;z_=z_+va_/np.maximum(dn_,1e-6)[:,None]*((ne_-dn_)*wa_)[:,None]
            g_,k_=cKDTree(p_).query(p_,k=60);h_=np.exp(-(g_/.018)**2);h_/=h_.sum(1,keepdims=True)
            for _ in range(4): z_=np.einsum('nk,nkd->nd',h_,z_[k_])
            if tri: rw_=np.clip(-np.cos(np.arctan2(p_[:,0],p_[:,2])),0,1);z_[:,1]-=(.055 if SCH2 else .075)*rw_**.8*np.clip((tief-.22)/.24,0,1)**1.3*np.clip(((.235+.09*np.clip((tief-.30)/.06,0,1)*SCH2)-np.abs(p_[:,0]))/.03,0,1)   # hinten laenger, ganz weich
            if SCH2 and tri:
                if q[4].startswith('M_Trikot_'): FELD_.append((cKDTree(p_),z_))
                elif FELD_: dd_,jj_=FELD_[0][0].query(p_,k=10);gg_=1/(dd_+.002)**2;gg_/=gg_.sum(1,keepdims=True);z_=np.einsum('nk,nkd->nd',gg_,FELD_[0][1][jj_])
            p2=p_+z_;T_=np.asarray(q[3]).reshape(-1,3);_,e_,b_=np.unique(np.round(p_/2e-4).astype(int),axis=0,return_index=True,return_inverse=True);b_=b_.ravel();c_=np.cross(p2[T_[:,1]]-p2[T_[:,0]],p2[T_[:,2]]-p2[T_[:,0]]);nn=np.zeros((len(e_),3))
            for q1 in range(3):
                for q2 in range(3): nn[:,q2]+=np.bincount(b_[T_[:,q1]],c_[:,q2],len(e_))
            nn=(nn/(np.linalg.norm(nn,axis=1,keepdims=True)+1e-12))[b_];alt=np.asarray(q[1],float);nn*=np.where((nn*alt).sum(1,keepdims=True)<0,-1,1);mi_=np.clip(np.linalg.norm(z_,axis=1)/.006,0,1)[:,None];nn=alt*(1-mi_)+nn*mi_;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12
            pr[i]=(p2,nn.astype(np.asarray(q[1]).dtype))+tuple(q[2:])
    REIN=o['id']==900   # Schiedsrichter und Assistenten: Trikot IMMER in der Hose (Jascha, 1.1.2027 21:22)
    if REIN:
        bp_=np.concatenate([np.asarray(q[0],float)[np.unique(q[3])] for q in pr if q[4].startswith('M_Bund_')]);cz_=float(np.median(bp_[:,2]));oben=float(np.percentile(bp_[:,1],97));wb3=np.linspace(-np.pi,np.pi,73);wk=np.arctan2(bp_[:,0],bp_[:,2]-cz_);rk=np.hypot(bp_[:,0],bp_[:,2]-cz_);um=np.array([np.percentile(rk[np.abs(np.angle(np.exp(1j*(wk-x))))<.14],85) for x in wb3]);zf3=np.random.RandomState(900).rand(4)*6.28
        for i,q in enumerate(pr):
            if not q[4].startswith('M_Trikot_'): continue
            p_=np.asarray(q[0],float).copy();w_=np.arctan2(p_[:,0],p_[:,2]-cz_);r_=np.hypot(p_[:,0],p_[:,2]-cz_);R_=np.interp(w_,wb3,um);h_=p_[:,1]-oben;rumpf=(np.abs(p_[:,0])<.24)
            # Bausch: direkt ueber dem Bund 12 bis 20 mm weiter als der Bund, faellt ein Stueck ueber ihn, nach oben auslaufend; darunter steckt der Stoff hinter dem Bund
            fa_=.004*np.sin(7*w_+zf3[0])+.003*np.sin(13*w_+zf3[1]);bau=R_+(.005+.8*fa_)*np.clip((h_+.014)/.016,0,1)**.5*np.clip(1-(h_-.02)/.10,0,1);inn=R_-.016
            ziel=np.where(h_>-.014,bau,inn);g_=np.where(h_>-.014,np.clip(1-(h_-.015)/.13,0,1),1.);g_=g_*g_*(3-2*g_);r2=np.where(h_>-.014,np.where(h_<.03,ziel,np.maximum(r_*1.,0)*(1-g_)+ziel*g_),ziel);f_=np.where(rumpf&(h_<.15),r2/np.maximum(r_,1e-6),1.)
            p_[:,0]*=f_;p_[:,2]=cz_+(p_[:,2]-cz_)*f_;pr[i]=(p_,)+tuple(q[1:])
            T_=np.asarray(q[3]).reshape(-1,3);_,b_=np.unique(np.round(np.asarray(q[0],float)/2e-4).astype(int),axis=0,return_inverse=True);b_=b_.ravel();c_=np.cross(p_[T_[:,1]]-p_[T_[:,0]],p_[T_[:,2]]-p_[T_[:,0]]);nn=np.stack([sum(np.bincount(b_[T_[:,k]],c_[:,d],b_.max()+1) for k in range(3)) for d in range(3)],1)[b_];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12;alt=np.asarray(q[1],float);nn*=np.where((nn*alt).sum(1,keepdims=True)<0,-1,1);m_=np.clip(1-(h_-.12)/.05,0,1)[:,None]*rumpf[:,None];nn=alt*(1-m_)+nn*m_;nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-12;pr[i]=(p_,nn.astype(np.asarray(q[1]).dtype))+tuple(q[2:])
    if os.environ.get('SAUMTEST'): __import__('pickle').dump(([(q[0],q[3],q[4]) for q in pr],s.B*sc),open(os.environ['SAUMTEST'],'wb'));raise SystemExit
    # Trikot ueber der Hose: Hosenbund darunter etwas nach innen, damit nichts durch den Stoff sticht
    tr_=[i for i,q in enumerate(pr) if q[4].startswith('M_Trikot_')]
    if tr_ and not REIN:
        sa_=min(np.asarray(pr[i][0])[np.unique(pr[i][3]),1].min() for i in tr_)
        for i,q in enumerate(pr):
            if q[4].startswith(('M_Hose_','Bund_','M_Bund')):
                p_=np.asarray(q[0],float);n_=np.asarray(q[1],float);h_=np.clip((p_[:,1]-sa_-.004)/.030,0,1);h_=h_*h_*(3-2*h_)
                if p_[:,1].max()>sa_+.02: pr[i]=(p_-n_*(float(os.environ.get('EIN','.008'))*h_)[:,None],)+tuple(q[1:])
    # Haut unter Hose und Trikot weglassen: was es nicht gibt, kann nicht durch den Stoff stechen
    if os.environ.get('HAUTWEG','1')=='1' and tr_:
        ho_=[i for i,q in enumerate(pr) if q[4].startswith('M_Hose_')];hs_=[i for i,q in enumerate(pr) if q[4].startswith('M_Hosensaum')]
        if ho_ and hs_:
            u_=min(np.asarray(pr[i][0])[np.unique(pr[i][3]),1].min() for i in hs_)+.055;kr_=[i for i,q in enumerate(pr) if q[4].startswith('M_Kragen')];o_=min([1.34*(f.jp["upperarm_l"][1]*sc/1.45 if 0 else 1)]+[f.jp["upperarm_l"][1]*sc-.07])
            for i,q in enumerate(pr):
                if q[4].startswith('M_Haut_'):
                    p_=np.asarray(q[0],float);T_=np.asarray(q[3]).reshape(-1,3);v_=(p_[:,1]>u_)&(p_[:,1]<o_)&(np.abs(p_[:,0])<np.where(p_[:,1]>1.05,.13,.24));k_=~v_[T_].all(1);print(o['id'],'Haut unter Stoff weg:',int((~k_).sum()),'von',len(T_),flush=True);pr[i]=tuple(q[:3])+(T_[k_].reshape(np.asarray(q[3]).shape if k_.all() else (-1,3)),)+tuple(q[4:])
    MO=None
    if os.environ.get('STOFF') and o['id']<900:
        import tuch;r_=np.asarray(Z['%d_r'%o['id']] if rv is None else rv,float).copy();MW=np.zeros((N,len(JO)+1,3,4));MW[:,0,:3,:3]=np.eye(3)
        for k,i in enumerate(JO):
            R=np.stack([TT[q][0][i] for q in range(N)])/sc;t=np.stack([TT[q][1][i] for q in range(N)]);MW[:,k+1,:,:3]=R;MW[:,k+1,:,3]=np.einsum('nij,j->ni',R*sc,f.jp[nm[i]])+t-np.einsum('nij,j->ni',R,f.jp[nm[i]]*sc)
        o4=np.argsort(-WB,1)[:,:4];w4=np.take_along_axis(WB,o4,1);w4/=w4.sum(1,keepdims=True);o4=np.where(w4>0,o4,0);ge=lambda *z:[pos[i] for i in JO if any(q in nm[i] for q in z)]
        MO=tuch.rechne(pr,MW,(s.B*sc,IDX,o4,w4),f.jp["upperarm_l"][1]*sc+.06,ge('thigh','calf'),ge('upperarm','lowerarm','hand'),K=int(os.environ.get('FORMEN','36')) if not os.environ.get('NAHE') or str(o['id']) in os.environ['NAHE'].split(',') else 14,log=lambda q:print(o['id'],q,flush=True))
        if os.environ.get('STOFFTEST'): __import__('pickle').dump((f.jp['upperarm_l'][1]*sc+.06,ge('thigh','calf'),ge('upperarm','lowerarm','hand')),open('/tmp/targ.pkl','wb'))
        if os.environ.get('STOFFTEST'): __import__('pickle').dump((pr,MW,MO[0],MO[1],(s.B*sc,IDX,o4,w4)),open('/tmp/stoff_%s.pkl'%(name or o['id']),'wb'))
    mats=[];mk={};P=[]
    for ti_,(p,n,uv,t,m,uv1,j4,w4) in enumerate(pr):
        if m not in mk: mk[m]=len(mats);mats.append({'name':m,'doubleSided':True})
        u,inv=np.unique(t.ravel(),return_inverse=True);f3=lambda a:a[u].astype(np.float32);P.append({'attributes':{'POSITION':acc(f3(p),'VEC3',5126,34962,True),'NORMAL':acc(f3(n),'VEC3',5126,34962),'TEXCOORD_0':acc(f3(uv),'VEC2',5126,34962),'TEXCOORD_1':acc(f3(uv1),'VEC2',5126,34962),'JOINTS_0':acc(j4[u].astype(np.uint16),'VEC4',5123,34962),'WEIGHTS_0':acc(f3(w4),'VEC4',5126,34962)},'indices':acc(inv.ravel().astype(np.uint32),'SCALAR',5125,34963),'material':mk[m]})
        if MO:
            nu=len(u);TG=[]
            for q in range(MO[1].shape[1]):
                if ti_ in MO[0]: TG.append({'POSITION':acc(np.round(f3(MO[0][ti_][0][q])*8192)/np.float32(8192),'VEC3',5126,34962,True),'NORMAL':acc(np.round(f3(MO[0][ti_][1][q])*128)/np.float32(128),'VEC3',5126,34962)})
                else:
                    if not q: nul=acc(np.zeros((nu,3),np.float32),'VEC3',5126,34962,True)
                    TG.append({'POSITION':nul,'NORMAL':nul})
            P[-1]['targets']=TG
    nj=len(JO)+1;jp=np.array([[0,0,0]]+[f.jp[nm[i]]*sc for i in JO]);IB=np.tile(np.eye(4,dtype=np.float32),(nj,1,1));IB[:,:3,3]=-jp;nodes=[{'name':'Koerper','mesh':0,'skin':0}]+[{'name':'wurzel','children':[k+2 for k in range(1,nj)]}]+[{'name':nm[i],'translation':(f.jp[nm[i]]*sc).tolist()} for i in JO];nodes[1]['children']=[k+1 for k in range(1,nj)]
    r=np.asarray(Z['%d_r'%o['id']] if rv is None else rv,float).copy();r[:,3]=np.unwrap(r[:,3]);r=__import__('scipy.interpolate',fromlist=['x']).CubicSpline(np.arange(len(r)),r,axis=0)(np.arange(N)/2.);yaw=r[:,3];RW=Ro.from_euler('y',yaw[:,None]);zeit=(np.arange(N)/FPS).astype(np.float32);at=acc(zeit,'SCALAR',5126,None,True);sm=[];ch=[]
    def kanal(k,pf,a,ty): sm.append({'input':at,'output':acc(a.astype(np.float32),ty,5126),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':k,'path':pf}})
    rp=np.stack([r[:,0],r[:,1]*0,r[:,2]],1);kanal(1,'translation',rp,'VEC3');kanal(1,'rotation',RW.as_quat(),'VEC4')
    for k,i in enumerate(JO):
        R=np.stack([TT[q][0][i] for q in range(N)])/sc;t=np.stack([TT[q][1][i] for q in range(N)]);wp=np.einsum('nij,j->ni',R*sc,f.jp[nm[i]])+t;lo=RW.inv();kanal(k+2,'translation',lo.apply(wp-rp),'VEC3');qq=(lo*Ro.from_matrix(R)).as_quat();sg=np.cumprod(np.append(1,np.where((qq[1:]*qq[:-1]).sum(1)<0,-1,1)));kanal(k+2,'rotation',qq*sg[:,None],'VEC4')
    if MO: kanal(0,'weights',MO[1].reshape(-1),'SCALAR')
    ib=acc(IB.transpose(0,2,1).reshape(-1,16),'MAT4',5126);
    while len(b)%4: b.append(0)
    j={'asset':{'version':'2.0','generator':'Kabinenpredigt'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,'meshes':[dict({'name':'SK_%d'%o['id'],'primitives':P},**({'weights':[0.]*MO[1].shape[1],'extras':{'targetNames':['Stoff_%02d'%q for q in range(MO[1].shape[1])]}} if MO else {}))],'skins':[{'joints':list(range(1,nj+1)),'inverseBindMatrices':ib,'skeleton':1}],'animations':[{'name':'Konter','samplers':sm,'channels':ch}],'materials':mats,'accessors':ac,'bufferViews':bv,'buffers':[{'byteLength':len(b)}]};q=json.dumps(j,separators=(',',':')).encode();q+=b' '*(-len(q)%4);fn='/home/claude/unreal/r5/A_%s.glb'%(name or o['id']);open(fn,'wb').write(struct.pack('<III',0x46546C67,2,28+len(q)+len(b))+struct.pack('<II',len(q),0x4E4F534A)+q+struct.pack('<II',len(b),0x004E4942)+bytes(b))
    print(o['id'],'fertig',sum(len(p[3]) for p in pr),'Dreiecke',round(len(b)/1e6,1),'MB',flush=True);return o['id'],HFa
if __name__=='__main__':
    ids=[int(a) for a in sys.argv[1:]];L=[o for o in DU['O'] if not ids or o['id'] in ids]
    with Pool(2) as p: print(p.map(einer,L,chunksize=1))
