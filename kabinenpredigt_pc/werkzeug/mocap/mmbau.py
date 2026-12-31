"""Auswahl der meistgebrauchten echten Aufnahmen fuer Motion Matching im Spiel -> kp_mm.bin (22 Knochen, 16 Bit)"""
import sys;sys.path[:0]=['/home/claude/unreal/live'];import pickle,struct,numpy as np
q=open('/home/claude/unreal/mocap/aktionen10.py').read();exec(q[:q.index("WE={}")].replace("live_alles9","live_alles27"))
import match,weich as W
D=match.db();C=D['C'];Z,_=pickle.load(open('/tmp/mmwahl.pkl','rb'));ANZ=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 230
bl={}
for (c,b),v in Z.most_common(ANZ): bl.setdefault(c,set()).add(b)
SEG=[]
for c,B in bl.items():
    n=C[c]['n'];m=np.zeros(n,bool)
    for b in B: m[max(0,b*60-12):min(n,b*60+72)]=True
    i=0
    while i<n:
        if m[i]:
            j=i
            while j<n and m[j]: j+=1
            if j-i>40: SEG.append((c,i,j))
            i=j
        else: i+=1
print('Abschnitte',len(SEG),'Bilder',sum(j-i for _,i,j in SEG))
BN=['pelvis','spine_01','spine_02','spine_03','neck_01','head']+[a+q for q in 'lr' for a in('clavicle_','upperarm_','lowerarm_','hand_','thigh_','calf_','foot_','ball_')];BI=[W.IX[b] for b in BN]
LL=[];PP=[];ST=[];XX=[];RE=[];VR=[]
for c,i,j in SEG:
    k=C[c];a=max(0,i-15);b=min(k['n'],j+15);f={x:k[x] for x in('f','ra','sp')};f.update({x:k[x][a:b] for x in('R','P','ys','hs','L','K')},n=b-a);TT=match.uebertrage(s,None,fest=f);bein=(np.linalg.norm(s.f.jp['calf_l']-s.f.jp['thigh_l'])+np.linalg.norm(s.f.jp['foot_l']-s.f.jp['calf_l']))*s.sc
    N=[]
    for t in range(i-a,j-a): y=f['ys'][t];h=f['hs'][t]*bein;N+=dreh([TT[t]],-y,(h[0],h[1]),(0,0))
    G=W.Lager(N);LL.append(G.L[:,BI]);PP.append(G.P);
    z=np.array([[pkt(s,F,'ball_'+q)[1] for q in 'lr'] for F in N]);ST.append(((f['K'][i-a:j-a]>0)&(z<.06)).astype(np.uint8));o=k['o'];XX.append(D['X'][o+i:o+j]);RE.append(np.arange(j-i)[::-1]);v=np.gradient(k['hs'],axis=0)[i:j]*30*bein;VR.append(np.stack([np.linalg.norm(v,axis=1),np.arctan2(v[:,0],v[:,1])-k['ys'][i:j]],1))
L=np.concatenate(LL);P=np.concatenate(PP);S_=np.concatenate(ST);X=np.concatenate(XX).astype(np.float32);R=np.concatenate(RE);V=np.concatenate(VR);strf=np.concatenate([D['str'][C[c]['o']+i:C[c]['o']+j] for c,i,j in SEG]);n=len(L)
f=open('/tmp/kp_mm.bin','wb');f.write(b'KPM1'+struct.pack('<4i',n,len(BI),X.shape[1],W.B)+struct.pack('<%di'%len(BI),*BI));f.write(np.round(np.clip(L,-1,1)*32767).astype('<i2').tobytes());f.write(P.astype('<f4').tobytes());f.write(S_.tobytes());f.write(X.tobytes());f.write(R.astype('<i4').tobytes());f.write(V.astype('<f4').tobytes());f.write(strf.astype('<f4').tobytes());f.write(D['g'].astype('<f4').tobytes());f.close()
import os;print(n,'Bilder',X.shape,'MB',os.path.getsize('/tmp/kp_mm.bin')/1e6,'steht',S_.mean(0),'Tempo',np.percentile(V[:,0],[5,50,95]).round(2),'bein',bein)
