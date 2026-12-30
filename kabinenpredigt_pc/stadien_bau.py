"""Stadien in fuenf Groessen aus r4/stadion.py: bau.py STUFE -> StadionN.glb, sitze_N.bin, fans_N.bin. Stufe 4 ist das bisherige Stadion"""
import sys,os,numpy as np,json,struct
N=int(sys.argv[1]);R4='/home/claude/unreal/r4/';sys.path.insert(0,R4);AUS=os.getcwd()+'/'
UN,UO,DACH,YI={1:(8,0,'haupt',4.2),2:(15,0,'alle',5.0),3:(28,0,'alle',7.0),5:(34,40,'alle',5.5)}[N]
q=open(R4+'stadion.py').read()
def er(a,b,n=1):
    global q
    assert q.count(a)>=1,a
    q=q.replace(a,b)
er('UN=28;UO=25;',f'UN={UN};UO={UO};')
er('yo=y;do=d\n',"yo=y;do=d\nif not UO: yo,do=yk,dk\n")
# Teilstueck der Bahn: fuer die einzelne Haupttribuene mit Dach
er("P=[];N=[];U=[];T=[];o=0;s=np.append(S0,LEN)","P=[];N=[];U=[];T=[];o=0;s=np.append(S0,LEN) if BER is None else np.linspace(BER[0],BER[1],24)")
er("def zug(","BER=None\ndef zug(")
if not UO:
    er("def stufen(","WAND=[]\ndef stufen(")
    i=q.index("pr=[zug([(-.25,0)");j=q.index("G.add('S_Raenge',pr)")
    q=q[:i]+"pr=[zug([(-.25,0),(-.25,2.0),(-.10,2.0),(-.10,1.15),(0,1.15)]+stufen(unt,(dk,yk))+[(dk+1.6,yk),(dk+1.6,yk+1.2)],'S_Beton',G,.25),zug([(dk+1.6,yk+1.2),(dk+1.62,yk+1.2),(dk+1.62,-.05)],'S_Blech',G,.25)]+WAND\n"+q[j:]
    er("G.add('S_LEDRing',[zug([(dk+.17,yk+3.35),(dk+.17,yk+4.35)],'S_LED',G,1.)])","")
    er("((-.17,2.0,(.18,.36)),(dk+.27,yk+5.5,(.22,.45)))","((-.17,2.0,(.18,.36)),(dk+1.55,yk+1.2,(.25,.5)))")
    er("for RR in(unt,ob):\n        for k,(d_,y_) in enumerate(RR[:-1]):","for RR in(unt,):\n        for k,(d_,y_) in enumerate(RR[:-1]):")
    er("for RR,k0 in((unt,17),(ob,7)):","for RR,k0 in((unt,UN-8),) if UN>9 else ():")
    er("enumerate((unt,ob))","enumerate((unt,))")
er("yi,ya=yo+5.5,yo+9.",f"yi,ya=yo+{YI},yo+{YI}+{3.5 if UO else 2.2 if UN>10 else 1.2}")
if UN<10: er("G.add('S_Mundloch',[kaesten(ml,'S_Beton',G),kaesten(md,'S_Loch',G)])",'')
if N==1: # Sportplatz: nur die Gegenseite der Kamera hat ein Dach, ueber der Haupttribuene
    er("di,da=1.,do+5","di,da=1.2,do+2.5")
    er("G.add('S_Dach'","_a,_L,_q=SEG[4];BER=(_a+_L*.18,_a+_L*.82)\nG.add('S_Dach'")
    er("for s in np.arange(0,LEN,LEN/round(LEN/11.5)):\n    o_","for s in np.linspace(BER[0]+.5,BER[1]-.5,9):\n    o_")
    er("G.add('S_Ringe',rn)","G.add('S_Ringe',rn)\nBER=None")
    i=q.index("# Flutlicht an der Dachkante");j=q.index("# Anzeigetafeln")
    q=q[:i]+"""# vier Flutlichtmasten in den Ecken
fk=[];fl=[]
for sx in(-1,1):
    for sz in(-1,1):
        f=np.array([sx*(A+9),0,sz*(B+9.)]);kaesten_=[]
        for a_,b_ in((0,1),): fk.append((f+[0,13,0],(.5,26,.5),np.eye(3)))
        z=-np.array([f[0],0,f[2]]);z/=np.linalg.norm(z);z=z*.78+np.array([0,-.62,0]);z/=np.linalg.norm(z);x=np.cross([0,1,0],z);x/=np.linalg.norm(x);Mz=np.stack([x,np.cross(z,x),z],1);fk.append((f+[0,26.5,0],(6.4,3.6,.25),Mz))
        for a_ in range(6):
            for b_ in range(4): fl.append((f+[0,26.5,0]+Mz@np.array([(a_-2.5)*1.02,(b_-1.5)*.86,.17]),(.8,.62,.06),Mz))
G.add('S_Fluter',[kaesten(fk,'S_Metall',G),kaesten(fl,'S_Lampe',G)])
"""+q[j:]
    er("c=np.array([sx*(A+di+3.2),yi-4.6,0]);w,h=15.,6.2","c=np.array([sx*(A+do+2.2),yk+4.6,0]);w,h=8.,3.6")
elif not UO: er("c=np.array([sx*(A+di+3.2),yi-4.6,0]);w,h=15.,6.2",f"c=np.array([sx*(A+di+2.2),yi-{2.4 if UN<20 else 3.4},0]);w,h={'9.,3.8' if UN<20 else '12.,5.'}")
if N in(2,3): er("G.add('S_Traeger'","t_=(dk+1.6-di)/(da-di);G.add('S_Rueckwand',[zug([(dk+1.6,yk+1.2),(dk+1.6,dach(t_)[1]-.1)],'S_Blech',G,.25)])\nG.add('S_Traeger'")
er("G.save('Stadion.glb')",f"G.save(AUS+'Stadion{N}.glb')");er("np.save('plaetze.npy',SI);json.dump({'dk':dk,'yk':yk,'yo':yo,'do':do,'yi':yi},open('masse.json','w'))","")
os.chdir(R4);g=dict(AUS=AUS,__name__='st');exec(compile(q,'st','exec'),g);S=g['SI'];print('Mass',{k:round(float(g[k]),1) for k in('dk','yk','yo','do','yi')})
t=open(R4+'tex4.py').read();t=t[t.index("S=np.load('plaetze.npy')"):].replace("np.load('plaetze.npy')","PL").replace("open('fans.bin'",f"open(AUS+'fans_{N}.bin'").replace("open('sitze.bin'",f"open(AUS+'sitze_{N}.bin'").replace("json.dump(namen,open('fannamen.json','w'));","")
exec(t,dict(np=np,PL=S,AUS=AUS,json=json,struct=struct))
