import numpy as np,cv2,sys,struct
d=open('/tmp/hf.bin','rb').read();B=struct.unpack('i',d[:4])[0];a=np.frombuffer(d[4:],np.float32).reshape(-1,11,4+3*B)
sys.path[:0]=['/home/claude/unreal/mocap']
q10=open('/home/claude/unreal/mocap/aktionen10.py').read()
import io,contextlib
sys.argv=['x']
with contextlib.redirect_stdout(io.StringIO()): exec(q10[:q10.index('WE={}')].replace('live_alles9','live_alles28'))
names=list(nm);print(len(names),B)
kn=[('pelvis','spine_03'),('spine_03','neck_01'),('neck_01','head'),('pelvis','thigh_l'),('thigh_l','calf_l'),('calf_l','foot_l'),('foot_l','ball_l'),('pelvis','thigh_r'),('thigh_r','calf_r'),('calf_r','foot_r'),('foot_r','ball_r'),('neck_01','upperarm_l'),('upperarm_l','lowerarm_l'),('lowerarm_l','hand_l'),('neck_01','upperarm_r'),('upperarm_r','lowerarm_r'),('lowerarm_r','hand_r')]
I=[(names.index(p),names.index(q)) for p,q in kn];col=[(80,80,255),(80,200,255),(80,255,120),(255,160,60),(255,90,200),(200,200,200),(60,255,255),(255,255,90),(160,120,255),(120,255,200),(255,255,255)]
rows=[]
T=[int(x) for x in np.linspace(14,86,12)]
for t in T:
    X=a[t][:,4:].reshape(11,B,3);c=X[10,0];im=np.zeros((420,520,3),np.uint8)+40
    o=sorted(range(11),key=lambda k:-X[k,0,2])
    for k in o:
        for p,q in I:
            def pr(v): x=(v[0]-c[0]);z=v[2]-c[2];return (int(260+x*95+z*28),int(330-v[1]*95-z*38))
            cv2.line(im,pr(X[k,p]),pr(X[k,q]),col[k],5,cv2.LINE_AA)
        cv2.circle(im,pr(X[k,names.index('head')]+[0,.08,0]),11,col[k],-1,cv2.LINE_AA)
    cv2.putText(im,'%.1f s'%(t*.2-2),(6,18),0,.5,(255,255,255),1);rows.append(im)
cv2.imwrite('/tmp/hf.jpg',np.vstack([np.hstack(rows[i:i+4]) for i in range(0,12,4)]),[1,85])
