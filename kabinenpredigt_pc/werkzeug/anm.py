import numpy as np,sys
L=[l.split() for l in open('/tmp/brm.txt')];A=np.array([[float(x) for x in l[:23]] for l in L]);n=int(A[:,0].max())+1;A=A.reshape(n,22,23);N=[[l[23] for l in L[i*22:(i+1)*22]] for i in range(n)]
def au(k):
    a=A[:,k];x=a[:,2];v=np.gradient(x,1/30);v=np.convolve(np.pad(v,4,'edge'),np.ones(9)/9,'valid');c,s=np.cos(a[:,4]),np.sin(a[:,4]);J=a[:,5:].reshape(n,6,3);wx=J[:,:,0]*c[:,None]+J[:,:,2]*s[:,None];wy=J[:,:,1]
    hi=(wx[:,4]+wx[:,5])/2;vo=np.degrees(np.arctan2(wx[:,1]-wx[:,0],wy[:,1]-wy[:,0]));fu=np.maximum(wx[:,2],wx[:,3])-hi;return v,vo,fu,wy[:,0]
E=[]
for k in range(22):
    v,vo,fu,hh=au(k);i0=180;e=i0+int(np.argmax(v[i0:]>5.0));u=np.linspace(i0,e,9);E.append([np.interp(u,range(n),x) for x in(v,vo,fu,hh)])
    if k<2: print(k,'Dauer',(e-i0)/30,[N[int(q)][k] for q in u])
E=np.array(E)
for nm,x in zip(('Tempo','Vorlage Grad','Fuss vor Huefte','Huefthoehe'),np.moveaxis(E,1,0)): print(nm.ljust(18),np.round(np.median(x,0),2))
