"""Vorschau einer Zusammenstellung: blick_teile.py AUS.jpg n0,n2,n4,n6 d0,d2,d4,d6   (Stufe 0 bis 5 je Tribuene, Dach 0/1)"""
import sys,json,trimesh,numpy as np,cv2,blick
from teilen_regel import ecken
def bau(st,da):
    T=[];C=[];pl=0;J=json.load(open('teile/stadion.json'))
    def dazu(N,r,dach,gi,farbe):
        nonlocal pl
        s=trimesh.load('teile/St%d_%d.glb'%(N,r))
        for n,g in s.geometry.items():
            if n[0]=='D' and not dach or n[0]=='G' and not gi[int(n[-1])]: continue
            t=np.asarray(g.vertices)[g.faces];T.append(t);C.append(np.tile((140,140,140) if n[0]=='G' else blick.F.get(getattr(g.visual.material,'name',''),(150,150,150)),(len(t),1)))
        d=open('sitze_%d.bin'%N if N!=4 else '../r4/sitze.bin','rb').read();a=np.frombuffer(d[4:],np.float32).reshape(-1,5);import teilen_regel as tr;a=a[tr.region(a[:,0]/100,a[:,1]/100)==r];pl+=len(a);P=np.stack([a[:,0],a[:,2],a[:,1]],1)/100;b=np.radians(a[:,3]);q0=np.stack([np.cos(b),0*b,-np.sin(b)],1)*.2;q=np.stack([P-q0,P+q0,P+q0+[0,.45,0],P-q0+[0,.45,0]],1);T.append(np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]));C.append(np.tile(farbe,(2*len(q),1)))
    E,G=ecken(st,da);FA={0:(40,40,190),2:(190,120,30),4:(40,40,190),6:(210,210,210)}
    for i,r in enumerate((0,2,4,6)):
        if st[i]: dazu(st[i],r,da[i],G[i],FA[r])
    for r,(n,d) in E.items():
        if n: dazu(n,r,d,(0,0),(40,40,190))
    return np.concatenate(T),np.concatenate(C).astype(float),pl
def zeichne(T,C,von,auf,mm,W=900,H=520):
    T=np.concatenate([T,np.array([[[-52.5,.01,-34],[52.5,.01,-34],[52.5,.01,34]],[[-52.5,.01,-34],[52.5,.01,34],[-52.5,.01,34]]])]);C=np.concatenate([C,[[50,150,70]]*2]);von=np.array(von,float);z=np.array(auf,float)-von;z/=np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(x,z);V=(T-von)@np.stack([x,y,z]).T;ok=(V[:,:,2]>.3).all(1);V=V[ok];C=C[ok];T=T[ok];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;C=C*(.45+.55*np.abs(n@[.3,.85,.42]))[:,None];f=W/2/np.tan(mm/2);px=np.stack([W/2+V[:,:,0]/V[:,:,2]*f,H/2-V[:,:,1]/V[:,:,2]*f],-1);im=np.full((H,W,3),(215,190,160),np.uint8)
    for i in np.argsort(-V[:,:,2].mean(1)): cv2.fillConvexPoly(im,np.clip(px[i],-3000,4000).round().astype(np.int32),tuple(C[i]))
    return im
if __name__=='__main__':
    R=[]
    for q in sys.argv[2:]:
        s,d=[[int(c) for c in t] for t in q.split(':')];T,C,pl=bau(s,d);im=zeichne(T,C,(120,95,-165),(0,2,-5),np.radians(62));cv2.putText(im,'%s Dach %s  %d Sitze'%(s,d,pl),(10,26),0,.7,(0,0,0),2);R.append(im)
    if len(R)%2: R.append(np.zeros_like(R[0]))
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,80])
