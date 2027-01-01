import numpy as np,cv2
from PIL import Image
W,H=8192,8192; K=14; hb=(H+K-1)//K; OUT=np.zeros((H,W,3),np.uint8); X=(np.arange(W,dtype=np.float32)+.5)*124/W-62
G={}
def nz(fx,fz,s,z0,n):
    q=G.setdefault(s,np.random.default_rng(s).random((int(86*fz)+3,int(124*fx)+3)).astype(np.float32)); mx=np.tile(((X+62)*fx)[None],(n,1)); my=np.repeat(((np.arange(n,dtype=np.float32)+z0+.5)*86/H*fz)[:,None],W,1); return cv2.remap(q,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
for b in range(K):
    z0=b*hb; n=min(hb,H-z0); N=lambda x,z,s:nz(x,z,s,z0,n); gz=np.repeat(((np.arange(n,dtype=np.float32)+z0+.5)*86/H-43)[:,None],W,1); gx=np.tile(X[None],(n,1)); fin=N(30,30,9)
    st=np.clip(np.sin((gx+52.5)/5.25*np.pi)*14+.5+(fin-.5)*1.5,0,1)[:,:,None]; col=np.array([74,115,31],np.float32)*(1-st)+np.array([91,132,40],np.float32)*st
    v=.80+.16*N(.35,.35,1)+.14*N(1.6,2.6,2)+.12*N(7,14,3)+.18*(fin-.5)+.20*(np.random.default_rng(50+b).random((n,W),dtype=np.float32)-.5); col*=v[:,:,None]; yl=np.clip(N(.8,.8,7)-.62,0,1)*.22; col[:,:,0]*=1+yl; col[:,:,2]*=1-.4*yl
    # grosse Flecken (4 bis 10 m) und mittlere (1 bis 2 m): satt gegen gelblich-stumpf, wie am Ende eines Winters
    pa=np.clip((.65*N(.14,.14,31)+.35*N(.33,.33,32)-.5)*2.6,-1,1); pb=np.clip((N(.9,.9,33)-.55)*2.2,0,1); g_=(.5+.5*np.clip(pa,0,1))*pb
    col*=(1+.085*pa-.05*pb)[:,:,None]; col[:,:,0]*=1+.15*g_+.05*np.clip(pa,0,1); col[:,:,2]*=1-.16*g_
    # Abnutzung wie im echten Stadion: Fuenfmeterraum, Elfmeterpunkt, Anstosspunkt, Laufweg der Assistenten, Aufwaermzone
    AX,AZ=np.abs(gx),np.abs(gz); b_=lambda d,s:np.exp(-(d/s)**2); wr=.95*b_(AX-51.2,1.5)*b_(gz,2.7)+.55*b_(AX-47.6,1.7)*b_(gz,3.6)+.5*b_(np.hypot(AX-41.5,gz),.75)+.35*b_(np.hypot(gx,gz),1.1)+.30*b_(AZ-35.0,.42)*(AX<53)+.22*b_(AX-53.6,.7)*(AZ<12)+.30*b_(AX-44,5.5)*b_(gz,7)+.16*b_(AX-37,8)*b_(gz,13)+.10*b_(gx,11)*b_(gz,9)+.10*b_(AX-30,14)*b_(AZ-30,3)
    so=np.clip((N(7,7,41)*.6+N(15,15,42)*.4-.70)*9,0,1)*np.clip(.15+.9*b_(AX-43,9)*b_(gz,11)+.35*b_(gx,16)*b_(gz,14),0,1)   # herausgetretene Soden
    fl=np.clip(.25+1.5*(.55*N(1.9,1.9,21)+.45*N(6,6,22)-.32),0,1.2); wr=np.clip(1.55*wr*fl+.55*so,0,.90)[:,:,None]; grau=col.mean(2,keepdims=True); col=col*(1-wr)+(np.array([1.12,1.07,.56],np.float32)*grau*1.14)*wr
    # Acker (1.1.27): Wintergruen matter und gelber, Erde scheint durch
    grau=col.mean(2,keepdims=True); col=col*.80+np.array([1.02,1.03,.58],np.float32)*grau*.20; er=np.clip((.60*b_(AX-49.5,3.2)*b_(gz,5)+.42*b_(AX-42,7)*b_(gz,9)+.30*b_(AZ,12)*np.clip(1-AX/50,0,1)**.5+.30*b_(AZ-35,.5)*(AX<53)+.13)*np.clip((.5*N(1.1,1.1,51)+.3*N(4,4,52)+.2*N(13,13,53)-.31)*4.0,0,1.3),0,.72)[:,:,None]; col=col*(1-er)+np.array([124,112,60],np.float32)*(.82+.3*N(9,9,54)[:,:,None])*er
    jit=(N(40,40,11)-.5)*.045+(N(9,9,12)-.5)*.02; ax,az=np.abs(gx),np.abs(gz); sg=lambda d:np.clip((.062-np.abs(d)+jit)/.014,0,1); R=np.hypot(gx,gz); Rp=np.hypot(ax-41.5,gz); inx=ax<52.56;inz=az<34.06; l=np.zeros((n,W),np.float32)
    for q in [sg(ax-52.5)*inz,sg(az-34)*inx,sg(gx)*inz,sg(R-9.15),(R<.12)*1.,sg(ax-36)*(az<20.21),sg(az-20.16)*(ax>35.95)*inx,sg(ax-47)*(az<9.21),sg(az-9.16)*(ax>46.95)*inx,(Rp<.12)*1.,sg(Rp-9.15)*(ax<36)]: l=np.maximum(l,q.astype(np.float32))
    l*=.80+.2*N(12,12,13); l=l[:,:,None]; col=col*(1-l)+np.array([226,232,216],np.float32)*l*(.8+.2*fin[:,:,None]); OUT[z0:z0+n]=np.clip(col,0,255)
Image.fromarray(OUT).save('/home/claude/unreal/r4/Trikots/T_Platz_Alt2.jpg',quality=88)
