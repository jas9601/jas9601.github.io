import numpy as np,sys
N='steh1 steh2 steh3 geh v2.0 v2.5 v3.1 v3.6 v4.2 v4.7 v5.3 sprint rgeh rjog sgl sgr sjl sjr jv2.5 jv3.1 jv3.6 jv4.2 jv4.7 jv5.3 jsprint jsteh twsteh tsl tsr mm'.split()
a=np.fromfile(sys.argv[1],np.float32).reshape(-1,24);a=a[np.lexsort((a[:,1],a[:,2],a[:,0]))];ok=(a[1:,0]==a[:-1,0])&(a[1:,2]==a[:-1,2])&(a[1:,1]==a[:-1,1]+1)&(a[1:,3]>0)&(a[:-1,3]>0)&(a[1:,9]>0)&(a[:-1,9]>0)&(a[1:,2]%11!=0)
t=[];g=[]
for j in(10,13): t.append(np.minimum(a[1:,j+1],a[:-1,j+1])[ok]<.045);g.append(np.hypot(a[1:,j]-a[:-1,j],a[1:,j+2]-a[:-1,j+2])[ok]*30)
t=np.stack(t);g=np.stack(g);s=np.where(t,g,99).min(0);n=a[1:,8][ok].astype(int);v=a[1:,7][ok]
wechs=(a[1:,8]!=a[:-1,8])[ok]
for k in range(len(N)):
    m=(n==k)
    if m.sum()<200: continue
    e=m&(s<99);print('%-7s Anteil %4.1f%% v %.2f Kontakt %3.0f%% Rutschen %.2f  ueber.5 %3.0f%%  Dauer am Stueck %.1f s'%(N[k],100*m.mean(),v[m].mean(),100*e.sum()/m.sum(),s[e].mean(),100*(s[e]>.5).mean(),m.sum()/30/max(1,wechs[m].sum())))
e=s<99;print('GESAMT Rutschen',s[e].mean().round(3),'ueber .5',(100*(s[e]>.5).mean()).round(1))
