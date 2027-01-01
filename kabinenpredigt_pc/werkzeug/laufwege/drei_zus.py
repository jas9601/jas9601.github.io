import json,sys,numpy as np
D=[json.load(open(f)) for f in sys.argv[1:]];n=sum(d['N'] for d in D);A=np.array([r[:11] for d in D for r in d['ROW']],float);K=['v','Abstand','Dreieck','torseitig','<5 m','<2 m','Strafraum','Tor','geblockt','xG','Konter']
def z(t,Q):print(t,len(Q),'je Spiel %.1f'%(len(Q)/n),' '.join('%s %.2f'%(k,q) for k,q in zip(K,Q.mean(0))),'ohne %.0f%%'%(100*(Q[:,2]==0).mean()))
z('alle',A)
for a,b in((0,7),(7,10),(10,13),(13,16)):z('%d-%d m'%(a,b),A[(A[:,1]>=a)&(A[:,1]<b)])
