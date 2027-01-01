import json,glob,numpy as np
def inD(u,v,a,e):
    t=(e-v)/(105-v);return .02<t<1 and u+(30.3-u)*t-.4<a<u+(37.7-u)*t+.4
L=[]
for f in glob.glob('/home/claude/sb/e*.json'):
    for s in json.load(open(f)):
        if s['type']['name']!='Shot':continue
        x=s['shot']
        if x['type']['name']!='Open Play' or x['body_part']['name']=='Head' or 'freeze_frame' not in x:continue
        v=s['location'][0]*105/120;u=s['location'][1]*68/80
        if np.hypot(u-34,105-v)>16:continue
        F=[(p['location'][1]*68/80,p['location'][0]*105/120) for p in x['freeze_frame'] if not p['teammate'] and p['position']['name']!='Goalkeeper']
        L.append((v,np.hypot(u-34,105-v),sum(inD(u,v,*q) for q in F),sum(q[1]>v for q in F),sum(np.hypot(q[0]-u,q[1]-v)<5 for q in F),sum(np.hypot(q[0]-u,q[1]-v)<2 for q in F),sum(q[1]>88.5 and abs(q[0]-34)<20.2 for q in F),x['outcome']['name']=='Goal',x['outcome']['name']=='Blocked',x['statsbomb_xg'],s['play_pattern']['name']=='From Counter'))
A=np.array(L,float);n=len(glob.glob('/home/claude/sb/e*.json'));N=['v','Abstand','Dreieck','torseitig','<5 m','<2 m','Strafraum','Tor','geblockt','xG','Konter']
def z(t,Q):print(t,len(Q),'je Spiel %.1f'%(len(Q)/n),' '.join('%s %.2f'%(k,q) for k,q in zip(N,Q.mean(0))),'ohne %.0f%%'%(100*(Q[:,2]==0).mean()))
z('alle',A)
for a,b in((0,7),(7,10),(10,13),(13,16)):z('%d-%d m'%(a,b),A[(A[:,1]>=a)&(A[:,1]<b)])
