"""Baukasten: zerschneidet die fuenf Stadien in 4 Tribuenen (0 Kamera-Seite -z, 2 rechts +x, 4 gegenueber +z, 6 links -x) und 4 Ecken (1,3,5,7).
teilen.py -> teile/StN_R.glb (Knoten S_... , Dachteile D_...), teile/sitze_N.bin bleibt, teile/stadion.json mit Plaetzen je Teil. Giebelwand G_ schliesst freie Enden"""
import numpy as np,json,struct,trimesh,os,sys
import mapbox_earcut as ec
os.chdir('/home/claude/unreal/stadien');os.makedirs('teile',exist_ok=True)
A,B,R=60.5,41.5,11.;a,b=A-R,B-R;DACH={'S_Dach','S_Traeger','S_Ringe','S_Fluter','S_Rueckwand'}
STUFE={1:(8,0),2:(15,0),3:(28,0),4:(28,25),5:(34,40)}
def region(x,z):
    x=np.asarray(x);z=np.asarray(z);e=1e-3;r=np.full(x.shape,-1);mx=np.abs(x)<=a+e;mz=np.abs(z)<=b+e
    r[mx&(z<0)&~(mz)]=0;r[mx&(z>0)&~mz]=4;r[mz&(x>0)&~mx]=2;r[mz&(x<0)&~mx]=6;k=~mx&~mz;r[k&(x>0)&(z<0)]=1;r[k&(x>0)&(z>0)]=3;r[k&(x<0)&(z>0)]=5;r[k&(x<0)&(z<0)]=7;return r
def profil(N):
    UN,UO=STUFE[N];TI=.8;y=1.15;d=0.;u=[]
    for r in range(UN): u.append((d,y));y+=.30+.12*r/UN;d+=TI
    yk,dk=y,d;P=[(-.25,0),(-.25,2.),(-.1,2.),(-.1,1.15)]
    for q in u: P+=[q,(q[0]+TI,q[1])]
    if not UO: return P+[(dk,yk),(dk+1.6,yk),(dk+1.6,yk+1.2),(dk+1.6,0)],dk,yk
    o=[];y=yk+4.6;d=dk+1.6
    for r in range(UO): o.append((d,y));y+=.50+.06*r/UO;d+=TI
    P+=[(dk,yk),(dk+3.4,yk),(dk+3.4,yk+3.),(dk+.2,yk+3.),(dk+.2,yk+5.5),(dk+.35,yk+5.5),(dk+.35,yk+4.6),(dk+1.6,yk+4.6)]
    for q in o: P+=[q,(q[0]+TI,q[1])]
    return P+[(d,y),(d+3,y),(d+3,0)],dk,yk
ENDE={0:[(-a,-B,0,-1,-1),(a,-B,0,-1,1)],2:[(A,-b,1,0,-1),(A,b,1,0,1)],4:[(a,B,0,1,1),(-a,B,0,1,-1)],6:[(-A,b,-1,0,1),(-A,-b,-1,0,-1)]}
def giebel(N,r,w):
    P,_,_=profil(N);P=np.array(P);f=ec.triangulate_float64(P,np.array([len(P)],np.uint32)).reshape(-1,3);x,z,nx,nz,s=ENDE[r][w];V=np.stack([x+nx*P[:,0],P[:,1],z+nz*P[:,0]],1);al=np.array([0,0,s]) if nx else np.array([s,0,0]);n=len(V)
    V2=np.concatenate([V+al*.02,V-al*.02]);F=np.concatenate([f,f[:,::-1]+n]);c=np.cross(V2[F[0][1]]-V2[F[0][0]],V2[F[0][2]]-V2[F[0][0]])
    if c@al<0: F=F[:,::-1]
    return V2,F,P
def teile(g):
    """Zusammenhaengende Klumpen (Kaesten) bleiben ganz, Flaechen entlang der Bahn werden je Dreieck zugeordnet"""
    v=np.asarray(g.vertices);f=np.asarray(g.faces);c=v[f].mean(1);return region(c[:,0],c[:,2])
T={}
for N in STUFE:
    sc=trimesh.load('Stadion%d.glb'%N if N!=4 else '../r4/Stadion.glb');out={r:trimesh.Scene() for r in range(-1,8)};za={r:0 for r in range(-1,8)}
    for n,g in sc.geometry.items():
        k='_'.join(n.split('_')[:2])
        if k=='S_Sitz': continue
        v=np.asarray(g.vertices);f=np.asarray(g.faces)
        if k in('S_Stufen','S_Kanten','S_Mundloch','S_Traeger','S_Fluter') or k=='S_Tafeln' and len(f)%12==0:   # Kaesten: je 12 Dreiecke ein Klotz
            m=v[f].mean(1).reshape(-1,12,3).mean(1);rg=np.repeat(region(m[:,0],m[:,2]),12)
        elif k=='S_Vorfeld': rg=np.full(len(f),-1)
        else: rg=teile(g)
        for r in range(-1,8):
            q=f[rg==r]
            if not len(q): continue
            ix,inv=np.unique(q,return_inverse=True);h=trimesh.Trimesh(v[ix],inv.reshape(-1,3),vertex_normals=np.asarray(g.vertex_normals)[ix],process=False);h.visual=trimesh.visual.TextureVisuals(uv=np.asarray(g.visual.uv)[ix],material=g.visual.material);nm=('D' if k in DACH else 'S')+n[1:];out[r].add_geometry(h,node_name=nm,geom_name=nm);za[r]+=len(q)
    bt=next(g.visual.material for n,g in sc.geometry.items() if n.startswith('S_Raenge'))
    for r in(0,2,4,6):
        for w in(0,1): V,F,P=giebel(N,r,w);h=trimesh.Trimesh(V,F,process=False);h.visual=trimesh.visual.TextureVisuals(uv=np.tile(P*.25,(2,1)),material=bt);out[r].add_geometry(h,node_name='G_Giebel%d'%w,geom_name='G_Giebel%d'%w)
    if STUFE[N][1]:   # Aussenwand der zweirangigen Tribuenen
        P,_,_=profil(N);D=P[-1][0];yo=P[-2][1];mb=next(g.visual.material for n,g in sc.geometry.items() if getattr(g.visual.material,'name','')=='S_Blech')
        for r in range(8):
            if r%2==0: (x0,z0,nx,nz,_),(x1,z1,_,_,_)=ENDE[r];L=np.linspace(0,1,9)[:,None];p=np.array([x0,z0])*(1-L)+np.array([x1,z1])*L;nn=np.tile([nx,nz],(9,1)).astype(float)
            else: w=np.linspace(0,np.pi/2,13)+{1:-np.pi/2,3:0,5:np.pi/2,7:np.pi}[r];nn=np.stack([np.cos(w),np.sin(w)],1);p=np.array([{1:a,3:a,5:-a,7:-a}[r],{1:-b,3:b,5:b,7:-b}[r]])+R*nn
            q=p+nn*(D+.02);H=np.linspace(0,yo,5);m=len(q);V=np.concatenate([np.stack([q[:,0],np.full(m,h),q[:,1]],1) for h in H]);la=np.append(0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1)));UV=np.concatenate([np.stack([la,np.full(m,h)],1) for h in H])*.25;F=np.array([t for k in range(4) for i in range(m-1) for t in((k*m+i,k*m+i+1,k*m+m+i),(k*m+i+1,k*m+m+i+1,k*m+m+i))]);c=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])
            if c@np.array([nn[0][0],0,nn[0][1]])<0: F=F[:,::-1]
            h=trimesh.Trimesh(V,F,process=False);h.visual=trimesh.visual.TextureVisuals(uv=UV,material=mb);out[r].add_geometry(h,node_name='A_Wand',geom_name='A_Wand')
    d=open(('sitze_%d.bin'%N) if N!=4 else '../r4/sitze.bin','rb').read();S=np.frombuffer(d[4:],np.float32).reshape(-1,5);rs=region(S[:,0]/100,S[:,1]/100);_,dk,yk=profil(N)
    T[N]={'sitze':[int((rs==r).sum()) for r in range(8)],'unten':[int(((rs==r)&(S[:,2]/100<yk+.9)).sum()) for r in range(8)],'rest':int((rs<0).sum()),'dreiecke':[za[r] for r in range(8)]}
    for r in range(8): out[r].export('teile/St%d_%d.glb'%(N,r))
    if N==4: out[-1].export('teile/Vorfeld.glb')
    print(N,T[N])
json.dump(T,open('teile/stadion.json','w'))
