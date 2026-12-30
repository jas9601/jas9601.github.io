import numpy as np,sys
for n in sys.argv[1:]:
    a=np.load('/home/claude/cpp/lauf/szene%s.txt.npy'%n);b=np.fromfile('/home/claude/cpp/lauf/aus%s.bin'%n).reshape(-1,31);k=min(len(a),len(b));a,b=a[:k],b[:k];d=np.abs(a-b);d[:,6]=np.abs(np.angle(np.exp(1j*(a[:,6]-b[:,6]))))
    print(n,'groesste Abweichung: Ball %.4f m, Ort %.4f m, Blick %.4f, Gelenke %.4f m'%(d[:,2:4].max(),d[:,4:6].max(),d[:,6].max(),d[:,7:].max()));m=d[:,4:].max(1)>.01;print('Zeilen ueber 1 cm:',m.sum(),'von',k)
    if m.any(): i=np.where(m)[0];print('zuerst',a[i[0],:2],{int(q):(int((a[i,1]==q).sum()),float(a[i][a[i,1]==q][0,0])) for q in set(a[i,1])})
