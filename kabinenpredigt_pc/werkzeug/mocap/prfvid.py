"""Pruefvideo mit bekannter Wahrheit: Clip aus dem Spiel von schraeg vorn rendern"""
import sys,pickle;NAM=sys.argv[1];YW=float(sys.argv[2]);sys.argv=['sicht','x','1','201'];from sicht import *
TT,TAB,AKT=pickle.load(open('/tmp/live_alles27.pkl','rb'));a,n=AKT[NAM][:2];n=min(n,300);nm=s.f.m.name;J=[];o=cv2.VideoWriter('/tmp/pv_%s.mp4'%NAM,cv2.VideoWriter_fourcc(*'mp4v'),30,(560,720))
import sicht;sicht.G=globals()['G']=430
p0=None
for t in range(n):
    F=TT[a+t];V=haut(*F);j=np.array([F[0][k]@np.asarray(s.f.jp[q],float)+F[1][k] if (q and q in s.f.jp) else [np.nan]*3 for k,q in enumerate(nm)]);J.append(j);p0=j[nm.index('pelvis')] if p0 is None else p0
    im=bild(V,YW,(p0[0],p0[2]),560,720);im[(im==70).all(2)]=(150,160,165);o.write(im)
o.release();np.savez('/tmp/pv_%s.npz'%NAM,J=np.array(J),nm=np.array([x or '' for x in nm]),yw=YW);print(n)
