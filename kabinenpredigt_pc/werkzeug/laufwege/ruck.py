import numpy as np,sys
for f in sys.argv[1:]:
    a=np.fromfile(f,np.float32).reshape(-1,24);a=a[np.lexsort((a[:,1],a[:,2],a[:,0]))];n=len(a)
    ok=np.ones(n-2,bool)
    for d in(1,2): ok&=(a[d:n-2+d,0]==a[:-2,0])&(a[d:n-2+d,2]==a[:-2,2])&(a[d:n-2+d,1]==a[:-2,1]+d)&(a[d:n-2+d,9]>0)
    ok&=(a[:-2,3]>0)&(a[:-2,2]%11!=0)
    for j,nm in((10,'Zehe l'),(13,'Zehe r'),(16,'Huefte')):
        p=a[:,j:j+3];q=np.linalg.norm(p[2:]-2*p[1:-1]+p[:-2],axis=1)[ok]*900;print(f,nm,'Beschleunigung m/s2 p50 %.0f p95 %.0f p99 %.0f p99.9 %.0f'%tuple(np.percentile(q,[50,95,99,99.9])))
