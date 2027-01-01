# Vorschau: blick.py N -> /tmp/st_N.jpg (Fernsehkamera, Totale)
import sys,trimesh,numpy as np,cv2,struct
F={'S_Beton':(150,150,150),'S_Dunkel':(40,35,30),'S_Metall':(170,170,165),'S_Gelb':(40,190,220),'S_Blech':(80,70,65),'S_Glasdach':(180,170,150),'S_Dachaussen':(125,115,110),'S_Stahl':(205,200,195),'S_Asphalt':(30,70,40),'S_Lampe':(255,255,255),'S_Tafel':(120,60,20),'S_LED':(200,80,20)}
def bild(N,von,auf,mm,W=1100,H=620):
    s=trimesh.load('Stadion%s.glb'%N if N!='4' else '../r4/Stadion.glb');T=[];C=[]
    for n,g in s.geometry.items():
        if 'Sitz' in n: continue
        m=getattr(g.visual.material,'name','S_Beton');v=np.asarray(g.vertices);t=v[g.faces];T.append(t);C.append(np.tile(F.get(m,(150,150,150)),(len(t),1)))
    for nm,f in(('sitze',(20,170,215)),('fans',(60,60,70))):
        p='%s_%s.bin'%(nm,N) if N!='4' else '../r4/%s.bin'%nm;d=open(p,'rb').read()
        if nm=='sitze': a=np.frombuffer(d[4:],np.float32).reshape(-1,5)
        else:
            k=struct.unpack('<I',d[:4])[0];o=4;L=[]
            for _ in range(k): _,_,c=struct.unpack('<III',d[o:o+12]);o+=12;L.append(np.frombuffer(d[o:o+20*c],np.float32).reshape(-1,5));o+=20*c
            a=np.concatenate(L)
        P=np.stack([a[:,0],a[:,2],a[:,1]],1)/100;h=.45 if nm=='sitze' else 1.2;b=np.radians(a[:,3]);r=np.stack([np.cos(b),0*b,-np.sin(b)],1)*.2;q=np.stack([P-r,P+r,P+r+[0,h,0],P-r+[0,h,0]],1);T.append(np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]));cc=np.tile(f,(len(q),1)) if nm=='sitze' else np.random.default_rng(1).integers(20,190,(len(q),3));C.append(np.concatenate([cc,cc]))
    for a_,b_ in((-52.5,52.5),): q=np.array([[a_,.01,-34],[b_,.01,-34],[b_,.01,34],[a_,.01,34]],float);T.append(q[[[0,1,2],[0,2,3]]]);C.append(np.tile((50,150,70),(2,1)))
    T=np.concatenate(T);C=np.concatenate(C).astype(float);von=np.array(von,float);z=np.array(auf,float)-von;z/=np.linalg.norm(z);x=np.cross(z,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(x,z);R=np.stack([x,y,z]);V=(T-von)@R.T;f=W/2/np.tan(mm/2);ok=(V[:,:,2]>.3).all(1);V=V[ok];C=C[ok];T=T[ok];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;C=C*(.45+.55*np.abs(n@np.array([.3,.8,.5])))[:,None];px=np.stack([W/2+V[:,:,0]/V[:,:,2]*f,H/2-V[:,:,1]/V[:,:,2]*f],2);k=((px[:,:,0]>-300)&(px[:,:,0]<W+300)).any(1);px=px[k];C=C[k];o=np.argsort(-V[k][:,:,2].mean(1));im=np.full((H,W,3),(120,85,60),np.uint8)
    for i in o: cv2.fillConvexPoly(im,np.clip(px[i],-3000,4000).round().astype(np.int32),tuple(C[i]))
    return im
if __name__=='__main__':
    KA={'1':(9.5,-55),'2':(9.,-52.),'3':(15.,-61),'4':(15.,-61),'5':(15.,-61)}
    R=[]
    for N in sys.argv[1]: y,z=KA[N];R.append(np.hstack([bild(N,(8,y,z),(16,1,0),np.radians(28.5*61/-z)),bild(N,(75,40,-95),(-5,2,5),np.radians(62))]))
    cv2.imwrite('/tmp/st.jpg',np.vstack(R))
