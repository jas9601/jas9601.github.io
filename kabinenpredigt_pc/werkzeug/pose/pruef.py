"""Vergleich mit der Wahrheit: pruef.py NAME"""
import sys;N=sys.argv[1];sys.argv=['sicht','x','1','201'];sys.path[:0]=['/home/claude/pose','/home/claude/unreal/mocap'];from sicht import *;import koerper
d=dict(np.load('/tmp/pv_%s_p.npz'%N));w=np.load('/tmp/pv_%s.npz'%N);c=koerper.aufnahme(d);TT=match.uebertrage(s,None,fest=c);nm=s.f.m.name;n=min(len(TT),len(w['J']));K=['head','upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'];ix=[nm.index(k) for k in K];ip=nm.index('pelvis')
A=np.array([[F[0][i]@np.asarray(s.f.jp[nm[i]],float)+F[1][i] for i in ix+[ip]] for F in TT[:n]]);B=w['J'][:n][:,ix+[ip]];yw=float(w['yw']);a=A-A[:,-1:];b=B-B[:,-1:]
# Kamera schaut aus Richtung yw: Aufnahme ist im Kamerasystem, also Wahrheit dorthin drehen
c_,s_=np.cos(yw),np.sin(yw);b=np.stack([b[...,0]*c_-b[...,2]*s_,b[...,1],b[...,0]*s_+b[...,2]*c_],-1);e=np.linalg.norm(a-b,axis=2)*100;print('Fehler gegen Becken in cm:',dict(zip(K,e.mean(0).round(1))),'Mittel',e[:,:-1].mean().round(1));e2=np.linalg.norm((a-b)[...,:2],axis=2)*100;print('nur in der Bildebene',e2[:,:-1].mean().round(1))
rows=[]
G=190
for ZZ,yy in((TT,0.),([(np.array(0),0)]*0,0)):
    if not len(ZZ): continue
    r=[]
    for t in np.linspace(0,n-1,12).astype(int): V=haut(*ZZ[t]);r.append(bild(V,0.,(V[:,0].mean(),V[:,2].mean()),190,290))
    rows.append(np.hstack(r));r=[]
    for t in np.linspace(0,n-1,12).astype(int): V=haut(*ZZ[t]);r.append(bild(V,1.57,(V[:,0].mean(),V[:,2].mean()),190,290))
    rows.append(np.hstack(r))
import cv2
v=cv2.VideoCapture('/tmp/pv_%s.mp4'%N);I=[];
while True:
    ok,im=v.read()
    if not ok: break
    I.append(im)
rows.insert(0,np.hstack([cv2.resize(I[t][40:],(190,290)) for t in np.linspace(0,n-1,12).astype(int)]));cv2.imwrite('/tmp/pv.jpg',np.vstack(rows))
