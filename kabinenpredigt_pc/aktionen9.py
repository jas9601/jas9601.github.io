"""Blockgraetsche liegt auf dem Rasen statt zu schweben (Vorbild Dortmund gegen Leverkusen, 310,7 bis 312,1 s). live_alles8 -> live_alles9"""
import sys;q=open('/home/claude/unreal/mocap/schleifen.py').read();exec(q[:q.index("if __name__=='__main__' or True:")])
import pickle;TT,TAB,AKT=pickle.load(open('/tmp/live_alles8.pkl','rb'));x=s.f.m.M['body'];a,n,K,_=AKT['tackle']
ARM=[i for i,b in enumerate(nm) if b and any(k in b for k in('hand','arm','thumb','index','middle','ring','pinky','clavicle'))];wa=np.isin(x['j'],ARM)*x['w'];ne=wa.sum(1)<.3
def tief(F):
    R,t=F;V=np.zeros((ne.sum(),3));B_=s.B[ne]
    for k in range(4): j=x['j'][ne,k];V+=x['w'][ne,k:k+1]*(np.einsum('nij,nj->ni',R[j],B_)+t[j])
    return V[:,1].min()
B=[(F[0].copy(),F[1].copy()) for F in TT[a:a+n]];B=gelenk.beintief(s,B,K+4,K+26,cap=.17)
h=np.array([tief(F) for F in B]);print('schwebt vorher cm',(h*100).round(0).astype(int));f=np.arange(n);w=np.clip((f-(K-6.5))/3.,0,1);d=gf((h-.008)*w,1.0,mode='nearest');d=np.where(h-d<.004,h-.004,d)*np.clip(w,0,1)
B=[(F[0],F[1]-np.array([0,d[t],0])) for t,F in enumerate(B)];B=gelenk.boden(s,B,.02);h=np.array([tief(F) for F in B]);print('nachher',(h*100).round(0).astype(int));TT[a:a+n]=B
pickle.dump((TT,TAB,AKT),open('/tmp/live_alles9.pkl','wb'))
