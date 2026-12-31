"""Fingerhaltung aus dem Video: je Hand 21 Punkte (MediaPipe Hands), daraus Kruemmung je Finger 0 (gestreckt) bis 1 (Faust). hand.py VIDEO POSE.npz AUS.npz"""
import sys,cv2,numpy as np
from ai_edge_litert.interpreter import Interpreter
class Hand:
    def __init__(s): s.i=Interpreter('/home/claude/pose/mph/package/hand_landmark_full.tflite',num_threads=2);s.i.allocate_tensors();s.e=s.i.get_input_details()[0]['index'];s.a={d['name']:d['index'] for d in s.i.get_output_details()}
    def lauf(s,im,cx,cy,g,w):   # w: Drehung, so dass die Hand nach oben zeigt
        c,n=np.cos(w),np.sin(w);k=224/g;A=np.array([[c*k,n*k,112-(c*cx+n*cy)*k],[-n*k,c*k,112-(-n*cx+c*cy)*k]]);z=cv2.warpAffine(im,A,(224,224),flags=cv2.INTER_LINEAR);s.i.set_tensor(s.e,z[None].astype(np.float32)/255.);s.i.invoke();G=lambda q:s.i.get_tensor(s.a[q]).copy()
        L=G('Identity').reshape(21,3);W=G('Identity_3').reshape(21,3);W[:,:2]=W[:,:2]@np.array([[c,n],[-n,c]]);p=(L[:,:2]-A[:,2])@np.linalg.inv(A[:,:2]).T;return p,W,float(G('Identity_1')[0,0]),float(G('Identity_2')[0,0]),z
def rahmen(p): a=p[0];b=p[9]*.5+(p[5]+p[13])*.25;d=b-a;w=np.arctan2(d[0],-d[1]);l=np.linalg.norm(d);m=(p.min(0)+p.max(0))/2;return m[0],m[1],max(np.ptp(p,axis=0).max()*1.75,l*2.6),w
def kruemm(W):
    o=[]
    for f in((5,6,7,8),(9,10,11,12),(13,14,15,16),(17,18,19,20)):
        h=W[f[0]]-W[0];a=W[f[1]]-W[f[0]];b=W[f[3]]-W[f[1]];n=lambda x:x/(np.linalg.norm(x)+1e-9);o.append(np.degrees(np.arccos(np.clip(n(h)@n(b),-1,1))))
    return np.array(o)
def video(pf,d):
    from lesen import gerade
    c=cv2.VideoCapture(gerade(pf,float(d['fps'])));N=len(d['p']);H=Hand();K=np.zeros((N,2,4));S=np.zeros((N,2));Wd=np.zeros((N,2,21,3));P=np.zeros((N,2,21,2));al=[None,None]
    for t in range(N):
        ok,im=c.read()
        if not ok: break
        im=cv2.cvtColor(im,cv2.COLOR_BGR2RGB);p=d['p'][t]
        if d['f'][t]<.5: al=[None,None];continue
        sk=np.linalg.norm(d['p'][max(0,t-30):t+30,[11,12]].mean(1)-d['p'][max(0,t-30):t+30,[23,24]].mean(1),axis=1).max()
        for q,(e,h,k,z) in enumerate(((13,15,17,19),(14,16,18,20))):
            ua=p[h]-p[e];m=(p[k]+p[z])/2-p[h];v=m*1.2+ua/(np.linalg.norm(ua)+1e-6)*.06*sk;v=v/(np.linalg.norm(v)+1e-6);start=(p[h][0]+v[0]*.16*sk,p[h][1]+v[1]*.16*sk,.62*sk,np.arctan2(v[0],-v[1]));best=None
            for r in ([al[q]] if al[q] is not None and np.hypot(al[q][0]-start[0],al[q][1]-start[1])<.25*sk else [])+[start]:
                for _ in range(2):
                    x=H.lauf(im,*r);r=rahmen(x[0])
                    if x[2]<.3: break
                if np.hypot(*(x[0][0]-p[h]))<.22*sk and (best is None or x[2]>best[0][2]): best=(x,r)
                if best and best[0][2]>.85: break
            if best is None or best[0][2]<.3: al[q]=None;continue
            x,r=best;al[q]=r;K[t,q]=kruemm(x[1]);S[t,q]=x[2];Wd[t,q]=x[1];P[t,q]=x[0]
    return dict(k=K,s=S,w=Wd,p=P,fps=d['fps'])
def faustgrad(h,sig=1.5):
    """Kruemmung 0 bis 1 je Finger, Luecken aus der Nachbarschaft gefuellt"""
    from scipy.ndimage import gaussian_filter1d as gf,median_filter
    k=np.clip((h['k']-45)/(145-45),0,1);s=np.clip(h['s']-.3,0,1)[...,None];k=median_filter(k,(5,1,1),mode='nearest');n=gf(k*s,sig,axis=0,mode='nearest')+.02*gf(k*s,12,axis=0,mode='nearest');z=gf(s,sig,axis=0,mode='nearest')+.02*gf(s,12,axis=0,mode='nearest');return np.where(z>1e-3,n/np.maximum(z,1e-3),.25)
if __name__=='__main__': d=dict(np.load(sys.argv[2]));h=video(sys.argv[1],d);np.savez(sys.argv[3],**h);print('Haende sicher',(h['s']>.5).mean(0).round(2))
