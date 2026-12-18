import sys, os, json, numpy as np, soundfile as sf
sys.path.insert(0,'/home/claude/kits'); from map import MAP
R='/home/claude/kits/DrumGizmo.DRSKit/DrumGizmo/DRSKit/Samples'
pick={}
for k,(f,mics) in MAP.items():
    hits=sorted({int(n.split('-')[0]) for n in os.listdir(R+'/'+f)})
    lv=[]
    for h in hits:
        x=sum(sf.read(f'{R}/{f}/{h}-{f}-{m}.flac',always_2d=True)[0][:,0] for m in mics[:1])
        i=np.argmax(np.abs(x)); w=x[max(0,i-200):i+2600]; lv.append((20*np.log10(np.sqrt((w**2).mean())+1e-9),h))
    lv.sort(); n=min(10,len(lv)); idx=sorted({round(i*(len(lv)-1)/(n-1)) for i in range(n)}) if n>1 else [0]
    pick[k]=[[lv[i][1],round(lv[i][0],1)] for i in idx]
    print(k,f,len(hits),'hits ->',[p[1] for p in pick[k]])
json.dump(pick,open('pick.json','w'))
