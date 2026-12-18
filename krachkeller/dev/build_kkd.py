import json, sys, os, subprocess, io, struct, numpy as np, soundfile as sf
sys.path.insert(0,'.'); from map import MAP
R='/home/claude/kits/DrumGizmo.DRSKit/DrumGizmo/DRSKit/Samples'
P=json.load(open('pick.json'))
rd=lambda f,h,m: sf.read(f'{R}/{f}/{h}-{f}-{m}.flac',always_2d=True)
def enc(x,sr):  # x: (n,ch) float -> ogg bytes
    b=io.BytesIO(); sf.write(b,x.astype(np.float32),sr,format='WAV',subtype='FLOAT'); 
    p=subprocess.run(['ffmpeg','-v','error','-f','wav','-i','-','-c:a','libvorbis','-q:a','4','-f','ogg','-'],input=b.getvalue(),capture_output=True); return p.stdout
blobs=[]; hits=[]; off=0; info={}
for k,(f,mics) in MAP.items():
    flips=None
    for h,lvl in P[k]:
        c=[rd(f,h,m) for m in mics]; sr=c[0][1]; c=[a[0][:,0] for a in c]
        cym=mics[0]=='OHL'
        if not cym:
            if flips is None:  # Polarität der Zweit-Mikros gegen das Haupt-Mikro prüfen
                flips=[1]+[(-1 if np.dot(c[0][:4000],c[i][:4000])<0 else 1) for i in range(1,len(c))]
            close=sum(fl*a for fl,a in zip(flips,c))/len(c); close=close[:,None]
        else: close=np.stack([c[0],c[1]],1)
        oh=np.stack([rd(f,h,'OHL')[0][:,0],rd(f,h,'OHR')[0][:,0]],1)
        room=np.stack([rd(f,h,'AmbL')[0][:,0],rd(f,h,'AmbR')[0][:,0]],1)
        n=min(len(close),len(oh),len(room)); close,oh,room=close[:n],oh[:n],room[:n]
        env=np.maximum.reduce([np.abs(close).max(1),np.abs(oh).max(1),np.abs(room).max(1)])
        pk=env.max(); st=max(0,int(np.argmax(env>pk*0.03))-int(sr*.002))
        idx=np.where(env>pk*10**(-60/20))[0]; en=min(n,idx[-1]+int(sr*.05)) if len(idx) else n
        en=min(en,st+int(sr*(6 if k in('crash','splash','ride','bell','hho') else 3)))
        fade=np.ones(en-st); L=min(len(fade),int(sr*.04)); fade[-L:]=np.linspace(1,0,L)
        parts={}
        for name,a in (('close',close),('oh',None if cym else oh),('room',room)):
            if a is None: continue
            b=enc(a[st:en]*fade[:,None],sr); parts[name]=[off,len(b)]; blobs.append(b); off+=len(b)
        hits.append({'slot':k,'l':lvl,'parts':parts})
    info[k]={'hits':len(P[k]),'flip':flips}
hdr={'v':1,'id':'drs','name':'DRS-Kit (echtes Studio-Schlagzeug, 3 Mikros)','license':'attrib','source':'DRSKit – DrumGizmo-Team & Jes Eiler (DRSDrums), CC-BY 4.0 · drumgizmo.org','multi':True,'natural':True,'hits':hits}
H=json.dumps(hdr).encode()
with open('krachkeller-drs-kit.kkd','wb') as fo:
    fo.write(b'KKD1'); fo.write(struct.pack('<I',len(H))); fo.write(H)
    for b in blobs: fo.write(b)
print(json.dumps(info)); print(os.path.getsize('krachkeller-drs-kit.kkd')/1e6,'MB', len(hits),'hits')
