import json,glob,sys
for pre in sys.argv[1:]:
    R=[r for f in glob.glob('/tmp/hz/%s_*.json'%pre) for r in json.load(open(f))];n=len(R);g=[0]*6;x=[0.]*6;s=[0]*6
    for r in R:
        for t,_,h,c,xg in r['ev']:
            m=c//60;m=min(89,m) if h==2 else min(44,m);q=m//15;s[q]+=1;x[q]+=xg;g[q]+=t=='goal'
    G=sum(g);X=sum(x);print(pre,n,'Tore/Spiel %.2f'%(G/n),'xG %.2f'%(X/n),'H2 Tore %.0f%% xG %.1f%% Schuesse %.1f%%'%(100*sum(g[3:])/G,100*sum(x[3:])/X,100*sum(s[3:])/sum(s)),'xG-Viertel',[round(100*v/X) for v in x],'Tore',[round(100*v/G) for v in g])
