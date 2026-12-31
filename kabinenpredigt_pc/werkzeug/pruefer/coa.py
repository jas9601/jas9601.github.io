import json,glob,sys,statistics as S
B={}
for f in glob.glob('/tmp/co_*.json'):
    n=f[8:-5]; R=json.load(open(f))
    if n.startswith('basis'): B.setdefault('basis',[]).extend(R)
    else: B[n]=R
base=B.get('basis',[])
for n,R in sorted(B.items()):
    k=len(R); d=[];x=[];pq=[0,0,0,0];pos=[];sh=[];tk=[];g=0;g2=0
    for r in R:
        a=r['sd'];b=1-a;s=r['st'];d.append(r['sc'][a]-r['sc'][b]);x.append(s['xg'][a]-s['xg'][b]);g+=sum(r['sc']);pos.append(s['poss'][a]/sum(s['poss']));sh.append(s['sh'][a]-s['sh'][b]);tk.append(s['tk'][a]-s['tk'][b])
        pq[0]+=s['po'][a];pq[1]+=s['pa'][a];pq[2]+=s['po'][b];pq[3]+=s['pa'][b]
    se=S.pstdev(x)/k**.5 if k>1 else 0
    print(f"{n[:46]:46s} n{k:3d} Tore/Sp {g/k:.2f} dTor {S.mean(d):+.2f} dxG {S.mean(x):+.2f}±{se:.2f} dSch {S.mean(sh):+.1f} Bes {100*S.mean(pos):.0f} Pass {100*pq[0]/pq[1]:.0f}/{100*pq[2]/pq[3]:.0f} dZwk {S.mean(tk):+.0f}")
