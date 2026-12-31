"""Video -> 33 Koerperpunkte in Metern (BlazePose heavy, laeuft hier ohne Grafikkarte). lesen.py VIDEO AUS.npz [fps]"""
import sys,cv2,numpy as np
from ai_edge_litert.interpreter import Interpreter
M='/home/claude/pose/mp/package/pose_landmark_heavy.tflite'
class Netz:
    def __init__(s): s.i=Interpreter(M,num_threads=2);s.i.allocate_tensors();s.e=s.i.get_input_details()[0]['index'];s.a={d['name']:d['index'] for d in s.i.get_output_details()};s.roi=None
    def lauf(s,im,roi):
        cx,cy,g,w=roi;c,n=np.cos(w),np.sin(w);k=256/g;A=np.array([[c*k,n*k,128-(c*cx+n*cy)*k],[-n*k,c*k,128-(-n*cx+c*cy)*k]]);z=cv2.warpAffine(im,A,(256,256),flags=cv2.INTER_AREA if k<1 else cv2.INTER_LINEAR);s.i.set_tensor(s.e,(z[None].astype(np.float32)/255.));s.i.invoke();G=lambda q:s.i.get_tensor(s.a[q])
        L=G('Identity').reshape(39,5);W=G('Identity_4').reshape(39,3).copy();fl=float(G('Identity_1')[0,0]);B=np.linalg.inv(A[:,:2]);p=(L[:,:2]-A[:,2])@B.T;W[:,:2]=W[:,:2]@np.array([[c,n],[-n,c]]);sg=1/(1+np.exp(-L[:,3:5]));return p,W,sg.min(1),fl
    def bild(s,im):
        h,w=im.shape[:2]
        if s.roi is None: s.roi=(w/2,h/2,max(h,w)*1.0,0.)
        for r in range(2):
            p,W,v,f=s.lauf(im,s.roi);a,b=p[33],p[34];g=2*np.linalg.norm(b-a)*1.25;wi=np.pi/2-np.arctan2(-(b-a)[1],(b-a)[0]);wi=(wi+np.pi)%(2*np.pi)-np.pi;neu=(a[0],a[1],max(g,40),wi);war=s.roi;s.roi=neu if f>.5 else None
            if s.roi is None: s.roi=(w/2,h/2,max(h,w)*1.0,0.);
            if abs(war[2]-neu[2])/war[2]<.15 and np.hypot(war[0]-neu[0],war[1]-neu[1])<.12*war[2]: break
        return p[:33],W[:33],v[:33],f
def gerade(pf,fps):
    """Handyvideo in Form bringen: Drehung aus den Metadaten, schwankende Bildrate, HEVC, HDR und 4K. Danach gleichmaessig fps Bilder, kurze Kante hoechstens 1080"""
    import subprocess,json,os
    j=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_streams','-of','json',pf],capture_output=True,text=True).stdout)['streams'][0];w,h=j['width'],j['height'];a=os.path.join('/tmp','gerade_%d.mp4'%os.getpid());f=['fps=%g'%fps]
    if min(w,h)>1080: f.append("scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)'")
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',pf,'-an','-vf',','.join(f+['format=yuv420p']),'-c:v','libx264','-preset','veryfast','-crf','14',a],check=True);print('Video %dx%d %s, Bildrate %s im Mittel %s'%(w,h,j.get('codec_name'),j.get('r_frame_rate'),j.get('avg_frame_rate')));return a
def video(pf,fps=30.):
    pf=gerade(pf,fps)
    c=cv2.VideoCapture(pf);q=c.get(cv2.CAP_PROP_FPS) or 30.;N=Netz();P=[];W=[];V=[];F=[];T=[];i=0
    while True:
        ok,im=c.read()
        if not ok: break
        if i*fps/q>=len(P)-1e-6: p,w,v,f=N.bild(cv2.cvtColor(im,cv2.COLOR_BGR2RGB));P.append(p);W.append(w);V.append(v);F.append(f);T.append(i/q)
        i+=1
    return dict(p=np.array(P),w=np.array(W),v=np.array(V),f=np.array(F),t=np.array(T),fps=min(fps,q))
if __name__=='__main__': d=video(sys.argv[1],float(sys.argv[3]) if len(sys.argv)>3 else 30.);np.savez(sys.argv[2],**d);print(len(d['p']),'Bilder, sicher',(d['f']>.5).mean().round(3),'Sicht',d['v'].mean().round(2))
