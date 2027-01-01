# Stofffalten fuer die Trikot-Reliefs: Zugfalten von der Achsel schraeg nach unten, Querfalten an der Taille, feiner Knitter
import cv2,numpy as np,glob,os
W,H=1024,1024
def ridge(r,sx,sy,w,sch=2.2):
    n=r.standard_normal((H,W)).astype(np.float32);k=int(max(sx,sy)*6)|1;g=cv2.getGaussianKernel(k,sx)@cv2.getGaussianKernel(k,sy).T;M=cv2.getRotationMatrix2D((k/2,k/2),w,1);g=cv2.warpAffine(g,M,(k,k));n=cv2.filter2D(n,-1,g,borderType=cv2.BORDER_WRAP);n/=n.std();return np.log1p(np.exp((n-.55)*2.6))/2.6
def hoehe(seed,hinten):
    r=np.random.default_rng(seed);u,v=np.meshgrid(np.linspace(-1,1,W),np.linspace(0,1,H));a=np.abs(u)
    ss=lambda x,y,t:np.clip((t-x)/(y-x),0,1)**2*(3-2*np.clip((t-x)/(y-x),0,1))
    zug=np.where(u<0,ridge(r,58,13,-40+r.normal(0,6)),ridge(r,58,13,40+r.normal(0,6)));mz=ss(.08,.38,a)*ss(.98,.25,v)*(1-.75*ss(-.1,.35,u*(1 if seed%2 else -1)*-1)*ss(.25,.5,v))
    quer=ridge(r,15,60,r.normal(0,9));mq=ss(.5,.85,v)*(1.05-.35*a);li=ss(.16,-.16,u);laengs=ridge(r,64,11,-58+r.normal(0,7))*li+ridge(r,64,11,58+r.normal(0,7))*(1-li);ml=ss(.30,.6,v)*(.35+.65*ss(.1,.6,a));riss=ridge(r,80,9,(1 if seed%2 else -1)*(50+r.normal(0,6)))*ss(.15,.45,v)*ss(.98,.6,v)
    fein=ridge(r,14,7,r.uniform(0,180));gross=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),34);gross/=gross.std()
    return zug*mz*11.+quer*mq*8.5+laengs*ml*5.+riss*(5. if hinten else 3.)+fein*.8+gross*2.4+(3.*ridge(r,60,14,0)*ss(.3,.0,a)*ss(.2,.5,v) if hinten else 0)
def nor(h):
    h=cv2.GaussianBlur(h.astype(np.float32),(0,0),2.4);gx=cv2.Sobel(h,-1,1,0,ksize=3)/8;gy=cv2.Sobel(h,-1,0,1,ksize=3)/8;return -gx*1.2,gy*1.2
os.makedirs('/tmp/falten2',exist_ok=True)
for q in range(4):
    L=[nor(hoehe(900+q*7+k,k)) for k in(0,1)];gx=np.concatenate([L[0][0],L[1][0]],1);gy=np.concatenate([L[0][1],L[1][1]],1);z=np.ones_like(gx);l=np.sqrt(gx*gx+gy*gy+1);N=np.stack([gx/l,gy/l,z/l],-1);cv2.imwrite('/tmp/falten2/N_Falten_%d.png'%q,np.clip(N[...,::-1]*127.5+128,0,255).astype(np.uint8))
    hh=np.concatenate([hoehe(900+q*7+k,k) for k in(0,1)],1).astype(np.float32); hh=cv2.GaussianBlur(hh,(0,0),2.5); tal=np.clip((cv2.GaussianBlur(hh,(0,0),26)-hh)/9.,-.6,1.); flanke=np.clip(-cv2.Sobel(hh,-1,0,1,ksize=5)/60.,-1,1); sch=np.clip(1-.15*np.clip(tal,0,1)+.03*np.clip(-tal,0,1)-.13*np.clip(flanke,0,1),.66,1); cv2.imwrite('/tmp/falten2/T_FaltSchatten_%d.png'%q,(sch*255).astype(np.uint8)); print(q,sch.min(),sch.mean(),sch.std())
    if q<2: cv2.imwrite('/tmp/falten2/s%d.jpg'%q,np.clip((N@np.array([.45,.45,.77]))*255,0,255).astype(np.uint8))
