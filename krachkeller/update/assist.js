'use strict';
/* ============================================================
   KRACHKELLER – Song-Assistent
   1) Song-Baukasten: Stil, Stimmung, Tonart, Form → kompletter Song (Drums, Gitarre, Bass, Keys, Gesangsspur)
   2) Akkordfolgen-Ideen für die gewählte Spur
   3) Mix-Check: hört den fertigen Mix ab und gibt konkrete Tipps
   ============================================================ */
const KEYS_N=['C','C#','D','D#','E','F','F#','G','G#','A','A#','H'];
// Akkordfolgen: [Halbtöne über Grundton, 'M'=Dur | 'm'=Moll]
const A_PROGS={
  hell:[
    {n:'I – V – vi – IV',d:'Die „Hit-Folge“: hunderte Pop-Punk- und Rocksongs.',c:[[0,'M'],[7,'M'],[9,'m'],[5,'M']]},
    {n:'I – IV – V – IV',d:'Klassischer Punk und Rock\'n\'Roll – Ramones-Schule.',c:[[0,'M'],[5,'M'],[7,'M'],[5,'M']]},
    {n:'I – bVII – IV – I',d:'Rotzig und offen – Garage, Classic Rock.',c:[[0,'M'],[10,'M'],[5,'M'],[0,'M']]},
    {n:'I – vi – IV – V',d:'50er/Doo-Wop, schön für Balladen und Pop.',c:[[0,'M'],[9,'m'],[5,'M'],[7,'M']]},
    {n:'IV – I – V – vi',d:'Hymnisch – fängt „in der Luft“ an, super für Refrains.',c:[[5,'M'],[0,'M'],[7,'M'],[9,'m']]},
    {n:'I – iii – IV – V',d:'Hell und aufsteigend, für Akustik-Songs.',c:[[0,'M'],[4,'m'],[5,'M'],[7,'M']]} ],
  duster:[
    {n:'i – VI – III – VII',d:'Episch-traurig: Emo, Post-Punk, Metal-Refrains.',c:[[0,'m'],[8,'M'],[3,'M'],[10,'M']]},
    {n:'i – iv – v – i',d:'Dunkel und schwer – Grunge, Stoner, Blues-Moll.',c:[[0,'m'],[5,'m'],[7,'m'],[0,'m']]},
    {n:'i – VII – VI – VII',d:'Treibend-düster, „Andalusisch“ – Rock, Surf, Metal.',c:[[0,'m'],[10,'M'],[8,'M'],[10,'M']]},
    {n:'vi – IV – I – V',d:'Melancholisch, aber mit Hoffnung – Pop-Punk-Refrain.',c:[[0,'m'],[8,'M'],[3,'M'],[10,'M']]},
    {n:'i – bII – i – VII',d:'Bedrohlich, phrygisch – Metal, Hardcore-Breakdown.',c:[[0,'m'],[1,'M'],[0,'m'],[10,'M']]},
    {n:'i – III – VII – IV',d:'Dunkel, aber mit Licht am Ende – Alternative.',c:[[0,'m'],[3,'M'],[10,'M'],[5,'M']]} ],
};
const ASTYLES={
  ramones:{n:'🤘 Ramones-Punk (Marky)',bpm:192,dc:'marky',pw:true,wall:true,verse:'d.d.d.d.d.d.d.d.',chorus:'d.d.d.d.d.d.d.d.',bass:'o.o.o.o.o.o.o.o.',mood:'hell'},
  punk:{n:'🤘 Punk',bpm:180,dc:'punk',pw:true,verse:'D.D.D.D.D.D.D.D.',chorus:'d.d.d.d.d.d.d.d.',bass:'o.o.o.o.o.o.o.o.',mood:'hell'},
  poppunk:{n:'🛹 Pop-Punk',bpm:168,dc:'punk',pw:true,verse:'D.D.D.D.D.D.D.D.',chorus:'d.d.d.d.d.d.d.d.',bass:'o.o.o.o.o.o.o.o.',mood:'hell'},
  rock:{n:'🎸 Rock',bpm:126,dc:'rock',pw:true,verse:'d..d..d.d..d..d.',chorus:'d.d.d.d.d.d.d.d.',bass:'o.o.o.o.o.o.o.o.',mood:'hell'},
  grunge:{n:'🌧 Grunge / Alternative',bpm:110,dc:'rock',pw:true,verse:'d...d...d...d...',chorus:'d.d.d.d.d.d.d.d.',bass:'o...o...o...o...',mood:'duster'},
  metal:{n:'💀 Metal',bpm:140,dc:'metal',pw:true,verse:'D.DD.DD.D.DD.DD.',chorus:'d...d...d...d...',bass:'o.oo.oo.o.oo.oo.',mood:'duster'},
  pop:{n:'✨ Pop-Rock',bpm:116,dc:'pop',pw:false,verse:'d..d..d.d.u.d.u.',chorus:'d.dud.dud.dud.du',bass:'o...o.o.o...o.o.',mood:'hell',keys:'pulse'},
  ballade:{n:'🕯 Ballade',bpm:72,dc:'pop',pw:false,verse:'d.......d...d.u.',chorus:'d..d.ud.u.ud.u..',bass:'o.......o.......',mood:'hell',keys:'ballad',acoustic:true},
  akustik:{n:'🪵 Akustik / Lagerfeuer',bpm:96,dc:'pop',pw:false,verse:'d..d.ud.u.ud.u..',chorus:'d.dud.dud.dud.du',bass:'o...o...o...o...',mood:'hell',acoustic:true,soft:true},
};
const AFORMS={
  kurz:{n:'Kurz & knackig (≈ 2 Min.)',f:[['intro',4],['strophe',8],['refrain',8],['strophe',8],['refrain',8],['bridge',4],['refrain',8],['outro',2]]},
  normal:{n:'Klassisch mit Pre-Refrain (≈ 3 Min.)',f:[['intro',4],['strophe',8],['pre',4],['refrain',8],['strophe',8],['pre',4],['refrain',8],['bridge',8],['refrain',8],['outro',4]]},
  solo:{n:'Mit Gitarrensolo',f:[['intro',4],['strophe',8],['refrain',8],['strophe',8],['refrain',8],['solo',8],['refrain',8],['outro',4]]},
  akustik:{n:'Liedermacher (Strophen-lastig)',f:[['intro',2],['strophe',8],['strophe',8],['refrain',8],['strophe',8],['refrain',8],['outro',4]]},
};
function openAssistant(){
  const A=UI.assist=UI.assist||{style:'punk',mood:'auto',key:4,form:'kurz',v:0,c:0,inst:{drums:true,gtr:true,bass:true,keys:false,strings:false,voc:true},seed:1};
  const draw=()=>{ const st=ASTYLES[A.style], mood=A.mood==='auto'?st.mood:A.mood, P=A_PROGS[mood];
    const chordLbl=p=>p.c.map(([o,t])=>KEYS_N[(A.key+o+(mood==='duster'?0:0))%12]+(t==='m'?'m':'')).join(' – ');
    openModal(`<h1>🧙 Song-<b>Assistent</b></h1><p>Sag mir Stil, Stimmung und Tonart – ich baue dir einen kompletten Song mit Schlagzeug, Gitarre, Bass und Co. Danach kannst du alles ändern. „Einfach mal machen – könnte ja gut werden.“</p>
      <div class="asgrid">
       <div><h3>1 · Stil</h3><div class="aschips">${Object.entries(ASTYLES).map(([k,v])=>`<button data-st="${k}" class="${A.style===k?'on':''}">${v.n}</button>`).join('')}</div>
        <h3>2 · Stimmung & Tonart</h3><div class="aschips"><button data-md="auto" class="${A.mood==='auto'?'on':''}">Passend zum Stil</button><button data-md="hell" class="${A.mood==='hell'?'on':''}">☀ Fröhlich / hell (Dur)</button><button data-md="duster" class="${A.mood==='duster'?'on':''}">🌑 Düster / traurig (Moll)</button></div>
        <div class="ctl"><label>Tonart</label><select id="asKey">${KEYS_N.map((n,i)=>`<option value="${i}" ${A.key===i?'selected':''}>${n}${mood==='duster'?'-Moll':'-Dur'}</option>`).join('')}</select><span class="pdesc">${A.key===4||A.key===9||A.key===7||A.key===2?'👍 Gitarren-freundlich':''}</span></div>
        <div class="ctl"><label>Tempo</label><input type="number" id="asBpm" value="${A.bpm||st.bpm}" min="50" max="260" style="width:80px"> BPM</div>
        <h3>3 · Form</h3><select id="asForm">${Object.entries(AFORMS).map(([k,v])=>`<option value="${k}" ${A.form===k?'selected':''}>${v.n}</option>`).join('')}</select></div>
       <div><h3>4 · Akkorde Strophe</h3><div class="asprog">${P.map((p,i)=>`<label class="${A.v===i?'on':''}"><input type="radio" name="asv" value="${i}" ${A.v===i?'checked':''}><b>${chordLbl(p)}</b><small>${p.n} · ${esc(p.d)}</small></label>`).join('')}</div>
        <h3>5 · Akkorde Refrain</h3><div class="asprog">${P.map((p,i)=>`<label class="${A.c===i?'on':''}"><input type="radio" name="asc" value="${i}" ${A.c===i?'checked':''}><b>${chordLbl(p)}</b><small>${p.n}</small></label>`).join('')}</div>
        <div class="tool"><button id="asRnd">🎲 Überrasch mich</button></div></div>
       <div><h3>6 · Instrumente</h3>${[['drums','🥁 Schlagzeug (echter Drummer)'],['gtr',st.acoustic?'🪵 Akustikgitarre':'🎸 E-Gitarre'],['bass','🪕 Bass'],['keys','🎹 Klavier'],['strings','🎻 Streicher im Refrain'],['voc','🎤 Leere Gesangsspur zum Aufnehmen']].map(([k,n])=>`<label class="chk asi"><input type="checkbox" data-in="${k}" ${A.inst[k]?'checked':''}> ${n}</label>`).join('')}
        <p class="pdesc" style="margin-top:14px">⚠️ Ersetzt das aktuelle Projekt (Strg+Z holt es zurück).</p>
        <div class="tool"><button class="primary" id="asGo" style="font-size:16px;padding:10px 18px">🧙 Song bauen!</button></div></div></div>`);
    document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{ A.style=b.dataset.st; A.bpm=null; const s2=ASTYLES[A.style]; A.inst.keys=!!s2.keys; draw(); });
    document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{ A.mood=b.dataset.md; A.v=0; A.c=0; draw(); });
    $('#asKey').onchange=e=>{ A.key=+e.target.value; draw(); }; $('#asBpm').onchange=e=>A.bpm=+e.target.value; $('#asForm').onchange=e=>A.form=e.target.value;
    document.querySelectorAll('[name=asv]').forEach(r=>r.onchange=()=>{ A.v=+r.value; draw(); }); document.querySelectorAll('[name=asc]').forEach(r=>r.onchange=()=>{ A.c=+r.value; draw(); });
    document.querySelectorAll('[data-in]').forEach(c=>c.onchange=()=>A.inst[c.dataset.in]=c.checked);
    $('#asRnd').onclick=()=>{ A.v=Math.floor(Math.random()*P.length); A.c=Math.floor(Math.random()*P.length); if(A.c===A.v) A.c=(A.c+1)%P.length; A.key=[4,9,7,2,0,5][Math.floor(Math.random()*6)]; A.seed=Math.floor(Math.random()*999); draw(); };
    $('#asGo').onclick=()=>{ if(Live.playing) halt(); if(S&&S.tracks.length) pushUndo(); buildAssistSong(A); closeModal(); S.pos=0; Live.fileHandle=null; Live.saved=ser(); freshGraphSafe(); renderAll();
      toast(`🧙 „${S.name}“ steht! Leertaste drücken. Akkorde änderst du bei der Gitarre, den Ablauf über die Teile oben im Lineal.`,9000); };
  };
  draw();
}
function buildAssistSong(A){
  const st=ASTYLES[A.style], mood=A.mood==='auto'?st.mood:A.mood, P=A_PROGS[mood], form=AFORMS[A.form].f, key=A.key;
  S=newProject(); normalizeProject(); S.tracks=[]; S.bpm=A.bpm||st.bpm; S.name=st.n.replace(/^\S+ /,'')+'-Song in '+KEYS_N[key]+(mood==='duster'?'-Moll':'');
  S.human=st.soft?.35:.25;
  // Akkorde sammeln: Strophe, Refrain, Bridge (Refrain-Folge rückwärts/verschoben), Intro = Refrain
  const vP=P[A.v].c, cP=P[A.c].c, bP=P[(A.c+2)%P.length].c.slice().reverse();
  const g=newTrack('guitar'); if(st.acoustic) g.gtrSet='steel';
  const chordId={}, chords=[]; const idx=([o,t])=>{ const root=(key+o)%12, type=st.pw?'P':(t==='m'?'min':'maj'), k=root+type; if(chordId[k]==null){ chordId[k]=chords.length; chords.push(C(root,type)); } return chordId[k]; };
  const secProg={intro:cP,strophe:vP,pre:[cP[3],cP[3],vP[1],vP[1]].map(x=>x),refrain:cP,bridge:bP,solo:vP,outro:cP};
  for(const p of Object.values(secProg)) p.forEach(idx);
  g.chords=chords;
  const rhythm={intro:st.chorus,strophe:st.verse,pre:st.verse.replace(/D/g,'d'),refrain:st.chorus,bridge:st.verse,solo:st.chorus,outro:st.chorus};
  const pats={}; let np=0;
  const patFor=(type,i)=>{ const key2=type+i, prog=secProg[type]||vP, row=idx(prog[i%prog.length]); if(pats[key2]!=null) return pats[key2];
    const r=rhythm[type]||st.verse, cells={}; [...r].forEach((ch,k)=>{ if(ch!=='.') cells[row+':'+k]=ch; });
    if(type==='outro'&&i===form.find(f=>f[0]==='outro')[1]-1){ for(const k of Object.keys(cells)) delete cells[k]; cells[idx(cP[0])+':0']='d'; }
    g.patterns[np]={name:DC_SECS[type],cells}; pats[key2]=np++; return pats[key2]; };
  let bar=0; S.marks=[]; S.bars=form.reduce((a,f)=>a+f[1],0); g.arr=new Array(S.bars).fill(null);
  for(const [type,n] of form){ S.marks.push({bar,name:DC_SECS[type]}); for(let k=0;k<n;k++){ g.arr[bar+k]=(type==='intro'&&st.soft&&k<2)?null:patFor(type==='outro'&&k===n-1?'outro':type,type==='outro'&&k===n-1?n-1:k%4); } bar+=n; }
  applyPreset(g,0); if(st.acoustic){ g.fx.amp.on=false; g.fx.double=.35; }
  if(A.inst.drums){ const d=newTrack('drums'); applyPreset(d,st.dc==='marky'?presetIdx(d,'Marky – Ramones'):st.dc==='punk'?1:0); d.dc=Object.assign(dcDefaults(),{on:true,genre:st.dc,seed:A.seed||1,_g:1,human:st.soft?.5:.35}); d.arr=new Array(S.bars).fill(null); S.tracks.push(d); dcGenerate(d); if(st.soft) d.vol=.65; }
  if(A.inst.gtr){ S.tracks.push(g); if(st.wall) wallDouble(g,true,4); }
  if(A.inst.bass){ const b=newTrack('bass'); applyPreset(b,0); b.notes=[]; for(let i=0;i<NPAT;i++){ b.patterns[i]=bassFromGuitar(b,g,g.patterns[i],st.bass); b.patterns[i].name=g.patterns[i].name; } if(!b.notes.length) b.notes=[{midi:28}]; b.arr=g.arr.slice(); S.tracks.push(b); }
  if(A.inst.keys){ const k=newTrack('keys','piano'); applyPreset(k,st.acoustic?1:3); keysFollow(k,g,st.keys||'pulse',true); k.vol=st.acoustic?.7:.5; S.tracks.push(k); }
  if(A.inst.strings){ const s=newTrack('keys','strings'); applyPreset(s,1); keysFollow(s,g,'hold',true); s.arr=s.arr.map((p,b)=>{ const sec=songForm().find(f=>b>=f.start&&b<f.start+f.bars); return sec&&(sec.type==='refrain'||sec.type==='outro')?p:null; }); s.vol=.45; S.tracks.push(s); }
  if(A.inst.voc){ const v=newTrack('audio','vocals'); applyPreset(v,st.acoustic?0:2); S.tracks.push(v); }
  if(!A.inst.gtr) g.arr.fill(null);
  if(!S.tracks.length) S.tracks.push(g);
  S.sel=S.tracks[0].id; S.master=Object.assign(defMaster(),PRESETS.master[st.soft?0:1].m);
}

/* ---------- Mix-Check: hört den Mix ab und gibt Tipps ---------- */
function fftMag(re){ const n=re.length, im=new Float32Array(n); for(let i=1,j=0;i<n;i++){ let b=n>>1; for(;j&b;b>>=1) j^=b; j^=b; if(i<j){ const t=re[i]; re[i]=re[j]; re[j]=t; } }
  for(let len=2;len<=n;len<<=1){ const a=-2*Math.PI/len, wr=Math.cos(a), wi=Math.sin(a); for(let i=0;i<n;i+=len){ let cr=1,ci=0; for(let k=0;k<len/2;k++){ const ur=re[i+k],ui=im[i+k], vr=re[i+k+len/2]*cr-im[i+k+len/2]*ci, vi=re[i+k+len/2]*ci+im[i+k+len/2]*cr; re[i+k]=ur+vr; im[i+k]=ui+vi; re[i+k+len/2]=ur-vr; im[i+k+len/2]=ui-vi; const t=cr*wr-ci*wi; ci=cr*wi+ci*wr; cr=t; } } }
  const m=new Float32Array(n/2); for(let i=0;i<n/2;i++) m[i]=re[i]*re[i]+im[i]*im[i]; return m; }
const MC_BANDS=[['Tiefbass',30,60],['Bass',60,250],['Untere Mitten',250,800],['Mitten',800,3000],['Präsenz',3000,8000],['Luft',8000,16000]];
// typische Verteilung eines fertig gemischten Rock-Songs (dB relativ zu „Mitten“, pro Oktave gemittelt)
const MC_REF=[0,2,0,0,-4,-10];
async function mixCheck(){
  busy(true,'Höre mir deinen Mix an…');
  try{ const b=await renderSong({tail:.5}), sr=b.sampleRate, L=b.getChannelData(0), R=b.numberOfChannels>1?b.getChannelData(1):L;
    const lufs=measureLufs(b), peak=truePeak(b), N=8192, acc=new Float64Array(N/2); let frames=0;
    for(let o=0;o+N<b.length;o+=N*2){ let e=0; const x=new Float32Array(N); for(let i=0;i<N;i++){ const v=(L[o+i]+R[o+i])*.5*(0.5-0.5*Math.cos(2*Math.PI*i/N)); x[i]=v; e+=v*v; } if(e<1e-4) continue; const m=fftMag(x); for(let i=0;i<N/2;i++) acc[i]+=m[i]; frames++; }
    const band=([,lo,hi])=>{ let s=0,c=0; for(let i=Math.ceil(lo/sr*N);i<=Math.floor(hi/sr*N);i++){ s+=acc[i]; c++; } const oct=Math.log2(hi/lo); return 10*Math.log10(s/Math.max(1,frames)/oct+1e-20); };
    const lv=MC_BANDS.map(band), mid=lv[3], rel=lv.map(v=>v-mid);
    // Stereo-Breite & Phase
    let sl=0,sr2=0,sx=0; for(let i=0;i<b.length;i+=7){ sl+=L[i]*L[i]; sr2+=R[i]*R[i]; sx+=L[i]*R[i]; } const corr=sx/Math.sqrt(sl*sr2+1e-12);
    // Dynamik: Unterschied laute/leise Stellen
    const win=Math.floor(sr*.4), rms=[]; for(let o=0;o+win<b.length;o+=win){ let e=0; for(let i=o;i<o+win;i+=4) e+=L[i]*L[i]; rms.push(10*Math.log10(e/(win/4)+1e-12)); } rms.sort((a,b2)=>a-b2); const dyn=rms[Math.floor(rms.length*.95)]-rms[Math.floor(rms.length*.3)];
    const tips=[];
    const T=(lvl,txt,go)=>tips.push({lvl,txt,go});
    if(peak>-0.3) T('rot',`Der Mix übersteuert (Spitze ${peak.toFixed(1)} dB). Im 🏁 Master die <b>Lautheit</b> etwas zurückdrehen – oder beim MP3-Export ist das automatisch begrenzt.`,'master');
    if(lufs<-20) T('gelb',`Dein Song ist recht leise (${lufs.toFixed(1)} LUFS). Für Streaming: im Master „Lautheit“ hoch oder beim MP3-Export „Streaming −14 LUFS“ wählen.`,'mp3');
    else if(lufs>-8) T('gelb',`Sehr laut (${lufs.toFixed(1)} LUFS) – klingt schnell platt. Spotify dreht es eh leiser. Etwas weniger Lautheit im Master macht den Song lebendiger.`,'master');
    else T('gruen',`Lautheit passt: ${lufs.toFixed(1)} LUFS.`,'analyse');
    const names=MC_BANDS.map(x=>x[0]);
    const d=rel.map((v,i)=>v-MC_REF[i]);
    if(d[0]>5) T('gelb','Sehr viel <b>Tiefbass</b> (unter 60 Hz) – das wummert auf großen Boxen und frisst Lautheit. Bei Bass und Bassdrum unter 🔊 Sound & Effekte den <b>Low-Cut</b> auf 40–50 Hz.','presets');
    if(d[1]>5) T('gelb','Der <b>Bass-Bereich</b> ist sehr fett – der Mix kann mulmig klingen. Bass-Spur etwas leiser oder bei Gitarren den Low-Cut auf 100–120 Hz.','mixer');
    else if(d[1]<-6) T('gelb','Wenig <b>Fundament</b> – Bass und Bassdrum lauter machen (oder im Master „Bässe“ +2 dB).','mixer');
    if(d[2]>4) T('gelb','Zu viel in den <b>unteren Mitten</b> (250–800 Hz) – klingt „pappig“. Bei Gitarren und Klavier mit dem Mitten-EQ bei ~400 Hz 2–3 dB absenken.','presets');
    if(d[4]>5) T('gelb','Viel <b>Präsenz</b> (3–8 kHz) – kann auf Dauer scharf und anstrengend sein. Becken leiser, beim Gesang den <b>De-Esser</b> nutzen.','deesser');
    else if(d[4]<-6) T('gelb','Der Mix ist eher <b>dumpf</b> – im Master die Höhen +2 dB oder bei Gesang/Gitarre „🔥 Biss“ etwas dazu.','master');
    if(d[5]<-8) T('gelb','Kaum <b>Luft</b> obenrum (über 8 kHz) – Becken und Gesang etwas heller machen.','master');
    if(corr<0) T('rot','<b>Phasenproblem</b>: links und rechts löschen sich teilweise aus – auf dem Handy-Lautsprecher fehlen dann Instrumente. Gedoppelte Gitarre („Doppeln“) zurücknehmen oder Chorus/Modulation verringern.','modulation');
    else if(corr>.97) T('gelb','Der Mix ist fast <b>mono</b> – Gitarren mit „Doppeln“ (Sound & Effekte) oder Panorama im Mixer nach links/rechts verteilen.','mixer');
    if(dyn<4) T('gelb','Sehr wenig <b>Dynamik</b> – alles gleich laut. Strophe etwas leiser machen als den Refrain (📈 Automation) wirkt Wunder.','automation');
    if(!tips.some(t=>t.lvl!=='gruen')) T('gruen','Klanglich ausgewogen – nichts Auffälliges. 🎉','analyse');
    const bars=rel.map((v,i)=>{ const dd=v-MC_REF[i]; return `<div class="mcb"><span>${names[i]}</span><div class="mcbar"><i style="left:50%;width:${Math.min(50,Math.abs(dd)*4)}%;${dd<0?'transform:translateX(-100%)':''};background:${Math.abs(dd)>5?'#ffd23f':'#5ee08a'}"></i><em></em></div><b>${dd>0?'+':''}${dd.toFixed(1)} dB</b></div>`; }).join('');
    openModal(`<h1>🩺 Mix-<b>Check</b></h1><p>Ich habe deinen ganzen Song abgehört und mit einem typischen, fertig gemischten Rock-Song verglichen.</p>
      <div class="mctips">${tips.map(t=>`<div class="mct ${t.lvl}"><span>${t.lvl==='rot'?'⛔':t.lvl==='gelb'?'💡':'✅'}</span><div>${t.txt} ${t.go?`<a data-hgo="${t.go}">Mehr dazu ›</a>`:''}</div></div>`).join('')}</div>
      <h3>Klangverteilung (0 = wie ein typischer Mix)</h3><div class="mcbars">${bars}</div>
      <p class="pdesc">Lautheit ${lufs.toFixed(1)} LUFS · Spitze ${peak.toFixed(1)} dB · Stereo-Korrelation ${corr.toFixed(2)} · Dynamik ${dyn.toFixed(1)} dB. Das ist eine Orientierung, kein Gesetz – wenn's dir gefällt, ist es richtig. 🤘</p>`);
    document.querySelectorAll('[data-hgo]').forEach(a=>a.onclick=()=>openHelp(a.dataset.hgo));
  } finally{ busy(false); }
}
