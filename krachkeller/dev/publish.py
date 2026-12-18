# Veröffentlicht die Programm-Dateien als Update auf jas9601.github.io/krachkeller/update/
import hashlib, json, os, shutil, sys
SRC='/home/claude/kk/app'; DST=sys.argv[1] if len(sys.argv)>1 else '/home/claude/jas9601.github.io/krachkeller/update'
FILES=['index.html','logo.svg','app.js','engine.js','presets.js','analysis.js','baukasten.js','help.js','drummer.js','separate.js','select.js','sounds.js']
v=json.load(open(f'{SRC}/version.json'))
os.makedirs(DST,exist_ok=True); files=[]
for f in FILES:
    b=open(f'{SRC}/{f}','rb').read(); open(f'{DST}/{f}','wb').write(b)
    files.append({'name':f,'size':len(b),'sha256':hashlib.sha256(b).hexdigest()})
json.dump({**v,'files':files},open(f'{DST}/version.json','w'),ensure_ascii=False,indent=1)
print('veröffentlicht',v['version'],sum(f['size'] for f in files)/1e6,'MB ->',DST)
