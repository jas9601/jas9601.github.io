import sys,glob,numpy as np;sys.path.insert(0,'/home/claude/pose');import haltung3d as H3
E=[]
for p in sorted(glob.glob('/mnt/user-data/uploads/Kabinenpredigt_Runde3/Pose3D/pose_1925299_0[0-9].bin')):
    for f in H3.laden(p):
        n=f['n']
        if n<60: continue
        try: d=H3.punkte(f,0,n,1.1)
        except Exception as e: continue
        fps=d.get('fps',25);H=np.asarray(d['H3'],float);W=np.asarray(d['W3'],float)
        k=int(fps*.16)|1;g=np.hanning(2*k+1);g/=g.sum();G=np.stack([np.convolve(np.pad(H[:,q],k,'edge'),g,'valid') for q in range(3)],1)
        V=np.gradient(G,1/fps,axis=0);v=np.hypot(V[:,0],V[:,2])
        i=0
        while i<len(v)-int(fps*3):
            if v[i]<1.3 and v[i+1]>v[i]:
                s=v[i:i+int(fps*3)];e=np.argmax(s>5.0)
                if s.max()>5.0 and .8*fps<e<2.4*fps and (np.diff(s[:e])>-.02).mean()>.9:
                    E.append((H[max(0,i-5):i+e+15],W[max(0,i-5):i+e+15],V[max(0,i-5):i+e+15],v[max(0,i-5):i+e+15],fps,e/fps,v[i]));i+=e;continue
            i+=1
print('Antritte',len(E))
import pickle;pickle.dump(E,open('/tmp/antritt.pkl','wb'))
def an(H,W,V,v,fps):
    dr=V[-20:-8].mean(0);dr[1]=0;dr/=np.linalg.norm(dr);a=np.gradient(v,1/fps);sh=(W[:,11]+W[:,12])/2;hi=(W[:,23]+W[:,24])/2;t=sh-hi;vo=np.degrees(np.arctan2(t@dr,t[:,1]));fu=np.minimum(W[:,31,1],W[:,32,1]);hh=hi[:,1]-fu;vf=np.maximum((W[:,31]-hi)@dr,(W[:,32]-hi)@dr);han=(np.linalg.norm(W[:,15]-hi,axis=1)+np.linalg.norm(W[:,16]-hi,axis=1))/2;return a,vo,hh,vf,han
R=[];ph=np.linspace(0,1,9)
for H,W,V,v,fps,T,v0 in E:
    a,vo,hh,vf,han=an(H,W,V,v,fps);n=int(T*fps);u=np.linspace(5,5+n,9);R.append([np.interp(u,np.arange(len(x)),x) for x in(v,a,vo,hh-np.median(hh[-15:]),vf,han)])
R=np.array(R);print('Dauer Median %.2f s (25 bis 75%%: %.2f bis %.2f), v0 %.1f, staerkste Verzoegerung Median %.1f'%(np.median([e[5] for e in E]),*np.percentile([e[5] for e in E],[25,75]),np.median([e[6] for e in E]),np.median([x[1].min() for x in R])))
for n,x in zip(('Tempo','Beschl','Vorlage Grad','Huefthoehe dm','Fuss vor Huefte max','Haende weit'),np.moveaxis(R,1,0)): print(n.ljust(22),np.round(np.median(x,0),2))
