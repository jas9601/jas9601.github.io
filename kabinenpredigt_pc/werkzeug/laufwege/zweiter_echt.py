import pandas as pd,numpy as np
exec(open('metr.py').read().split("Z=['0-17'")[0]);R1=[]
for g in(1,2):
    per,fr,H,ball=lade(g,'Home');_,_,W,_=lade(g,'Away')
    A=np.stack([v for v in H.values()],1)[::10];B=np.stack([v for v in W.values()],1)[::10];b=ball[::10]
    bb=b[:,None];da=np.linalg.norm(A-bb,axis=2);db=np.linalg.norm(B-bb,axis=2)
    for X,Y,dx,dy in((A,B,da,db),(B,A,db,da)):
        ok=~np.isnan(b[:,0])&(np.nanmin(np.where(np.isnan(dx),99,dx),1)<1.2);i=np.where(ok)[0];k=np.nanargmin(np.where(np.isnan(dx[i]),99,dx[i]),1);c=X[i,k];D=np.sort(np.where(np.isnan(Y[i,:,0]),99,np.linalg.norm(Y[i]-c[:,None],axis=2)),1);m=(D[:,0]<2.2)&(D[:,0]>.3)&(np.nanmin(dy[i],1)>dx[i,k]);v=(c[:,0]>5)&(c[:,0]<100);R1.append(D[m&v][:,:3])
D=np.concatenate(R1);print('echt',len(D),'erster %.2f zweiter Median %.2f'%(D[:,0].mean(),np.median(D[:,1])),'zweiter <1.2 m: %.2f  <2: %.2f  <3: %.2f <5: %.2f'%tuple((D[:,1]<x).mean() for x in(1.2,2,3,5)))
