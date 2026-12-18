import os, io, json, base64, subprocess, numpy as np, soundfile as sf
import sys
D='/home/claude/gtr/eg/notes'; NOTE={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
def midi(n): import re; m=re.match(r'([a-g]b?)(\d)',n); return 12*(int(m.group(2))+1)+NOTE[m.group(1)]
def enc(x,sr):
    b=io.BytesIO(); sf.write(b,x.astype(np.float32),sr,format='WAV',subtype='FLOAT')
    return subprocess.run(['ffmpeg','-v','error','-f','wav','-i','-','-c:a','libvorbis','-q:a','4','-f','ogg','-'],input=b.getvalue(),capture_output=True).stdout
roots=sorted({f.split('_')[0] for f in os.listdir(D)},key=midi); zones=[]; tot=0
for r in roots:
    ff=[sf.read(f'{D}/{r}_f_rr{i}.wav')[0] for i in (1,2)]; g=0.9/max(np.abs(a).max() for a in ff)
    layers=[]
    for v in ['p','mp','mf','f']:
        rr=[]
        for i in (1,3):
            x,sr=sf.read(f'{D}/{r}_{v}_rr{i}.wav'); x=x*g
            st=max(0,int(np.argmax(np.abs(x)>0.005))-int(sr*.002)); x=x[st:]
            env=np.abs(x); pk=env.max(); idx=np.where(env>pk*1e-3)[0]; en=min(len(x),(idx[-1] if len(idx) else len(x))+int(sr*.05),int(sr*3.5))
            x=x[:en].copy(); L=int(sr*.08); x[-L:]*=np.linspace(1,0,L)
            b=enc(x,sr); tot+=len(b); rr.append(base64.b64encode(b).decode())
        layers.append(rr)
    zones.append({'root':midi(r),'layers':layers})
import json as J
P=J.loads(open('/home/claude/kk/app/inst.js').read()[len('window.INST_PACKS='):-2])
P['emily']={'name':'Epiphone E-Gitarre (echt: 4 Stärken, Wechsel-Aufnahmen)','license':'free','source':'Emilyguitar – Karoryfer Samples (D. Smolken), CC0 (frei)','zones':zones}
open('/home/claude/kk/app/inst.js','w').write('window.INST_PACKS='+J.dumps(P)+';\n')
print(len(zones),'Grundtöne', [z['root'] for z in zones], 'OGG %.2f MB'%(tot/1e6), 'Datei %.2f MB'%(os.path.getsize('/home/claude/kk/app/inst.js')/1e6))
