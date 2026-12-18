import sys, os, json, numpy as np, soundfile as sf, importlib
cfg=importlib.import_module(sys.argv[1]); MAP=cfg.MAP; R=cfg.R
pick={}
for k,(f,mics) in MAP.items():
    hits=sorted({int(n.split('-')[0]) for n in os.listdir(R+'/'+f) if n.endswith('-'+f+'-'+mics[0]+'.flac')})
    lv=[]
    for h in hits:
        x=sf.read(f'{R}/{f}/{h}-{f}-{mics[0]}.flac',always_2d=True)[0][:,0]
        i=np.argmax(np.abs(x)); w=x[max(0,i-200):i+2600]; lv.append((20*np.log10(np.sqrt((w**2).mean())+1e-9),h))
    lv.sort(); top=lv[-1][0]; lv=[v for v in lv if v[0]>=top-30]
    n=min(10,len(lv)); idx=sorted({round(i*(len(lv)-1)/(n-1)) for i in range(n)}) if n>1 else [0]
    pick[k]=[[lv[i][1],round(float(lv[i][0]),1)] for i in idx]; print(k,len(hits),'->',len(pick[k]))
json.dump(pick,open(sys.argv[1]+'_pick.json','w'))
