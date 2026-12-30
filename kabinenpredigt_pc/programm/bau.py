"""Rechenkern ohne Browser: packt alle Spieldateien ohne Oberflaeche in eine Datei. python3 bau.py [AUS.js]"""
import re,sys
D='/home/claude/jas9601.github.io/kabinenpredigt/'
L=re.findall(r'<script src="([a-z0-9_]+)\.js',open(D+'index.html').read())
OHNE={'app','nav','home','live','lab','zeichnen2d','vollsicht','ergebnisse','l3d','kino','sw','immersion','fans','not','frist','schueler','karriere','chronik','sterne','wahl','scoutbericht','zuschauer','chronik_daten','welt_editor'}
KERN=[f for f in L if f not in {'app','home','live','lab','zeichnen2d','vollsicht'}]
VOR='''"use strict";
var globalThis_=globalThis;globalThis.window=globalThis;globalThis.performance=globalThis.performance||{now:function(){return Date.now()}};
globalThis.localStorage={getItem:function(){return null},setItem:function(){},removeItem:function(){}};
@@DOM@@
(function(){var n=function(){return null};globalThis.document=MD.doc;['app','go','nav'].forEach(function(i){var d=MD.doc.createElement(i==='nav'?'nav':'div');d.id=i;MD.doc.body.appendChild(d);});if(!('navigator' in globalThis))globalThis.navigator={};globalThis.addEventListener=n;globalThis.removeEventListener=n;globalThis.scrollTo=n;globalThis.scrollBy=n;globalThis.requestAnimationFrame=function(){return 0};globalThis.cancelAnimationFrame=n;globalThis.matchMedia=function(){return {matches:false,addEventListener:n,addListener:n}};globalThis.history={pushState:n,replaceState:n,back:n,state:null};globalThis.location={href:'',search:'',hash:'',pathname:'',protocol:'https:',reload:n};globalThis.getComputedStyle=function(){return {getPropertyValue:function(){return ''}}};globalThis.alert=n;globalThis.confirm=function(){return true};globalThis.prompt=n;globalThis.innerWidth=400;globalThis.innerHeight=800;globalThis.devicePixelRatio=1;globalThis.setTimeout=globalThis.setTimeout||function(){return 0};globalThis.clearTimeout=globalThis.clearTimeout||n;globalThis.setInterval=globalThis.setInterval||function(){return 0};globalThis.clearInterval=globalThis.clearInterval||n;globalThis.IntersectionObserver=globalThis.ResizeObserver=globalThis.MutationObserver=function(){this.observe=this.disconnect=this.unobserve=n};globalThis.URLSearchParams=globalThis.URLSearchParams||function(){this.get=n;this.has=function(){return false}};globalThis.FEHL={};globalThis.console={log:n,warn:n,error:function(e){var m=(e&&e.message)||String(e);FEHL[m]=(FEHL[m]||0)+1;if(!globalThis.FEHL1)globalThis.FEHL1=m+' '+(e&&e.stack||'')}}})();
'''
if __name__=='__main__':
    a=sys.argv[1] if len(sys.argv)>1 else '/home/claude/kern/kp-kern.js';NICHT={'lab','zeichnen2d','vollsicht'};F=[f for f in L if f not in NICHT]
    rein=lambda f: open(D+f+'.js').read().replace("'use strict';","",1)
    t=VOR.replace('@@DOM@@',open('/home/claude/kern/dom.js').read())+'\n;'.join('/* %s */\n'%f+rein(f) for f in F)+'\n;save=function(){return Promise.resolve()};var MEL="";toast=function(t){MEL=String(t)};\n'+open('/home/claude/kern/api.js').read();open(a,'w').write(t);print(len(F),'Dateien',len(t)//1000,'kB');print(F)
