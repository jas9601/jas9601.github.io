import numpy as np,sys
for f in sys.argv[1:]:
    a=np.fromfile(f,np.float32).reshape(-1,24);o=np.lexsort((a[:,1],a[:,2],a[:,0]));a=a[o];ok=(a[1:,0]==a[:-1,0])&(a[1:,2]==a[:-1,2])&(a[1:,1]==a[:-1,1]+1)&(a[1:,3]>0)&(a[:-1,3]>0)&(a[1:,9]>0)&(a[:-1,9]>0)&(a[1:,2]%11!=0)
    v=a[1:,7][ok];S=[]
    for j in(10,13): h=np.minimum(a[1:,j+1],a[:-1,j+1])[ok];s=np.hypot(a[1:,j]-a[:-1,j],a[1:,j+2]-a[:-1,j+2])[ok]*30;S.append((h,s))
    H=np.stack([x[0] for x in S]);G=np.stack([x[1] for x in S]);tief=H<.045
    print(f,'Bilder',ok.sum());
    for lo,hi in((0,.5),(.5,1.5),(1.5,3),(3,5),(5,9)):
        m=(v>=lo)&(v<hi);t=tief[:,m];g=G[:,m];ei=t.any(0);mi=np.where(t,g,99).min(0)[ei]
        print('  %.1f bis %.1f m/s: Anteil %4.1f%%, Bodenkontakt %3.0f%%, Rutschen des Standfusses Mittel %.2f m/s, ueber .5: %4.1f%%'%(lo,hi,100*m.mean(),100*ei.mean(),mi.mean(),100*(mi>.5).mean()))
