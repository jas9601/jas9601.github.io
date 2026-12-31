"""Jaschas Videos -> Rohbewegung je Video. roh28.py NR VON BIS (Sekunden)"""
import sys,os;NR,A,B=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);sys.argv=['sicht','x','1','201'];sys.path[:0]=['/home/claude/pose','/home/claude/unreal/mocap'];from sicht import *;import koerper,numpy as np,pickle
a,b=int(A*30),int(B*30);S=lambda p:{k:(v[a:b] if k!='fps' else v) for k,v in dict(np.load(p)).items()};D=S('/tmp/ja/v%s.npz'%NR);H=S('/tmp/ja/h%s.npz'%NR)
SPR={2:[(20.2,22.5)],3:[],4:[(33,40),(48,52),(57,62)],5:[],6:[(25,39)],7:[],8:[(3.5,24.5)],9:[(4.5,25),(39,43)]};D['sprung']=[((x-A)*30,(y-A)*30) for x,y in SPR.get(int(NR),[])]
c=koerper.aufnahme(D,H=H);TT=koerper.haende(s,match.uebertrage(s,None,fest=c),H);pickle.dump((A,TT,D['f']),open('/tmp/ja/roh%s_%d.pkl'%(NR,int(A)),'wb'));print(NR,A,B,len(TT))
