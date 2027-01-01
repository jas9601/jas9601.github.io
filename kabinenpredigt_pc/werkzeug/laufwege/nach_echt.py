import pandas as pd,numpy as np
src=open('metr.py').read().split("Z=['0-17'")[0];exec(src)
Q=[];D=[]
for g in(1,2):
    per,fr,H,_=lade(g,'Home');_,_,W,_=lade(g,'Away');ev=pd.read_csv(R%(g,g,'RawEventsData'));ev.columns=['Team','Type','Subtype','Per','F0','T0','F1','T1','Von','Zu','X0','Y0','X1','Y1'];ix={f:i for i,f in enumerate(fr)}
    for r in ev[ev.Type=='SHOT'].itertuples():
        if 'GOAL' in str(r.Subtype):continue
        i=ix[int(r.F0)];gx=105 if r.X0>.5 else 0;sp=[]
        for k,p in {**H,**W}.items():
            s=p[max(0,i-25):i+176]
            if len(s)<200 or np.isnan(s).any() or abs(s[25,0]-gx)>32 or abs(s[25,0]-gx)<4:continue
            q=s.reshape(-1,2);v=np.linalg.norm(q[12:]-q[:-12],axis=1)/(12/25);sp.append([v[max(0,min(len(v)-1,int(25*(t+1))-6))] for t in(-.5,0,.5,1,1.5,2,3,4,5,6)])
        if sp:Q+=sp
Q=np.array(Q);print('echt',len(Q),'Tempo bei -.5 0 .5 1 1.5 2 3 4 5 6 s:',Q.mean(0).round(2));print('steht (<.6)',(Q<.6).mean(0).round(2))
