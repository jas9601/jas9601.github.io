import json,glob,numpy as np
exec(open('/home/claude/skc/sb_schuss.py').read().split('L=[]')[0]);L=[]
for f in glob.glob('/home/claude/sb/e*.json'):
    E=json.load(open(f));t0={};by={e['id']:e for e in E}
    for s in E:
        t=s['minute']*60+s['second'];t0.setdefault(s['possession'],t)
        if s['type']['name']!='Shot' or s['shot']['type']['name']!='Open Play' or s['shot']['body_part']['name']=='Head' or 'freeze_frame' not in s['shot']:continue
        v=s['location'][0]*.875;u=s['location'][1]*.85;d=np.hypot(u-34,105-v)
        if d>16 or d<11:continue
        F=[(p['location'][1]*.85,p['location'][0]*.875) for p in s['shot']['freeze_frame'] if not p['teammate'] and p['position']['name']!='Goalkeeper']
        k=s['shot'].get('key_pass_id');ft=s['shot'].get('first_time',False);kp=by.get(k);pl=kp['pass']['length']*.87 if kp and 'pass' in kp else 0;cut=1 if kp and kp['pass'].get('cross') or kp and kp['pass'].get('cut_back') else 0
        L.append((t-t0[s['possession']],sum(inD(u,v,*q) for q in F),sum(q[1]>v for q in F),ft,kp is not None,cut,pl,s['under_pressure'] if 'under_pressure' in s else 0,d))
A=np.array(L,float)
for n,Q in(('<8 s',A[A[:,0]<8]),('8-15',A[(A[:,0]>=8)&(A[:,0]<15)]),('>15',A[A[:,0]>=15])):print(n,len(Q),'Dreieck %.2f torseitig %.2f direkt %.2f Vorlage %.2f Flanke/Rueckpass %.2f Passlaenge %.1f Druck %.2f'%tuple(Q[:,1:8].mean(0)))
