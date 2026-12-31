# Bewegungsdaten fuer die C++-Laufzeit: python3 export.py AUS.bin ; und Pruefszene: szene.txt
import sys,struct,json,numpy as np;sys.path.insert(0,'/home/claude/unreal/live');import weich as W
G=W.laden();f=open(sys.argv[1],'wb');I=lambda *a:f.write(struct.pack('<%di'%len(a),*a));F=lambda a:f.write(np.asarray(a,np.float32).tobytes())
def S(s): b=s.encode();I(len(b));f.write(b)
N=len(G.L);f.write(b'KPB2');I(W.B,N,W.PEL);I(*W.PA);I(len(W.UNTER),*W.UNTER);I(*W.BEI['l'],*W.BEI['r']);KF=[W.IX[x] for x in('foot_l','foot_r','hand_l','hand_r')];I(*KF)
for n in W.NM: S(n or '')
K=lambda a,z:f.write(np.clip(np.round(np.asarray(a,np.float64)*z),-32767,32767).astype(np.int16).tobytes());OM=float(np.abs(G.O).max());K(G.L,32767);F(G.P);F([OM/32767]);K(G.O,32767/OM);F(G.J[:,KF]-G.P[:,None]*[1,0,1]);f.write(np.asarray(G.steht['l'],np.uint8).tobytes());f.write(np.asarray(G.steht['r'],np.uint8).tobytes())
I(len(G.TAB))
for t in G.TAB: S(t[0]);I(t[1],t[2]);F([t[3],t[4],G.off.get(t[0],0.)])
I(len(G.AKT));KP={}
for n in ('pass','jpass','schuss','annahme','tackle','pass_l','jpass_l','schuss_l'):
    if n in G.AKT: a_,l_,k_,_=G.AKT[n];X=G.J[a_:a_+l_,[W.IX['ball_l'],W.IX['ball_r']]];v_=np.linalg.norm(X[min(l_-1,k_+1)]-X[max(0,k_-2)],axis=1);KP[n]=X[k_,int(v_.argmax())]
for n,a in G.AKT.items(): S(n);I(a[0],a[1],a[2],int(a[3]),int(n in KP));F(KP.get(n,[0,0,0]))
A=[int(x) for x in np.asarray(W.ARM).ravel()];I(len(A),*A);I(len(W.ARME))
for k,v in W.ARME.items(): S(k);I(len(v));F(v)
J_=json.load(open('/home/claude/unreal/mocap/live_schleifen5.json'))['wege'];I(len(J_['knie']));F(J_['knie'])
for k in('drauf1','drauf2'): g_=J_[k];F([*g_['ort'][:2],g_['blick'],g_['ab']]);I(len(g_['weg']));F(g_['weg'])
f.close();print('Bilder',N,'Knochen',W.B,'Schleifen',len(G.TAB),'Aktionen',len(G.AKT),'Arme',{k:v.shape for k,v in W.ARME.items()})
def szene(D,AB,BI,aus,mt=False):
    D=json.loads(json.dumps(D));tor=D.get('tor') if mt else None;D['tor']=tor;g=open(aus,'w');n=len(D['t']);g.write('%d %d %r %r %d %d\n'%(n,D['n'],AB,BI,tor or -1,D.get('sch') if tor else -1))
    for q,p in zip(D['t'],D['p']): g.write(' '.join(repr(float(x)) for x in q[1:6])+' %d '%(q[7] if q[6]=='car' else -1)+' '.join('nan' if x is None else repr(float(x)) for x in p[:44])+'\n')
    g.write('%d\n'%len(D['akt']))
    for t,k,a,ri,w in sorted(D['akt']): w=list(w) if isinstance(w,(list,tuple)) else [w];g.write('%r %d %s %r %d %s\n'%(float(t),k,a,float(ri),len(w),' '.join(repr(float(x)) for x in w)))
    g.close();FE,_=W.rechne(D,G,AB,BI);ID=[W.IX[x] for x in('pelvis','head','hand_l','hand_r','foot_l','foot_r','ball_l','ball_r')];O=[]
    for x in FE:
        for k in range(22):
            s=x['sp'].get(k);O.append([x['t'],k,x['ball'][0],x['ball'][1]]+([0]*(3+24) if s is None else [*s[0],s[1],*s[3][ID].ravel()]))
    np.save(aus+'.npy',np.array(O,float));print(len(FE),'Bilder geprueft')
D=json.load(open('/tmp/probe_95.json'));szene(D,8,17,'/home/claude/cpp/lauf/szene1.txt')
szene(D,13,32,'/home/claude/cpp/lauf/szene2.txt',True)
