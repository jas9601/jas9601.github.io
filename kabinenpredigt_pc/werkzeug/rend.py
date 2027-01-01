import pickle,numpy as np,cv2,sys
F={'M_Trikot':(60,220,240),'M_Kragen':(40,40,40),'M_Hose_':(40,40,40),'M_Bund':(70,70,70),'M_Hosensaum':(90,90,90),'M_Haut':(150,175,225)}
def bild(f,yaw,y0=.75,y1=1.6,H=760):
    pr,_=pickle.load(open(f,'rb'));S=H/(y1-y0);W=560;im=np.full((H,W,3),110,np.uint8);zb=np.full((H,W),-9.);c,s=np.cos(yaw),np.sin(yaw)
    for p,t,m in pr:
        k=next((F[x] for x in F if m.startswith(x)),None)
        if k is None: continue
        p=np.asarray(p,float);q=np.stack([p[:,0]*c+p[:,2]*s,p[:,1],-p[:,0]*s+p[:,2]*c],1);T=np.asarray(t).reshape(-1,3);X=q[T];n=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;n*=np.sign(n[:,2:3]+1e-9);sh=.3+.7*np.clip(n@np.array([.45,.55,.7]),0,1);w=np.array([[a,b,1-a-b] for a in np.linspace(0,1,6) for b in np.linspace(0,1-a,6)])
        P=np.einsum('wk,nkd->nwd',w,X).reshape(-1,3);C=np.repeat(sh,len(w));x=np.round(W/2+P[:,0]*S).astype(int);y=np.round((y1-P[:,1])*S).astype(int);ok=(x>=0)&(x<W)&(y>=0)&(y<H);x,y,z,C=x[ok],y[ok],P[ok,2],C[ok];o=np.argsort(z);x,y,z,C=x[o],y[o],z[o],C[o];sel=z>zb[y,x];x,y,z,C=x[sel],y[sel],z[sel],C[sel];zb[y,x]=z;im[y,x]=(np.array(k)*C[:,None]).astype(np.uint8)
    return im
R=[np.hstack([bild(f,a) for a in(0,.8,1.57,3.14)]) for f in sys.argv[2:]];cv2.imwrite(sys.argv[1],np.vstack(R))
