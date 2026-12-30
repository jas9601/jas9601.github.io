"""Rechenkern ohne Browser: packt alle Spieldateien ohne Oberflaeche in eine Datei. python3 bau.py [AUS.js]"""
import re,sys
D='/home/claude/jas9601.github.io/kabinenpredigt/'
L=re.findall(r'<script src="([a-z0-9_]+)\.js',open(D+'index.html').read())
OHNE={'app','nav','home','live','lab','zeichnen2d','vollsicht','ergebnisse','l3d','kino','sw','immersion','fans','not','frist','schueler','karriere','chronik','sterne','wahl','scoutbericht','zuschauer','chronik_daten','welt_editor'}
KERN=[f for f in L if f not in {'app','home','live','lab','zeichnen2d','vollsicht'}]
VOR='''"use strict";
var globalThis_=globalThis;globalThis.window=globalThis;globalThis.performance=globalThis.performance||{now:function(){return Date.now()}};
globalThis.localStorage={getItem:function(){return null},setItem:function(){},removeItem:function(){}};
(function(){var n=function(){return null},e=function(){return {style:{},classList:{add:n,remove:n},setAttribute:n,appendChild:n,addEventListener:n,getContext:n}};globalThis.document={addEventListener:n,querySelector:n,querySelectorAll:function(){return []},getElementById:n,createElement:e,documentElement:{style:{}},body:{appendChild:n},hidden:false};if(!('navigator' in globalThis))globalThis.navigator={};globalThis.addEventListener=n;globalThis.setTimeout=globalThis.setTimeout||function(){return 0};globalThis.clearTimeout=globalThis.clearTimeout||n;globalThis.FEHL={};globalThis.console={log:n,warn:n,error:function(e){var m=(e&&e.message)||String(e);FEHL[m]=(FEHL[m]||0)+1;if(!globalThis.FEHL1)globalThis.FEHL1=m+' '+(e&&e.stack||'')}}})();
'''
if __name__=='__main__':
    a=sys.argv[1] if len(sys.argv)>1 else '/home/claude/kern/kp-kern.js';t=VOR+'\n;'.join('/* %s */\n'%f+open(D+f+'.js').read().replace("'use strict';","",1) for f in KERN)+'\n;'+''.join(l for l in open(D+'app.js') if l.startswith(('const lgName','const pname ','const natOf','const NAT_NAME','const flag ','const fullname','function fullname','function natOf','function flag','const barCol','function barCol','let UI','const UI','const esc ','const club ','const ord ','function placeOf','function interestLeagues','const interestLeagues','const erKurz')))+(lambda t:t[t.index('function expectation('):t.index('\n}',t.index('function expectation('))+3])(open(D+'app.js').read())+'\n;var save=function(){},toast=function(){},render=function(){},go=function(){},app={querySelectorAll:function(){return []}},done=function(){},snap=function(){};\n'+open('/home/claude/kern/api.js').read();open(a,'w').write(t);print(len(KERN),'Dateien',len(t)//1000,'kB');print(KERN)
