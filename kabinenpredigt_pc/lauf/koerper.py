# Koerpermasse je Spielerfigur: Gelenkorte, Hoehe der Huefte, Absenkung der Sohle
import sys,struct,os,numpy as np;os.chdir('/home/claude/unreal/mocap');sys.path[:0]=['/home/claude/unreal/live','/home/claude/unreal/mocap'];q=open('live7_unreal.py').read();sys.argv=['x'];exec(q[:q.index("import json;sys.path.insert(0,'/home/claude/unreal/live')")]);import weich as W
NM=[n or '' for n in W.NM];G=W.laden();f=open('/home/claude/cpp/lauf/kp_koerper.bin','wb');I=lambda *a:f.write(struct.pack('<%di'%len(a),*a));ids=[45,39,47,33,201,211,219,222,221,900];f.write(b'KPK1');I(len(ids),len(NM))
bl=lambda f_,sc:sum(np.linalg.norm(np.asarray(f_.jp[b])-np.asarray(f_.jp[a]))*sc for a,b in(('thigh_l','calf_l'),('calf_l','foot_l')))
B=[t[1]+int(j*(t[2]-1)/6) for t in G.TAB if t[0] in('geh','v2.0','v3.1','v4.2','sprint','steh1') for j in range(6)]
for i in ids:
    si=bind(i);k=bl(si.f,si.sc)/bl(s45.f,s45.sc);jp=np.array([np.asarray(si.f.jp.get(q,si.f.jp['pelvis']),float)*si.sc if q else np.zeros(3) for q in NM]);T=koerper([W.alsF(*W.vor(G.L[b],G.P[b],G.O[b])) for b in B],si);h=np.array([min(pkt(si,F,'ball_l')[1],pkt(si,F,'ball_r')[1]) for F in T]);d=float(np.percentile(h,8))-.010
    I(i);f.write(np.array([k,d],np.float32).tobytes());f.write(jp.astype(np.float32).tobytes());f.write(np.array([1 if q and q in si.f.jp else 0 for q in NM],np.uint8).tobytes());print(i,round(k,3),'Absenken cm',round(d*100,1),sum(q in si.f.jp for q in NM))
f.close()
