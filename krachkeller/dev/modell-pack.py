import onnx, numpy as np, json, struct
from onnx import numpy_helper
m=onnx.load('core.onnx')
table=[]; blob=bytearray()
for t in m.graph.initializer:
    a=numpy_helper.to_array(t)
    if a.dtype==np.float32 and a.size>=1024:
        off=len(blob); b=a.astype(np.float16).tobytes(); blob+=b
        while len(blob)%4: blob+=b'\0'
        table.append({'name':t.name,'off':off,'n':int(a.size)})
        # extern machen
        t.ClearField('raw_data'); t.ClearField('float_data'); t.data_location=onnx.TensorProto.EXTERNAL
        del t.external_data[:]
        for k,v in (('location','w.bin'),('offset',str(4*0)),('length',str(a.size*4))): e=t.external_data.add(); e.key=k; e.value=v
# Offsets im fp32-Ziel berechnen
o=0
for e in table:
    e['o32']=o; o+=e['n']*4
for t in m.graph.initializer:
    for e in table:
        if e['name']==t.name:
            for kv in t.external_data:
                if kv.key=='offset': kv.value=str(e['o32'])
g=m.SerializeToString()
D='/home/claude/ortn/node_modules/onnxruntime-web/dist/'
rt=[('ort.js','ort.all.min.js'),('ort.mjs','ort-wasm-simd-threaded.jsep.mjs'),('ort.wasm','ort-wasm-simd-threaded.jsep.wasm')]
rtb=[]; ro=0; files=[]
for n,f in rt:
    d=open(D+f,'rb').read(); files.append({'name':n,'off':ro,'len':len(d)}); rtb.append(d); ro+=len(d)
    while ro%4: rtb.append(b'\0'); ro+=1
hdr=json.dumps({'v':2,'files':files,'blobLen':len(blob),'ortVersion':'1.31.1','name':'htdemucs_6s','sources':['drums','bass','other','vocals','guitar','piano'],'L':343980,'sr':44100,'tensors':[{'off':e['off'],'n':e['n'],'o32':e['o32']} for e in table],'total32':o,'graphLen':len(g),'license':'MIT (Meta Platforms, demucs)'}).encode()
with open('krachkeller-trenner.kkm','wb') as f:
    f.write(b'KKM1'); f.write(struct.pack('<I',len(hdr))); f.write(hdr); f.write(g)
    while f.tell()%4: f.write(b'\0')
    f.write(blob)
    for d in rtb: f.write(d)
print(len(table),'tensoren', o/1e6,'MB fp32 ->', len(blob)/1e6,'MB fp16; graph',len(g)/1e6,'MB')
