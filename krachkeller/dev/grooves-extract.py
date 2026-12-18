import csv, json, mido, collections, random
ROWS=['kick','snare','rim','side','tom1','tom2','tomf','hhc','hho','hhp','crash','ride','bell','splash']
GM={36:'kick',35:'kick',38:'snare',40:'rim',37:'side',48:'tom1',50:'tom1',45:'tom2',47:'tom2',43:'tomf',58:'tomf',
    46:'hho',26:'hho',42:'hhc',22:'hhc',44:'hhp',49:'crash',55:'crash',57:'crash',52:'crash',51:'ride',59:'ride',53:'bell'}
R=[r for r in csv.DictReader(open('groove/info.csv')) if r['time_signature']=='4-4']
def bars_of(path,bpm):
    m=mido.MidiFile('groove/'+path); tpb=m.ticks_per_beat; t=0; hits=[]
    for msg in mido.merge_tracks(m.tracks):
        t+=msg.time
        if msg.type=='note_on' and msg.velocity>0 and msg.note in GM: hits.append((t/tpb,GM[msg.note],msg.velocity))
    if not hits: return []
    nb=int(hits[-1][0]//4)+1; bars=[{} for _ in range(nb)]
    for b,row,v in hits:
        q=b*4; st=round(q); off=q-st; bi=st//16; s=st%16
        if bi>=nb: continue
        k=(s,row); old=bars[bi].get(k)
        if not old or v>old[0]: bars[bi][k]=(v,off)
    return [[[s,ROWS.index(r),v,round(o*100)] for (s,r),(v,o) in sorted(b.items())] for b in bars]
def desc(bar):
    rows=collections.Counter(ROWS[h[1]] for h in bar); cym=max(['hhc','hho','ride','crash'],key=lambda r:rows[r]); return cym, len(bar)
lib=collections.defaultdict(lambda:{'beats':[],'fills':[]}); random.seed(1)
for r in R:
    st=r['style'].split('/')[0]; bpm=int(r['bpm']); B=bars_of(r['midi_filename'],bpm)
    if r['beat_type']=='beat':
        B=[b for b in B if len(b)>=6]
        if len(B)<4: continue
        # bis zu 24 Takte pro Aufnahme (Anfang überspringen: oft Einzählen/Einstieg)
        B=B[1:25]; cym,_=desc(B[len(B)//2]); dens=sum(len(b) for b in B)/len(B)
        if st=='rock' and bpm>=140: lib['fastrock']['beats'].append({'n':r['style'].replace('/',' '),'bpm':bpm,'cym':cym,'d':round(dens,1),'bars':B})
        lib[st]['beats'].append({'n':r['style'].replace('/',' '),'bpm':bpm,'cym':cym,'d':round(dens,1),'bars':B})
    else:
        B=[b for b in B if len(b)>=3]
        if not B: continue
        fb=max(B[-2:],key=lambda b:sum(1 for h in b if ROWS[h[1]] in('snare','tom1','tom2','tomf')))   # Takt mit dem eigentlichen Fill
        tom=sum(1 for h in fb if ROWS[h[1]] in('snare','tom1','tom2','tomf'))
        if tom>=3: lib[st]['fills'].append({'bpm':bpm,'bar':fb})
out={'rows':ROWS,'styles':{}}
for st,v in lib.items():
    # Größe begrenzen
    v['beats']=sorted(v['beats'],key=lambda x:x['d'])
    if len(v['beats'])>40: v['beats']=v['beats'][::max(1,len(v['beats'])//40)][:40]
    out['styles'][st]=v
    print(st,'beats',len(v['beats']),'fills',len(v['fills']))
s=json.dumps(out,separators=(',',':'))
open('/home/claude/kk/app/grooves.js','w').write('/* Echte Drummer-Grooves: Groove MIDI Dataset (Google Magenta), CC-BY 4.0 */\nwindow.REAL_GROOVES='+s+';\n')
print('%.2f MB'%(len(s)/1e6))
