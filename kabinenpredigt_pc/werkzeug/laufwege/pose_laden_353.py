# 353: 3D-Koerperhaltungen zweier echter Spiele laden (SkillCorner opendata-bodypose, MIT) und verkleinern. Laeuft im Hintergrund, nur Standardbibliothek.
import os,json,zipfile,hashlib,urllib.request,threading,array,zlib,struct,traceback
Z=r'C:\Users\Jascha\Downloads\Kabinenpredigt_Runde3\Pose3D'
if os.environ.get('POSEZ'): Z=os.environ['POSEZ']
B='https://huggingface.co/datasets/SkillCorner/opendata-bodypose/resolve/main/raw/%s.jsonl.zip'
PRUEF={'1925299': (623408231, '0415665098d594fb5681815000f7a6312037788a3237910a9f41bb8de5c336a0'), '1996435': (644327811, '64bcab2be9776172d062521d9a97e0e6f391fc9cacb331f9e42a6fe88cf8434b')}
GEL='midHip lHip rHip lKnee rKnee lAnkle rAnkle lHeel rHeel lBigToe rBigToe neck nose lEar rEar lShoulder rShoulder lElbow rElbow lWrist rWrist lThumb rThumb lPinky rPinky'.split()
TEIL=18*1000*1000
def sag(t):
    with open(os.path.join(Z,'log.txt'),'a') as f: f.write(t+'\n')
def laden(n):
    p=os.path.join(Z,n+'.jsonl.zip');gr,sh=PRUEF[n]
    if not(os.path.exists(p) and os.path.getsize(p)==gr):
        with urllib.request.urlopen(B%n,timeout=60) as r,open(p+'.teil','wb') as f:
            k=0
            while True:
                b=r.read(1<<20)
                if not b: break
                f.write(b);k+=1
                if k%100==0: sag('%s %d MB'%(n,k))
        os.replace(p+'.teil',p)
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1<<20),b''): h.update(b)
    if h.hexdigest()!=sh: raise Exception('Pruefsumme falsch '+n)
    sag(n+' geladen und geprueft');return p
def klein(zeilen,n):
    # Ausgabe: Folgen je Spieler am Stueck (ab 1 s). Kopf: Spieler,Startbild,Laenge; je Bild 25 Gelenke x,y,z in cm (int16), 25 Fehler in cm (uint8)
    off={};nr=[0];out=[];gr=[0];anz=[0,0]
    def raus():
        if out:
            with open(os.path.join(Z,'pose_%s_%02d.bin'%(n,nr[0])),'wb') as f: f.write(b''.join(out))
            nr[0]+=1;out.clear();gr[0]=0
    def zu(k):
        a=off.pop(k)
        if a[2]<25: return
        d=zlib.compress(a[3].tobytes()+a[4].tobytes(),6);b=struct.pack('<4i',k,a[0],a[2],len(d))+d;out.append(b);gr[0]+=len(b);anz[0]+=1;anz[1]+=a[2]
        if gr[0]>TEIL: raus()
    for z in zeilen:
        f=json.loads(z);b=f['frame'];da=set()
        for p in f.get('player_data') or []:
            J=p.get('joints')
            if not J or any(g not in J for g in GEL): continue
            k=p['player_id'];da.add(k);a=off.get(k)
            if a is None: a=off[k]=[b,b,0,array.array('h'),array.array('B')]
            for g in GEL:
                v=J[g];a[3].extend(max(-32000,min(32000,int(round(q*100)))) for q in v['xyz']);a[4].append(min(255,int(v.get('p90_mae_cm') or 255)))
            a[1]=b;a[2]+=1
        for k in [k for k in off if k not in da]: zu(k)
    for k in list(off): zu(k)
    raus();sag('%s verkleinert: %d Folgen, %d Bilder, %d Dateien'%(n,anz[0],anz[1],nr[0]))
def los():
    try:
        for n in PRUEF:
            p=laden(n)
            with zipfile.ZipFile(p) as zf,zf.open(zf.namelist()[0]) as fh: klein(fh,n)
        sag('FERTIG')
    except Exception: sag('FEHLER '+traceback.format_exc())
if not os.environ.get('POSEZ'):
    os.makedirs(Z,exist_ok=True);threading.Thread(target=los,daemon=True).start()
