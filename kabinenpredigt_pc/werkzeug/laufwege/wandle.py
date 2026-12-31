# wandle.py SZENEN.json AUS : Szenen aus gen.js in das Textformat fuer dump.cpp
import json,sys
D=json.load(open(sys.argv[1]));t=[str(len(D))]
for x in D:
    b=x['b'];t+=[str(len(b)),str(x['tor']),str(x['sch']),'0',str(len(x['akt']))]
    for z in b: t+=['nan' if q is None else repr(q) for q in z]
    for p in x['akt']: t+=[repr(p[0]),str(p[1]),p[2],repr(p[3] if p[3] is not None else 0),str(len(p[4]))]+['nan' if q is None else repr(q) for q in p[4]]
open(sys.argv[2],'w').write('\n'.join(t))
