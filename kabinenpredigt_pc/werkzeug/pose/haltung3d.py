"""3D-Haltungen echter Spiele (Auftrag 353, pose_*.bin) -> Bewegung auf unserem Skelett. laden(DATEI) gibt Folgen, punkte(f) 33 Punkte wie BlazePose, bewege(s,f) die fertigen Bilder"""
import sys,struct,zlib,numpy as np;sys.path[:0]=['/home/claude/pose','/home/claude/unreal/mocap']
from scipy.ndimage import gaussian_filter1d as gf
GEL='midHip lHip rHip lKnee rKnee lAnkle rAnkle lHeel rHeel lBigToe rBigToe neck nose lEar rEar lShoulder rShoulder lElbow rElbow lWrist rWrist lThumb rThumb lPinky rPinky'.split();G={g:i for i,g in enumerate(GEL)};NG=len(GEL)
ZU={0:'nose',7:'lEar',8:'rEar',11:'lShoulder',12:'rShoulder',13:'lElbow',14:'rElbow',15:'lWrist',16:'rWrist',17:'lPinky',18:'rPinky',19:'lThumb',20:'rThumb',23:'lHip',24:'rHip',25:'lKnee',26:'rKnee',27:'lAnkle',28:'rAnkle',29:'lHeel',30:'rHeel',31:'lBigToe',32:'rBigToe'}
def laden(p):
    b=open(p,'rb').read();o=0;A=[]
    while o<len(b): k,st,n,l=struct.unpack_from('<4i',b,o);o+=16;d=zlib.decompress(b[o:o+l]);o+=l;A.append(dict(wer=k,ab=st,n=n,X=np.frombuffer(d[:n*NG*6],'<i2').reshape(n,NG,3)/100.,E=np.frombuffer(d[n*NG*6:],'u1').reshape(n,NG)/100.))
    return A
KN=[('lHip','lKnee','rHip','rKnee'),('lKnee','lAnkle','rKnee','rAnkle'),('lShoulder','lElbow','rShoulder','rElbow'),('lElbow','lWrist','rElbow','rWrist'),('lAnkle','lBigToe','rAnkle','rBigToe')]
def glatt(X,E,sig=1.3):
    from scipy.ndimage import median_filter
    X=median_filter(X,(3,1,1),mode='nearest');g=(.04/(E+.04))[...,None]**2;A=gf(X*g,sig,axis=0,mode='nearest')/gf(g,sig,axis=0,mode='nearest')
    L={}   # feste Knochenlaengen, links wie rechts
    for a,b,c,d in KN:
        l=np.median(np.r_[np.linalg.norm(A[:,G[b]]-A[:,G[a]],axis=1),np.linalg.norm(A[:,G[d]]-A[:,G[c]],axis=1)]);L[a,b]=L[c,d]=l
    B=A.copy()
    for (a,b),l in L.items():
        v=A[:,G[b]]-A[:,G[a]];B[:,G[b]]=B[:,G[a]]+v/np.linalg.norm(v,axis=1,keepdims=True)*l
        for x,y in(('Ankle','Heel'),('Wrist','Thumb'),('Wrist','Pinky')):
            if b.endswith(x): B[:,G[b[0]+y]]=B[:,G[b]]+A[:,G[b[0]+y]]-A[:,G[b]]
    return B
def punkte(f,von=0,bis=None,sig=1.3):
    X=glatt(f['X'][von:bis],f['E'][von:bis],sig);X=np.stack([X[...,0],X[...,2],-X[...,1]],-1);h=(X[:,G['lHip']]+X[:,G['rHip']])/2;W=np.zeros((len(X),33,3))
    for i,g in ZU.items(): W[:,i]=X[:,G[g]]-h
    return dict(W3=W,H3=h-h[0]*[1,0,1],fps=25.,f=np.ones(len(X)),v=np.ones((len(X),33)))
def bewege(s,f,von=0,bis=None):
    import koerper,match;return match.uebertrage(s,None,fest=koerper.aufnahme(punkte(f,von,bis)))
