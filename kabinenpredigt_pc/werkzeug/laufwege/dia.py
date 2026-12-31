import numpy as np,sys
N='steh1 steh2 steh3 geh v2.0 v2.5 v3.1 v3.6 v4.2 v4.7 v5.3 sprint rgeh rjog sgl sgr sjl sjr'.split()
a=np.fromfile(sys.argv[1],np.float32).reshape(-1,24);a=a[np.lexsort((a[:,1],a[:,2],a[:,0]))];b=a[1:];c=a[:-1];ok=(b[:,0]==c[:,0])&(b[:,2]==c[:,2])&(b[:,1]==c[:,1]+1)&(b[:,3]>0)&(c[:,3]>0)&(b[:,9]>0)&(c[:,9]>0)&(b[:,2]%11!=0)
vx=(b[:,4]-c[:,4])*30;vz=(b[:,5]-c[:,5])*30;sp=np.hypot(vx,vz)+1e-6;ux,uz=vx/sp,vz/sp
since=np.zeros(len(b));
for i in range(1,len(b)): since[i]=since[i-1]+1 if ok[i] and b[i,8]==c[i,8] else 0
for k,n in enumerate(N):
    for nm,cond in(('Anfang',since<9),('laenger',since>=9)):
        m0=ok&(b[:,8]==k)&(sp>.4)&cond;P=[];Q=[];V=[]
        for j in(10,13):
            m=m0&(np.minimum(b[:,j+1],c[:,j+1])<.03);fx=(b[m,j]-c[m,j])*30;fz=(b[m,j+2]-c[m,j+2])*30;P.append(fx*ux[m]+fz*uz[m]);Q.append(np.abs(-fx*uz[m]+fz*ux[m]));V.append(sp[m])
        P=np.concatenate(P);Q=np.concatenate(Q);V=np.concatenate(V)
        if len(P)>200: print('%-7s %-8s n %6d v %.2f  laengs Mittel %+.2f Median %+.2f  quer %.2f  >.5: %.0f%%'%(n,nm,len(P),V.mean(),P.mean(),np.median(P),Q.mean(),100*(np.hypot(P,Q)>.5).mean()))
