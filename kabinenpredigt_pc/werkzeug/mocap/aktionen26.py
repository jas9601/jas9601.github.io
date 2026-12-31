"""krampf: Spieler fasst sich an die Wade, setzt sich hin, legt sich zurueck, streckt das rechte Bein hoch, laesst es dehnen, steht auf. dehnen: Mitspieler steht davor, haelt Ferse und Fussspitze und drueckt das Bein durch. Beide Clips laufen auf derselben Uhr.
Vorbild Bayern gegen Stuttgart, 1. Spieltag, 438 s. live_alles25 -> live_alles26"""
import sys;q24=open('/home/claude/unreal/mocap/aktionen24.py').read();exec(q24[:q24.index("B=null(cl('joyful")].replace('.replace("live_alles22","live_alles23")','.replace("live_alles22","live_alles25")'))
q21_=open('/home/claude/unreal/mocap/aktionen21.py').read();exec(q21_[q21_.index("sm=lambda"):q21_.index("def arme(")])
cp=lambda B:[(F[0].copy(),F[1].copy()) for F in B]
# --- Kranker ---
H=cp(null(cl('injured-hurting-idle__injured-holding-hurt-leg-idle')));G=cp(null(cl('getting-up__getting-up-from-back')))
LI=62;runter=G[LI:166][::-1];pp=cp(G[10:LI+1])
O=[]
while len(O)<470: O+=cp(pp[::-1])+cp(pp[1:-1])
O=O[:len(O)//(2*len(pp)-2)*(2*len(pp)-2)]
A=ueber(H[13:28],cp(runter),12);n0=len(A);A=A+cp(ueber([A[-1]],O,6)[1:]);n1=len(A);A=cp(ueber(A,cp(G[LI:172]),6));A=ueber(A,grund(40,30),16);A=cp(A);N=len(A)
TH=ab(nm.index('thigh_r'));CA=ab(nm.index('calf_r'));FO=ab(nm.index('foot_r'))
kt=[0,n0-6,n0+26,n0+60,n1-34,n1-4];kv=[0,0,46,58,58,0]
def druck(t): return 7*np.sin((t-n0-60)/30*2*np.pi/3.4)*sm(t,[n0+60,n0+90,n1-60,n1-34],[0,1,1,0])
def norm(v): return v/np.linalg.norm(v)
fuss={}
for t in range(n0-6,n1-3):
    F=A[t];w=wei(np.interp(t,[n0-6,n0+26,n1-34,n1-4],[0,1,1,0]));th=np.radians(sm(t,kt,kv)+druck(t));p=pkt(s,F,'pelvis');hp=pkt(s,F,'thigh_r');kn=pkt(s,F,'calf_r');kopf=pkt(s,F,'head');v=norm((p-kopf)*[1,0,1]);z=v*np.cos(th)+np.array([0,np.sin(th),0]);a=norm(kn-hp)
    c=np.cross(a,z);l=np.linalg.norm(c)
    if l>1e-6: drehe(F,TH,hp,Rt.from_rotvec(c/l*np.arctan2(l,a@z)*w).as_matrix())
    kn=pkt(s,F,'calf_r');an=pkt(s,F,'foot_r');a=norm(an-kn);z2=norm(z+np.array([0,-.10,0]));c=np.cross(a,z2);l=np.linalg.norm(c)
    if l>1e-6: drehe(F,CA,kn,Rt.from_rotvec(c/l*np.arctan2(l,a@z2)*w).as_matrix())
    an=pkt(s,F,'foot_r');ba=pkt(s,F,'ball_r');b=norm(ba-an);k_=pkt(s,F,'calf_r');sh=norm(an-k_);zi=norm(np.cross(np.cross(sh,-v*np.sin(th)+np.array([0,np.cos(th),0])),sh)+sh*.02);c=np.cross(b,zi);l=np.linalg.norm(c)
    if l>1e-6: drehe(F,FO,an,Rt.from_rotvec(c/l*np.arctan2(l,b@zi)*w*.85).as_matrix())
A=[(F[0],F[1]-np.array([0,min(0,tief(F)-.004),0])) for F in A];A=gelenk.boden(s,A)
p0=pkt(s,A[0],'pelvis');y0=blick(s,A[0]);pl=pkt(s,A[n0+70],'pelvis');print('N',N,'liegt',n0,n1,'Huefte liegend',(pl-p0).round(2),'Blick',round(np.degrees(y0)))
# --- Helfer: gleiche Uhr, steht dort, wo der Fuss ist, schaut den Liegenden an ---
v=norm((pkt(s,A[n0+70],'pelvis')-pkt(s,A[n0+70],'head'))*[1,0,1]);an=pkt(s,A[n0+70],'foot_r');AB=.50;ST=np.array([an[0],0,an[2]])+v*AB
B=grund(N,5);yb=blick(s,B[0]);pb=pkt(s,B[0],'pelvis');zy=np.arctan2(-v[0],-v[2]);B=cp(dreh(B,zy-yb,(pb[0],pb[2]),(ST[0],ST[2])))
e=None
for t,F in enumerate(B):
    w=wei(float(np.interp(t,[n0+20,n0+52,n1-36,n1-14],[0,1,1,0])))
    if w<.005: continue
    dr=druck(t)/7.;y=blick(s,F);e=np.array([np.cos(y),0,-np.sin(y)]);vv=np.array([np.sin(y),0,np.cos(y)])
    for i,d in zip(SP,D): drehe(F,d,pkt(s,F,nm[i]),Rt.from_rotvec(e*np.radians((25+5*dr)*w/3)).as_matrix())
    drehe(F,HK,pkt(s,F,'neck_01'),Rt.from_rotvec(e*np.radians(20*w)).as_matrix())
    P=A[t];fe=pkt(s,P,'foot_r');ba=pkt(s,P,'ball_r');wa=norm(fe-pkt(s,P,'calf_r'));zh=fe+wa*.05-np.array([0,.02,0]);zb=ba+wa*.055+np.array([0,.02,0])
    for S_,z in(('l',zh),('r',zb)):
        h=pkt(s,F,'hand_'+S_);m=pkt(s,F,'middle_01_'+S_);gl=norm(m-h)*.085
        gelenk._arm(s,F,S_,h*(1-w)+(z-gl*.8)*w)
        h=pkt(s,F,'hand_'+S_);m=pkt(s,F,'middle_01_'+S_);a=norm(m-h);b=norm(z-h+1e-6);c=np.cross(a,b);l=np.linalg.norm(c)
        if l>1e-6: drehe(F,HA[S_],h,Rt.from_rotvec(c/l*min(np.arctan2(l,a@b),1.)*w).as_matrix())
for t in(n0+20,n0+100,n0+300):
    F=B[t];q=pkt(s,A[t],'foot_r')-pkt(s,F,'pelvis');sl=pkt(s,F,'upperarm_l')-pkt(s,F,'upperarm_r');print('Winkel zum Fuss',round(np.degrees(np.arctan2(q[0],q[2]))),'Becken',round(np.degrees(blick(s,F))),'Schulter',round(np.degrees(np.arctan2(sl[0],sl[2]))-90),'v',round(np.degrees(np.arctan2(v[0],v[2]))),'Abstand',np.hypot(q[0],q[2]).round(2),'FussAbstand l r',[np.round(pkt(s,F,'foot_'+k)-pkt(s,F,'pelvis'),2).tolist() for k in 'lr'])
MESS=[];
for t in range(n0+60,n1-40,8):
    fe=pkt(s,A[t],'foot_r');ba=pkt(s,A[t],'ball_r');MESS.append((np.linalg.norm(pkt(s,B[t],'middle_01_l')-fe),np.linalg.norm(pkt(s,B[t],'middle_01_r')-ba)))
print('Hand zu Ferse, Hand zu Ballen in cm',(np.array(MESS).mean(0)*100).round(1),(np.array(MESS).max(0)*100).round(1))
# --- wehtun: ohne Gegner verletzt, setzt sich hin, bleibt sitzen und haelt das Bein, bis die Betreuer fertig sind ---
S0_,S1_=112,122;pp=cp(G[S0_:S1_+1]);O=[];u=0.
while len(O)<570:
    k=(np.sin(len(O)/30*2*np.pi/5.2)*.5+.5)*(len(pp)-1);O.append((pp[int(round(k))][0].copy(),pp[int(round(k))][1].copy()))
O=misch_weich(O) if 'misch_weich' in globals() else O
C=ueber(H[13:28],cp(G[S0_+5:166][::-1]),12);m0=len(C);C=cp(ueber(C,O,8));m1=len(C);C=cp(ueber(C,cp(G[S0_+5:172]),8));C=cp(ueber(C,grund(40,30),16));MK=len(C)
KN=lambda F,q:pkt(s,F,'calf_'+q)
for t in range(m0-10,m1+6):
    F=C[t];w=wei(float(np.interp(t,[m0-10,m0+14,m1-12,m1+5],[0,1,1,0])));k=KN(F,'r');an=pkt(s,F,'foot_r');th=pkt(s,F,'thigh_r');wa=(k*.62+an*.38)
    if w<.005: continue
    ax=norm(an-k);vn=norm(np.cross(np.cross(ax,[0,1.,0]),ax));sei=norm(np.cross(ax,vn))
    for S_,d in(('l',1),('r',-1)):
        si=sei*(1 if np.dot(sei,pkt(s,F,'upperarm_'+S_)-pkt(s,F,'spine_03'))>0 else -1);z=wa-vn*.02+si*.085+ax*(.03 if S_=='l' else -.05);h=pkt(s,F,'hand_'+S_);gelenk._arm(s,F,S_,h*(1-w)+z*w)
C=[(F[0],F[1]-np.array([0,min(0,tief(F)-.004),0])) for F in C];C=gelenk.traege(s,C,None,1.2);C=gelenk.boden(s,C);print('wehtun',MK,'sitzt',m0,m1)
import os
if os.environ.get('BILD'):
    s_=s;sys.argv=['sicht','x','1','201'];from sicht import bild,haut;s=s_
    import cv2
    rows=[]
    for yw in(np.pi/2+.0,np.arctan2(v[0],v[2])+np.pi-.5):
        r=[]
        for t in np.linspace(0,N-1,13).astype(int): im=bild(np.vstack([haut(*A[t])]),yw,(p0[0],p0[2]-.0),230,260);im2=bild(haut(*B[t]),yw,(p0[0],p0[2]),230,260);m=(im2!=70).any(2)&(np.abs(im2.astype(int)-[60,120,60]).sum(2)>6);im[m]=im2[m]//2+np.array([60,40,0],np.uint8);cv2.putText(im,str(t),(4,14),0,.45,(255,255,255),1);r.append(im)
        rows.append(np.hstack(r))
    r=[]
    for t in np.linspace(0,MK-1,13).astype(int): im=bild(haut(*C[t]),np.pi/2-.4,(0+pkt(s,C[0],'pelvis')[0],pkt(s,C[0],'pelvis')[2]),230,260);cv2.putText(im,str(t),(4,14),0,.45,(255,255,255),1);r.append(im)
    rows.append(np.hstack(r))
    cv2.imwrite('/tmp/kr.jpg',np.vstack(rows),[1,88])
else:
    t0,t1=n0+8,n1-10;q_=pkt(s,B[t0],'pelvis');yq=blick(s,B[t0]);dazu('krampf',null(A),0,0);dazu('wehtun',null(C),0,0);dazu('dehnen',null(B[t0:t1]),0,0);d=q_-p0;c_,s_=np.cos(-y0),np.sin(-y0);print('Helfer ab',t0,'bis',t1,'Ort im Koerpersystem x,z',round(d[0]*c_+d[2]*s_,3),round(-d[0]*s_+d[2]*c_,3),'Blick relativ',round(np.degrees(yq-y0)%360,1))
    pickle.dump((TT,TAB,AKT),open('/tmp/live_alles26.pkl','wb'));print(len(TT),AKT['krampf'],AKT['dehnen'])
