import quickjs,time,json,sys
N=int(sys.argv[1]) if len(sys.argv)>1 else 60
c=quickjs.Context();c.set_memory_limit(2*10**9);c.set_max_stack_size(8*10**6);t=time.time();c.eval("var __F={};var console={log:function(){},warn:function(){},error:function(e){var m=(e&&e.message)||String(e);__F[m]=(__F[m]||0)+1}};");c.eval(open('kp-kern.js').read());print('geladen %.2f s'%(time.time()-t))
K=lambda f,*a:c.eval('KERN.%s(%s)'%(f,','.join(json.dumps(x) for x in a)))
t=time.time();print(K('neu',json.dumps({'verein':'VfL Bochum','seed':7})),'neu %.2f s'%(time.time()-t));t=time.time()
for i in range(N): K('tag')
print('ms je Tag %.0f'%((time.time()-t)/N*1000));s=K('sichern');v=open('v8.json').read();print('gleich wie auf dem Handy (V8):',s==v,len(s),len(v))
if s!=v:
    a,b=json.loads(s),json.loads(v);D=[]
    def d(x,y,p=''):
        if len(D)>8: return
        if type(x)!=type(y) and not(isinstance(x,(int,float)) and isinstance(y,(int,float))): D.append((p,str(x)[:60],str(y)[:60]));return
        if isinstance(x,dict):
            for k in x.keys()|y.keys(): d(x.get(k),y.get(k),p+'.'+k)
        elif isinstance(x,list):
            if len(x)!=len(y): D.append((p,'Laenge',len(x),len(y)))
            for i,(q,r) in enumerate(zip(x,y)): d(q,r,p+'[%d]'%i)
        elif x!=y: D.append((p,x,y))
    d(a,b);print(*D,sep='\n')
t=time.time();c.set;K('laden',v);print('Handy-Stand laden %.2f s'%(time.time()-t));K('tag');print('weitergerechnet, Fehler',c.eval('JSON.stringify(__F)'));print(K('start')[:300])
