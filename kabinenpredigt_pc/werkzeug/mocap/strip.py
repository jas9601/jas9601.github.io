import sys,numpy as np;A=sys.argv[1:];sys.argv=['sicht','x','1','201'];from sicht import *
from scipy.spatial.transform import Rotation as R_
nm=s.f.m.name;jp=np.array([np.asarray(s.f.jp[n],float) if n and n in s.f.jp else np.zeros(3) for n in nm]);hat=[bool(n and n in s.f.jp) for n in nm];rows=[]
for f in A:
    d=np.fromfile(f,float);B=len(nm);n=len(d)//(3+7*B);d=d.reshape(n,-1);r=[];o0=None
    for t in range(0,min(n,56),4):
        g=d[t,:3];P=d[t,3:].reshape(B,7);R=R_.from_quat(P[:,:4]).as_matrix()*s.sc;T=P[:,4:]-np.einsum('nij,nj->ni',R,jp);V=haut(R,T);y=g[2];c,q=np.cos(y),np.sin(y);W=np.stack([V[:,0]*c+V[:,2]*q+g[0],V[:,1],-V[:,0]*q+V[:,2]*c+g[1]],1)
        if o0 is None: o0=g[:2].copy();e=d[min(n-1,55),:2]-g[:2];yw=np.arctan2(e[0],e[1])-np.pi/2
        im=bild(W,yw,(g[0],g[1]),175,250);cv2.putText(im,'%d'%t,(4,14),0,.45,(255,255,255),1);r.append(im)
    rows.append(np.hstack(r))
cv2.imwrite('/tmp/st.jpg',np.vstack(rows),[1,88])
