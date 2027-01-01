"""Katalog aus pose_*.bin: jede Folge in Fenster zerlegt und benannt. katalog.py DATEI... -> /tmp/ja/katalog.pkl
Laufzyklen (ein Doppelschritt, schliesst sich), Drehungen, Bremsen, Antritte, seitwaerts, rueckwaerts"""
import sys,pickle;sys.path.insert(0,'/home/claude/pose');from haltung3d import *
from collections import Counter
def merk(f):
    X=glatt(f['X'],f['E'],1.3);h=gf((X[:,G['lHip']]+X[:,G['rHip']])/2,3,axis=0,mode='nearest');v=np.gradient(h[:,:2],axis=0)*25;v=gf(v,4,axis=0,mode='nearest');sp=np.linalg.norm(v,axis=1);r=np.unwrap(np.arctan2(v[:,1],v[:,0]))
    q=X[:,G['rHip'],:2]-X[:,G['lHip'],:2]+.6*(X[:,G['rShoulder'],:2]-X[:,G['lShoulder'],:2]);bl=gf(np.unwrap(np.arctan2(q[:,0],-q[:,1])),3,mode='nearest')   # Blickrichtung: senkrecht zu Huefte und Schulter
    rel=(r-bl+np.pi)%(2*np.pi)-np.pi;e=np.stack([np.cos(bl),np.sin(bl)],1);la=((X[:,G['lAnkle'],:2]-X[:,G['rAnkle'],:2])*e).sum(1);R=X-h[:,None]*[1,1,0];c,s=np.cos(-bl),np.sin(-bl);L=R.copy();L[...,0]=c[:,None]*R[...,0]-s[:,None]*R[...,1];L[...,1]=s[:,None]*R[...,0]+c[:,None]*R[...,1]
    return dict(X=X,v=sp,bl=bl,rel=rel,dv=gf(np.gradient(sp)*25,3,mode='nearest'),om=np.gradient(bl)*25,la=la,L=L,err=f['E'][:,[G[g] for g in('lKnee','rKnee','lAnkle','rAnkle','lHip','rHip')]].mean(1))
def zyklen(f,m):
    A=[];n=f['n'];L=m['L'];d=np.gradient(L,axis=0)*25*.06;wk=[G[g] for g in('lKnee','rKnee','lAnkle','rAnkle','lElbow','rElbow','lBigToe','rBigToe')]
    for i in range(3,n-18):
        if not(m['la'][i-1]<0<=m['la'][i]): continue   # linker Fuss zieht vorbei
        for j in range(i+13,min(n-3,i+38)):
            if not(m['la'][j-1]<0<=m['la'][j]): continue
            v=m['v'][i:j];
            if v.mean()<1. or v.std()>.35 or abs(m['bl'][j]-m['bl'][i])>.25: break
            z=np.linalg.norm(L[i,wk]-L[j,wk],axis=1).mean()+np.linalg.norm(d[i,wk]-d[j,wk],axis=1).mean();rel=float(np.degrees(np.median(m['rel'][i:j])));A.append(dict(art='vor' if abs(rel)<35 else 'rueck' if abs(rel)>140 else 'seit_l' if rel>0 else 'seit_r',v=float(v.mean()),t=(j-i)/25,schritt=float(v.mean()*(j-i)/50),naht=float(z),err=float(m['err'][i:j].mean()),rel=rel,ab=i,bis=j,wer=f['wer'],bild=f['ab']));break
    return A
def momente(f,m):
    A=[];n=f['n'];v=m['v']
    def such(mask,art,g,lang=25):
        w=np.where(mask,g,0);
        while w.max()>0: k=int(w.argmax());a,b=max(0,k-lang),min(n,k+lang);A.append(dict(art=art,mitte=k,ab=a,bis=b,staerke=float(g[k]),v=float(v[a]),v2=float(v[b-1]),err=float(m['err'][a:b].mean()),wer=f['wer'],bild=f['ab'])) if b-a>=1.5*lang else None;w[a:b]=0
    such(m['dv']<-2.5,'bremsen',-m['dv']);such((m['dv']>2.5),'antritt',m['dv']);such((np.abs(m['om'])>3.)&(v>1.2),'drehung',np.abs(m['om']));such((v<.5),'stehen',1-v)
    return A
if __name__=='__main__':
    Z=[];M=[];F={}
    for p in sys.argv[1:]:
        for f in laden(p):
            if f['n']<30: continue
            m=merk(f);
            for a in zyklen(f,m)+momente(f,m): a['datei']=p;(Z if 't' in a else M).append(a)
    pickle.dump((Z,M),open('/tmp/ja/katalog.pkl','wb'));print(len(Z),'Zyklen',Counter((a['art'],round(a['v'])) for a in Z));print(len(M),'Momente',Counter(a['art'] for a in M))
    for a in sorted(Z,key=lambda a:a['naht']+a['err'])[:14]: print('%-7s v %.1f  Doppelschritt %.2f s  Schritt %.2f m  Naht %.2f  Fehler %.2f'%(a['art'],a['v'],a['t'],a['schritt'],a['naht'],a['err']))
