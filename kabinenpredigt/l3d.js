/* Kabinenpredigt 3D. Enthält three.js (https://threejs.org), (c) 2010-2025 three.js authors, MIT-Lizenz. */
var Gc=0,ml=1,Hc=2;var fr=1,Ga=2,As=3,zi=0,An=1,Ln=2,Zi=0,Rs=1,gl=2,_l=3,xl=4,Vc=5;var Ji=100,Wc=101,Xc=102,qc=103,Yc=104,Zc=200,Jc=201,$c=202,Kc=203,vl=204,yl=205,Qc=206,jc=207,th=208,eh=209,nh=210,ih=211,sh=212,rh=213,ah=214,aa=0,oa=1,la=2,ms=3,ca=4,ha=5,ua=6,da=7,Ha=0,oh=1,lh=2,di=0,Ml=1,Sl=2,bl=3,pr=4,El=5,Tl=6,wl=7;var Al=300,$i=301,Cs=302,Va=303,Wa=304,gs=1e3,li=1001,fa=1002,cn=1003,ch=1004;var mr=1005;var Tn=1006,Xa=1007;var Ei=1008;var Nn=1009,Rl=1010,Cl=1011,Is=1012,qa=1013,ii=1014,si=1015,ri=1016,Ya=1017,Za=1018,Ki=1020,Il=35902,Pl=35899,Ll=1021,Nl=1022,ai=1023,Mi=1026,Ti=1027,Dl=1028,Ja=1029,Gi=1030,$a=1031;var Ka=1033,gr=33776,_r=33777,xr=33778,vr=33779,Qa=35840,ja=35841,to=35842,eo=35843,no=36196,io=37492,so=37496,ro=37488,ao=37489,yr=37490,oo=37491,lo=37808,co=37809,ho=37810,uo=37811,fo=37812,po=37813,mo=37814,go=37815,_o=37816,xo=37817,vo=37818,yo=37819,Mo=37820,So=37821,bo=36492,Eo=36494,To=36495,wo=36283,Ao=36284,Mr=36285,Ro=36286;var Ws=2300,pa=2301,sa=2302,ol=2303,ll=2400,cl=2401,hl=2402;var hh=3200;var Sr=0,uh=1,wi="",gn="srgb",Xs="srgb-linear",qs="linear",Ne="srgb";var ra=7680;var dh=519,fh=512,ph=513,mh=514,Ul=515,gh=516,_h=517,Fl=518,Ol=519,xh=35044;var Bl="300 es",Wn=2e3,_s=2001;function lu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function cu(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ys(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function vh(){let i=Ys("canvas");return i.style.display="block",i}var dc={},xs=null;function kl(...i){let t="THREE."+i.shift();xs?xs("log",t,...i):console.log(t,...i)}function yh(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ne(...i){i=yh(i);let t="THREE."+i.shift();if(xs)xs("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function ae(...i){i=yh(i);let t="THREE."+i.shift();if(xs)xs("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Vs(...i){let t=i.join(" ");t in dc||(dc[t]=!0,ne(...i))}function Mh(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Sh={[aa]:aa,[la]:ua,[ca]:ca,[ms]:ha,[oa]:oa,[ua]:la,[da]:da,[ha]:ms},ci=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Bo=Math.PI/180,ma=180/Math.PI;function br(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(pn[i&255]+pn[i>>8&255]+pn[i>>16&255]+pn[i>>24&255]+"-"+pn[t&255]+pn[t>>8&255]+"-"+pn[t>>16&15|64]+pn[t>>24&255]+"-"+pn[e&63|128]+pn[e>>8&255]+"-"+pn[e>>16&255]+pn[e>>24&255]+pn[n&255]+pn[n>>8&255]+pn[n>>16&255]+pn[n>>24&255]).toLowerCase()}function Re(i,t,e){return Math.max(t,Math.min(e,i))}function hu(i,t){return(i%t+t)%t}function ko(i,t,e){return(1-e)*i+e*t}function bh(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function zl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function uu(i,t){if(t.constructor===Float32Array)return i;let e=zl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function du(i,t){if(t.constructor===Float32Array)return i;let e=zl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Xl=class Xl{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Re(this.x,t.x,e.x),this.y=Re(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Re(this.x,t,e),this.y=Re(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Xl.prototype.isVector2=!0;var Te=Xl,hi=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],u=n[s+2],x=n[s+3],d=r[a+0],p=r[a+1],v=r[a+2],S=r[a+3];if(x!==S||c!==d||l!==p||u!==v){let f=c*d+l*p+u*v+x*S;f<0&&(d=-d,p=-p,v=-v,S=-S,f=-f);let h=1-o;if(f<.9995){let b=Math.acos(f),L=Math.sin(b);h=Math.sin(h*b)/L,o=Math.sin(o*b)/L,c=c*h+d*o,l=l*h+p*o,u=u*h+v*o,x=x*h+S*o}else{c=c*h+d*o,l=l*h+p*o,u=u*h+v*o,x=x*h+S*o;let b=1/Math.sqrt(c*c+l*l+u*u+x*x);c*=b,l*=b,u*=b,x*=b}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=x}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],u=n[s+3],x=r[a],d=r[a+1],p=r[a+2],v=r[a+3];return t[e]=o*v+u*x+c*p-l*d,t[e+1]=c*v+u*d+l*x-o*p,t[e+2]=l*v+u*p+o*d-c*x,t[e+3]=u*v-o*x-c*d-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),u=o(s/2),x=o(r/2),d=c(n/2),p=c(s/2),v=c(r/2);switch(a){case"XYZ":this._x=d*u*x+l*p*v,this._y=l*p*x-d*u*v,this._z=l*u*v+d*p*x,this._w=l*u*x-d*p*v;break;case"YXZ":this._x=d*u*x+l*p*v,this._y=l*p*x-d*u*v,this._z=l*u*v-d*p*x,this._w=l*u*x+d*p*v;break;case"ZXY":this._x=d*u*x-l*p*v,this._y=l*p*x+d*u*v,this._z=l*u*v+d*p*x,this._w=l*u*x-d*p*v;break;case"ZYX":this._x=d*u*x-l*p*v,this._y=l*p*x+d*u*v,this._z=l*u*v-d*p*x,this._w=l*u*x+d*p*v;break;case"YZX":this._x=d*u*x+l*p*v,this._y=l*p*x+d*u*v,this._z=l*u*v-d*p*x,this._w=l*u*x-d*p*v;break;case"XZY":this._x=d*u*x-l*p*v,this._y=l*p*x-d*u*v,this._z=l*u*v+d*p*x,this._w=l*u*x+d*p*v;break;default:ne("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],u=e[6],x=e[10],d=n+o+x;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(a-s)*p}else if(n>o&&n>x){let p=2*Math.sqrt(1+n-o-x);this._w=(u-c)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+l)/p}else if(o>x){let p=2*Math.sqrt(1+o-n-x);this._w=(r-l)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(c+u)/p}else{let p=2*Math.sqrt(1+x-n-o);this._w=(a-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Re(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+a*o+s*l-r*c,this._y=s*u+a*c+r*o-n*l,this._z=r*u+a*l+n*c-s*o,this._w=a*u-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),u=Math.sin(l);c=Math.sin(c*l)/u,e=Math.sin(e*l)/u,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},ql=class ql{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(fc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(fc.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),u=2*(o*e-r*s),x=2*(r*n-a*e);return this.x=e+c*l+a*x-o*u,this.y=n+c*u+o*l-r*x,this.z=s+c*x+r*u-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Re(this.x,t.x,e.x),this.y=Re(this.y,t.y,e.y),this.z=Re(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Re(this.x,t,e),this.y=Re(this.y,t,e),this.z=Re(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zo.copy(this).projectOnVector(t),this.sub(zo)}reflect(t){return this.sub(zo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Re(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ql.prototype.isVector3=!0;var J=ql,zo=new J,fc=new hi,Yl=class Yl{constructor(t,e,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=a,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],u=n[4],x=n[7],d=n[2],p=n[5],v=n[8],S=s[0],f=s[3],h=s[6],b=s[1],L=s[4],w=s[7],I=s[2],T=s[5],_=s[8];return r[0]=a*S+o*b+c*I,r[3]=a*f+o*L+c*T,r[6]=a*h+o*w+c*_,r[1]=l*S+u*b+x*I,r[4]=l*f+u*L+x*T,r[7]=l*h+u*w+x*_,r[2]=d*S+p*b+v*I,r[5]=d*f+p*L+v*T,r[8]=d*h+p*w+v*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8];return e*a*u-e*o*l-n*r*u+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],x=u*a-o*l,d=o*c-u*r,p=l*r-a*c,v=e*x+n*d+s*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let S=1/v;return t[0]=x*S,t[1]=(s*l-u*n)*S,t[2]=(o*n-s*a)*S,t[3]=d*S,t[4]=(u*e-s*c)*S,t[5]=(s*r-o*e)*S,t[6]=p*S,t[7]=(n*c-l*e)*S,t[8]=(a*e-n*r)*S,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return Vs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Go.makeScale(t,e)),this}rotate(t){return Vs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Go.makeRotation(-t)),this}translate(t,e){return Vs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Go.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Yl.prototype.isMatrix3=!0;var oe=Yl,Go=new oe,pc=new oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),mc=new oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function fu(){let i={enabled:!0,workingColorSpace:Xs,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ne&&(s.r=yi(s.r),s.g=yi(s.g),s.b=yi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ne&&(s.r=ps(s.r),s.g=ps(s.g),s.b=ps(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===wi?qs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Xs]:{primaries:t,whitePoint:n,transfer:qs,toXYZ:pc,fromXYZ:mc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:t,whitePoint:n,transfer:Ne,toXYZ:pc,fromXYZ:mc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}}),i}var we=fu();function yi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var es,ga=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{es===void 0&&(es=Ys("canvas")),es.width=t.width,es.height=t.height;let s=es.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=es}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ys("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=yi(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(yi(e[n]/255)*255):e[n]=yi(e[n]);return{data:e,width:t.width,height:t.height}}else return ne("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},pu=0,vs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:pu++}),this.uuid=br(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ho(s[a].image)):r.push(Ho(s[a]))}else r=Ho(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ho(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ga.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ne("Texture: Unable to serialize Texture."),{})}var mu=0,Vo=new J,wn=class i extends ci{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=li,s=li,r=Tn,a=Ei,o=ai,c=Nn,l=i.DEFAULT_ANISOTROPY,u=wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=br(),this.name="",this.source=new vs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Te(0,0),this.repeat=new Te(1,1),this.center=new Te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new oe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Vo).x}get height(){return this.source.getSize(Vo).y}get depth(){return this.source.getSize(Vo).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){ne(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ne(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Al)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case gs:t.x=t.x-Math.floor(t.x);break;case li:t.x=t.x<0?0:1;break;case fa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case gs:t.y=t.y-Math.floor(t.y);break;case li:t.y=t.y<0?0:1;break;case fa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=Al;wn.DEFAULT_ANISOTROPY=1;var Zl=class Zl{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],x=c[8],d=c[1],p=c[5],v=c[9],S=c[2],f=c[6],h=c[10];if(Math.abs(u-d)<.01&&Math.abs(x-S)<.01&&Math.abs(v-f)<.01){if(Math.abs(u+d)<.1&&Math.abs(x+S)<.1&&Math.abs(v+f)<.1&&Math.abs(l+p+h-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let L=(l+1)/2,w=(p+1)/2,I=(h+1)/2,T=(u+d)/4,_=(x+S)/4,E=(v+f)/4;return L>w&&L>I?L<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(L),s=T/n,r=_/n):w>I?w<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(w),n=T/s,r=E/s):I<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(I),n=_/r,s=E/r),this.set(n,s,r,e),this}let b=Math.sqrt((f-v)*(f-v)+(x-S)*(x-S)+(d-u)*(d-u));return Math.abs(b)<.001&&(b=1),this.x=(f-v)/b,this.y=(x-S)/b,this.z=(d-u)/b,this.w=Math.acos((l+p+h-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Re(this.x,t.x,e.x),this.y=Re(this.y,t.y,e.y),this.z=Re(this.z,t.z,e.z),this.w=Re(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Re(this.x,t,e),this.y=Re(this.y,t,e),this.z=Re(this.z,t,e),this.w=Re(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Re(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Zl.prototype.isVector4=!0;var Ze=Zl,_a=class extends ci{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Tn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new Ze(0,0,t,e),this.scissorTest=!1,this.viewport=new Ze(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new wn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Tn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new vs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},On=class extends _a{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Zs=class extends wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var xa=class extends wn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=cn,this.minFilter=cn,this.wrapR=li,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var za=class za{constructor(t,e,n,s,r,a,o,c,l,u,x,d,p,v,S,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,u,x,d,p,v,S,f)}set(t,e,n,s,r,a,o,c,l,u,x,d,p,v,S,f){let h=this.elements;return h[0]=t,h[4]=e,h[8]=n,h[12]=s,h[1]=r,h[5]=a,h[9]=o,h[13]=c,h[2]=l,h[6]=u,h[10]=x,h[14]=d,h[3]=p,h[7]=v,h[11]=S,h[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new za().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/ns.setFromMatrixColumn(t,0).length(),r=1/ns.setFromMatrixColumn(t,1).length(),a=1/ns.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),x=Math.sin(r);if(t.order==="XYZ"){let d=a*u,p=a*x,v=o*u,S=o*x;e[0]=c*u,e[4]=-c*x,e[8]=l,e[1]=p+v*l,e[5]=d-S*l,e[9]=-o*c,e[2]=S-d*l,e[6]=v+p*l,e[10]=a*c}else if(t.order==="YXZ"){let d=c*u,p=c*x,v=l*u,S=l*x;e[0]=d+S*o,e[4]=v*o-p,e[8]=a*l,e[1]=a*x,e[5]=a*u,e[9]=-o,e[2]=p*o-v,e[6]=S+d*o,e[10]=a*c}else if(t.order==="ZXY"){let d=c*u,p=c*x,v=l*u,S=l*x;e[0]=d-S*o,e[4]=-a*x,e[8]=v+p*o,e[1]=p+v*o,e[5]=a*u,e[9]=S-d*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let d=a*u,p=a*x,v=o*u,S=o*x;e[0]=c*u,e[4]=v*l-p,e[8]=d*l+S,e[1]=c*x,e[5]=S*l+d,e[9]=p*l-v,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let d=a*c,p=a*l,v=o*c,S=o*l;e[0]=c*u,e[4]=S-d*x,e[8]=v*x+p,e[1]=x,e[5]=a*u,e[9]=-o*u,e[2]=-l*u,e[6]=p*x+v,e[10]=d-S*x}else if(t.order==="XZY"){let d=a*c,p=a*l,v=o*c,S=o*l;e[0]=c*u,e[4]=-x,e[8]=l*u,e[1]=d*x+S,e[5]=a*u,e[9]=p*x-v,e[2]=v*x-p,e[6]=o*u,e[10]=S*x+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(gu,t,_u)}lookAt(t,e,n){let s=this.elements;return Un.subVectors(t,e),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Ri.crossVectors(n,Un),Ri.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Ri.crossVectors(n,Un)),Ri.normalize(),Dr.crossVectors(Un,Ri),s[0]=Ri.x,s[4]=Dr.x,s[8]=Un.x,s[1]=Ri.y,s[5]=Dr.y,s[9]=Un.y,s[2]=Ri.z,s[6]=Dr.z,s[10]=Un.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],u=n[1],x=n[5],d=n[9],p=n[13],v=n[2],S=n[6],f=n[10],h=n[14],b=n[3],L=n[7],w=n[11],I=n[15],T=s[0],_=s[4],E=s[8],V=s[12],U=s[1],W=s[5],X=s[9],et=s[13],F=s[2],st=s[6],nt=s[10],$=s[14],Et=s[3],rt=s[7],xt=s[11],gt=s[15];return r[0]=a*T+o*U+c*F+l*Et,r[4]=a*_+o*W+c*st+l*rt,r[8]=a*E+o*X+c*nt+l*xt,r[12]=a*V+o*et+c*$+l*gt,r[1]=u*T+x*U+d*F+p*Et,r[5]=u*_+x*W+d*st+p*rt,r[9]=u*E+x*X+d*nt+p*xt,r[13]=u*V+x*et+d*$+p*gt,r[2]=v*T+S*U+f*F+h*Et,r[6]=v*_+S*W+f*st+h*rt,r[10]=v*E+S*X+f*nt+h*xt,r[14]=v*V+S*et+f*$+h*gt,r[3]=b*T+L*U+w*F+I*Et,r[7]=b*_+L*W+w*st+I*rt,r[11]=b*E+L*X+w*nt+I*xt,r[15]=b*V+L*et+w*$+I*gt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],u=t[2],x=t[6],d=t[10],p=t[14],v=t[3],S=t[7],f=t[11],h=t[15],b=c*p-l*d,L=o*p-l*x,w=o*d-c*x,I=a*p-l*u,T=a*d-c*u,_=a*x-o*u;return e*(S*b-f*L+h*w)-n*(v*b-f*I+h*T)+s*(v*L-S*I+h*_)-r*(v*w-S*T+f*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],u=t[10];return e*(a*u-o*l)-n*(r*u-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],u=t[8],x=t[9],d=t[10],p=t[11],v=t[12],S=t[13],f=t[14],h=t[15],b=e*o-n*a,L=e*c-s*a,w=e*l-r*a,I=n*c-s*o,T=n*l-r*o,_=s*l-r*c,E=u*S-x*v,V=u*f-d*v,U=u*h-p*v,W=x*f-d*S,X=x*h-p*S,et=d*h-p*f,F=b*et-L*X+w*W+I*U-T*V+_*E;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let st=1/F;return t[0]=(o*et-c*X+l*W)*st,t[1]=(s*X-n*et-r*W)*st,t[2]=(S*_-f*T+h*I)*st,t[3]=(d*T-x*_-p*I)*st,t[4]=(c*U-a*et-l*V)*st,t[5]=(e*et-s*U+r*V)*st,t[6]=(f*w-v*_-h*L)*st,t[7]=(u*_-d*w+p*L)*st,t[8]=(a*X-o*U+l*E)*st,t[9]=(n*U-e*X-r*E)*st,t[10]=(v*T-S*w+h*b)*st,t[11]=(x*w-u*T-p*b)*st,t[12]=(o*V-a*W-c*E)*st,t[13]=(e*W-n*V+s*E)*st,t[14]=(S*L-v*I-f*b)*st,t[15]=(u*I-x*L+d*b)*st,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,u=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,u*o+n,u*c-s*a,0,l*c-s*o,u*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,u=a+a,x=o+o,d=r*l,p=r*u,v=r*x,S=a*u,f=a*x,h=o*x,b=c*l,L=c*u,w=c*x,I=n.x,T=n.y,_=n.z;return s[0]=(1-(S+h))*I,s[1]=(p+w)*I,s[2]=(v-L)*I,s[3]=0,s[4]=(p-w)*T,s[5]=(1-(d+h))*T,s[6]=(f+b)*T,s[7]=0,s[8]=(v+L)*_,s[9]=(f-b)*_,s[10]=(1-(d+S))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=ns.set(s[0],s[1],s[2]).length(),o=ns.set(s[4],s[5],s[6]).length(),c=ns.set(s[8],s[9],s[10]).length();r<0&&(a=-a),Qn.copy(this);let l=1/a,u=1/o,x=1/c;return Qn.elements[0]*=l,Qn.elements[1]*=l,Qn.elements[2]*=l,Qn.elements[4]*=u,Qn.elements[5]*=u,Qn.elements[6]*=u,Qn.elements[8]*=x,Qn.elements[9]*=x,Qn.elements[10]*=x,e.setFromRotationMatrix(Qn),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,s,r,a,o=Wn,c=!1){let l=this.elements,u=2*r/(e-t),x=2*r/(n-s),d=(e+t)/(e-t),p=(n+s)/(n-s),v,S;if(c)v=r/(a-r),S=a*r/(a-r);else if(o===Wn)v=-(a+r)/(a-r),S=-2*a*r/(a-r);else if(o===_s)v=-a/(a-r),S=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=x,l[9]=p,l[13]=0,l[2]=0,l[6]=0,l[10]=v,l[14]=S,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Wn,c=!1){let l=this.elements,u=2/(e-t),x=2/(n-s),d=-(e+t)/(e-t),p=-(n+s)/(n-s),v,S;if(c)v=1/(a-r),S=a/(a-r);else if(o===Wn)v=-2/(a-r),S=-(a+r)/(a-r);else if(o===_s)v=-1/(a-r),S=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=u,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=x,l[9]=0,l[13]=p,l[2]=0,l[6]=0,l[10]=v,l[14]=S,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};za.prototype.isMatrix4=!0;var Ve=za,ns=new J,Qn=new Ve,gu=new J(0,0,0),_u=new J(1,1,1),Ri=new J,Dr=new J,Un=new J,gc=new Ve,_c=new hi,ui=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],u=s[9],x=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-x,r),this._z=0);break;case"ZXY":this._x=Math.asin(Re(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-x,p),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Re(x,-1,1)),Math.abs(x)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Re(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-x,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:ne("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return gc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(gc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return _c.setFromEuler(this),this.setFromQuaternion(_c,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ui.DEFAULT_ORDER="XYZ";var Js=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},xu=0,xc=new J,is=new hi,mi=new Ve,Ur=new J,Bs=new J,vu=new J,yu=new hi,vc=new J(1,0,0),yc=new J(0,1,0),Mc=new J(0,0,1),Sc={type:"added"},Mu={type:"removed"},ss={type:"childadded",child:null},Wo={type:"childremoved",child:null},hn=class i extends ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=br(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new J,e=new ui,n=new hi,s=new J(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ve},normalMatrix:{value:new oe}}),this.matrix=new Ve,this.matrixWorld=new Ve,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return is.setFromAxisAngle(t,e),this.quaternion.multiply(is),this}rotateOnWorldAxis(t,e){return is.setFromAxisAngle(t,e),this.quaternion.premultiply(is),this}rotateX(t){return this.rotateOnAxis(vc,t)}rotateY(t){return this.rotateOnAxis(yc,t)}rotateZ(t){return this.rotateOnAxis(Mc,t)}translateOnAxis(t,e){return xc.copy(t).applyQuaternion(this.quaternion),this.position.add(xc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(vc,t)}translateY(t){return this.translateOnAxis(yc,t)}translateZ(t){return this.translateOnAxis(Mc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(mi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ur.copy(t):Ur.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Bs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?mi.lookAt(Bs,Ur,this.up):mi.lookAt(Ur,Bs,this.up),this.quaternion.setFromRotationMatrix(mi),s&&(mi.extractRotation(s.matrixWorld),is.setFromRotationMatrix(mi),this.quaternion.premultiply(is.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(ae("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Sc),ss.child=t,this.dispatchEvent(ss),ss.child=null):ae("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Mu),Wo.child=t,this.dispatchEvent(Wo),Wo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),mi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),mi.multiply(t.parent.matrixWorld)),t.applyMatrix4(mi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Sc),ss.child=t,this.dispatchEvent(ss),ss.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,t,vu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,yu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let x=c[l];r(t.shapes,x)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),u=a(t.images),x=a(t.shapes),d=a(t.skeletons),p=a(t.animations),v=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),x.length>0&&(n.shapes=x),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),v.length>0&&(n.nodes=v)}return n.object=s,n;function a(o){let c=[];for(let l in o){let u=o[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};hn.DEFAULT_UP=new J(0,1,0);hn.DEFAULT_MATRIX_AUTO_UPDATE=!0;hn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ye=class extends hn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Su={type:"move"},ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ye,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ye,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new J,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new J),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ye,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new J,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new J,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let S of t.hand.values()){let f=e.getJointPose(S,n),h=this._getHandJoint(l,S);f!==null&&(h.matrix.fromArray(f.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=f.radius),h.visible=f!==null}let u=l.joints["index-finger-tip"],x=l.joints["thumb-tip"],d=u.position.distanceTo(x.position),p=.02,v=.005;l.inputState.pinching&&d>p+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&d<=p-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Su)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ye;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Eh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ci={h:0,s:0,l:0},Fr={h:0,s:0,l:0};function Xo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var le=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=gn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,we.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=we.workingColorSpace){return this.r=t,this.g=e,this.b=n,we.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=we.workingColorSpace){if(t=hu(t,1),e=Re(e,0,1),n=Re(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Xo(a,r,t+1/3),this.g=Xo(a,r,t),this.b=Xo(a,r,t-1/3)}return we.colorSpaceToWorking(this,s),this}setStyle(t,e=gn){function n(r){r!==void 0&&parseFloat(r)<1&&ne("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ne("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);ne("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=gn){let n=Eh[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ne("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=yi(t.r),this.g=yi(t.g),this.b=yi(t.b),this}copyLinearToSRGB(t){return this.r=ps(t.r),this.g=ps(t.g),this.b=ps(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=gn){return we.workingToColorSpace(mn.copy(this),t),Math.round(Re(mn.r*255,0,255))*65536+Math.round(Re(mn.g*255,0,255))*256+Math.round(Re(mn.b*255,0,255))}getHexString(t=gn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=we.workingColorSpace){we.workingToColorSpace(mn.copy(this),e);let n=mn.r,s=mn.g,r=mn.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,u=(o+a)/2;if(o===a)c=0,l=0;else{let x=a-o;switch(l=u<=.5?x/(a+o):x/(2-a-o),a){case n:c=(s-r)/x+(s<r?6:0);break;case s:c=(r-n)/x+2;break;case r:c=(n-s)/x+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=we.workingColorSpace){return we.workingToColorSpace(mn.copy(this),e),t.r=mn.r,t.g=mn.g,t.b=mn.b,t}getStyle(t=gn){we.workingToColorSpace(mn.copy(this),t);let e=mn.r,n=mn.g,s=mn.b;return t!==gn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ci),this.setHSL(Ci.h+t,Ci.s+e,Ci.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ci),t.getHSL(Fr);let n=ko(Ci.h,Fr.h,e),s=ko(Ci.s,Fr.s,e),r=ko(Ci.l,Fr.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},mn=new le;le.NAMES=Eh;var $s=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new le(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ks=class extends hn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ui,this.environmentIntensity=1,this.environmentRotation=new ui,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},jn=new J,gi=new J,qo=new J,_i=new J,rs=new J,as=new J,bc=new J,Yo=new J,Zo=new J,Jo=new J,$o=new Ze,Ko=new Ze,Qo=new Ze,Ni=class i{constructor(t=new J,e=new J,n=new J){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),jn.subVectors(t,e),s.cross(jn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){jn.subVectors(s,e),gi.subVectors(n,e),qo.subVectors(t,e);let a=jn.dot(jn),o=jn.dot(gi),c=jn.dot(qo),l=gi.dot(gi),u=gi.dot(qo),x=a*l-o*o;if(x===0)return r.set(0,0,0),null;let d=1/x,p=(l*c-o*u)*d,v=(a*u-o*c)*d;return r.set(1-p-v,v,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,_i)===null?!1:_i.x>=0&&_i.y>=0&&_i.x+_i.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,_i)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,_i.x),c.addScaledVector(a,_i.y),c.addScaledVector(o,_i.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return $o.setScalar(0),Ko.setScalar(0),Qo.setScalar(0),$o.fromBufferAttribute(t,e),Ko.fromBufferAttribute(t,n),Qo.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector($o,r.x),a.addScaledVector(Ko,r.y),a.addScaledVector(Qo,r.z),a}static isFrontFacing(t,e,n,s){return jn.subVectors(n,e),gi.subVectors(t,e),jn.cross(gi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return jn.subVectors(this.c,this.b),gi.subVectors(this.a,this.b),jn.cross(gi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;rs.subVectors(s,n),as.subVectors(r,n),Yo.subVectors(t,n);let c=rs.dot(Yo),l=as.dot(Yo);if(c<=0&&l<=0)return e.copy(n);Zo.subVectors(t,s);let u=rs.dot(Zo),x=as.dot(Zo);if(u>=0&&x<=u)return e.copy(s);let d=c*x-u*l;if(d<=0&&c>=0&&u<=0&&c-u>0)return a=c/(c-u),e.copy(n).addScaledVector(rs,a);Jo.subVectors(t,r);let p=rs.dot(Jo),v=as.dot(Jo);if(v>=0&&p<=v)return e.copy(r);let S=p*l-c*v;if(S<=0&&l>=0&&v<=0)return o=l/(l-v),e.copy(n).addScaledVector(as,o);let f=u*v-p*x;if(f<=0&&x-u>=0&&p-v>=0)return bc.subVectors(r,s),o=(x-u)/(x-u+(p-v)),e.copy(s).addScaledVector(bc,o);let h=1/(f+S+d);return a=S*h,o=d*h,e.copy(n).addScaledVector(rs,a).addScaledVector(as,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Di=class{constructor(t=new J(1/0,1/0,1/0),e=new J(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ti.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ti.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ti.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ti):ti.fromBufferAttribute(r,a),ti.applyMatrix4(t.matrixWorld),this.expandByPoint(ti);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Or.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Or.copy(n.boundingBox)),Or.applyMatrix4(t.matrixWorld),this.union(Or)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ti),ti.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ks),Br.subVectors(this.max,ks),os.subVectors(t.a,ks),ls.subVectors(t.b,ks),cs.subVectors(t.c,ks),Ii.subVectors(ls,os),Pi.subVectors(cs,ls),Wi.subVectors(os,cs);let e=[0,-Ii.z,Ii.y,0,-Pi.z,Pi.y,0,-Wi.z,Wi.y,Ii.z,0,-Ii.x,Pi.z,0,-Pi.x,Wi.z,0,-Wi.x,-Ii.y,Ii.x,0,-Pi.y,Pi.x,0,-Wi.y,Wi.x,0];return!jo(e,os,ls,cs,Br)||(e=[1,0,0,0,1,0,0,0,1],!jo(e,os,ls,cs,Br))?!1:(kr.crossVectors(Ii,Pi),e=[kr.x,kr.y,kr.z],jo(e,os,ls,cs,Br))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ti).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ti).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(xi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),xi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),xi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),xi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),xi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),xi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),xi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),xi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(xi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},xi=[new J,new J,new J,new J,new J,new J,new J,new J],ti=new J,Or=new Di,os=new J,ls=new J,cs=new J,Ii=new J,Pi=new J,Wi=new J,ks=new J,Br=new J,kr=new J,Xi=new J;function jo(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Xi.fromArray(i,r);let o=s.x*Math.abs(Xi.x)+s.y*Math.abs(Xi.y)+s.z*Math.abs(Xi.z),c=t.dot(Xi),l=e.dot(Xi),u=n.dot(Xi);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>o)return!1}return!0}var en=new J,zr=new Te,bu=0,Xn=class extends ci{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:bu++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=xh,this.updateRanges=[],this.gpuType=si,this.version=0,this._normalizationScale=t!==void 0?zl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)zr.fromBufferAttribute(this,e),zr.applyMatrix3(t),this.setXY(e,zr.x,zr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.applyMatrix3(t),this.setXYZ(e,en.x,en.y,en.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.applyMatrix4(t),this.setXYZ(e,en.x,en.y,en.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.applyNormalMatrix(t),this.setXYZ(e,en.x,en.y,en.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)en.fromBufferAttribute(this,e),en.transformDirection(t),this.setXYZ(e,en.x,en.y,en.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):uu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):du(t,this.array)}};var Qs=class extends Xn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var js=class extends Xn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ze=class extends Xn{constructor(t,e,n){super(new Float32Array(t),e,n)}},Eu=new Di,zs=new J,tl=new J,Ui=class{constructor(t=new J,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Eu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zs.subVectors(t,this.center);let e=zs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(zs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(tl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zs.copy(t.center).add(tl)),this.expandByPoint(zs.copy(t.center).sub(tl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Tu=0,Vn=new Ve,el=new hn,hs=new J,Fn=new Di,Gs=new Di,ln=new J,_n=class i extends ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tu++}),this.uuid=br(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(lu(t)?js:Qs)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new oe().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Vn.makeRotationFromQuaternion(t),this.applyMatrix4(Vn),this}rotateX(t){return Vn.makeRotationX(t),this.applyMatrix4(Vn),this}rotateY(t){return Vn.makeRotationY(t),this.applyMatrix4(Vn),this}rotateZ(t){return Vn.makeRotationZ(t),this.applyMatrix4(Vn),this}translate(t,e,n){return Vn.makeTranslation(t,e,n),this.applyMatrix4(Vn),this}scale(t,e,n){return Vn.makeScale(t,e,n),this.applyMatrix4(Vn),this}lookAt(t){return el.lookAt(t),el.updateMatrix(),this.applyMatrix4(el.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hs).negate(),this.translate(hs.x,hs.y,hs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ze(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ne("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Di);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ae("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new J(-1/0,-1/0,-1/0),new J(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Fn.setFromBufferAttribute(r),this.morphTargetsRelative?(ln.addVectors(this.boundingBox.min,Fn.min),this.boundingBox.expandByPoint(ln),ln.addVectors(this.boundingBox.max,Fn.max),this.boundingBox.expandByPoint(ln)):(this.boundingBox.expandByPoint(Fn.min),this.boundingBox.expandByPoint(Fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ae('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){ae("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new J,1/0);return}if(t){let n=this.boundingSphere.center;if(Fn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Gs.setFromBufferAttribute(o),this.morphTargetsRelative?(ln.addVectors(Fn.min,Gs.min),Fn.expandByPoint(ln),ln.addVectors(Fn.max,Gs.max),Fn.expandByPoint(ln)):(Fn.expandByPoint(Gs.min),Fn.expandByPoint(Gs.max))}Fn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ln.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ln));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,u=o.count;l<u;l++)ln.fromBufferAttribute(o,l),c&&(hs.fromBufferAttribute(t,l),ln.add(hs)),s=Math.max(s,n.distanceToSquared(ln))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ae('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){ae("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Xn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let V=0;V<n.count;V++)o[V]=new J,c[V]=new J;let u=new J,x=new J,d=new J,p=new Te,v=new Te,S=new Te,f=new J,h=new J;function b(V,U,W){l[V]=l[U]=l[W]=1,u.fromBufferAttribute(n,V),x.fromBufferAttribute(n,U),d.fromBufferAttribute(n,W),p.fromBufferAttribute(r,V),v.fromBufferAttribute(r,U),S.fromBufferAttribute(r,W),x.sub(u),d.sub(u),v.sub(p),S.sub(p);let X=1/(v.x*S.y-S.x*v.y);isFinite(X)&&(f.copy(x).multiplyScalar(S.y).addScaledVector(d,-v.y).multiplyScalar(X),h.copy(d).multiplyScalar(v.x).addScaledVector(x,-S.x).multiplyScalar(X),o[V].add(f),o[U].add(f),o[W].add(f),c[V].add(h),c[U].add(h),c[W].add(h))}let L=this.groups;L.length===0&&(L=[{start:0,count:t.count}]);for(let V=0,U=L.length;V<U;++V){let W=L[V],X=W.start,et=W.count;for(let F=X,st=X+et;F<st;F+=3)b(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let w=new J,I=new J,T=new J,_=new J;function E(V){T.fromBufferAttribute(s,V),_.copy(T);let U=o[V];w.copy(U),w.sub(T.multiplyScalar(T.dot(U))).normalize(),I.crossVectors(_,U);let X=I.dot(c[V])<0?-1:1;a.setXYZW(V,w.x,w.y,w.z,X)}for(let V=0,U=n.count;V<U;++V)l[V]&&E(V);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Xn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);let s=new J,r=new J,a=new J,o=new J,c=new J,l=new J,u=new J,x=new J;if(t)for(let d=0,p=t.count;d<p;d+=3){let v=t.getX(d+0),S=t.getX(d+1),f=t.getX(d+2);s.fromBufferAttribute(e,v),r.fromBufferAttribute(e,S),a.fromBufferAttribute(e,f),u.subVectors(a,r),x.subVectors(s,r),u.cross(x),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,S),l.fromBufferAttribute(n,f),o.add(u),c.add(u),l.add(u),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(S,c.x,c.y,c.z),n.setXYZ(f,l.x,l.y,l.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),u.subVectors(a,r),x.subVectors(s,r),u.cross(x),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ln.fromBufferAttribute(t,e),ln.normalize(),t.setXYZ(e,ln.x,ln.y,ln.z)}toNonIndexed(){function t(o,c){let l=o.array,u=o.itemSize,x=o.normalized,d=new l.constructor(c.length*u),p=0,v=0;for(let S=0,f=c.length;S<f;S++){o.isInterleavedBufferAttribute?p=c[S]*o.data.stride+o.offset:p=c[S]*u;for(let h=0;h<u;h++)d[v++]=l[p++]}return new Xn(d,u,x)}if(this.index===null)return ne("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let u=0,x=l.length;u<x;u++){let d=l[u],p=t(d,n);c.push(p)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let x=0,d=l.length;x<d;x++){let p=l[x];u.push(p.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],x=r[l];for(let d=0,p=x.length;d<p;d++)u.push(x[d].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,u=a.length;l<u;l++){let x=a[l];this.addGroup(x.start,x.count,x.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var nl=new J,wu=new J,Au=new oe,ei=class{constructor(t=new J(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=nl.subVectors(n,e).cross(wu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(nl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Au.getNormalMatrix(t),s=this.coplanarPoint(nl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Ru=0,ni=class extends ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ru++}),this.uuid=br(),this.name="",this.type="Material",this.blending=Rs,this.side=zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vl,this.blendDst=yl,this.blendEquation=Ji,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new le(0,0,0),this.blendAlpha=0,this.depthFunc=ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=dh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ra,this.stencilZFail=ra,this.stencilZPass=ra,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){ne(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ne(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new le().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new ei().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Te().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Te().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var vi=new J,il=new J,Gr=new J,Hr=new J,Ms=class{constructor(t=new J,e=new J(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,vi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=vi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(vi.copy(this.origin).addScaledVector(this.direction,e),vi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){il.copy(t).add(e).multiplyScalar(.5),Gr.copy(e).sub(t).normalize(),Hr.copy(this.origin).sub(il);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Gr),o=Hr.dot(this.direction),c=-Hr.dot(Gr),l=Hr.lengthSq(),u=Math.abs(1-a*a),x,d,p,v;if(u>0)if(x=a*c-o,d=a*o-c,v=r*u,x>=0)if(d>=-v)if(d<=v){let S=1/u;x*=S,d*=S,p=x*(x+a*d+2*o)+d*(a*x+d+2*c)+l}else d=r,x=Math.max(0,-(a*d+o)),p=-x*x+d*(d+2*c)+l;else d=-r,x=Math.max(0,-(a*d+o)),p=-x*x+d*(d+2*c)+l;else d<=-v?(x=Math.max(0,-(-a*r+o)),d=x>0?-r:Math.min(Math.max(-r,-c),r),p=-x*x+d*(d+2*c)+l):d<=v?(x=0,d=Math.min(Math.max(-r,-c),r),p=d*(d+2*c)+l):(x=Math.max(0,-(a*r+o)),d=x>0?r:Math.min(Math.max(-r,-c),r),p=-x*x+d*(d+2*c)+l);else d=a>0?-r:r,x=Math.max(0,-(a*d+o)),p=-x*x+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,x),s&&s.copy(il).addScaledVector(Gr,d),p}intersectSphere(t,e){if(t.radius<0)return null;vi.subVectors(t.center,this.origin);let n=vi.dot(this.direction),s=vi.dot(vi)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,u=1/this.direction.y,x=1/this.direction.z,d=this.origin;return l>=0?(n=(t.min.x-d.x)*l,s=(t.max.x-d.x)*l):(n=(t.max.x-d.x)*l,s=(t.min.x-d.x)*l),u>=0?(r=(t.min.y-d.y)*u,a=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,a=(t.min.y-d.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),x>=0?(o=(t.min.z-d.z)*x,c=(t.max.z-d.z)*x):(o=(t.max.z-d.z)*x,c=(t.min.z-d.z)*x),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,vi)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,u=o.z,x=t.x-a.x,d=t.y-a.y,p=t.z-a.z,v=e.x-a.x,S=e.y-a.y,f=e.z-a.z,h=n.x-a.x,b=n.y-a.y,L=n.z-a.z,w=Math.abs(c),I=Math.abs(l),T=Math.abs(u),_,E,V,U,W,X,et,F,st,nt,$,Et;if(w>=I&&w>=T?(V=c,X=x,st=v,Et=h,c>=0?(_=l,E=u,U=d,W=p,et=S,F=f,nt=b,$=L):(_=u,E=l,U=p,W=d,et=f,F=S,nt=L,$=b)):I>=T?(V=l,X=d,st=S,Et=b,l>=0?(_=u,E=c,U=p,W=x,et=f,F=v,nt=L,$=h):(_=c,E=u,U=x,W=p,et=v,F=f,nt=h,$=L)):(V=u,X=p,st=f,Et=L,u>=0?(_=c,E=l,U=x,W=d,et=v,F=S,nt=h,$=b):(_=l,E=c,U=d,W=x,et=S,F=v,nt=b,$=h)),V===0)return null;let rt=_/V,xt=E/V,gt=1/V,qt=U-rt*X,re=W-xt*X,dt=et-rt*st,Gt=F-xt*st,Xt=nt-rt*Et,te=$-xt*Et,Ht=Xt*Gt-te*dt,ce=qt*te-re*Xt,Ke=dt*re-Gt*qt;if(s){if(Ht<0||ce<0||Ke<0)return null}else if((Ht<0||ce<0||Ke<0)&&(Ht>0||ce>0||Ke>0))return null;let Kt=Ht+ce+Ke;if(Kt===0)return null;let Ae=gt*(Ht*X+ce*st+Ke*Et);return(Kt>0?Ae<0:Ae>0)?null:this.at(Ae/Kt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Si=class extends ni{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=Ha,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Ec=new Ve,qi=new Ms,Vr=new Ui,Tc=new J,Wr=new J,Xr=new J,qr=new J,sl=new J,Yr=new J,wc=new J,Zr=new J,jt=class extends hn{constructor(t=new _n,e=new Si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Yr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=o[c],x=r[c];u!==0&&(sl.fromBufferAttribute(x,t),a?Yr.addScaledVector(sl,u):Yr.addScaledVector(sl.sub(e),u))}e.add(Yr)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Vr.copy(n.boundingSphere),Vr.applyMatrix4(r),qi.copy(t.ray).recast(t.near),!(Vr.containsPoint(qi.origin)===!1&&(qi.intersectSphere(Vr,Tc)===null||qi.origin.distanceToSquared(Tc)>(t.far-t.near)**2))&&(Ec.copy(r).invert(),qi.copy(t.ray).applyMatrix4(Ec),!(n.boundingBox!==null&&qi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qi)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,x=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,S=d.length;v<S;v++){let f=d[v],h=a[f.materialIndex],b=Math.max(f.start,p.start),L=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let w=b,I=L;w<I;w+=3){let T=o.getX(w),_=o.getX(w+1),E=o.getX(w+2);s=Jr(this,h,t,n,l,u,x,T,_,E),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let v=Math.max(0,p.start),S=Math.min(o.count,p.start+p.count);for(let f=v,h=S;f<h;f+=3){let b=o.getX(f),L=o.getX(f+1),w=o.getX(f+2);s=Jr(this,a,t,n,l,u,x,b,L,w),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let v=0,S=d.length;v<S;v++){let f=d[v],h=a[f.materialIndex],b=Math.max(f.start,p.start),L=Math.min(c.count,Math.min(f.start+f.count,p.start+p.count));for(let w=b,I=L;w<I;w+=3){let T=w,_=w+1,E=w+2;s=Jr(this,h,t,n,l,u,x,T,_,E),s&&(s.faceIndex=Math.floor(w/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let v=Math.max(0,p.start),S=Math.min(c.count,p.start+p.count);for(let f=v,h=S;f<h;f+=3){let b=f,L=f+1,w=f+2;s=Jr(this,a,t,n,l,u,x,b,L,w),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function Cu(i,t,e,n,s,r,a,o){let c;if(t.side===An?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===zi,o),c===null)return null;Zr.copy(o),Zr.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Zr);return l<e.near||l>e.far?null:{distance:l,point:Zr.clone(),object:i}}function Jr(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,Wr),i.getVertexPosition(c,Xr),i.getVertexPosition(l,qr);let u=Cu(i,t,e,n,Wr,Xr,qr,wc);if(u){let x=new J;Ni.getBarycoord(wc,Wr,Xr,qr,x),s&&(u.uv=Ni.getInterpolatedAttribute(s,o,c,l,x,new Te)),r&&(u.uv1=Ni.getInterpolatedAttribute(r,o,c,l,x,new Te)),a&&(u.normal=Ni.getInterpolatedAttribute(a,o,c,l,x,new J),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:o,b:c,c:l,normal:new J,materialIndex:0};Ni.getNormal(Wr,Xr,qr,d.normal),u.face=d,u.barycoord=x}return u}var va=class extends wn{constructor(t=null,e=1,n=1,s,r,a,o,c,l=cn,u=cn,x,d){super(null,a,o,c,l,u,s,r,x,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Yi=new Ui,Iu=new Te(.5,.5),$r=new J,Fi=class{constructor(t=new ei,e=new ei,n=new ei,s=new ei,r=new ei,a=new ei){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],u=r[4],x=r[5],d=r[6],p=r[7],v=r[8],S=r[9],f=r[10],h=r[11],b=r[12],L=r[13],w=r[14],I=r[15];if(s[0].setComponents(l-a,p-u,h-v,I-b).normalize(),s[1].setComponents(l+a,p+u,h+v,I+b).normalize(),s[2].setComponents(l+o,p+x,h+S,I+L).normalize(),s[3].setComponents(l-o,p-x,h-S,I-L).normalize(),n)s[4].setComponents(c,d,f,w).normalize(),s[5].setComponents(l-c,p-d,h-f,I-w).normalize();else if(s[4].setComponents(l-c,p-d,h-f,I-w).normalize(),e===Wn)s[5].setComponents(l+c,p+d,h+f,I+w).normalize();else if(e===_s)s[5].setComponents(c,d,f,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Yi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Yi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Yi)}intersectsSprite(t){Yi.center.set(0,0,0);let e=Iu.distanceTo(t.center);return Yi.radius=.7071067811865476+e,Yi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Yi)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if($r.x=s.normal.x>0?t.max.x:t.min.x,$r.y=s.normal.y>0?t.max.y:t.min.y,$r.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint($r)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ac=new Ve,ya=class i{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Ac.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Fi),n[s].setFromProjectionMatrix(Ac,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Fi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Ss=class extends ni{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new le(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ma=new J,Sa=new J,Rc=new Ve,Hs=new Ms,Kr=new Ui,rl=new J,Cc=new J,ba=class extends hn{constructor(t=new _n,e=new Ss){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ma.fromBufferAttribute(e,s-1),Sa.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ma.distanceTo(Sa);t.setAttribute("lineDistance",new ze(n,1))}else ne("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Kr.copy(n.boundingSphere),Kr.applyMatrix4(s),Kr.radius+=r,t.ray.intersectsSphere(Kr)===!1)return;Rc.copy(s).invert(),Hs.copy(t.ray).applyMatrix4(Rc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let p=Math.max(0,a.start),v=Math.min(u.count,a.start+a.count);for(let S=p,f=v-1;S<f;S+=l){let h=u.getX(S),b=u.getX(S+1),L=Qr(this,t,Hs,c,h,b,S);L&&e.push(L)}if(this.isLineLoop){let S=u.getX(v-1),f=u.getX(p),h=Qr(this,t,Hs,c,S,f,v-1);h&&e.push(h)}}else{let p=Math.max(0,a.start),v=Math.min(d.count,a.start+a.count);for(let S=p,f=v-1;S<f;S+=l){let h=Qr(this,t,Hs,c,S,S+1,S);h&&e.push(h)}if(this.isLineLoop){let S=Qr(this,t,Hs,c,v-1,p,v-1);S&&e.push(S)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Qr(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Ma.fromBufferAttribute(o,s),Sa.fromBufferAttribute(o,r),e.distanceSqToSegment(Ma,Sa,rl,Cc)>n)return;rl.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(rl);if(!(l<t.near||l>t.far))return{distance:l,point:Cc.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Ic=new J,Pc=new J,tr=class extends ba{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Ic.fromBufferAttribute(e,s),Pc.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Ic.distanceTo(Pc);t.setAttribute("lineDistance",new ze(n,1))}else ne("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ea=class extends ni{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new le(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Lc=new Ve,ul=new Ms,jr=new Ui,ta=new J,er=class extends hn{constructor(t=new _n,e=new Ea){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(s),jr.radius+=r,t.ray.intersectsSphere(jr)===!1)return;Lc.copy(s).invert(),ul.copy(t.ray).applyMatrix4(Lc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,x=n.attributes.position;if(l!==null){let d=Math.max(0,a.start),p=Math.min(l.count,a.start+a.count);for(let v=d,S=p;v<S;v++){let f=l.getX(v);ta.fromBufferAttribute(x,f),Nc(ta,f,c,s,t,e,this)}}else{let d=Math.max(0,a.start),p=Math.min(x.count,a.start+a.count);for(let v=d,S=p;v<S;v++)ta.fromBufferAttribute(x,v),Nc(ta,v,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Nc(i,t,e,n,s,r,a){let o=ul.distanceSqToPoint(i);if(o<e){let c=new J;ul.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var nr=class extends wn{constructor(t=[],e=$i,n,s,r,a,o,c,l,u){super(t,e,n,s,r,a,o,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ir=class extends wn{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var bi=class extends wn{constructor(t,e,n=ii,s,r,a,o=cn,c=cn,l,u=Mi,x=1){if(u!==Mi&&u!==Ti)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:x};super(d,s,r,a,o,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new vs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},sr=class extends bi{constructor(t,e=ii,n=$i,s,r,a=cn,o=cn,c,l=Mi){let u={width:t,height:t,depth:1},x=[u,u,u,u,u,u];super(t,t,e,n,s,r,a,o,c,l),this.image=x,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},rr=class extends wn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},xn=class i extends _n{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],u=[],x=[],d=0,p=0;v("z","y","x",-1,-1,n,e,t,a,r,0),v("z","y","x",1,-1,n,e,-t,a,r,1),v("x","z","y",1,1,t,n,e,s,a,2),v("x","z","y",1,-1,t,n,-e,s,a,3),v("x","y","z",1,-1,t,e,n,s,r,4),v("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ze(l,3)),this.setAttribute("normal",new ze(u,3)),this.setAttribute("uv",new ze(x,2));function v(S,f,h,b,L,w,I,T,_,E,V){let U=w/_,W=I/E,X=w/2,et=I/2,F=T/2,st=_+1,nt=E+1,$=0,Et=0,rt=new J;for(let xt=0;xt<nt;xt++){let gt=xt*W-et;for(let qt=0;qt<st;qt++){let re=qt*U-X;rt[S]=re*b,rt[f]=gt*L,rt[h]=F,l.push(rt.x,rt.y,rt.z),rt[S]=0,rt[f]=0,rt[h]=T>0?1:-1,u.push(rt.x,rt.y,rt.z),x.push(qt/_),x.push(1-xt/E),$+=1}}for(let xt=0;xt<E;xt++)for(let gt=0;gt<_;gt++){let qt=d+gt+st*xt,re=d+gt+st*(xt+1),dt=d+(gt+1)+st*(xt+1),Gt=d+(gt+1)+st*xt;c.push(qt,re,Gt),c.push(re,dt,Gt),Et+=6}o.addGroup(p,Et,V),p+=Et,d+=$}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},bs=class i extends _n{constructor(t=1,e=1,n=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:s,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],u=e/2,x=Math.PI/2*t,d=e,p=2*x+d,v=n*2+r,S=s+1,f=new J,h=new J;for(let b=0;b<=v;b++){let L=0,w=0,I=0,T=0;if(b<=n){let V=b/n,U=V*Math.PI/2;w=-u-t*Math.cos(U),I=t*Math.sin(U),T=-t*Math.cos(U),L=V*x}else if(b<=n+r){let V=(b-n)/r;w=-u+V*e,I=t,T=0,L=x+V*d}else{let V=(b-n-r)/n,U=V*Math.PI/2;w=u+t*Math.sin(U),I=t*Math.cos(U),T=t*Math.sin(U),L=x+d+V*x}let _=Math.max(0,Math.min(1,L/p)),E=0;b===0?E=.5/s:b===v&&(E=-.5/s);for(let V=0;V<=s;V++){let U=V/s,W=U*Math.PI*2,X=Math.sin(W),et=Math.cos(W);h.x=-I*et,h.y=w,h.z=I*X,o.push(h.x,h.y,h.z),f.set(-I*et,T,I*X),f.normalize(),c.push(f.x,f.y,f.z),l.push(U+E,_)}if(b>0){let V=(b-1)*S;for(let U=0;U<s;U++){let W=V+U,X=V+U+1,et=b*S+U,F=b*S+U+1;a.push(W,X,et),a.push(X,F,et)}}}this.setIndex(a),this.setAttribute("position",new ze(o,3)),this.setAttribute("normal",new ze(c,3)),this.setAttribute("uv",new ze(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}};var fn=class i extends _n{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],x=[],d=[],p=[],v=0,S=[],f=n/2,h=0;b(),a===!1&&(t>0&&L(!0),e>0&&L(!1)),this.setIndex(u),this.setAttribute("position",new ze(x,3)),this.setAttribute("normal",new ze(d,3)),this.setAttribute("uv",new ze(p,2));function b(){let w=new J,I=new J,T=0,_=(e-t)/n;for(let E=0;E<=r;E++){let V=[],U=E/r,W=U*(e-t)+t;for(let X=0;X<=s;X++){let et=X/s,F=et*c+o,st=Math.sin(F),nt=Math.cos(F);I.x=W*st,I.y=-U*n+f,I.z=W*nt,x.push(I.x,I.y,I.z),w.set(st,_,nt).normalize(),d.push(w.x,w.y,w.z),p.push(et,1-U),V.push(v++)}S.push(V)}for(let E=0;E<s;E++)for(let V=0;V<r;V++){let U=S[V][E],W=S[V+1][E],X=S[V+1][E+1],et=S[V][E+1];(t>0||V!==0)&&(u.push(U,W,et),T+=3),(e>0||V!==r-1)&&(u.push(W,X,et),T+=3)}l.addGroup(h,T,0),h+=T}function L(w){let I=v,T=new Te,_=new J,E=0,V=w===!0?t:e,U=w===!0?1:-1;for(let X=1;X<=s;X++)x.push(0,f*U,0),d.push(0,U,0),p.push(.5,.5),v++;let W=v;for(let X=0;X<=s;X++){let F=X/s*c+o,st=Math.cos(F),nt=Math.sin(F);_.x=V*nt,_.y=f*U,_.z=V*st,x.push(_.x,_.y,_.z),d.push(0,U,0),T.x=st*.5+.5,T.y=nt*.5*U+.5,p.push(T.x,T.y),v++}for(let X=0;X<s;X++){let et=I+X,F=W+X;w===!0?u.push(F,F+1,et):u.push(F+1,F,et),E+=3}l.addGroup(h,E,w===!0?1:2),h+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ar=class i extends fn{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var qn=class i extends _n{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,u=c+1,x=t/o,d=e/c,p=[],v=[],S=[],f=[];for(let h=0;h<u;h++){let b=h*d-a;for(let L=0;L<l;L++){let w=L*x-r;v.push(w,-b,0),S.push(0,0,1),f.push(L/o),f.push(1-h/c)}}for(let h=0;h<c;h++)for(let b=0;b<o;b++){let L=b+l*h,w=b+l*(h+1),I=b+1+l*(h+1),T=b+1+l*h;p.push(L,w,T),p.push(w,I,T)}this.setIndex(p),this.setAttribute("position",new ze(v,3)),this.setAttribute("normal",new ze(S,3)),this.setAttribute("uv",new ze(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var Yn=class i extends _n{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,u=[],x=new J,d=new J,p=[],v=[],S=[],f=[];for(let h=0;h<=n;h++){let b=[],L=h/n,w=a+L*o,I=t*Math.cos(w),T=Math.sqrt(t*t-I*I),_=0;h===0&&a===0?_=.5/e:h===n&&c===Math.PI&&(_=-.5/e);for(let E=0;E<=e;E++){let V=E/e,U=s+V*r;x.x=-T*Math.cos(U),x.y=I,x.z=T*Math.sin(U),v.push(x.x,x.y,x.z),d.copy(x).normalize(),S.push(d.x,d.y,d.z),f.push(V+_,1-L),b.push(l++)}u.push(b)}for(let h=0;h<n;h++)for(let b=0;b<e;b++){let L=u[h][b+1],w=u[h][b],I=u[h+1][b],T=u[h+1][b+1];(h!==0||a>0)&&p.push(L,w,T),(h!==n-1||c<Math.PI)&&p.push(w,I,T)}this.setIndex(p),this.setAttribute("position",new ze(v,3)),this.setAttribute("normal",new ze(S,3)),this.setAttribute("uv",new ze(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Qi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Dc(s))s.isRenderTargetTexture?(ne("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Dc(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function vn(i){let t={};for(let e=0;e<i.length;e++){let n=Qi(i[e]);for(let s in n)t[s]=n[s]}return t}function Dc(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Pu(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Gl(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:we.workingColorSpace}var Th={clone:Qi,merge:vn},Lu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Nu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zn=class extends ni{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lu,this.fragmentShader=Nu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Qi(t.uniforms),this.uniformsGroups=Pu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new le().setHex(s.value);break;case"v2":this.uniforms[n].value=new Te().fromArray(s.value);break;case"v3":this.uniforms[n].value=new J().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Ze().fromArray(s.value);break;case"m3":this.uniforms[n].value=new oe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ve().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},Ta=class extends Zn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},or=class extends ni{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new le(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sr,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Es=class extends ni{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new le(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new le(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sr,this.normalScale=new Te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ui,this.combine=Ha,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},wa=class extends ni{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Aa=class extends ni{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function us(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ea(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Oi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ra=class extends Oi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ll,endingEnd:ll}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case cl:r=t,o=2*e-n;break;case hl:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case cl:a=t,c=2*n-e;break;case hl:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this._offsetPrev,x=this._offsetNext,d=this._weightPrev,p=this._weightNext,v=(n-e)/(s-e),S=v*v,f=S*v,h=-d*f+2*d*S-d*v,b=(1+d)*f+(-1.5-2*d)*S+(-.5+d)*v+1,L=(-1-p)*f+(1.5+p)*S+.5*v,w=p*f-p*S;for(let I=0;I!==o;++I)r[I]=h*a[u+I]+b*a[l+I]+L*a[c+I]+w*a[x+I];return r}},Ca=class extends Oi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=(n-e)/(s-e),x=1-u;for(let d=0;d!==o;++d)r[d]=a[l+d]*x+a[c+d]*u;return r}},Ia=class extends Oi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Pa=class extends Oi{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,u=this.inTangents,x=this.outTangents;if(!u||!x){let v=(n-e)/(s-e),S=1-v;for(let f=0;f!==o;++f)r[f]=a[l+f]*S+a[c+f]*v;return r}let d=o*2,p=t-1;for(let v=0;v!==o;++v){let S=a[l+v],f=a[c+v],h=p*d+v*2,b=x[h],L=x[h+1],w=t*d+v*2,I=u[w],T=u[w+1],_=Uu(n,e,b,I,s);r[v]=wh(_,S,L,T,f)}return r}};function wh(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Du(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Uu(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=wh(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Du(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Bn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=us(e,this.TimeBufferType),this.values=us(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:us(t.times,Array),values:us(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),ea(t.settings)&&(n.settings={inTangents:us(t.settings.inTangents,Array),outTangents:us(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ia(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Pa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ws:e=this.InterpolantFactoryMethodDiscrete;break;case pa:e=this.InterpolantFactoryMethodLinear;break;case sa:e=this.InterpolantFactoryMethodSmooth;break;case ol:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ne("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ws;case this.InterpolantFactoryMethodLinear:return pa;case this.InterpolantFactoryMethodSmooth:return sa;case this.InterpolantFactoryMethodBezier:return ol}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;ea(this.settings)&&(Uc(this.settings.inTangents,t),Uc(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;ea(this.settings)&&(Fc(this.settings.inTangents,t),Fc(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(ae("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ae("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){ae("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){ae("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&cu(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){ae("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===sa,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],u=t[o+1];if(l!==u&&(o!==1||l!==t[0]))if(s)c=!0;else{let x=o*n,d=x-n,p=x+n;for(let v=0;v!==n;++v){let S=e[x+v];if(S!==e[d+v]||S!==e[p+v]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let x=o*n,d=a*n;for(let p=0;p!==n;++p)e[d+p]=e[x+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,ea(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Uc(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Fc(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Bn.prototype.ValueTypeName="";Bn.prototype.TimeBufferType=Float32Array;Bn.prototype.ValueBufferType=Float32Array;Bn.prototype.DefaultInterpolation=pa;var Bi=class extends Bn{constructor(t,e,n){super(t,e,n)}};Bi.prototype.ValueTypeName="bool";Bi.prototype.ValueBufferType=Array;Bi.prototype.DefaultInterpolation=Ws;Bi.prototype.InterpolantFactoryMethodLinear=void 0;Bi.prototype.InterpolantFactoryMethodSmooth=void 0;var La=class extends Bn{constructor(t,e,n,s){super(t,e,n,s)}};La.prototype.ValueTypeName="color";var Na=class extends Bn{constructor(t,e,n,s){super(t,e,n,s)}};Na.prototype.ValueTypeName="number";var Da=class extends Oi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let u=l+o;l!==u;l+=4)hi.slerpFlat(r,0,a,l-o,a,l,c);return r}},lr=class extends Bn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Da(this.times,this.values,this.getValueSize(),t)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.InterpolantFactoryMethodSmooth=void 0;var ki=class extends Bn{constructor(t,e,n){super(t,e,n)}};ki.prototype.ValueTypeName="string";ki.prototype.ValueBufferType=Array;ki.prototype.DefaultInterpolation=Ws;ki.prototype.InterpolantFactoryMethodLinear=void 0;ki.prototype.InterpolantFactoryMethodSmooth=void 0;var Ua=class extends Bn{constructor(t,e,n,s){super(t,e,n,s)}};Ua.prototype.ValueTypeName="vector";var Fa=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,x){return l.push(u,x),this},this.removeHandler=function(u){let x=l.indexOf(u);return x!==-1&&l.splice(x,2),this},this.getHandler=function(u){for(let x=0,d=l.length;x<d;x+=2){let p=l[x],v=l[x+1];if(p.global&&(p.lastIndex=0),p.test(u))return v}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Ah=new Fa,Oa=class{constructor(t){this.manager=t!==void 0?t:Ah,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Oa.DEFAULT_MATERIAL_NAME="__DEFAULT";var cr=class extends hn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new le(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},hr=class extends cr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new le(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},al=new Ve,Oc=new J,Bc=new J,Ba=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Te(512,512),this.mapType=Nn,this.map=null,this.mapPass=null,this.matrix=new Ve,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fi,this._frameExtents=new Te(1,1),this._viewportCount=1,this._viewports=[new Ze(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;Oc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Oc),Bc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Bc),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){al.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(al,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===_s||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(al)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},na=new J,ia=new hi,oi=new J,ur=class extends hn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ve,this.projectionMatrix=new Ve,this.projectionMatrixInverse=new Ve,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(na,ia,oi),oi.x===1&&oi.y===1&&oi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,oi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(na,ia,oi),oi.x===1&&oi.y===1&&oi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(na,ia,oi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Li=new J,kc=new Te,zc=new Te,En=class extends ur{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ma*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Bo*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ma*2*Math.atan(Math.tan(Bo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Li.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Li.x,Li.y).multiplyScalar(-t/Li.z),Li.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Li.x,Li.y).multiplyScalar(-t/Li.z)}getViewSize(t,e){return this.getViewBounds(t,kc,zc),e.subVectors(zc,kc)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Bo*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var dr=class extends ur{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=u*this.view.offsetY,c=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},dl=class extends Ba{constructor(){super(new dr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ts=class extends cr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(hn.DEFAULT_UP),this.updateMatrix(),this.target=new hn,this.shadow=new dl}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ds=-90,fs=1,ws=class extends hn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new En(ds,fs,t,e);s.layers=this.layers,this.add(s);let r=new En(ds,fs,t,e);r.layers=this.layers,this.add(r);let a=new En(ds,fs,t,e);a.layers=this.layers,this.add(a);let o=new En(ds,fs,t,e);o.layers=this.layers,this.add(o);let c=new En(ds,fs,t,e);c.layers=this.layers,this.add(c);let l=new En(ds,fs,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===_s)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,u]=this.children,x=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;let S=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let f=!1;t.isWebGLRenderer===!0?f=t.state.buffers.depth.getReversed():f=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=S,t.setRenderTarget(n,5,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(x,d,p),t.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},ka=class extends En{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Hl="\\[\\]\\.:\\/",Fu=new RegExp("["+Hl+"]","g"),Vl="[^"+Hl+"]",Ou="[^"+Hl.replace("\\.","")+"]",Bu=/((?:WC+[\/:])*)/.source.replace("WC",Vl),ku=/(WCOD+)?/.source.replace("WCOD",Ou),zu=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Vl),Gu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Vl),Hu=new RegExp("^"+Bu+ku+zu+Gu+"$"),Vu=["material","materials","bones","map"],fl=class{constructor(t,e,n){let s=n||Xe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Xe=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Fu,"")}static parseTrackName(t){let e=Hu.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Vu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ne("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){ae("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){ae("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){ae("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){ae("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){ae("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){ae("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){ae("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;ae("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){ae("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){ae("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Xe.Composite=fl;Xe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Xe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Xe.prototype.GetterByBindingType=[Xe.prototype._getValue_direct,Xe.prototype._getValue_array,Xe.prototype._getValue_arrayElement,Xe.prototype._getValue_toArray];Xe.prototype.SetterByBindingTypeAndVersioning=[[Xe.prototype._setValue_direct,Xe.prototype._setValue_direct_setNeedsUpdate,Xe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_array,Xe.prototype._setValue_array_setNeedsUpdate,Xe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_arrayElement,Xe.prototype._setValue_arrayElement_setNeedsUpdate,Xe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Xe.prototype._setValue_fromArray,Xe.prototype._setValue_fromArray_setNeedsUpdate,Xe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var k0=new Float32Array(1);var Jl=class Jl{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};Jl.prototype.isMatrix2=!0;var pl=Jl;function Wl(i,t,e,n){let s=Wu(n);switch(e){case Ll:return i*t;case Dl:return i*t/s.components*s.byteLength;case Ja:return i*t/s.components*s.byteLength;case Gi:return i*t*2/s.components*s.byteLength;case $a:return i*t*2/s.components*s.byteLength;case Nl:return i*t*3/s.components*s.byteLength;case ai:return i*t*4/s.components*s.byteLength;case Ka:return i*t*4/s.components*s.byteLength;case gr:case _r:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case xr:case vr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ja:case eo:return Math.max(i,16)*Math.max(t,8)/4;case Qa:case to:return Math.max(i,8)*Math.max(t,8)/2;case no:case io:case ro:case ao:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case so:case yr:case oo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case co:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case ho:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case uo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case fo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case po:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case mo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case go:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case _o:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case xo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case vo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case yo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Mo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case So:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case bo:case Eo:case To:return Math.ceil(i/4)*Math.ceil(t/4)*16;case wo:case Ao:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Mr:case Ro:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wu(i){switch(i){case Nn:case Rl:return{byteLength:1,components:1};case Is:case Cl:case ri:return{byteLength:2,components:1};case Ya:case Za:return{byteLength:2,components:4};case ii:case qa:case si:return{byteLength:4,components:1};case Il:case Pl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?ne("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Jh(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function qu(i){let t=new WeakMap;function e(o,c){let l=o.array,u=o.usage,x=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,u),o.onUploadCallback();let p;if(l instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)p=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=i.SHORT;else if(l instanceof Uint32Array)p=i.UNSIGNED_INT;else if(l instanceof Int32Array)p=i.INT;else if(l instanceof Int8Array)p=i.BYTE;else if(l instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:x}}function n(o,c,l){let u=c.array,x=c.updateRanges;if(i.bindBuffer(l,o),x.length===0)i.bufferSubData(l,0,u);else{x.sort((p,v)=>p.start-v.start);let d=0;for(let p=1;p<x.length;p++){let v=x[d],S=x[p];S.start<=v.start+v.count+1?v.count=Math.max(v.count,S.start+S.count-v.start):(++d,x[d]=S)}x.length=d+1;for(let p=0,v=x.length;p<v;p++){let S=x[p];i.bufferSubData(l,S.start*u.BYTES_PER_ELEMENT,u,S.start,S.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Yu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ju=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$u=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ku=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Qu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ju=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,td=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ed=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,nd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,id=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ad=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,od=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ld=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ud=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,dd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,fd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,pd=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,md=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,gd=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_d=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,xd=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Md=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sd="gl_FragColor = linearToOutputTexel( gl_FragColor );",bd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ed=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Td=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,wd=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Ad=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Rd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Cd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Id=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ld=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Nd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Dd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ud=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fd=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Od=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Bd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,kd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,zd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Hd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Vd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Wd=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Xd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,qd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yd=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zd=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Jd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$d=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Kd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ef=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,nf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,sf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,af=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,of=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,lf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,hf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,uf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,df=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,ff=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,gf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,_f=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,yf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,bf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ef=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Tf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,wf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Af=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Rf=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Cf=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,If=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Pf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Lf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Nf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Df=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Uf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ff=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Of=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Bf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,kf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Gf=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Xf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,qf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Yf=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zf=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$f=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Qf=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jf=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,tp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ep=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,np=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,ip=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ap=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,op=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,lp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,up=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,dp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fp=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,pp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,mp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_p=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Sp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,bp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ep=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Tp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,wp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ve={alphahash_fragment:Yu,alphahash_pars_fragment:Zu,alphamap_fragment:Ju,alphamap_pars_fragment:$u,alphatest_fragment:Ku,alphatest_pars_fragment:Qu,aomap_fragment:ju,aomap_pars_fragment:td,batching_pars_vertex:ed,batching_vertex:nd,begin_vertex:id,beginnormal_vertex:sd,bsdfs:rd,iridescence_fragment:ad,bumpmap_pars_fragment:od,clipping_planes_fragment:ld,clipping_planes_pars_fragment:cd,clipping_planes_pars_vertex:hd,clipping_planes_vertex:ud,color_fragment:dd,color_pars_fragment:fd,color_pars_vertex:pd,color_vertex:md,common:gd,defaultnormal_vertex:_d,displacementmap_pars_vertex:xd,displacementmap_vertex:vd,emissivemap_fragment:yd,emissivemap_pars_fragment:Md,colorspace_fragment:Sd,colorspace_pars_fragment:bd,envmap_fragment:Ed,envmap_common_pars_fragment:Td,envmap_pars_fragment:wd,envmap_pars_vertex:Ad,envmap_physical_pars_fragment:Bd,envmap_vertex:Rd,fog_vertex:Cd,fog_pars_vertex:Id,fog_fragment:Pd,fog_pars_fragment:Ld,gradientmap_pars_fragment:Nd,lightmap_pars_fragment:Dd,lights_lambert_fragment:Ud,lights_lambert_pars_fragment:Fd,lights_pars_begin:Od,lights_toon_fragment:kd,lights_toon_pars_fragment:zd,lights_phong_fragment:Gd,lights_phong_pars_fragment:Hd,lights_physical_fragment:Vd,lights_physical_pars_fragment:Wd,lights_fragment_begin:Xd,lights_fragment_maps:qd,lights_fragment_end:Yd,lightprobes_pars_fragment:Zd,logdepthbuf_fragment:Jd,logdepthbuf_pars_fragment:$d,logdepthbuf_pars_vertex:Kd,logdepthbuf_vertex:Qd,map_fragment:jd,map_pars_fragment:tf,map_particle_fragment:ef,map_particle_pars_fragment:nf,metalnessmap_fragment:sf,metalnessmap_pars_fragment:rf,morphinstance_vertex:af,morphcolor_vertex:of,morphnormal_vertex:lf,morphtarget_pars_vertex:cf,morphtarget_vertex:hf,normal_fragment_begin:uf,normal_fragment_maps:df,normal_pars_fragment:ff,normal_pars_vertex:pf,normal_vertex:mf,normalmap_pars_fragment:gf,clearcoat_normal_fragment_begin:_f,clearcoat_normal_fragment_maps:xf,clearcoat_pars_fragment:vf,iridescence_pars_fragment:yf,opaque_fragment:Mf,packing:Sf,premultiplied_alpha_fragment:bf,project_vertex:Ef,dithering_fragment:Tf,dithering_pars_fragment:wf,roughnessmap_fragment:Af,roughnessmap_pars_fragment:Rf,shadowmap_pars_fragment:Cf,shadowmap_pars_vertex:If,shadowmap_vertex:Pf,shadowmask_pars_fragment:Lf,skinbase_vertex:Nf,skinning_pars_vertex:Df,skinning_vertex:Uf,skinnormal_vertex:Ff,specularmap_fragment:Of,specularmap_pars_fragment:Bf,tonemapping_fragment:kf,tonemapping_pars_fragment:zf,transmission_fragment:Gf,transmission_pars_fragment:Hf,uv_pars_fragment:Vf,uv_pars_vertex:Wf,uv_vertex:Xf,worldpos_vertex:qf,background_vert:Yf,background_frag:Zf,backgroundCube_vert:Jf,backgroundCube_frag:$f,cube_vert:Kf,cube_frag:Qf,depth_vert:jf,depth_frag:tp,distance_vert:ep,distance_frag:np,equirect_vert:ip,equirect_frag:sp,linedashed_vert:rp,linedashed_frag:ap,meshbasic_vert:op,meshbasic_frag:lp,meshlambert_vert:cp,meshlambert_frag:hp,meshmatcap_vert:up,meshmatcap_frag:dp,meshnormal_vert:fp,meshnormal_frag:pp,meshphong_vert:mp,meshphong_frag:gp,meshphysical_vert:_p,meshphysical_frag:xp,meshtoon_vert:vp,meshtoon_frag:yp,points_vert:Mp,points_frag:Sp,shadow_vert:bp,shadow_frag:Ep,sprite_vert:Tp,sprite_frag:wp},Vt={common:{diffuse:{value:new le(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new oe}},envmap:{envMap:{value:null},envMapRotation:{value:new oe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new oe},normalScale:{value:new Te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new le(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new le(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0},uvTransform:{value:new oe}},sprite:{diffuse:{value:new le(16777215)},opacity:{value:1},center:{value:new Te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new oe},alphaMap:{value:null},alphaMapTransform:{value:new oe},alphaTest:{value:0}}},pi={basic:{uniforms:vn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.fog]),vertexShader:ve.meshbasic_vert,fragmentShader:ve.meshbasic_frag},lambert:{uniforms:vn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new le(0)},envMapIntensity:{value:1}}]),vertexShader:ve.meshlambert_vert,fragmentShader:ve.meshlambert_frag},phong:{uniforms:vn([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new le(0)},specular:{value:new le(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ve.meshphong_vert,fragmentShader:ve.meshphong_frag},standard:{uniforms:vn([Vt.common,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.roughnessmap,Vt.metalnessmap,Vt.fog,Vt.lights,{emissive:{value:new le(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag},toon:{uniforms:vn([Vt.common,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.gradientmap,Vt.fog,Vt.lights,{emissive:{value:new le(0)}}]),vertexShader:ve.meshtoon_vert,fragmentShader:ve.meshtoon_frag},matcap:{uniforms:vn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,{matcap:{value:null}}]),vertexShader:ve.meshmatcap_vert,fragmentShader:ve.meshmatcap_frag},points:{uniforms:vn([Vt.points,Vt.fog]),vertexShader:ve.points_vert,fragmentShader:ve.points_frag},dashed:{uniforms:vn([Vt.common,Vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ve.linedashed_vert,fragmentShader:ve.linedashed_frag},depth:{uniforms:vn([Vt.common,Vt.displacementmap]),vertexShader:ve.depth_vert,fragmentShader:ve.depth_frag},normal:{uniforms:vn([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,{opacity:{value:1}}]),vertexShader:ve.meshnormal_vert,fragmentShader:ve.meshnormal_frag},sprite:{uniforms:vn([Vt.sprite,Vt.fog]),vertexShader:ve.sprite_vert,fragmentShader:ve.sprite_frag},background:{uniforms:{uvTransform:{value:new oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ve.background_vert,fragmentShader:ve.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new oe}},vertexShader:ve.backgroundCube_vert,fragmentShader:ve.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ve.cube_vert,fragmentShader:ve.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ve.equirect_vert,fragmentShader:ve.equirect_frag},distance:{uniforms:vn([Vt.common,Vt.displacementmap,{referencePosition:{value:new J},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ve.distance_vert,fragmentShader:ve.distance_frag},shadow:{uniforms:vn([Vt.lights,Vt.fog,{color:{value:new le(0)},opacity:{value:1}}]),vertexShader:ve.shadow_vert,fragmentShader:ve.shadow_frag}};pi.physical={uniforms:vn([pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new oe},clearcoatNormalScale:{value:new Te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new oe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new oe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new oe},sheen:{value:0},sheenColor:{value:new le(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new oe},transmissionSamplerSize:{value:new Te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new oe},attenuationDistance:{value:0},attenuationColor:{value:new le(0)},specularColor:{value:new le(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new oe},anisotropyVector:{value:new Te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new oe}}]),vertexShader:ve.meshphysical_vert,fragmentShader:ve.meshphysical_frag};var Co={r:0,b:0,g:0},Ap=new Ve,$h=new oe;$h.set(-1,0,0,0,1,0,0,0,1);function Rp(i,t,e,n,s,r){let a=new le(0),o=s===!0?0:1,c,l,u=null,x=0,d=null;function p(b){let L=b.isScene===!0?b.background:null;if(L&&L.isTexture){let w=b.backgroundBlurriness>0;L=t.get(L,w)}return L}function v(b){let L=!1,w=p(b);w===null?f(a,o):w&&w.isColor&&(f(w,1),L=!0);let I=i.xr.getEnvironmentBlendMode();I==="additive"?e.buffers.color.setClear(0,0,0,1,r):I==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||L)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function S(b,L){let w=p(L);w&&w.isCubeTexture?(l===void 0&&(l=new jt(new xn(1,1,1),new Zn({name:"BackgroundCubeMaterial",uniforms:Qi(pi.backgroundCube.uniforms),vertexShader:pi.backgroundCube.vertexShader,fragmentShader:pi.backgroundCube.fragmentShader,side:An,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(I,T,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=w,l.material.uniforms.backgroundBlurriness.value=L.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Ap.makeRotationFromEuler(L.backgroundRotation)).transpose(),w.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply($h),l.material.toneMapped=we.getTransfer(w.colorSpace)!==Ne,(u!==w||x!==w.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=w,x=w.version,d=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new jt(new qn(2,2),new Zn({name:"BackgroundMaterial",uniforms:Qi(pi.background.uniforms),vertexShader:pi.background.vertexShader,fragmentShader:pi.background.fragmentShader,side:zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=L.backgroundIntensity,c.material.toneMapped=we.getTransfer(w.colorSpace)!==Ne,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||x!==w.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=w,x=w.version,d=i.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null))}function f(b,L){b.getRGB(Co,Gl(i)),e.buffers.color.setClear(Co.r,Co.g,Co.b,L,r)}function h(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(b,L=1){a.set(b),o=L,f(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,f(a,o)},render:v,addToRenderList:S,dispose:h}}function Cp(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(W,X,et,F,st){let nt=!1,$=x(W,F,et,X);r!==$&&(r=$,l(r.object)),nt=p(W,F,et,st),nt&&v(W,F,et,st),st!==null&&t.update(st,i.ELEMENT_ARRAY_BUFFER),(nt||a)&&(a=!1,w(W,X,et,F),st!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(st).buffer))}function c(){return i.createVertexArray()}function l(W){return i.bindVertexArray(W)}function u(W){return i.deleteVertexArray(W)}function x(W,X,et,F){let st=F.wireframe===!0,nt=n[X.id];nt===void 0&&(nt={},n[X.id]=nt);let $=W.isInstancedMesh===!0?W.id:0,Et=nt[$];Et===void 0&&(Et={},nt[$]=Et);let rt=Et[et.id];rt===void 0&&(rt={},Et[et.id]=rt);let xt=rt[st];return xt===void 0&&(xt=d(c()),rt[st]=xt),xt}function d(W){let X=[],et=[],F=[];for(let st=0;st<e;st++)X[st]=0,et[st]=0,F[st]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:X,enabledAttributes:et,attributeDivisors:F,object:W,attributes:{},index:null}}function p(W,X,et,F){let st=r.attributes,nt=X.attributes,$=0,Et=et.getAttributes();for(let rt in Et)if(Et[rt].location>=0){let gt=st[rt],qt=nt[rt];if(qt===void 0&&(rt==="instanceMatrix"&&W.instanceMatrix&&(qt=W.instanceMatrix),rt==="instanceColor"&&W.instanceColor&&(qt=W.instanceColor)),gt===void 0||gt.attribute!==qt||qt&&gt.data!==qt.data)return!0;$++}return r.attributesNum!==$||r.index!==F}function v(W,X,et,F){let st={},nt=X.attributes,$=0,Et=et.getAttributes();for(let rt in Et)if(Et[rt].location>=0){let gt=nt[rt];gt===void 0&&(rt==="instanceMatrix"&&W.instanceMatrix&&(gt=W.instanceMatrix),rt==="instanceColor"&&W.instanceColor&&(gt=W.instanceColor));let qt={};qt.attribute=gt,gt&&gt.data&&(qt.data=gt.data),st[rt]=qt,$++}r.attributes=st,r.attributesNum=$,r.index=F}function S(){let W=r.newAttributes;for(let X=0,et=W.length;X<et;X++)W[X]=0}function f(W){h(W,0)}function h(W,X){let et=r.newAttributes,F=r.enabledAttributes,st=r.attributeDivisors;et[W]=1,F[W]===0&&(i.enableVertexAttribArray(W),F[W]=1),st[W]!==X&&(i.vertexAttribDivisor(W,X),st[W]=X)}function b(){let W=r.newAttributes,X=r.enabledAttributes;for(let et=0,F=X.length;et<F;et++)X[et]!==W[et]&&(i.disableVertexAttribArray(et),X[et]=0)}function L(W,X,et,F,st,nt,$){$===!0?i.vertexAttribIPointer(W,X,et,st,nt):i.vertexAttribPointer(W,X,et,F,st,nt)}function w(W,X,et,F){S();let st=F.attributes,nt=et.getAttributes(),$=X.defaultAttributeValues;for(let Et in nt){let rt=nt[Et];if(rt.location>=0){let xt=st[Et];if(xt===void 0&&(Et==="instanceMatrix"&&W.instanceMatrix&&(xt=W.instanceMatrix),Et==="instanceColor"&&W.instanceColor&&(xt=W.instanceColor)),xt!==void 0){let gt=xt.normalized,qt=xt.itemSize,re=t.get(xt);if(re===void 0)continue;let dt=re.buffer,Gt=re.type,Xt=re.bytesPerElement,te=Gt===i.INT||Gt===i.UNSIGNED_INT||xt.gpuType===qa;if(xt.isInterleavedBufferAttribute){let Ht=xt.data,ce=Ht.isInterleavedBuffer===!0?Ht.stride:Ht.itemSize,Ke=xt.offset;if(Ht.isInstancedInterleavedBuffer||Ht.isInstancedBufferAttribute){for(let Kt=0;Kt<rt.locationSize;Kt++)h(rt.location+Kt,Ht.meshPerAttribute);W.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=Ht.meshPerAttribute*Ht.count)}else for(let Kt=0;Kt<rt.locationSize;Kt++)f(rt.location+Kt);i.bindBuffer(i.ARRAY_BUFFER,dt);for(let Kt=0;Kt<rt.locationSize;Kt++)L(rt.location+Kt,qt/rt.locationSize,Gt,gt,ce*Xt,(Ke+qt/rt.locationSize*Kt)*Xt,te)}else{if(xt.isInstancedBufferAttribute){for(let Ht=0;Ht<rt.locationSize;Ht++)h(rt.location+Ht,xt.meshPerAttribute);W.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Ht=0;Ht<rt.locationSize;Ht++)f(rt.location+Ht);i.bindBuffer(i.ARRAY_BUFFER,dt);for(let Ht=0;Ht<rt.locationSize;Ht++)L(rt.location+Ht,qt/rt.locationSize,Gt,gt,qt*Xt,qt/rt.locationSize*Ht*Xt,te)}}else if($!==void 0){let gt=$[Et];if(gt!==void 0)switch(gt.length){case 2:i.vertexAttrib2fv(rt.location,gt);break;case 3:i.vertexAttrib3fv(rt.location,gt);break;case 4:i.vertexAttrib4fv(rt.location,gt);break;default:i.vertexAttrib1fv(rt.location,gt)}}}}b()}function I(){V();for(let W in n){let X=n[W];for(let et in X){let F=X[et];for(let st in F){let nt=F[st];for(let $ in nt)u(nt[$].object),delete nt[$];delete F[st]}}delete n[W]}}function T(W){if(n[W.id]===void 0)return;let X=n[W.id];for(let et in X){let F=X[et];for(let st in F){let nt=F[st];for(let $ in nt)u(nt[$].object),delete nt[$];delete F[st]}}delete n[W.id]}function _(W){for(let X in n){let et=n[X];for(let F in et){let st=et[F];if(st[W.id]===void 0)continue;let nt=st[W.id];for(let $ in nt)u(nt[$].object),delete nt[$];delete st[W.id]}}}function E(W){for(let X in n){let et=n[X],F=W.isInstancedMesh===!0?W.id:0,st=et[F];if(st!==void 0){for(let nt in st){let $=st[nt];for(let Et in $)u($[Et].object),delete $[Et];delete st[nt]}delete et[F],Object.keys(et).length===0&&delete n[X]}}}function V(){U(),a=!0,r!==s&&(r=s,l(r.object))}function U(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:V,resetDefaultState:U,dispose:I,releaseStatesOfGeometry:T,releaseStatesOfObject:E,releaseStatesOfProgram:_,initAttributes:S,enableAttribute:f,disableUnusedAttributes:b}}function Ip(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),e.update(l,n,u))}function o(c,l,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let d=0;for(let p=0;p<u;p++)d+=l[p];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Pp(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(_){return!(_!==ai&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let E=_===ri&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Nn&&_!==si&&!E&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(ne("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let x=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&x===!1;e.reversedDepthBuffer===!0&&x===!1&&ne("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&x===!0&&ne("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),v=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),S=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),h=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),L=i.getParameter(i.MAX_VARYING_VECTORS),w=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),I=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:x,maxTextures:p,maxVertexTextures:v,maxTextureSize:S,maxCubemapSize:f,maxAttributes:h,maxVertexUniforms:b,maxVaryings:L,maxFragmentUniforms:w,maxSamples:I,samples:T}}function Lp(i){let t=this,e=null,n=0,s=!1,r=!1,a=new ei,o=new oe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(x,d){let p=x.length!==0||d||n!==0||s;return s=d,n=x.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(x,d){e=u(x,d,0)},this.setState=function(x,d,p){let v=x.clippingPlanes,S=x.clipIntersection,f=x.clipShadows,h=i.get(x);if(!s||v===null||v.length===0||r&&!f)r?u(null):l();else{let b=r?0:n,L=b*4,w=h.clippingState||null;c.value=w,w=u(v,d,L,p);for(let I=0;I!==L;++I)w[I]=e[I];h.clippingState=w,this.numIntersection=S?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(x,d,p,v){let S=x!==null?x.length:0,f=null;if(S!==0){if(f=c.value,v!==!0||f===null){let h=p+S*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(f===null||f.length<h)&&(f=new Float32Array(h));for(let L=0,w=p;L!==S;++L,w+=4)a.copy(x[L]).applyMatrix4(b,o),a.normal.toArray(f,w),f[w+3]=a.constant}c.value=f,c.needsUpdate=!0}return t.numPlanes=S,t.numIntersection=0,f}}var wr=class extends On{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new nr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new xn(5,5,5),r=new Zn({name:"CubemapFromEquirect",uniforms:Qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:An,blending:Zi});r.uniforms.tEquirect.value=e;let a=new jt(s,r),o=e.minFilter;return e.minFilter===Ei&&(e.minFilter=Tn),new ws(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Rh=256,Np=3,Dp=20,Kh=256,Qh=16,Up=3,Fp=new J,Op=new le,Po=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new ws(1,10,null),this._boxMesh=new jt(new xn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Fp}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);let x=c.autoClear,d=c.autoClearColor,p=c.autoClearDepth,v=c.autoClearStencil,S=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,S===null&&(t.background=c.getClearColor(Op));let f=new ws(n,s,u);return f.position.copy(o),f.update(c,t),c.autoClear=x,c.autoClearColor=d,c.autoClearDepth=p,c.autoClearStencil=v,t.background=S,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ph(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ih(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Rh,bh(t))}_fromTexture(t,e){t.mapping===$i||t.mapping===Cs?this._setSize(t.image.length===0?Rh:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Ch(t,!1,!1),n=Math.log2(t)-Np;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Ch(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===$i||t.mapping===Cs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ph()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ih()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Bp(),this._integrationMaterial=kp());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Qh);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Up)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(Kh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=zp());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}};function Ch(i,t,e){return new wr(i,{minFilter:Ei,generateMipmaps:t,type:ri,colorSpace:Xs,depthBuffer:e})}function Ar(i,t,e){return new Zn({name:i,uniforms:t,vertexShader:ve.cube_vert,fragmentShader:e,side:An,blending:Zi,depthTest:!1,depthWrite:!1})}function Bp(){return Ar("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Kh}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function kp(){return Ar("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Qh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function zp(){return Ar("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Dp}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Ih(){return Ar("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Ph(){return Ar("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Gp(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,p=!1){return d==null?null:p?a(d):r(d)}function r(d){if(d&&d.isTexture){let p=d.mapping;if(p===Va||p===Wa)if(t.has(d)){let v=t.get(d).texture;return o(v,d.mapping)}else{let v=d.image;if(v&&v.height>0){let S=new wr(v.height);return S.fromEquirectangularTexture(i,d),t.set(d,S),d.addEventListener("dispose",l),o(S.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let p=d.mapping,v=p===Va||p===Wa,S=p===$i||p===Cs;if(v||S){let f=e.get(d),h=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==h)return n===null&&(n=new Po(i)),f=v?n.fromEquirectangular(d,f):n.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),f.texture;if(f!==void 0)return f.texture;{let b=d.image;return v&&b&&b.height>0||S&&b&&c(b)?(n===null&&(n=new Po(i)),f=v?n.fromEquirectangular(d):n.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),d.addEventListener("dispose",u),f.texture):null}}}return d}function o(d,p){return p===Va?d.mapping=$i:p===Wa&&(d.mapping=Cs),d}function c(d){let p=0,v=6;for(let S=0;S<v;S++)d[S]!==void 0&&p++;return p===v}function l(d){let p=d.target;p.removeEventListener("dispose",l);let v=t.get(p);v!==void 0&&(t.delete(p),v.dispose())}function u(d){let p=d.target;p.removeEventListener("dispose",u);let v=e.get(p);v!==void 0&&(e.delete(p),v.dispose())}function x(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:x}}function Hp(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Vs("WebGLRenderer: "+n+" extension not supported."),s}}}function Vp(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(v=>delete s[v]);function o(v){c(v.target)}function c(v){v.index!==null&&t.remove(v.index);for(let f in v.attributes)t.remove(v.attributes[f]);v.removeEventListener("dispose",o),delete s[v.id],a.unregister(v);let S=r.get(v);S&&(t.remove(S),r.delete(v)),n.releaseStatesOfGeometry(v),v.isInstancedBufferGeometry===!0&&delete v._maxInstanceCount,e.memory.geometries--}function l(v,S){return s[S.id]!==void 0||(S.addEventListener("dispose",o),s[S.id]=new WeakRef(S),a.register(S,S.id,S),e.memory.geometries++),S}function u(v){let S=v.attributes;for(let f in S)t.update(S[f],i.ARRAY_BUFFER)}function x(v){let S=v.index,f=v.attributes.position,h=0;if(f===void 0)return;let b=S!==null?S.array.length:f.array.length/3-1,L=f.count>=65535?js:Qs,w=new L(Math.ceil(b/3)*6,1),I=w.array;if(S!==null){let _=S.array;h=S.version;for(let E=0,V=0;E<b;E+=3){let U=_[E+0],W=_[E+1],X=_[E+2];I[V++]=U,I[V++]=W,I[V++]=W,I[V++]=X,I[V++]=X,I[V++]=U}}else{h=f.version;for(let _=0,E=0;_<b;_+=3){let V=_+0,U=_+1,W=_+2;I[E++]=V,I[E++]=U,I[E++]=U,I[E++]=W,I[E++]=W,I[E++]=V}}w.version=h;let T=r.get(v);T&&t.remove(T),r.set(v,w)}function d(v){let S=r.get(v);if(S){let f=v.index;f!==null&&S.version<f.version&&x(v)}else x(v);return r.get(v)}function p(){for(let v in s){let S=s[v].deref();S!==void 0&&c(S)}}return{get:l,update:u,getWireframeAttribute:d,dispose:p}}function Wp(i,t,e){let n;function s(x){n=x}let r,a;function o(x){r=x.type,a=x.bytesPerElement}function c(x,d){i.drawElements(n,d,r,x*a),e.update(d,n,1)}function l(x,d,p){p!==0&&(i.drawElementsInstanced(n,d,r,x*a,p),e.update(d,n,p))}function u(x,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,x,0,p);let S=0;for(let f=0;f<p;f++)S+=d[f];e.update(S,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Xp(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:ae("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function qp(i,t,e){let n=new WeakMap,s=new Ze;function r(a,o,c){let l=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,x=u!==void 0?u.length:0,d=n.get(o);if(d===void 0||d.count!==x){let V=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",V)};d!==void 0&&d.texture.dispose();let p=o.morphAttributes.position!==void 0,v=o.morphAttributes.normal!==void 0,S=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],h=o.morphAttributes.normal||[],b=o.morphAttributes.color||[],L=0;p===!0&&(L=1),v===!0&&(L=2),S===!0&&(L=3);let w=o.attributes.position.count*L,I=1;w>t.maxTextureSize&&(I=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);let T=new Float32Array(w*I*4*x),_=new Zs(T,w,I,x);_.type=si,_.needsUpdate=!0;let E=L*4;for(let U=0;U<x;U++){let W=f[U],X=h[U],et=b[U],F=w*I*4*U;for(let st=0;st<W.count;st++){let nt=st*E;p===!0&&(s.fromBufferAttribute(W,st),T[F+nt+0]=s.x,T[F+nt+1]=s.y,T[F+nt+2]=s.z,T[F+nt+3]=0),v===!0&&(s.fromBufferAttribute(X,st),T[F+nt+4]=s.x,T[F+nt+5]=s.y,T[F+nt+6]=s.z,T[F+nt+7]=0),S===!0&&(s.fromBufferAttribute(et,st),T[F+nt+8]=s.x,T[F+nt+9]=s.y,T[F+nt+10]=s.z,T[F+nt+11]=et.itemSize===4?s.w:1)}}d={count:x,texture:_,size:new Te(w,I)},n.set(o,d),o.addEventListener("dispose",V)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let p=0;for(let S=0;S<l.length;S++)p+=l[S];let v=o.morphTargetsRelative?1:1-p;c.getUniforms().setValue(i,"morphTargetBaseInfluence",v),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Yp(i,t,e,n,s){let r=new WeakMap;function a(l){let u=s.render.frame,x=l.geometry,d=t.get(l,x);if(r.get(d)!==u&&(t.update(d),r.set(d,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let p=l.skeleton;r.get(p)!==u&&(p.update(),r.set(p,u))}return d}function o(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var Zp={[Ml]:"LINEAR_TONE_MAPPING",[Sl]:"REINHARD_TONE_MAPPING",[bl]:"CINEON_TONE_MAPPING",[pr]:"ACES_FILMIC_TONE_MAPPING",[Tl]:"AGX_TONE_MAPPING",[wl]:"NEUTRAL_TONE_MAPPING",[El]:"CUSTOM_TONE_MAPPING"};function Jp(i,t,e,n,s,r){let a=new On(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,u=new _n;u.setAttribute("position",new ze([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new ze([0,2,0,0,2,0],2));let x=new Ta({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new jt(u,x),p=new dr(-1,1,1,-1,0,1),v=null,S=null,f=!1,h,b=null,L=[],w=!1;this.setSize=function(I,T){a.setSize(I,T),o!==null&&o.setSize(I,T),c!==null&&c.setSize(I,T);for(let _=0;_<L.length;_++){let E=L[_];E.setSize&&E.setSize(I,T)}},this.setEffects=function(I){L=I,w=L.length>0&&L[0].isRenderPass===!0;let T=a.width,_=a.height;L.length>0&&o===null&&(o=new On(T,_,{type:ri,depthBuffer:!1,stencilBuffer:!1}),c=new On(T,_,{type:ri,depthBuffer:!1,stencilBuffer:!1}));let E=s===!0&&L.some(V=>V.needsDepthTexture===!0);E!==(a.depthTexture!==null)&&(E===!0&&l===null&&(l=new bi(T,_),r===!0&&(l.format=Ti,l.type=Ki)),a.dispose(),a.depthTexture=E?l:null,a.resolveDepthBuffer=E,a.storeMultisampledDepthBuffer=E);for(let V=0;V<L.length;V++){let U=L[V];U.setSize&&U.setSize(T,_),E&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(l)}},this.begin=function(I,T){if(f||I.toneMapping===di&&L.length===0)return!1;if(b=T,T!==null){let _=T.width,E=T.height;(a.width!==_||a.height!==E)&&this.setSize(_,E)}return w===!1&&I.setRenderTarget(a),h=I.toneMapping,I.toneMapping=di,!0},this.hasRenderPass=function(){return w},this.end=function(I,T){I.toneMapping=h,f=!0;let _=a,E=o;for(let V=0;V<L.length;V++){let U=L[V];U.enabled!==!1&&(U.render(I,E,_,T),U.needsSwap!==!1&&(_=E,E=E===o?c:o))}if(v!==I.outputColorSpace||S!==I.toneMapping){v=I.outputColorSpace,S=I.toneMapping,x.defines={},we.getTransfer(v)===Ne&&(x.defines.SRGB_TRANSFER="");let V=Zp[S];V&&(x.defines[V]=""),x.needsUpdate=!0}x.uniforms.tDiffuse.value=_.texture,I.setRenderTarget(b),I.render(d,p),b=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),u.dispose(),x.dispose()}}var jh=new wn,tu=new bi(1,1),eu=new sr(1),nu=new Zs,iu=new xa,su=new nr,Lh=[],Nh=[],Dh=new Float32Array(16),Uh=new Float32Array(9),Fh=new Float32Array(4);function Ls(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Lh[s];if(r===void 0&&(r=new Float32Array(s),Lh[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function rn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function an(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function No(i,t){let e=Nh[t];e===void 0&&(e=new Int32Array(t),Nh[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function $p(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Kp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2fv(this.addr,t),an(e,t)}}function Qp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(rn(e,t))return;i.uniform3fv(this.addr,t),an(e,t)}}function jp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4fv(this.addr,t),an(e,t)}}function tm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),an(e,t)}else{if(rn(e,n))return;Fh.set(n),i.uniformMatrix2fv(this.addr,!1,Fh),an(e,n)}}function em(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),an(e,t)}else{if(rn(e,n))return;Uh.set(n),i.uniformMatrix3fv(this.addr,!1,Uh),an(e,n)}}function nm(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(rn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),an(e,t)}else{if(rn(e,n))return;Dh.set(n),i.uniformMatrix4fv(this.addr,!1,Dh),an(e,n)}}function im(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function sm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2iv(this.addr,t),an(e,t)}}function rm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(rn(e,t))return;i.uniform3iv(this.addr,t),an(e,t)}}function am(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4iv(this.addr,t),an(e,t)}}function om(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function lm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(rn(e,t))return;i.uniform2uiv(this.addr,t),an(e,t)}}function cm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(rn(e,t))return;i.uniform3uiv(this.addr,t),an(e,t)}}function hm(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(rn(e,t))return;i.uniform4uiv(this.addr,t),an(e,t)}}function Do(i){return i.version===0&&(i.compareFunction=Ol,i.needsUpdate=!0),i}function um(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Do(tu):r=jh,e.setTexture2D(t||r,s)}function dm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||iu,s)}function fm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Do(eu):r=su,e.setTextureCube(t||r,s)}function pm(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||nu,s)}function mm(i){switch(i){case 5126:return $p;case 35664:return Kp;case 35665:return Qp;case 35666:return jp;case 35674:return tm;case 35675:return em;case 35676:return nm;case 5124:case 35670:return im;case 35667:case 35671:return sm;case 35668:case 35672:return rm;case 35669:case 35673:return am;case 5125:return om;case 36294:return lm;case 36295:return cm;case 36296:return hm;case 35678:case 36198:case 36298:case 36306:case 35682:return um;case 35679:case 36299:case 36307:return dm;case 35680:case 36300:case 36308:case 36293:return fm;case 36289:case 36303:case 36311:case 36292:return pm}}function gm(i,t){i.uniform1fv(this.addr,t)}function _m(i,t){let e=Ls(t,this.size,2);i.uniform2fv(this.addr,e)}function xm(i,t){let e=Ls(t,this.size,3);i.uniform3fv(this.addr,e)}function vm(i,t){let e=Ls(t,this.size,4);i.uniform4fv(this.addr,e)}function ym(i,t){let e=Ls(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Mm(i,t){let e=Ls(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Sm(i,t){let e=Ls(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function bm(i,t){i.uniform1iv(this.addr,t)}function Em(i,t){i.uniform2iv(this.addr,t)}function Tm(i,t){i.uniform3iv(this.addr,t)}function wm(i,t){i.uniform4iv(this.addr,t)}function Am(i,t){i.uniform1uiv(this.addr,t)}function Rm(i,t){i.uniform2uiv(this.addr,t)}function Cm(i,t){i.uniform3uiv(this.addr,t)}function Im(i,t){i.uniform4uiv(this.addr,t)}function Pm(i,t,e){let n=this.cache,s=t.length,r=No(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),an(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Do(tu):a=jh;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Lm(i,t,e){let n=this.cache,s=t.length,r=No(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),an(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||iu,r[a])}function Nm(i,t,e){let n=this.cache,s=t.length,r=No(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),an(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Do(eu):a=su;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Dm(i,t,e){let n=this.cache,s=t.length,r=No(e,s);rn(n,r)||(i.uniform1iv(this.addr,r),an(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||nu,r[a])}function Um(i){switch(i){case 5126:return gm;case 35664:return _m;case 35665:return xm;case 35666:return vm;case 35674:return ym;case 35675:return Mm;case 35676:return Sm;case 5124:case 35670:return bm;case 35667:case 35671:return Em;case 35668:case 35672:return Tm;case 35669:case 35673:return wm;case 5125:return Am;case 36294:return Rm;case 36295:return Cm;case 36296:return Im;case 35678:case 36198:case 36298:case 36306:case 35682:return Pm;case 35679:case 36299:case 36307:return Lm;case 35680:case 36300:case 36308:case 36293:return Nm;case 36289:case 36303:case 36311:case 36292:return Dm}}var Ql=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=mm(e.type)}},jl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Um(e.type)}},tc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},$l=/(\w+)(\])?(\[|\.)?/g;function Oh(i,t){i.seq.push(t),i.map[t.id]=t}function Fm(i,t,e){let n=i.name,s=n.length;for($l.lastIndex=0;;){let r=$l.exec(n),a=$l.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Oh(e,l===void 0?new Ql(o,i,t):new jl(o,i,t));break}else{let x=e.map[o];x===void 0&&(x=new tc(o),Oh(e,x)),e=x}}}var Ps=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);Fm(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Bh(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Om=37297,Bm=0;function km(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var kh=new oe;function zm(i){we._getMatrix(kh,we.workingColorSpace,i);let t=`mat3( ${kh.elements.map(e=>e.toFixed(4))} )`;switch(we.getTransfer(i)){case qs:return[t,"LinearTransferOETF"];case Ne:return[t,"sRGBTransferOETF"];default:return ne("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function zh(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+km(i.getShaderSource(t),o)}else return r}function Gm(i,t){let e=zm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Hm={[Ml]:"Linear",[Sl]:"Reinhard",[bl]:"Cineon",[pr]:"ACESFilmic",[Tl]:"AgX",[wl]:"Neutral",[El]:"Custom"};function Vm(i,t){let e=Hm[t];return e===void 0?(ne("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Io=new J;function Wm(){we.getLuminanceCoefficients(Io);let i=Io.x.toFixed(4),t=Io.y.toFixed(4),e=Io.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Tr).join(`
`)}function qm(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Ym(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Tr(i){return i!==""}function Gh(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Hh(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Zm=/^[ \t]*#include +<([\w\d./]+)>/gm;function ec(i){return i.replace(Zm,Jm)}function Jm(i,t){let e=ve[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return ec(e)}var $m=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Vh(i){return i.replace($m,Km)}function Km(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Wh(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Qm={[fr]:"SHADOWMAP_TYPE_PCF",[As]:"SHADOWMAP_TYPE_VSM"};function jm(i){return Qm[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var t0={[Cs]:"ENVMAP_MODE_REFRACTION"};function e0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":t0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var n0={[Ha]:"ENVMAP_BLENDING_MULTIPLY",[oh]:"ENVMAP_BLENDING_MIX",[lh]:"ENVMAP_BLENDING_ADD"};function i0(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":n0[i.combine]||"ENVMAP_BLENDING_NONE"}function s0(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=jm(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=e0(e),x=i0(e),d=Xm(e),p=qm(r),v=s.createProgram(),S,f,h=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(S=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Tr).join(`
`),S.length>0&&(S+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Tr).join(`
`),f.length>0&&(f+=`
`)):(S=[Wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Tr).join(`
`),f=[Wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+x:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==di?"#define TONE_MAPPING":"",e.toneMapping!==di?ve.tonemapping_pars_fragment:"",e.toneMapping!==di?Vm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ve.colorspace_pars_fragment,Gm("linearToOutputTexel",e.outputColorSpace),Wm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Tr).join(`
`)),a=ec(a),a=Gh(a,e),a=Hh(a,e),o=ec(o),o=Gh(o,e),o=Hh(o,e),a=Vh(a),o=Vh(o),e.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,S=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,f=["#define varying in",e.glslVersion===Bl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Bl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let b=h+S+a,L=h+f+o,w=Bh(s,s.VERTEX_SHADER,b),I=Bh(s,s.FRAGMENT_SHADER,L);s.attachShader(v,w),s.attachShader(v,I),e.index0AttributeName!==void 0?s.bindAttribLocation(v,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function T(U){if(i.debug.checkShaderErrors){let W=s.getProgramInfoLog(v)||"",X=s.getShaderInfoLog(w)||"",et=s.getShaderInfoLog(I)||"",F=W.trim(),st=X.trim(),nt=et.trim(),$=!0,Et=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if($=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,v,w,I);else{let rt=zh(s,w,"vertex"),xt=zh(s,I,"fragment");ae("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+U.name+`
Material Type: `+U.type+`

Program Info Log: `+F+`
`+rt+`
`+xt)}else F!==""?ne("WebGLProgram: Program Info Log:",F):(st===""||nt==="")&&(Et=!1);Et&&(U.diagnostics={runnable:$,programLog:F,vertexShader:{log:st,prefix:S},fragmentShader:{log:nt,prefix:f}})}s.deleteShader(w),s.deleteShader(I),_=new Ps(s,v),E=Ym(s,v)}let _;this.getUniforms=function(){return _===void 0&&T(this),_};let E;this.getAttributes=function(){return E===void 0&&T(this),E};let V=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return V===!1&&(V=s.getProgramParameter(v,Om)),V},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Bm++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=w,this.fragmentShader=I,this}var r0=0,nc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new ic(t),e.set(t,n)),n}},ic=class{constructor(t){this.id=r0++,this.code=t,this.usedTimes=0}};function a0(i){return i===Gi||i===yr||i===Mr}function o0(i,t,e,n,s,r){let a=new Js,o=new nc,c=new Set,l=[],u=new Map,x=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(_){return c.add(_),_===0?"uv":`uv${_}`}function v(_,E,V,U,W,X){let et=U.fog,F=W.geometry,st=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?U.environment:null,nt=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,$=t.get(_.envMap||st,nt),Et=d[_.type],rt=n.precision;_.precision!==null&&(rt=n.getMaxPrecision(_.precision),rt!==_.precision&&ne("WebGLProgram.getParameters:",_.precision,"not supported, using",rt,"instead."));let xt=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,gt=xt!==void 0?xt.length:0,qt=0;F.morphAttributes.position!==void 0&&(qt=1),F.morphAttributes.normal!==void 0&&(qt=2),F.morphAttributes.color!==void 0&&(qt=3);let re,dt,Gt,Xt;if(Et){let zt=pi[Et];re=zt.vertexShader,dt=zt.fragmentShader}else{re=_.vertexShader,dt=_.fragmentShader;let zt=o.getVertexShaderStage(_),Le=o.getFragmentShaderStage(_);o.update(_,zt,Le),Gt=zt.id,Xt=Le.id}let te=i.getRenderTarget(),Ht=i.state.buffers.depth.getReversed(),ce=W.isInstancedMesh===!0,Ke=W.isBatchedMesh===!0,Kt=!!_.map,Ae=!!_.matcap,de=!!$,be=de&&$.isPMREMTexture===!0,Ue=!!_.aoMap,Je=!!_.lightMap,on=!!_.bumpMap&&_.wireframe===!1,Ge=!!_.normalMap,kn=!!_.displacementMap,We=!!_.emissiveMap,tn=!!_.metalnessMap,yn=!!_.roughnessMap,nn=_.anisotropy>0,H=_.clearcoat>0,Ee=_.diffuseRoughness>0,Fe=_.dispersion>0,Oe=_.retroreflectivity>0,Ft=_.iridescence>0,qe=_.sheen>0,Qt=_.transmission>0,ie=nn&&!!_.anisotropyMap,R=H&&!!_.clearcoatMap,y=H&&!!_.clearcoatNormalMap,Z=H&&!!_.clearcoatRoughnessMap,vt=Ee&&!!_.diffuseRoughnessMap,pt=Ft&&!!_.iridescenceMap,Ct=Ft&&!!_.iridescenceThicknessMap,Pt=qe&&!!_.sheenColorMap,lt=qe&&!!_.sheenRoughnessMap,ht=!!_.specularMap,Nt=!!_.specularColorMap,D=!!_.specularIntensityMap,ft=Qt&&!!_.transmissionMap,ot=Qt&&!!_.thicknessMap,Dt=!!_.gradientMap,It=!!_.alphaMap,Lt=_.alphaTest>0,$t=!!_.alphaHash,me=!!_.extensions,At=di;_.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(At=i.toneMapping);let Yt=be?$.isCompressedCubeTexture?$.image[0].mipmaps:$.mipmaps:null,fe={shaderID:Et,shaderType:_.type,shaderName:_.name,vertexShader:re,fragmentShader:dt,defines:_.defines,customVertexShaderID:Gt,customFragmentShaderID:Xt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:rt,batching:Ke,batchingColor:Ke&&W._colorsTexture!==null,instancing:ce,instancingColor:ce&&W.instanceColor!==null,instancingMorph:ce&&W.morphTexture!==null,outputColorSpace:te===null?i.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:we.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Kt,matcap:Ae,envMap:de,envMapMode:de&&$.mapping,envMapPMREM:be,envMapMaxLod:be?Yt.length-1:null,envMapSize:be?Yt[0].width:null,aoMap:Ue,lightMap:Je,bumpMap:on,normalMap:Ge,displacementMap:kn,emissiveMap:We,normalMapObjectSpace:Ge&&_.normalMapType===uh,normalMapTangentSpace:Ge&&_.normalMapType===Sr,packedNormalMap:Ge&&_.normalMapType===Sr&&a0(_.normalMap.format),metalnessMap:tn,roughnessMap:yn,anisotropy:nn,anisotropyMap:ie,clearcoat:H,clearcoatMap:R,clearcoatNormalMap:y,clearcoatRoughnessMap:Z,diffuseRoughness:Ee,diffuseRoughnessMap:vt,dispersion:Fe,retroreflection:Oe,iridescence:Ft,iridescenceMap:pt,iridescenceThicknessMap:Ct,sheen:qe,sheenColorMap:Pt,sheenRoughnessMap:lt,specularMap:ht,specularColorMap:Nt,specularIntensityMap:D,transmission:Qt,transmissionMap:ft,thicknessMap:ot,gradientMap:Dt,opaque:_.transparent===!1&&_.blending===Rs&&_.alphaToCoverage===!1,alphaMap:It,alphaTest:Lt,alphaHash:$t,combine:_.combine,mapUv:Kt&&p(_.map.channel),aoMapUv:Ue&&p(_.aoMap.channel),lightMapUv:Je&&p(_.lightMap.channel),bumpMapUv:on&&p(_.bumpMap.channel),normalMapUv:Ge&&p(_.normalMap.channel),displacementMapUv:kn&&p(_.displacementMap.channel),emissiveMapUv:We&&p(_.emissiveMap.channel),metalnessMapUv:tn&&p(_.metalnessMap.channel),roughnessMapUv:yn&&p(_.roughnessMap.channel),anisotropyMapUv:ie&&p(_.anisotropyMap.channel),clearcoatMapUv:R&&p(_.clearcoatMap.channel),clearcoatNormalMapUv:y&&p(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Z&&p(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:vt&&p(_.diffuseRoughnessMap.channel),iridescenceMapUv:pt&&p(_.iridescenceMap.channel),iridescenceThicknessMapUv:Ct&&p(_.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&p(_.sheenColorMap.channel),sheenRoughnessMapUv:lt&&p(_.sheenRoughnessMap.channel),specularMapUv:ht&&p(_.specularMap.channel),specularColorMapUv:Nt&&p(_.specularColorMap.channel),specularIntensityMapUv:D&&p(_.specularIntensityMap.channel),transmissionMapUv:ft&&p(_.transmissionMap.channel),thicknessMapUv:ot&&p(_.thicknessMap.channel),alphaMapUv:It&&p(_.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(Ge||nn),vertexNormals:!!F.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:W.isPoints===!0&&!!F.attributes.uv&&(Kt||It),fog:!!et,useFog:_.fog===!0,fogExp2:!!et&&et.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||F.attributes.normal===void 0&&Ge===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:x,reversedDepthBuffer:Ht,skinning:W.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:gt,morphTextureStride:qt,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbes:E.numLightProbes,numLightProbeGrids:X.filter(zt=>zt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&V.length>0,shadowMapType:i.shadowMap.type,toneMapping:At,decodeVideoTexture:Kt&&_.map.isVideoTexture===!0&&we.getTransfer(_.map.colorSpace)===Ne,decodeVideoTextureEmissive:We&&_.emissiveMap.isVideoTexture===!0&&we.getTransfer(_.emissiveMap.colorSpace)===Ne,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ln,flipSided:_.side===An,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:me&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(me&&_.extensions.multiDraw===!0||Ke)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return fe.vertexUv1s=c.has(1),fe.vertexUv2s=c.has(2),fe.vertexUv3s=c.has(3),c.clear(),fe}function S(_){let E=[];if(_.shaderID?E.push(_.shaderID):(E.push(_.customVertexShaderID),E.push(_.customFragmentShaderID)),_.defines!==void 0)for(let V in _.defines)E.push(V),E.push(_.defines[V]);return _.isRawShaderMaterial===!1&&(f(E,_),h(E,_),E.push(i.outputColorSpace)),E.push(_.customProgramCacheKey),E.join()}function f(_,E){_.push(E.precision),_.push(E.outputColorSpace),_.push(E.envMapMode),_.push(E.envMapPMREM),_.push(E.envMapMaxLod),_.push(E.envMapSize),_.push(E.mapUv),_.push(E.alphaMapUv),_.push(E.lightMapUv),_.push(E.aoMapUv),_.push(E.bumpMapUv),_.push(E.normalMapUv),_.push(E.displacementMapUv),_.push(E.emissiveMapUv),_.push(E.metalnessMapUv),_.push(E.roughnessMapUv),_.push(E.anisotropyMapUv),_.push(E.clearcoatMapUv),_.push(E.clearcoatNormalMapUv),_.push(E.clearcoatRoughnessMapUv),_.push(E.diffuseRoughnessMapUv),_.push(E.iridescenceMapUv),_.push(E.iridescenceThicknessMapUv),_.push(E.sheenColorMapUv),_.push(E.sheenRoughnessMapUv),_.push(E.specularMapUv),_.push(E.specularColorMapUv),_.push(E.specularIntensityMapUv),_.push(E.transmissionMapUv),_.push(E.thicknessMapUv),_.push(E.combine),_.push(E.fogExp2),_.push(E.sizeAttenuation),_.push(E.morphTargetsCount),_.push(E.numSunLights),_.push(E.numDirLights),_.push(E.numPointLights),_.push(E.numSpotLights),_.push(E.numSpotLightMaps),_.push(E.numHemiLights),_.push(E.numRectAreaLights),_.push(E.numSunLightShadows),_.push(E.numDirLightShadows),_.push(E.numPointLightShadows),_.push(E.numSpotLightShadows),_.push(E.numSpotLightShadowsWithMaps),_.push(E.numLightProbes),_.push(E.numLightProbeGrids),_.push(E.shadowMapType),_.push(E.toneMapping),_.push(E.numClippingPlanes),_.push(E.numClipIntersection),_.push(E.depthPacking)}function h(_,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.diffuseRoughness&&a.enable(25),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function b(_){let E=d[_.type],V;if(E){let U=pi[E];V=Th.clone(U.uniforms)}else V=_.uniforms;return V}function L(_,E){let V=u.get(E);return V!==void 0?++V.usedTimes:(V=new s0(i,E,_,s),l.push(V),u.set(E,V)),V}function w(_){if(--_.usedTimes===0){let E=l.indexOf(_);l[E]=l[l.length-1],l.pop(),u.delete(_.cacheKey),_.destroy()}}function I(_){o.remove(_)}function T(){o.dispose()}return{getParameters:v,getProgramCacheKey:S,getUniforms:b,acquireProgram:L,releaseProgram:w,releaseShaderCache:I,programs:l,dispose:T}}function l0(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function c0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Xh(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function qh(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d){let p=0;return d.isInstancedMesh&&(p+=2),d.isSkinnedMesh&&(p+=1),p}function o(d,p,v,S,f,h){let b=i[t];return b===void 0?(b={id:d.id,object:d,geometry:p,material:v,materialVariant:a(d),groupOrder:S,renderOrder:d.renderOrder,z:f,group:h},i[t]=b):(b.id=d.id,b.object=d,b.geometry=p,b.material=v,b.materialVariant=a(d),b.groupOrder=S,b.renderOrder=d.renderOrder,b.z=f,b.group=h),t++,b}function c(d,p,v,S,f,h,b){b.reversedDepth===!0&&(f=-f);let L=o(d,p,v,S,f,h);v.transmission>0?n.push(L):v.transparent===!0?s.push(L):e.push(L)}function l(d,p,v,S,f,h){let b=o(d,p,v,S,f,h);v.transmission>0?n.unshift(b):v.transparent===!0?s.unshift(b):e.unshift(b)}function u(d,p){e.length>1&&e.sort(d||c0),n.length>1&&n.sort(p||Xh),s.length>1&&s.sort(p||Xh)}function x(){for(let d=t,p=i.length;d<p;d++){let v=i[d];if(v.id===null)break;v.id=null,v.object=null,v.geometry=null,v.material=null,v.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:x,sort:u}}function h0(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new qh,i.set(n,[a])):s>=r.length?(a=new qh,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function u0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new J,color:new le};break;case"SpotLight":e={position:new J,direction:new J,color:new le,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new J,color:new le,distance:0,decay:0};break;case"HemisphereLight":e={direction:new J,skyColor:new le,groundColor:new le};break;case"RectAreaLight":e={color:new le,position:new J,halfWidth:new J,halfHeight:new J};break}return i[t.id]=e,e}}}function d0(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Te,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var f0=0;function p0(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function m0(i){let t=new u0,e=d0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new J);let s=new J,r=new Ve,a=new Ve;function o(l){let u=0,x=0,d=0;for(let X=0;X<9;X++)n.probe[X].set(0,0,0);let p=0,v=0,S=0,f=0,h=0,b=0,L=0,w=0,I=0,T=0,_=0,E=0,V=0,U=0;l.sort(p0);for(let X=0,et=l.length;X<et;X++){let F=l[X],st=F.color,nt=F.intensity,$=F.distance,Et=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===Gi?Et=F.shadow.map.texture:Et=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)u+=st.r*nt,x+=st.g*nt,d+=st.b*nt;else if(F.isLightProbe){for(let rt=0;rt<9;rt++)n.probe[rt].addScaledVector(F.sh.coefficients[rt],nt);U++}else if(F.isSunLight){let rt=t.get(F);if(rt.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let xt=F.shadow,gt=e.get(F);gt.shadowIntensity=xt.intensity,gt.shadowBias=xt.bias,gt.shadowNormalBias=xt.normalBias,gt.shadowRadius=xt.radius,gt.shadowMapSize.copy(xt.mapSize).multiply(xt.getFrameExtents()),n.sunShadow[v]=gt,n.sunShadowMap[v]=Et;let qt=xt.getViewportCount();for(let re=0;re<qt;re++)n.sunShadowMatrix[S+re]=xt.getMatrix(re),n.sunShadowCascade[S+re]=xt._cascadeData[re];S+=qt,v++}n.sun[p]=rt,p++}else if(F.isDirectionalLight){let rt=t.get(F);if(rt.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let xt=F.shadow,gt=e.get(F);gt.shadowIntensity=xt.intensity,gt.shadowBias=xt.bias,gt.shadowNormalBias=xt.normalBias,gt.shadowRadius=xt.radius,gt.shadowMapSize=xt.mapSize,n.directionalShadow[f]=gt,n.directionalShadowMap[f]=Et,n.directionalShadowMatrix[f]=F.shadow.matrix,I++}n.directional[f]=rt,f++}else if(F.isSpotLight){let rt=t.get(F);rt.position.setFromMatrixPosition(F.matrixWorld),rt.color.copy(st).multiplyScalar(nt),rt.distance=$,rt.coneCos=Math.cos(F.angle),rt.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),rt.decay=F.decay,n.spot[b]=rt;let xt=F.shadow;if(F.map&&(n.spotLightMap[E]=F.map,E++,xt.updateMatrices(F),F.castShadow&&V++),n.spotLightMatrix[b]=xt.matrix,F.castShadow){let gt=e.get(F);gt.shadowIntensity=xt.intensity,gt.shadowBias=xt.bias,gt.shadowNormalBias=xt.normalBias,gt.shadowRadius=xt.radius,gt.shadowMapSize=xt.mapSize,n.spotShadow[b]=gt,n.spotShadowMap[b]=Et,_++}b++}else if(F.isRectAreaLight){let rt=t.get(F);rt.color.copy(st).multiplyScalar(nt),rt.halfWidth.set(F.width*.5,0,0),rt.halfHeight.set(0,F.height*.5,0),n.rectArea[L]=rt,L++}else if(F.isPointLight){let rt=t.get(F);if(rt.color.copy(F.color).multiplyScalar(F.intensity),rt.distance=F.distance,rt.decay=F.decay,F.castShadow){let xt=F.shadow,gt=e.get(F);gt.shadowIntensity=xt.intensity,gt.shadowBias=xt.bias,gt.shadowNormalBias=xt.normalBias,gt.shadowRadius=xt.radius,gt.shadowMapSize=xt.mapSize,gt.shadowCameraNear=xt.camera.near,gt.shadowCameraFar=xt.camera.far,n.pointShadow[h]=gt,n.pointShadowMap[h]=Et,n.pointShadowMatrix[h]=F.shadow.matrix,T++}n.point[h]=rt,h++}else if(F.isHemisphereLight){let rt=t.get(F);rt.skyColor.copy(F.color).multiplyScalar(nt),rt.groundColor.copy(F.groundColor).multiplyScalar(nt),n.hemi[w]=rt,w++}}L>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Vt.LTC_FLOAT_1,n.rectAreaLTC2=Vt.LTC_FLOAT_2):(n.rectAreaLTC1=Vt.LTC_HALF_1,n.rectAreaLTC2=Vt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=x,n.ambient[2]=d;let W=n.hash;(W.sunLength!==p||W.directionalLength!==f||W.pointLength!==h||W.spotLength!==b||W.rectAreaLength!==L||W.hemiLength!==w||W.numSunShadows!==v||W.numDirectionalShadows!==I||W.numPointShadows!==T||W.numSpotShadows!==_||W.numSpotMaps!==E||W.numLightProbes!==U)&&(n.sun.length=p,n.directional.length=f,n.spot.length=b,n.rectArea.length=L,n.point.length=h,n.hemi.length=w,n.sunShadow.length=v,n.sunShadowMap.length=v,n.sunShadowMatrix.length=S,n.sunShadowCascade.length=S,n.directionalShadow.length=I,n.directionalShadowMap.length=I,n.directionalShadowMatrix.length=I,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+E-V,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=V,n.numLightProbes=U,W.sunLength=p,W.directionalLength=f,W.pointLength=h,W.spotLength=b,W.rectAreaLength=L,W.hemiLength=w,W.numSunShadows=v,W.numDirectionalShadows=I,W.numPointShadows=T,W.numSpotShadows=_,W.numSpotMaps=E,W.numLightProbes=U,n.version=f0++)}function c(l,u){let x=0,d=0,p=0,v=0,S=0,f=0,h=u.matrixWorldInverse;for(let b=0,L=l.length;b<L;b++){let w=l[b];if(w.isSunLight){let I=n.sun[x];I.direction.setFromMatrixPosition(w.matrixWorld),I.direction.transformDirection(h),x++}else if(w.isDirectionalLight){let I=n.directional[d];I.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(h),d++}else if(w.isSpotLight){let I=n.spot[v];I.position.setFromMatrixPosition(w.matrixWorld),I.position.applyMatrix4(h),I.direction.setFromMatrixPosition(w.matrixWorld),s.setFromMatrixPosition(w.target.matrixWorld),I.direction.sub(s),I.direction.transformDirection(h),v++}else if(w.isRectAreaLight){let I=n.rectArea[S];I.position.setFromMatrixPosition(w.matrixWorld),I.position.applyMatrix4(h),a.identity(),r.copy(w.matrixWorld),r.premultiply(h),a.extractRotation(r),I.halfWidth.set(w.width*.5,0,0),I.halfHeight.set(0,w.height*.5,0),I.halfWidth.applyMatrix4(a),I.halfHeight.applyMatrix4(a),S++}else if(w.isPointLight){let I=n.point[p];I.position.setFromMatrixPosition(w.matrixWorld),I.position.applyMatrix4(h),p++}else if(w.isHemisphereLight){let I=n.hemi[f];I.direction.setFromMatrixPosition(w.matrixWorld),I.direction.transformDirection(h),f++}}}return{setup:o,setupView:c,state:n}}function Yh(i){let t=new m0(i),e=[],n=[],s=[];function r(x){u.camera=x,e.length=0,n.length=0,s.length=0}function a(x){x.isLightProbeGrid?s.push(x):e.push(x)}function o(x){n.push(x)}function c(){t.setup(e),s.sort((x,d)=>x.priority-d.priority||x.id-d.id)}function l(x){t.setupView(e,x)}let u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function g0(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Yh(i),t.set(s,[o])):r>=a.length?(o=new Yh(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var _0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,x0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,v0=[new J(1,0,0),new J(-1,0,0),new J(0,1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1)],y0=[new J(0,-1,0),new J(0,-1,0),new J(0,0,1),new J(0,0,-1),new J(0,-1,0),new J(0,-1,0)],Zh=new Ve,Er=new J,Kl=new J;function M0(i,t,e){let n=new Fi,s=new Te,r=new Te,a=new Ze,o=new wa,c=new Aa,l={},u=e.maxTextureSize,x={[zi]:An,[An]:zi,[Ln]:Ln},d=new Zn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Te},radius:{value:4}},vertexShader:_0,fragmentShader:x0}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let v=new _n;v.setAttribute("position",new Xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new jt(v,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fr;let h=this.type;this.render=function(T,_,E){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||T.length===0)return;this.type===Ga&&(ne("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fr);let V=i.getRenderTarget(),U=i.getActiveCubeFace(),W=i.getActiveMipmapLevel(),X=i.state;X.setBlending(Zi),X.buffers.depth.getReversed()===!0?X.buffers.color.setClear(0,0,0,0):X.buffers.color.setClear(1,1,1,1),X.buffers.depth.setTest(!0),X.setScissorTest(!1);let et=h!==this.type;et&&_.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(st=>st.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,st=T.length;F<st;F++){let nt=T[F],$=nt.shadow;if($===void 0){ne("WebGLShadowMap:",nt,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);let Et=$.getFrameExtents();s.multiply(Et),r.copy($.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/Et.x),s.x=r.x*Et.x,$.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/Et.y),s.y=r.y*Et.y,$.mapSize.y=r.y));let rt=i.state.buffers.depth.getReversed();if($.camera._reversedDepth=rt,$.map===null||et===!0){if($.map!==null&&($.map.depthTexture!==null&&($.map.depthTexture.dispose(),$.map.depthTexture=null),$.map.dispose()),this.type===As){if(nt.isPointLight){ne("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}$.map=new On(s.x,s.y,{format:Gi,type:ri,minFilter:Tn,magFilter:Tn,generateMipmaps:!1}),$.map.texture.name=nt.name+".shadowMap",$.map.depthTexture=new bi(s.x,s.y,si),$.map.depthTexture.name=nt.name+".shadowMapDepth",$.map.depthTexture.format=Mi,$.map.depthTexture.compareFunction=null,$.map.depthTexture.minFilter=cn,$.map.depthTexture.magFilter=cn}else nt.isPointLight?($.map=new wr(s.x),$.map.depthTexture=new sr(s.x,ii)):($.map=new On(s.x,s.y),$.map.depthTexture=new bi(s.x,s.y,ii)),$.map.depthTexture.name=nt.name+".shadowMap",$.map.depthTexture.format=Mi,this.type===fr?($.map.depthTexture.compareFunction=rt?Fl:Ul,$.map.depthTexture.minFilter=Tn,$.map.depthTexture.magFilter=Tn):($.map.depthTexture.compareFunction=null,$.map.depthTexture.minFilter=cn,$.map.depthTexture.magFilter=cn);$.camera.updateProjectionMatrix()}$.map.isWebGLCubeRenderTarget!==!0&&($.map.width!==s.x||$.map.height!==s.y)&&$.map.setSize(s.x,s.y);let xt=$.map.isWebGLCubeRenderTarget?6:$.getViewportCount();nt.isPointLight!==!0&&$.updateMatrices(nt,E);let gt=($.camera.layers.mask&4294967294)!==0?$.camera.layers:E.layers;for(let qt=0;qt<xt;qt++){let re=$.getCamera(qt);if(nt.isPointLight){let dt=$.camera,Gt=$.matrix,Xt=nt.distance||dt.far;Xt!==dt.far&&(dt.far=Xt,dt.updateProjectionMatrix()),Er.setFromMatrixPosition(nt.matrixWorld),dt.position.copy(Er),Kl.copy(dt.position),Kl.add(v0[qt]),dt.up.copy(y0[qt]),dt.lookAt(Kl),dt.updateMatrixWorld(),Gt.makeTranslation(-Er.x,-Er.y,-Er.z),Zh.multiplyMatrices(dt.projectionMatrix,dt.matrixWorldInverse),$._frustum.setFromProjectionMatrix(Zh,dt.coordinateSystem,dt.reversedDepth)}if($.map.isWebGLCubeRenderTarget)i.setRenderTarget($.map,qt),i.clear();else{qt===0&&(i.setRenderTarget($.map),i.clear());let dt=$.getViewport(qt);a.set(r.x*dt.x,r.y*dt.y,r.x*dt.z,r.y*dt.w),X.viewport(a)}n=$.getFrustum(qt),w(_,E,re,nt,gt,this.type)}$.isPointLightShadow!==!0&&this.type===As&&b($,E),$.needsUpdate=!1}h=this.type,f.needsUpdate=!1,i.setRenderTarget(V,U,W)};function b(T,_){let E=t.update(S);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null?T.mapPass=new On(s.x,s.y,{format:Gi,type:ri}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(_,null,E,d,S,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value.set(T.map.width,T.map.height),p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(_,null,E,p,S,null)}function L(T,_,E,V){let U=null,W=E.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(W!==void 0)U=W;else if(U=E.isPointLight===!0?c:o,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let X=U.uuid,et=_.uuid,F=l[X];F===void 0&&(F={},l[X]=F);let st=F[et];st===void 0&&(st=U.clone(),F[et]=st,_.addEventListener("dispose",I)),U=st}if(U.visible=_.visible,U.wireframe=_.wireframe,V===As?U.side=_.shadowSide!==null?_.shadowSide:_.side:U.side=_.shadowSide!==null?_.shadowSide:x[_.side],U.alphaMap=_.alphaMap,U.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,U.map=_.map,U.clipShadows=_.clipShadows,U.clippingPlanes=_.clippingPlanes,U.clipIntersection=_.clipIntersection,U.displacementMap=_.displacementMap,U.displacementScale=_.displacementScale,U.displacementBias=_.displacementBias,U.wireframeLinewidth=_.wireframeLinewidth,U.linewidth=_.linewidth,E.isPointLight===!0&&U.isMeshDistanceMaterial===!0){let X=i.properties.get(U);X.light=E}return U}function w(T,_,E,V,U,W){if(T.visible===!1)return;if(T.layers.test(U)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&W===As)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,T.matrixWorld);let F=t.update(T),st=T.material;if(Array.isArray(st)){let nt=F.groups;for(let $=0,Et=nt.length;$<Et;$++){let rt=nt[$],xt=st[rt.materialIndex];if(xt&&xt.visible){let gt=L(T,xt,V,W);T.onBeforeShadow(i,T,_,E,F,gt,rt),i.renderBufferDirect(E,null,F,gt,T,rt),T.onAfterShadow(i,T,_,E,F,gt,rt)}}}else if(st.visible){let nt=L(T,st,V,W);T.onBeforeShadow(i,T,_,E,F,nt,null),i.renderBufferDirect(E,null,F,nt,T,null),T.onAfterShadow(i,T,_,E,F,nt,null)}}let et=T.children;for(let F=0,st=et.length;F<st;F++)w(et[F],_,E,V,U,W)}function I(T){T.target.removeEventListener("dispose",I);for(let E in l){let V=l[E],U=T.target.uuid;U in V&&(V[U].dispose(),delete V[U])}}}function S0(i,t){function e(){let D=!1,ft=new Ze,ot=null,Dt=new Ze(0,0,0,0);return{setMask:function(It){ot!==It&&!D&&(i.colorMask(It,It,It,It),ot=It)},setLocked:function(It){D=It},setClear:function(It,Lt,$t,me,At){At===!0&&(It*=me,Lt*=me,$t*=me),ft.set(It,Lt,$t,me),Dt.equals(ft)===!1&&(i.clearColor(It,Lt,$t,me),Dt.copy(ft))},reset:function(){D=!1,ot=null,Dt.set(-1,0,0,0)}}}function n(){let D=!1,ft=!1,ot=null,Dt=null,It=null;return{setReversed:function(Lt){if(ft!==Lt){let $t=t.get("EXT_clip_control");Lt?$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.ZERO_TO_ONE_EXT):$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.NEGATIVE_ONE_TO_ONE_EXT),ft=Lt;let me=It;It=null,this.setClear(me)}},getReversed:function(){return ft},setTest:function(Lt){Lt?Ht(i.DEPTH_TEST):ce(i.DEPTH_TEST)},setMask:function(Lt){ot!==Lt&&!D&&(i.depthMask(Lt),ot=Lt)},setFunc:function(Lt){if(ft&&(Lt=Sh[Lt]),Dt!==Lt){switch(Lt){case aa:i.depthFunc(i.NEVER);break;case oa:i.depthFunc(i.ALWAYS);break;case la:i.depthFunc(i.LESS);break;case ms:i.depthFunc(i.LEQUAL);break;case ca:i.depthFunc(i.EQUAL);break;case ha:i.depthFunc(i.GEQUAL);break;case ua:i.depthFunc(i.GREATER);break;case da:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Dt=Lt}},setLocked:function(Lt){D=Lt},setClear:function(Lt){It!==Lt&&(It=Lt,ft&&(Lt=1-Lt),i.clearDepth(Lt))},reset:function(){D=!1,ot=null,Dt=null,It=null,ft=!1}}}function s(){let D=!1,ft=null,ot=null,Dt=null,It=null,Lt=null,$t=null,me=null,At=null;return{setTest:function(Yt){D||(Yt?Ht(i.STENCIL_TEST):ce(i.STENCIL_TEST))},setMask:function(Yt){ft!==Yt&&!D&&(i.stencilMask(Yt),ft=Yt)},setFunc:function(Yt,fe,zt){(ot!==Yt||Dt!==fe||It!==zt)&&(i.stencilFunc(Yt,fe,zt),ot=Yt,Dt=fe,It=zt)},setOp:function(Yt,fe,zt){(Lt!==Yt||$t!==fe||me!==zt)&&(i.stencilOp(Yt,fe,zt),Lt=Yt,$t=fe,me=zt)},setLocked:function(Yt){D=Yt},setClear:function(Yt){At!==Yt&&(i.clearStencil(Yt),At=Yt)},reset:function(){D=!1,ft=null,ot=null,Dt=null,It=null,Lt=null,$t=null,me=null,At=null}}}let r=new e,a=new n,o=new s,c={},l=new WeakMap,u={},x={},d={},p=new WeakMap,v=[],S=null,f=!1,h=null,b=null,L=null,w=null,I=null,T=null,_=null,E=new le(0,0,0),V=0,U=!1,W=null,X=null,et=null,F=null,st=null,nt=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),$=!1,Et=0,rt=i.getParameter(i.VERSION);rt.indexOf("WebGL")!==-1?(Et=parseFloat(/^WebGL (\d)/.exec(rt)[1]),$=Et>=1):rt.indexOf("OpenGL ES")!==-1&&(Et=parseFloat(/^OpenGL ES (\d)/.exec(rt)[1]),$=Et>=2);let xt=null,gt={},qt=i.getParameter(i.SCISSOR_BOX),re=i.getParameter(i.VIEWPORT),dt=new Ze().fromArray(qt),Gt=new Ze().fromArray(re);function Xt(D,ft,ot,Dt){let It=new Uint8Array(4),Lt=i.createTexture();i.bindTexture(D,Lt),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let $t=0;$t<ot;$t++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(ft,0,i.RGBA,1,1,Dt,0,i.RGBA,i.UNSIGNED_BYTE,It):i.texImage2D(ft+$t,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,It);return Lt}let te={};te[i.TEXTURE_2D]=Xt(i.TEXTURE_2D,i.TEXTURE_2D,1),te[i.TEXTURE_CUBE_MAP]=Xt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),te[i.TEXTURE_2D_ARRAY]=Xt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),te[i.TEXTURE_3D]=Xt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Ht(i.DEPTH_TEST),a.setFunc(ms),on(!1),Ge(ml),Ht(i.CULL_FACE),Ue(Zi);function Ht(D){u[D]!==!0&&(i.enable(D),u[D]=!0)}function ce(D){u[D]!==!1&&(i.disable(D),u[D]=!1)}function Ke(D,ft){return d[D]!==ft?(i.bindFramebuffer(D,ft),d[D]=ft,D===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=ft),D===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=ft),!0):!1}function Kt(D,ft){let ot=v,Dt=!1;if(D){ot=p.get(ft),ot===void 0&&(ot=[],p.set(ft,ot));let It=D.textures;if(ot.length!==It.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let Lt=0,$t=It.length;Lt<$t;Lt++)ot[Lt]=i.COLOR_ATTACHMENT0+Lt;ot.length=It.length,Dt=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,Dt=!0);Dt&&i.drawBuffers(ot)}function Ae(D){return S!==D?(i.useProgram(D),S=D,!0):!1}let de={[Ji]:i.FUNC_ADD,[Wc]:i.FUNC_SUBTRACT,[Xc]:i.FUNC_REVERSE_SUBTRACT};de[qc]=i.MIN,de[Yc]=i.MAX;let be={[Zc]:i.ZERO,[Jc]:i.ONE,[$c]:i.SRC_COLOR,[vl]:i.SRC_ALPHA,[nh]:i.SRC_ALPHA_SATURATE,[th]:i.DST_COLOR,[Qc]:i.DST_ALPHA,[Kc]:i.ONE_MINUS_SRC_COLOR,[yl]:i.ONE_MINUS_SRC_ALPHA,[eh]:i.ONE_MINUS_DST_COLOR,[jc]:i.ONE_MINUS_DST_ALPHA,[ih]:i.CONSTANT_COLOR,[sh]:i.ONE_MINUS_CONSTANT_COLOR,[rh]:i.CONSTANT_ALPHA,[ah]:i.ONE_MINUS_CONSTANT_ALPHA};function Ue(D,ft,ot,Dt,It,Lt,$t,me,At,Yt){if(D===Zi){f===!0&&(ce(i.BLEND),f=!1);return}if(f===!1&&(Ht(i.BLEND),f=!0),D!==Vc){if(D!==h||Yt!==U){if((b!==Ji||I!==Ji)&&(i.blendEquation(i.FUNC_ADD),b=Ji,I=Ji),Yt)switch(D){case Rs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case gl:i.blendFunc(i.ONE,i.ONE);break;case _l:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case xl:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ae("WebGLState: Invalid blending: ",D);break}else switch(D){case Rs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case gl:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case _l:ae("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case xl:ae("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ae("WebGLState: Invalid blending: ",D);break}L=null,w=null,T=null,_=null,E.set(0,0,0),V=0,h=D,U=Yt}return}It=It||ft,Lt=Lt||ot,$t=$t||Dt,(ft!==b||It!==I)&&(i.blendEquationSeparate(de[ft],de[It]),b=ft,I=It),(ot!==L||Dt!==w||Lt!==T||$t!==_)&&(i.blendFuncSeparate(be[ot],be[Dt],be[Lt],be[$t]),L=ot,w=Dt,T=Lt,_=$t),(me.equals(E)===!1||At!==V)&&(i.blendColor(me.r,me.g,me.b,At),E.copy(me),V=At),h=D,U=!1}function Je(D,ft){D.side===Ln?ce(i.CULL_FACE):Ht(i.CULL_FACE);let ot=D.side===An;ft&&(ot=!ot),on(ot),D.blending===Rs&&D.transparent===!1?Ue(Zi):Ue(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let Dt=D.stencilWrite;o.setTest(Dt),Dt&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),We(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?Ht(i.SAMPLE_ALPHA_TO_COVERAGE):ce(i.SAMPLE_ALPHA_TO_COVERAGE)}function on(D){W!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),W=D)}function Ge(D){D!==Gc?(Ht(i.CULL_FACE),D!==X&&(D===ml?i.cullFace(i.BACK):D===Hc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ce(i.CULL_FACE),X=D}function kn(D){D!==et&&($&&i.lineWidth(D),et=D)}function We(D,ft,ot){D?(Ht(i.POLYGON_OFFSET_FILL),(F!==ft||st!==ot)&&(F=ft,st=ot,a.getReversed()&&(ft=-ft,ot=-ot),i.polygonOffset(ft,ot))):ce(i.POLYGON_OFFSET_FILL)}function tn(D){D?Ht(i.SCISSOR_TEST):ce(i.SCISSOR_TEST)}function yn(D){D===void 0&&(D=i.TEXTURE0+nt-1),xt!==D&&(i.activeTexture(D),xt=D)}function nn(D,ft,ot){ot===void 0&&(xt===null?ot=i.TEXTURE0+nt-1:ot=xt);let Dt=gt[ot];Dt===void 0&&(Dt={type:void 0,texture:void 0},gt[ot]=Dt),(Dt.type!==D||Dt.texture!==ft)&&(xt!==ot&&(i.activeTexture(ot),xt=ot),i.bindTexture(D,ft||te[D]),Dt.type=D,Dt.texture=ft)}function H(){let D=gt[xt];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Ee(){try{i.compressedTexImage2D(...arguments)}catch(D){ae("WebGLState:",D)}}function Fe(){try{i.compressedTexImage3D(...arguments)}catch(D){ae("WebGLState:",D)}}function Oe(){try{i.texSubImage2D(...arguments)}catch(D){ae("WebGLState:",D)}}function Ft(){try{i.texSubImage3D(...arguments)}catch(D){ae("WebGLState:",D)}}function qe(){try{i.compressedTexSubImage2D(...arguments)}catch(D){ae("WebGLState:",D)}}function Qt(){try{i.compressedTexSubImage3D(...arguments)}catch(D){ae("WebGLState:",D)}}function ie(){try{i.texStorage2D(...arguments)}catch(D){ae("WebGLState:",D)}}function R(){try{i.texStorage3D(...arguments)}catch(D){ae("WebGLState:",D)}}function y(){try{i.texImage2D(...arguments)}catch(D){ae("WebGLState:",D)}}function Z(){try{i.texImage3D(...arguments)}catch(D){ae("WebGLState:",D)}}function vt(D){return x[D]!==void 0?x[D]:i.getParameter(D)}function pt(D,ft){x[D]!==ft&&(i.pixelStorei(D,ft),x[D]=ft)}function Ct(D){dt.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),dt.copy(D))}function Pt(D){Gt.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Gt.copy(D))}function lt(D,ft){let ot=l.get(ft);ot===void 0&&(ot=new WeakMap,l.set(ft,ot));let Dt=ot.get(D);Dt===void 0&&(Dt=i.getUniformBlockIndex(ft,D.name),i.uniformBlockBinding(ft,Dt,Dt),ot.set(D,Dt))}function ht(D,ft,ot){let It=l.get(ft).get(D);c[It]!==ot&&(i.bindBufferBase(i.UNIFORM_BUFFER,It,ot),c[It]=ot)}function Nt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},x={},xt=null,gt={},d={},c={},p=new WeakMap,v=[],S=null,f=!1,h=null,b=null,L=null,w=null,I=null,T=null,_=null,E=new le(0,0,0),V=0,U=!1,W=null,X=null,et=null,F=null,st=null,dt.set(0,0,i.canvas.width,i.canvas.height),Gt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Ht,disable:ce,bindFramebuffer:Ke,drawBuffers:Kt,useProgram:Ae,setBlending:Ue,setMaterial:Je,setFlipSided:on,setCullFace:Ge,setLineWidth:kn,setPolygonOffset:We,setScissorTest:tn,activeTexture:yn,bindTexture:nn,unbindTexture:H,compressedTexImage2D:Ee,compressedTexImage3D:Fe,texImage2D:y,texImage3D:Z,pixelStorei:pt,getParameter:vt,updateUBOMapping:lt,uniformBlockBinding:ht,texStorage2D:ie,texStorage3D:R,texSubImage2D:Oe,texSubImage3D:Ft,compressedTexSubImage2D:qe,compressedTexSubImage3D:Qt,scissor:Ct,viewport:Pt,reset:Nt}}function b0(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Te,u=new WeakMap,x=new Set,d,p=new WeakMap,v=new Set,S=new FinalizationRegistry(R=>v.delete(R)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(R,y){return f?new OffscreenCanvas(R,y):Ys("canvas")}function b(R,y,Z){let vt=1,pt=ie(R);if((pt.width>Z||pt.height>Z)&&(vt=Z/Math.max(pt.width,pt.height)),vt<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let Ct=Math.floor(vt*pt.width),Pt=Math.floor(vt*pt.height);d===void 0&&(d=h(Ct,Pt));let lt=y?h(Ct,Pt):d;return lt.width=Ct,lt.height=Pt,lt.getContext("2d").drawImage(R,0,0,Ct,Pt),ne("WebGLRenderer: Texture has been resized from ("+pt.width+"x"+pt.height+") to ("+Ct+"x"+Pt+")."),lt}else return"data"in R&&ne("WebGLRenderer: Image in DataTexture is too big ("+pt.width+"x"+pt.height+")."),R;return R}function L(R){return R.generateMipmaps}function w(R){i.generateMipmap(R)}function I(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(R,y,Z,vt,pt,Ct=!1){if(R!==null){if(i[R]!==void 0)return i[R];ne("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Pt;vt&&(Pt=t.get("EXT_texture_norm16"),Pt||ne("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let lt=y;if(y===i.RED&&(Z===i.FLOAT&&(lt=i.R32F),Z===i.HALF_FLOAT&&(lt=i.R16F),Z===i.UNSIGNED_BYTE&&(lt=i.R8),Z===i.UNSIGNED_SHORT&&Pt&&(lt=Pt.R16_EXT),Z===i.SHORT&&Pt&&(lt=Pt.R16_SNORM_EXT)),y===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(lt=i.R8UI),Z===i.UNSIGNED_SHORT&&(lt=i.R16UI),Z===i.UNSIGNED_INT&&(lt=i.R32UI),Z===i.BYTE&&(lt=i.R8I),Z===i.SHORT&&(lt=i.R16I),Z===i.INT&&(lt=i.R32I)),y===i.RG&&(Z===i.FLOAT&&(lt=i.RG32F),Z===i.HALF_FLOAT&&(lt=i.RG16F),Z===i.UNSIGNED_BYTE&&(lt=i.RG8),Z===i.UNSIGNED_SHORT&&Pt&&(lt=Pt.RG16_EXT),Z===i.SHORT&&Pt&&(lt=Pt.RG16_SNORM_EXT)),y===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(lt=i.RG8UI),Z===i.UNSIGNED_SHORT&&(lt=i.RG16UI),Z===i.UNSIGNED_INT&&(lt=i.RG32UI),Z===i.BYTE&&(lt=i.RG8I),Z===i.SHORT&&(lt=i.RG16I),Z===i.INT&&(lt=i.RG32I)),y===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(lt=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(lt=i.RGB16UI),Z===i.UNSIGNED_INT&&(lt=i.RGB32UI),Z===i.BYTE&&(lt=i.RGB8I),Z===i.SHORT&&(lt=i.RGB16I),Z===i.INT&&(lt=i.RGB32I)),y===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(lt=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(lt=i.RGBA16UI),Z===i.UNSIGNED_INT&&(lt=i.RGBA32UI),Z===i.BYTE&&(lt=i.RGBA8I),Z===i.SHORT&&(lt=i.RGBA16I),Z===i.INT&&(lt=i.RGBA32I)),y===i.RGB&&(Z===i.UNSIGNED_SHORT&&Pt&&(lt=Pt.RGB16_EXT),Z===i.SHORT&&Pt&&(lt=Pt.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(lt=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(lt=i.R11F_G11F_B10F)),y===i.RGBA){let ht=Ct?qs:we.getTransfer(pt);Z===i.FLOAT&&(lt=i.RGBA32F),Z===i.HALF_FLOAT&&(lt=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(lt=ht===Ne?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&Pt&&(lt=Pt.RGBA16_EXT),Z===i.SHORT&&Pt&&(lt=Pt.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(lt=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(lt=i.RGB5_A1)}return(lt===i.R16F||lt===i.R32F||lt===i.RG16F||lt===i.RG32F||lt===i.RGBA16F||lt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),lt}function _(R,y){let Z;return R?y===null||y===ii||y===Ki?Z=i.DEPTH24_STENCIL8:y===si?Z=i.DEPTH32F_STENCIL8:y===Is&&(Z=i.DEPTH24_STENCIL8,ne("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===ii||y===Ki?Z=i.DEPTH_COMPONENT24:y===si?Z=i.DEPTH_COMPONENT32F:y===Is&&(Z=i.DEPTH_COMPONENT16),Z}function E(R,y){return L(R)===!0||R.isFramebufferTexture&&R.minFilter!==cn&&R.minFilter!==Tn?Math.log2(Math.max(y.width,y.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?y.mipmaps.length:1}function V(R){let y=new WeakRef(R);n.get(R).__ref=y,v.add(y),S.register(R,y,y)}function U(R){let y=n.get(R).__ref;y!==void 0&&(v.delete(y),S.unregister(y))}function W(R){et(R.target)}function X(R){F(R.target)}function et(R){R.removeEventListener("dispose",W),U(R),nt(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&x.delete(R)}function F(R){R.removeEventListener("dispose",X),U(R),Et(R)}function st(){for(let R of v){let y=R.deref();y!==void 0&&(y.isRenderTarget===!0?F(y):et(y))}v.clear(),x.clear()}function nt(R){let y=n.get(R);if(y.__webglInit===void 0)return;let Z=R.source,vt=p.get(Z);if(vt){let pt=vt[y.__cacheKey];pt.usedTimes--,pt.usedTimes===0&&$(R),Object.keys(vt).length===0&&p.delete(Z)}n.remove(R)}function $(R){let y=n.get(R);i.deleteTexture(y.__webglTexture);let Z=R.source,vt=p.get(Z);delete vt[y.__cacheKey],a.memory.textures--}function Et(R){let y=n.get(R);y.__depthDisposeCallback&&y.__depthDisposeCallback();let Z=R.depthTexture;if(Z&&Z.renderTarget===R&&et(Z),R.isWebGLCubeRenderTarget)for(let pt=0;pt<6;pt++){if(Array.isArray(y.__webglFramebuffer[pt]))for(let Ct=0;Ct<y.__webglFramebuffer[pt].length;Ct++)i.deleteFramebuffer(y.__webglFramebuffer[pt][Ct]);else i.deleteFramebuffer(y.__webglFramebuffer[pt]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[pt])}else{if(Array.isArray(y.__webglFramebuffer))for(let pt=0;pt<y.__webglFramebuffer.length;pt++)i.deleteFramebuffer(y.__webglFramebuffer[pt]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let pt=0;pt<y.__webglColorRenderbuffer.length;pt++)y.__webglColorRenderbuffer[pt]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[pt]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let vt=R.textures;for(let pt=0,Ct=vt.length;pt<Ct;pt++){let Pt=n.get(vt[pt]);Pt.__webglTexture&&(i.deleteTexture(Pt.__webglTexture),a.memory.textures--),n.remove(vt[pt])}n.remove(R)}let rt=0;function xt(){rt=0}function gt(){return rt}function qt(R){rt=R}function re(){let R=rt;return R>=s.maxTextures&&ne("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),rt+=1,R}function dt(R){let y=[];return y.push(R.wrapS),y.push(R.wrapT),y.push(R.wrapR||0),y.push(R.magFilter),y.push(R.minFilter),y.push(R.anisotropy),y.push(R.internalFormat),y.push(R.format),y.push(R.type),y.push(R.generateMipmaps),y.push(R.mipmapsAutoUpdate),y.push(R.premultiplyAlpha),y.push(R.flipY),y.push(R.unpackAlignment),y.push(R.colorSpace),y.join()}function Gt(R,y){let Z=n.get(R);if(R.isVideoTexture&&qe(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&Z.__version!==R.version){let vt=R.image;if(vt===null)ne("WebGLRenderer: Texture marked for update but no image data found.");else if(vt.complete===!1)ne("WebGLRenderer: Texture marked for update but image is incomplete");else{Je(Z,R,y);return}}else R.isExternalTexture&&(Z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+y)}function Xt(R,y){let Z=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Z.__version!==R.version){Je(Z,R,y);return}else R.isExternalTexture&&(Z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+y)}function te(R,y){let Z=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Z.__version!==R.version){Je(Z,R,y);return}e.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+y)}function Ht(R,y){let Z=n.get(R);if(R.version>0&&Z.__version!==R.version){on(Z,R,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+y)}let ce={[gs]:i.REPEAT,[li]:i.CLAMP_TO_EDGE,[fa]:i.MIRRORED_REPEAT},Ke={[cn]:i.NEAREST,[ch]:i.NEAREST_MIPMAP_NEAREST,[mr]:i.NEAREST_MIPMAP_LINEAR,[Tn]:i.LINEAR,[Xa]:i.LINEAR_MIPMAP_NEAREST,[Ei]:i.LINEAR_MIPMAP_LINEAR},Kt={[fh]:i.NEVER,[Ol]:i.ALWAYS,[ph]:i.LESS,[Ul]:i.LEQUAL,[mh]:i.EQUAL,[Fl]:i.GEQUAL,[gh]:i.GREATER,[_h]:i.NOTEQUAL};function Ae(R,y){if(y.type===si&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===Tn||y.magFilter===Xa||y.magFilter===mr||y.magFilter===Ei||y.minFilter===Tn||y.minFilter===Xa||y.minFilter===mr||y.minFilter===Ei)&&ne("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ce[y.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ce[y.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ce[y.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,Ke[y.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,Ke[y.minFilter]),y.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Kt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===cn||y.minFilter!==mr&&y.minFilter!==Ei||y.type===si&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let Z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(R,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function de(R,y){let Z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,y.addEventListener("dispose",W),V(y));let vt=y.source,pt=p.get(vt);pt===void 0&&(pt={},p.set(vt,pt));let Ct=dt(y);if(Ct!==R.__cacheKey){pt[Ct]===void 0&&(pt[Ct]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),pt[Ct].usedTimes++;let Pt=pt[R.__cacheKey];Pt!==void 0&&(pt[R.__cacheKey].usedTimes--,Pt.usedTimes===0&&$(y)),R.__cacheKey=Ct,R.__webglTexture=pt[Ct].texture}return Z}function be(R,y,Z){return Math.floor(Math.floor(R/Z)/y)}function Ue(R,y,Z,vt){let Ct=R.updateRanges;if(Ct.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,y.width,y.height,Z,vt,y.data);else{Ct.sort((D,ft)=>D.start-ft.start);let Pt=0;for(let D=1;D<Ct.length;D++){let ft=Ct[Pt],ot=Ct[D],Dt=ft.start+ft.count,It=be(ot.start,y.width,4),Lt=be(ft.start,y.width,4);ot.start<=Dt+1&&It===Lt&&be(ot.start+ot.count-1,y.width,4)===It?ft.count=Math.max(ft.count,ot.start+ot.count-ft.start):(++Pt,Ct[Pt]=ot)}Ct.length=Pt+1;let lt=e.getParameter(i.UNPACK_ROW_LENGTH),ht=e.getParameter(i.UNPACK_SKIP_PIXELS),Nt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,y.width);for(let D=0,ft=Ct.length;D<ft;D++){let ot=Ct[D],Dt=Math.floor(ot.start/4),It=Math.ceil(ot.count/4),Lt=Dt%y.width,$t=Math.floor(Dt/y.width),me=It,At=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Lt),e.pixelStorei(i.UNPACK_SKIP_ROWS,$t),e.texSubImage2D(i.TEXTURE_2D,0,Lt,$t,me,At,Z,vt,y.data)}R.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,lt),e.pixelStorei(i.UNPACK_SKIP_PIXELS,ht),e.pixelStorei(i.UNPACK_SKIP_ROWS,Nt)}}function Je(R,y,Z){let vt=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(vt=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(vt=i.TEXTURE_3D);let pt=de(R,y),Ct=y.source;e.bindTexture(vt,R.__webglTexture,i.TEXTURE0+Z);let Pt=n.get(Ct);if(Ct.version!==Pt.__version||pt===!0){if(e.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&y.image instanceof ImageBitmap)===!1){let At=we.getPrimaries(we.workingColorSpace),Yt=y.colorSpace===wi?null:we.getPrimaries(y.colorSpace),fe=y.colorSpace===wi||At===Yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,fe)}e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment);let ht=b(y.image,!1,s.maxTextureSize);ht=Qt(y,ht);let Nt=r.convert(y.format,y.colorSpace),D=r.convert(y.type),ft=T(y.internalFormat,Nt,D,y.normalized,y.colorSpace,y.isVideoTexture);Ae(vt,y);let ot,Dt=y.mipmaps,It=y.isVideoTexture!==!0,Lt=Pt.__version===void 0||pt===!0,$t=Ct.dataReady,me=E(y,ht);if(y.isDepthTexture)ft=_(y.format===Ti,y.type),Lt&&(It?e.texStorage2D(i.TEXTURE_2D,1,ft,ht.width,ht.height):e.texImage2D(i.TEXTURE_2D,0,ft,ht.width,ht.height,0,Nt,D,null));else if(y.isDataTexture)if(Dt.length>0){It&&Lt&&e.texStorage2D(i.TEXTURE_2D,me,ft,Dt[0].width,Dt[0].height);for(let At=0,Yt=Dt.length;At<Yt;At++)ot=Dt[At],It?$t&&e.texSubImage2D(i.TEXTURE_2D,At,0,0,ot.width,ot.height,Nt,D,ot.data):e.texImage2D(i.TEXTURE_2D,At,ft,ot.width,ot.height,0,Nt,D,ot.data);y.generateMipmaps=!1}else It?(Lt&&e.texStorage2D(i.TEXTURE_2D,me,ft,ht.width,ht.height),$t&&Ue(y,ht,Nt,D)):e.texImage2D(i.TEXTURE_2D,0,ft,ht.width,ht.height,0,Nt,D,ht.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){It&&Lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,me,ft,Dt[0].width,Dt[0].height,ht.depth);for(let At=0,Yt=Dt.length;At<Yt;At++)if(ot=Dt[At],y.format!==ai)if(Nt!==null)if(It){if($t)if(y.layerUpdates.size>0){let fe=Wl(ot.width,ot.height,y.format,y.type);for(let zt of y.layerUpdates){let Le=ot.data.subarray(zt*fe/ot.data.BYTES_PER_ELEMENT,(zt+1)*fe/ot.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,At,0,0,zt,ot.width,ot.height,1,Nt,Le)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,At,0,0,0,ot.width,ot.height,ht.depth,Nt,ot.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,At,ft,ot.width,ot.height,ht.depth,0,ot.data,0,0);else ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else It?$t&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,At,0,0,0,ot.width,ot.height,ht.depth,Nt,D,ot.data):e.texImage3D(i.TEXTURE_2D_ARRAY,At,ft,ot.width,ot.height,ht.depth,0,Nt,D,ot.data);y.layerUpdates.size>0&&y.clearLayerUpdates()}else{It&&Lt&&e.texStorage2D(i.TEXTURE_2D,me,ft,Dt[0].width,Dt[0].height);for(let At=0,Yt=Dt.length;At<Yt;At++)ot=Dt[At],y.format!==ai?Nt!==null?It?$t&&e.compressedTexSubImage2D(i.TEXTURE_2D,At,0,0,ot.width,ot.height,Nt,ot.data):e.compressedTexImage2D(i.TEXTURE_2D,At,ft,ot.width,ot.height,0,ot.data):ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):It?$t&&e.texSubImage2D(i.TEXTURE_2D,At,0,0,ot.width,ot.height,Nt,D,ot.data):e.texImage2D(i.TEXTURE_2D,At,ft,ot.width,ot.height,0,Nt,D,ot.data)}else if(y.isDataArrayTexture)if(It){if(Lt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,me,ft,ht.width,ht.height,ht.depth),$t)if(y.layerUpdates.size>0){let At=Wl(ht.width,ht.height,y.format,y.type);for(let Yt of y.layerUpdates){let fe=ht.data.subarray(Yt*At/ht.data.BYTES_PER_ELEMENT,(Yt+1)*At/ht.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Yt,ht.width,ht.height,1,Nt,D,fe)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ht.width,ht.height,ht.depth,Nt,D,ht.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,ft,ht.width,ht.height,ht.depth,0,Nt,D,ht.data);else if(y.isData3DTexture)It?(Lt&&e.texStorage3D(i.TEXTURE_3D,me,ft,ht.width,ht.height,ht.depth),$t&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ht.width,ht.height,ht.depth,Nt,D,ht.data)):e.texImage3D(i.TEXTURE_3D,0,ft,ht.width,ht.height,ht.depth,0,Nt,D,ht.data);else if(y.isFramebufferTexture){if(Lt)if(It)e.texStorage2D(i.TEXTURE_2D,me,ft,ht.width,ht.height);else{let At=ht.width,Yt=ht.height;for(let fe=0;fe<me;fe++)e.texImage2D(i.TEXTURE_2D,fe,ft,At,Yt,0,Nt,D,null),At>>=1,Yt>>=1}}else if(y.isHTMLTexture){if("texElementImage2D"in i){let At=i.canvas;if(At.hasAttribute("layoutsubtree")||At.setAttribute("layoutsubtree","true"),ht.parentNode!==At){At.appendChild(ht),x.add(y),At.onpaint=Yt=>{let fe=Yt.changedElements;for(let zt of x)fe.includes(zt.image)&&(zt.needsUpdate=!0)},At.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,ht);else{let fe=i.RGBA,zt=i.RGBA,Le=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,fe,zt,Le,ht)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Dt.length>0){if(It&&Lt){let At=ie(Dt[0]);e.texStorage2D(i.TEXTURE_2D,me,ft,At.width,At.height)}for(let At=0,Yt=Dt.length;At<Yt;At++)ot=Dt[At],It?$t&&e.texSubImage2D(i.TEXTURE_2D,At,0,0,Nt,D,ot):e.texImage2D(i.TEXTURE_2D,At,ft,Nt,D,ot);y.generateMipmaps=!1}else if(It){if(Lt){let At=ie(ht);e.texStorage2D(i.TEXTURE_2D,me,ft,At.width,At.height)}$t&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Nt,D,ht)}else e.texImage2D(i.TEXTURE_2D,0,ft,Nt,D,ht);L(y)&&y.mipmapsAutoUpdate===!0&&w(vt),Pt.__version=Ct.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function on(R,y,Z){if(y.image.length!==6)return;let vt=de(R,y),pt=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+Z);let Ct=n.get(pt);if(pt.version!==Ct.__version||vt===!0){e.activeTexture(i.TEXTURE0+Z);let Pt=we.getPrimaries(we.workingColorSpace),lt=y.colorSpace===wi?null:we.getPrimaries(y.colorSpace),ht=y.colorSpace===wi||Pt===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ht);let Nt=y.isCompressedTexture||y.image[0].isCompressedTexture,D=y.image[0]&&y.image[0].isDataTexture,ft=[];for(let zt=0;zt<6;zt++)!Nt&&!D?ft[zt]=b(y.image[zt],!0,s.maxCubemapSize):ft[zt]=D?y.image[zt].image:y.image[zt],ft[zt]=Qt(y,ft[zt]);let ot=ft[0],Dt=r.convert(y.format,y.colorSpace),It=r.convert(y.type),Lt=T(y.internalFormat,Dt,It,y.normalized,y.colorSpace),$t=y.isVideoTexture!==!0,me=Ct.__version===void 0||vt===!0,At=pt.dataReady,Yt=E(y,ot);Ae(i.TEXTURE_CUBE_MAP,y);let fe;if(y.isDepthTexture){if(Lt=_(y.format===Ti,y.type),me)if($t)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Lt,ot.width,ot.height);else for(let zt=0;zt<6;zt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Lt,ot.width,ot.height,0,Dt,It,null)}else if(Nt){$t&&me&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,Lt,ot.width,ot.height);for(let zt=0;zt<6;zt++){fe=ft[zt].mipmaps;for(let Le=0;Le<fe.length;Le++){let $e=fe[Le];y.format!==ai?Dt!==null?$t?At&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le,0,0,$e.width,$e.height,Dt,$e.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le,Lt,$e.width,$e.height,0,$e.data):ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):$t?At&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le,0,0,$e.width,$e.height,Dt,It,$e.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le,Lt,$e.width,$e.height,0,Dt,It,$e.data)}}}else{if(fe=y.mipmaps,$t&&me){fe.length>0&&Yt++;let zt=ie(ft[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,Lt,zt.width,zt.height)}for(let zt=0;zt<6;zt++)if(D){$t?At&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,0,0,ft[zt].width,ft[zt].height,Dt,It,ft[zt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Lt,ft[zt].width,ft[zt].height,0,Dt,It,ft[zt].data);for(let Le=0;Le<fe.length;Le++){let Dn=fe[Le].image[zt].image;$t?At&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le+1,0,0,Dn.width,Dn.height,Dt,It,Dn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le+1,Lt,Dn.width,Dn.height,0,Dt,It,Dn.data)}}else{$t?At&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,0,0,Dt,It,ft[zt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,0,Lt,Dt,It,ft[zt]);for(let Le=0;Le<fe.length;Le++){let $e=fe[Le];$t?At&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le+1,0,0,Dt,It,$e.image[zt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+zt,Le+1,Lt,Dt,It,$e.image[zt])}}}L(y)&&y.mipmapsAutoUpdate===!0&&w(i.TEXTURE_CUBE_MAP),Ct.__version=pt.version,y.onUpdate&&y.onUpdate(y)}R.__version=y.version}function Ge(R,y,Z,vt,pt,Ct){let Pt=r.convert(Z.format,Z.colorSpace),lt=r.convert(Z.type),ht=T(Z.internalFormat,Pt,lt,Z.normalized,Z.colorSpace),Nt=n.get(y),D=n.get(Z);if(D.__renderTarget=y,!Nt.__hasExternalTextures){let ft=Math.max(1,y.width>>Ct),ot=Math.max(1,y.height>>Ct);pt===i.TEXTURE_3D||pt===i.TEXTURE_2D_ARRAY?e.texImage3D(pt,Ct,ht,ft,ot,y.depth,0,Pt,lt,null):e.texImage2D(pt,Ct,ht,ft,ot,0,Pt,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),Ft(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,vt,pt,D.__webglTexture,0,Oe(y)):(pt===i.TEXTURE_2D||pt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&pt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,vt,pt,D.__webglTexture,Ct),e.bindFramebuffer(i.FRAMEBUFFER,null)}function kn(R,y,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,R),y.depthBuffer){let vt=y.depthTexture,pt=vt&&vt.isDepthTexture?vt.type:null,Ct=_(y.stencilBuffer,pt),Pt=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Ft(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Oe(y),Ct,y.width,y.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe(y),Ct,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Ct,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Pt,i.RENDERBUFFER,R)}else{let vt=y.textures;for(let pt=0;pt<vt.length;pt++){let Ct=vt[pt],Pt=r.convert(Ct.format,Ct.colorSpace),lt=r.convert(Ct.type),ht=T(Ct.internalFormat,Pt,lt,Ct.normalized,Ct.colorSpace);Ft(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Oe(y),ht,y.width,y.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,Oe(y),ht,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,ht,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function We(R,y,Z){let vt=y.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let pt=n.get(y.depthTexture);pt.__renderTarget=y;let Ct=vt?y.depthTexture.image[0]:y.depthTexture.image;(!pt.__webglTexture||Ct.width!==y.width||Ct.height!==y.height)&&(Ct.width=y.width,Ct.height=y.height,y.depthTexture.needsUpdate=!0),vt?Ht(y.depthTexture,0):Gt(y.depthTexture,0);let Pt=pt.__webglTexture,lt=Oe(y),ht=vt?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,Nt=y.depthTexture.format===Ti?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(y.depthTexture.format===Mi)Ft(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Nt,ht,Pt,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,Nt,ht,Pt,0);else if(y.depthTexture.format===Ti)Ft(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Nt,ht,Pt,0,lt):i.framebufferTexture2D(i.FRAMEBUFFER,Nt,ht,Pt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function tn(R){let y=n.get(R),Z=R.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==R.depthTexture){let vt=R.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),vt){let pt=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,vt.removeEventListener("dispose",pt)};vt.addEventListener("dispose",pt),y.__depthDisposeCallback=pt}y.__boundDepthTexture=vt}if(R.depthTexture&&!y.__autoAllocateDepthBuffer)if(Z)for(let vt=0;vt<6;vt++)We(y.__webglFramebuffer[vt],R,vt);else R.texture.mipmaps.length>0?We(y.__webglFramebuffer[0],R,0):We(y.__webglFramebuffer,R,0);else if(Z){y.__webglDepthbuffer=[];for(let vt=0;vt<6;vt++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[vt]),y.__webglDepthbuffer[vt]===void 0)y.__webglDepthbuffer[vt]=i.createRenderbuffer(),kn(y.__webglDepthbuffer[vt],R,!1);else{let pt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ct=y.__webglDepthbuffer[vt];i.bindRenderbuffer(i.RENDERBUFFER,Ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,Ct)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),kn(y.__webglDepthbuffer,R,!1);else{let pt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ct=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,pt,i.RENDERBUFFER,Ct)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function yn(R,y,Z){let vt=n.get(R);y!==void 0&&Ge(vt.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&tn(R)}function nn(R){let y=R.texture,Z=n.get(R),vt=n.get(y);R.addEventListener("dispose",X),V(R);let pt=R.textures,Ct=R.isWebGLCubeRenderTarget===!0,Pt=pt.length>1;if(Pt||(vt.__webglTexture===void 0&&(vt.__webglTexture=i.createTexture()),vt.__version=y.version,a.memory.textures++),Ct){Z.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(y.mipmaps.length>0){Z.__webglFramebuffer[lt]=[];for(let ht=0;ht<y.mipmaps.length;ht++)Z.__webglFramebuffer[lt][ht]=i.createFramebuffer()}else Z.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(y.mipmaps.length>0){Z.__webglFramebuffer=[];for(let lt=0;lt<y.mipmaps.length;lt++)Z.__webglFramebuffer[lt]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(Pt)for(let lt=0,ht=pt.length;lt<ht;lt++){let Nt=n.get(pt[lt]);Nt.__webglTexture===void 0&&(Nt.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&Ft(R)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let lt=0;lt<pt.length;lt++){let ht=pt[lt];Z.__webglColorRenderbuffer[lt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[lt]);let Nt=r.convert(ht.format,ht.colorSpace),D=r.convert(ht.type),ft=T(ht.internalFormat,Nt,D,ht.normalized,ht.colorSpace,R.isXRRenderTarget===!0),ot=Oe(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,ot,ft,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,Z.__webglColorRenderbuffer[lt])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),kn(Z.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Ct){e.bindTexture(i.TEXTURE_CUBE_MAP,vt.__webglTexture),Ae(i.TEXTURE_CUBE_MAP,y);for(let lt=0;lt<6;lt++)if(y.mipmaps.length>0)for(let ht=0;ht<y.mipmaps.length;ht++)Ge(Z.__webglFramebuffer[lt][ht],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,ht);else Ge(Z.__webglFramebuffer[lt],R,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);L(y)?w(i.TEXTURE_CUBE_MAP):y.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),e.unbindTexture()}else if(Pt){for(let lt=0,ht=pt.length;lt<ht;lt++){let Nt=pt[lt],D=n.get(Nt),ft=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(ft=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ft,D.__webglTexture),Ae(ft,Nt),Ge(Z.__webglFramebuffer,R,Nt,i.COLOR_ATTACHMENT0+lt,ft,0),L(Nt)&&w(ft)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(lt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(lt,vt.__webglTexture),Ae(lt,y),y.mipmaps.length>0)for(let ht=0;ht<y.mipmaps.length;ht++)Ge(Z.__webglFramebuffer[ht],R,y,i.COLOR_ATTACHMENT0,lt,ht);else Ge(Z.__webglFramebuffer,R,y,i.COLOR_ATTACHMENT0,lt,0);L(y)?w(lt):y.mipmaps.length>0&&i.texParameteri(lt,i.TEXTURE_MAX_LEVEL,y.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&tn(R)}function H(R){let y=R.textures;for(let Z=0,vt=y.length;Z<vt;Z++){let pt=y[Z];if(L(pt)&&pt.mipmapsAutoUpdate===!0){let Ct=I(R),Pt=n.get(pt).__webglTexture;e.bindTexture(Ct,Pt),w(Ct),e.unbindTexture()}}}let Ee=[];function Fe(R){if(R.samples>0){if(Ft(R)===!1){let y=R.textures,Z=R.width,vt=R.height,pt=i.COLOR_BUFFER_BIT,Ct=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Pt=n.get(R),lt=y.length>1;if(lt)for(let Nt=0;Nt<y.length;Nt++)e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Nt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Nt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let Nt=0;Nt<y.length;Nt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(pt|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(pt|=i.STENCIL_BUFFER_BIT)),lt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Nt]);let D=n.get(y[Nt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,D,0)}i.blitFramebuffer(0,0,Z,vt,0,0,Z,vt,pt,i.NEAREST),c===!0&&(Ee.length=0,Ee.push(i.COLOR_ATTACHMENT0+Nt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Ee.push(Ct),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ee))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),lt)for(let Nt=0;Nt<y.length;Nt++){e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Nt,i.RENDERBUFFER,Pt.__webglColorRenderbuffer[Nt]);let D=n.get(y[Nt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Pt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Nt,i.TEXTURE_2D,D,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&c){let y=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Oe(R){return Math.min(s.maxSamples,R.samples)}function Ft(R){let y=n.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function qe(R){let y=a.render.frame;u.get(R)!==y&&(u.set(R,y),R.update())}function Qt(R,y){let Z=R.colorSpace,vt=R.format,pt=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||Z!==Xs&&Z!==wi&&(we.getTransfer(Z)===Ne?(vt!==ai||pt!==Nn)&&ne("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ae("WebGLTextures: Unsupported texture color space:",Z)),y}function ie(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=re,this.resetTextureUnits=xt,this.getTextureUnits=gt,this.setTextureUnits=qt,this.setTexture2D=Gt,this.setTexture2DArray=Xt,this.setTexture3D=te,this.setTextureCube=Ht,this.rebindTextures=yn,this.setupRenderTarget=nn,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=Fe,this.setupDepthRenderbuffer=tn,this.setupFrameBufferTexture=Ge,this.useMultisampledRTT=Ft,this.dispose=st}function E0(i,t){function e(n,s=wi){let r,a=we.getTransfer(s);if(n===Nn)return i.UNSIGNED_BYTE;if(n===Ya)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Za)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Il)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Pl)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Rl)return i.BYTE;if(n===Cl)return i.SHORT;if(n===Is)return i.UNSIGNED_SHORT;if(n===qa)return i.INT;if(n===ii)return i.UNSIGNED_INT;if(n===si)return i.FLOAT;if(n===ri)return i.HALF_FLOAT;if(n===Ll)return i.ALPHA;if(n===Nl)return i.RGB;if(n===ai)return i.RGBA;if(n===Mi)return i.DEPTH_COMPONENT;if(n===Ti)return i.DEPTH_STENCIL;if(n===Dl)return i.RED;if(n===Ja)return i.RED_INTEGER;if(n===Gi)return i.RG;if(n===$a)return i.RG_INTEGER;if(n===Ka)return i.RGBA_INTEGER;if(n===gr||n===_r||n===xr||n===vr)if(a===Ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===_r)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===_r)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===xr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===vr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Qa||n===ja||n===to||n===eo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Qa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ja)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===to)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===eo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===no||n===io||n===so||n===ro||n===ao||n===yr||n===oo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===no||n===io)return a===Ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===so)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===ro)return r.COMPRESSED_R11_EAC;if(n===ao)return r.COMPRESSED_SIGNED_R11_EAC;if(n===yr)return r.COMPRESSED_RG11_EAC;if(n===oo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===lo||n===co||n===ho||n===uo||n===fo||n===po||n===mo||n===go||n===_o||n===xo||n===vo||n===yo||n===Mo||n===So)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===lo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===co)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ho)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===uo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===fo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===po)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===mo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===go)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===_o)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===xo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===vo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===yo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Mo)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===So)return a===Ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===bo||n===Eo||n===To)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===bo)return a===Ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Eo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===To)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===wo||n===Ao||n===Mr||n===Ro)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===wo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ao)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Mr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ro)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ki?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var T0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,w0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,sc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new rr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Zn({vertexShader:T0,fragmentShader:w0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new jt(new qn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},rc=class extends ci{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,u=null,x=null,d=null,p=null,v=null,S=typeof XRWebGLBinding<"u",f=new sc,h={},b=e.getContextAttributes(),L=null,w=null,I=[],T=[],_=new Te,E=null,V=null,U=new En;U.viewport=new Ze;let W=new En;W.viewport=new Ze;let X=[U,W],et=new ka,F=null,st=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(dt){let Gt=I[dt];return Gt===void 0&&(Gt=new ys,I[dt]=Gt),Gt.getTargetRaySpace()},this.getControllerGrip=function(dt){let Gt=I[dt];return Gt===void 0&&(Gt=new ys,I[dt]=Gt),Gt.getGripSpace()},this.getHand=function(dt){let Gt=I[dt];return Gt===void 0&&(Gt=new ys,I[dt]=Gt),Gt.getHandSpace()};function nt(dt){let Gt=T.indexOf(dt.inputSource);if(Gt===-1)return;let Xt=I[Gt];Xt!==void 0&&(Xt.update(dt.inputSource,dt.frame,l||a),Xt.dispatchEvent({type:dt.type,data:dt.inputSource}))}function $(){s.removeEventListener("select",nt),s.removeEventListener("selectstart",nt),s.removeEventListener("selectend",nt),s.removeEventListener("squeeze",nt),s.removeEventListener("squeezestart",nt),s.removeEventListener("squeezeend",nt),s.removeEventListener("end",$),s.removeEventListener("inputsourceschange",Et);for(let dt=0;dt<I.length;dt++){let Gt=T[dt];Gt!==null&&(T[dt]=null,I[dt].disconnect(Gt))}F=null,st=null,f.reset();for(let dt in h)delete h[dt];if(t.setRenderTarget(L),p=null,d=null,x=null,s=null,w=null,re.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(_.width,_.height,!1),V!==null){let dt=V.camera;dt.fov=V.fov,dt.zoom=V.zoom,dt.updateProjectionMatrix(),V=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(dt){r=dt,n.isPresenting===!0&&ne("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(dt){o=dt,n.isPresenting===!0&&ne("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(dt){l=dt},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return x===null&&S&&(x=new XRWebGLBinding(s,e)),x},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(dt){if(s=dt,s!==null){if(L=t.getRenderTarget(),s.addEventListener("select",nt),s.addEventListener("selectstart",nt),s.addEventListener("selectend",nt),s.addEventListener("squeeze",nt),s.addEventListener("squeezestart",nt),s.addEventListener("squeezeend",nt),s.addEventListener("end",$),s.addEventListener("inputsourceschange",Et),b.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(_),S&&"createProjectionLayer"in XRWebGLBinding.prototype){let Xt=null,te=null,Ht=null;b.depth&&(Ht=b.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Xt=b.stencil?Ti:Mi,te=b.stencil?Ki:ii);let ce={colorFormat:e.RGBA8,depthFormat:Ht,scaleFactor:r};x=this.getBinding(),d=x.createProjectionLayer(ce),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),w=new On(d.textureWidth,d.textureHeight,{format:ai,type:Nn,depthTexture:new bi(d.textureWidth,d.textureHeight,te,void 0,void 0,void 0,void 0,void 0,void 0,Xt),stencilBuffer:b.stencil,colorSpace:t.outputColorSpace,samples:b.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Xt={antialias:b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,Xt),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),w=new On(p.framebufferWidth,p.framebufferHeight,{format:ai,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:b.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),re.setContext(s),re.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function Et(dt){for(let Gt=0;Gt<dt.removed.length;Gt++){let Xt=dt.removed[Gt],te=T.indexOf(Xt);te>=0&&(T[te]=null,I[te].disconnect(Xt))}for(let Gt=0;Gt<dt.added.length;Gt++){let Xt=dt.added[Gt],te=T.indexOf(Xt);if(te===-1){for(let ce=0;ce<I.length;ce++)if(ce>=T.length){T.push(Xt),te=ce;break}else if(T[ce]===null){T[ce]=Xt,te=ce;break}if(te===-1)break}let Ht=I[te];Ht&&Ht.connect(Xt)}}function rt(dt,Gt){Gt===null?dt.matrixWorld.copy(dt.matrix):dt.matrixWorld.multiplyMatrices(Gt.matrixWorld,dt.matrix),dt.matrixWorldInverse.copy(dt.matrixWorld).invert()}this.updateCamera=function(dt){if(s===null)return;let Gt=dt.near,Xt=dt.far;f.texture!==null&&(f.depthNear>0&&(Gt=f.depthNear),f.depthFar>0&&(Xt=f.depthFar)),et.near=W.near=U.near=Gt,et.far=W.far=U.far=Xt,(F!==et.near||st!==et.far)&&(s.updateRenderState({depthNear:et.near,depthFar:et.far}),F=et.near,st=et.far),et.layers.mask=dt.layers.mask|6,U.layers.mask=et.layers.mask&-5,W.layers.mask=et.layers.mask&-3;let te=dt.parent,Ht=et.cameras;rt(et,te);for(let ce=0;ce<Ht.length;ce++)rt(Ht[ce],te);et.projectionMatrix.copy(U.projectionMatrix),et.projectionMatrixInverse.copy(U.projectionMatrixInverse),V===null&&dt.isPerspectiveCamera&&(V={camera:dt,fov:dt.fov,zoom:dt.zoom}),xt(dt,et,te)};function xt(dt,Gt,Xt){Xt===null?dt.matrix.copy(Gt.matrixWorld):(dt.matrix.copy(Xt.matrixWorld),dt.matrix.invert(),dt.matrix.multiply(Gt.matrixWorld)),dt.matrix.decompose(dt.position,dt.quaternion,dt.scale),dt.updateMatrixWorld(!0),dt.projectionMatrix.copy(Gt.projectionMatrix),dt.projectionMatrixInverse.copy(Gt.projectionMatrixInverse),dt.isPerspectiveCamera&&(dt.fov=ma*2*Math.atan(1/dt.projectionMatrix.elements[5]),dt.zoom=1)}this.getCamera=function(){return et},this.getFoveation=function(){if(!(d===null&&p===null))return c},this.setFoveation=function(dt){c=dt,d!==null&&(d.fixedFoveation=dt),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=dt)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(et)},this.getCameraTexture=function(dt){return h[dt]};let gt=null;function qt(dt,Gt){if(u=Gt.getViewerPose(l||a),v=Gt,u!==null){let Xt=u.views;p!==null&&(t.setRenderTargetFramebuffer(w,p.framebuffer),t.setRenderTarget(w));let te=!1;Xt.length!==et.cameras.length&&(et.cameras.length=0,te=!0);for(let Kt=0;Kt<Xt.length;Kt++){let Ae=Xt[Kt],de=null;if(p!==null)de=p.getViewport(Ae);else{let Ue=x.getViewSubImage(d,Ae);de=Ue.viewport,Kt===0&&(t.setRenderTargetTextures(w,Ue.colorTexture,Ue.depthStencilTexture),t.setRenderTarget(w))}let be=X[Kt];be===void 0&&(be=new En,be.layers.enable(Kt),be.viewport=new Ze,X[Kt]=be),be.matrix.fromArray(Ae.transform.matrix),be.matrix.decompose(be.position,be.quaternion,be.scale),be.projectionMatrix.fromArray(Ae.projectionMatrix),be.projectionMatrixInverse.copy(be.projectionMatrix).invert(),be.viewport.set(de.x,de.y,de.width,de.height),Kt===0&&(et.matrix.copy(be.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale)),te===!0&&et.cameras.push(be)}let Ht=s.enabledFeatures;if(Ht&&Ht.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&S){x=n.getBinding();let Kt=x.getDepthInformation(Xt[0]);Kt&&Kt.isValid&&Kt.texture&&f.init(Kt,s.renderState)}if(Ht&&Ht.includes("camera-access")&&S){t.state.unbindTexture(),x=n.getBinding();for(let Kt=0;Kt<Xt.length;Kt++){let Ae=Xt[Kt].camera;if(Ae){let de=h[Ae];de||(de=new rr,h[Ae]=de);let be=x.getCameraImage(Ae);de.sourceTexture=be}}}}for(let Xt=0;Xt<I.length;Xt++){let te=T[Xt],Ht=I[Xt];te!==null&&Ht!==void 0&&Ht.update(te,Gt,l||a)}gt&&gt(dt,Gt),Gt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Gt}),v=null}let re=new Jh;re.setAnimationLoop(qt),this.setAnimationLoop=function(dt){gt=dt},this.dispose=function(){}}},A0=new Ve,ru=new oe;ru.set(-1,0,0,0,1,0,0,0,1);function R0(i,t){function e(f,h){f.matrixAutoUpdate===!0&&f.updateMatrix(),h.value.copy(f.matrix)}function n(f,h){h.color.getRGB(f.fogColor.value,Gl(i)),h.isFog?(f.fogNear.value=h.near,f.fogFar.value=h.far):h.isFogExp2&&(f.fogDensity.value=h.density)}function s(f,h,b,L,w){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?r(f,h):h.isMeshLambertMaterial?(r(f,h),h.envMap&&(f.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(r(f,h),x(f,h)):h.isMeshPhongMaterial?(r(f,h),u(f,h),h.envMap&&(f.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(r(f,h),d(f,h),h.isMeshPhysicalMaterial&&p(f,h,w)):h.isMeshMatcapMaterial?(r(f,h),v(f,h)):h.isMeshDepthMaterial?r(f,h):h.isMeshDistanceMaterial?(r(f,h),S(f,h)):h.isMeshNormalMaterial?r(f,h):h.isLineBasicMaterial?(a(f,h),h.isLineDashedMaterial&&o(f,h)):h.isPointsMaterial?c(f,h,b,L):h.isSpriteMaterial?l(f,h):h.isShadowMaterial?(f.color.value.copy(h.color),f.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function r(f,h){f.opacity.value=h.opacity,h.color&&f.diffuse.value.copy(h.color),h.emissive&&f.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(f.map.value=h.map,e(h.map,f.mapTransform)),h.alphaMap&&(f.alphaMap.value=h.alphaMap,e(h.alphaMap,f.alphaMapTransform)),h.bumpMap&&(f.bumpMap.value=h.bumpMap,e(h.bumpMap,f.bumpMapTransform),f.bumpScale.value=h.bumpScale,h.side===An&&(f.bumpScale.value*=-1)),h.normalMap&&(f.normalMap.value=h.normalMap,e(h.normalMap,f.normalMapTransform),f.normalScale.value.copy(h.normalScale),h.side===An&&f.normalScale.value.negate()),h.displacementMap&&(f.displacementMap.value=h.displacementMap,e(h.displacementMap,f.displacementMapTransform),f.displacementScale.value=h.displacementScale,f.displacementBias.value=h.displacementBias),h.emissiveMap&&(f.emissiveMap.value=h.emissiveMap,e(h.emissiveMap,f.emissiveMapTransform)),h.specularMap&&(f.specularMap.value=h.specularMap,e(h.specularMap,f.specularMapTransform)),h.alphaTest>0&&(f.alphaTest.value=h.alphaTest);let b=t.get(h),L=b.envMap,w=b.envMapRotation;L&&(f.envMap.value=L,f.envMapRotation.value.setFromMatrix4(A0.makeRotationFromEuler(w)).transpose(),L.isCubeTexture&&L.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(ru),f.reflectivity.value=h.reflectivity,f.ior.value=h.ior,f.refractionRatio.value=h.refractionRatio),h.lightMap&&(f.lightMap.value=h.lightMap,f.lightMapIntensity.value=h.lightMapIntensity,e(h.lightMap,f.lightMapTransform)),h.aoMap&&(f.aoMap.value=h.aoMap,f.aoMapIntensity.value=h.aoMapIntensity,e(h.aoMap,f.aoMapTransform))}function a(f,h){f.diffuse.value.copy(h.color),f.opacity.value=h.opacity,h.map&&(f.map.value=h.map,e(h.map,f.mapTransform))}function o(f,h){f.dashSize.value=h.dashSize,f.totalSize.value=h.dashSize+h.gapSize,f.scale.value=h.scale}function c(f,h,b,L){f.diffuse.value.copy(h.color),f.opacity.value=h.opacity,f.size.value=h.size*b,f.scale.value=L*.5,h.map&&(f.map.value=h.map,e(h.map,f.uvTransform)),h.alphaMap&&(f.alphaMap.value=h.alphaMap,e(h.alphaMap,f.alphaMapTransform)),h.alphaTest>0&&(f.alphaTest.value=h.alphaTest)}function l(f,h){f.diffuse.value.copy(h.color),f.opacity.value=h.opacity,f.rotation.value=h.rotation,h.map&&(f.map.value=h.map,e(h.map,f.mapTransform)),h.alphaMap&&(f.alphaMap.value=h.alphaMap,e(h.alphaMap,f.alphaMapTransform)),h.alphaTest>0&&(f.alphaTest.value=h.alphaTest)}function u(f,h){f.specular.value.copy(h.specular),f.shininess.value=Math.max(h.shininess,1e-4)}function x(f,h){h.gradientMap&&(f.gradientMap.value=h.gradientMap)}function d(f,h){f.metalness.value=h.metalness,h.metalnessMap&&(f.metalnessMap.value=h.metalnessMap,e(h.metalnessMap,f.metalnessMapTransform)),f.roughness.value=h.roughness,h.roughnessMap&&(f.roughnessMap.value=h.roughnessMap,e(h.roughnessMap,f.roughnessMapTransform)),h.envMap&&(f.envMapIntensity.value=h.envMapIntensity)}function p(f,h,b){f.ior.value=h.ior,h.diffuseRoughness>0&&(f.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=h.diffuseRoughnessMap,e(h.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),h.sheen>0&&(f.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),f.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(f.sheenColorMap.value=h.sheenColorMap,e(h.sheenColorMap,f.sheenColorMapTransform)),h.sheenRoughnessMap&&(f.sheenRoughnessMap.value=h.sheenRoughnessMap,e(h.sheenRoughnessMap,f.sheenRoughnessMapTransform))),h.clearcoat>0&&(f.clearcoat.value=h.clearcoat,f.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(f.clearcoatMap.value=h.clearcoatMap,e(h.clearcoatMap,f.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,e(h.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(f.clearcoatNormalMap.value=h.clearcoatNormalMap,e(h.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===An&&f.clearcoatNormalScale.value.negate())),h.dispersion>0&&(f.dispersion.value=h.dispersion),h.retroreflectivity>0&&(f.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(f.iridescence.value=h.iridescence,f.iridescenceIOR.value=h.iridescenceIOR,f.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(f.iridescenceMap.value=h.iridescenceMap,e(h.iridescenceMap,f.iridescenceMapTransform)),h.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=h.iridescenceThicknessMap,e(h.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),h.transmission>0&&(f.transmission.value=h.transmission,f.transmissionSamplerMap.value=b.texture,f.transmissionSamplerSize.value.set(b.width,b.height),h.transmissionMap&&(f.transmissionMap.value=h.transmissionMap,e(h.transmissionMap,f.transmissionMapTransform)),f.thickness.value=h.thickness,h.thicknessMap&&(f.thicknessMap.value=h.thicknessMap,e(h.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=h.attenuationDistance,f.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(f.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(f.anisotropyMap.value=h.anisotropyMap,e(h.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=h.specularIntensity,f.specularColor.value.copy(h.specularColor),h.specularColorMap&&(f.specularColorMap.value=h.specularColorMap,e(h.specularColorMap,f.specularColorMapTransform)),h.specularIntensityMap&&(f.specularIntensityMap.value=h.specularIntensityMap,e(h.specularIntensityMap,f.specularIntensityMapTransform))}function v(f,h){h.matcap&&(f.matcap.value=h.matcap)}function S(f,h){let b=t.get(h).light;f.referencePosition.value.setFromMatrixPosition(b.matrixWorld),f.nearDistance.value=b.shadow.camera.near,f.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function C0(i,t,e,n){let s={},r={};function a(b,L){let w=L.program;n.uniformBlockBinding(b,w,s[b.id])}function o(b,L){let w=s[b.id];w===void 0&&(v(b),w=c(b),s[b.id]=w,b.addEventListener("dispose",f));let I=L.program;n.updateUBOMapping(b,I);let T=t.render.frame;r[b.id]!==T&&(l(b),r[b.id]=T)}function c(b){let L=i.createBuffer(),w=b.__size,I=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,L),i.bufferData(i.UNIFORM_BUFFER,w,I),i.bindBuffer(i.UNIFORM_BUFFER,null),L}function l(b){let L=s[b.id],w=b.uniforms,I=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,L);for(let T=0,_=w.length;T<_;T++){let E=w[T];if(Array.isArray(E))for(let V=0,U=E.length;V<U;V++)u(E[V],T,V,I);else u(E,T,0,I)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(b,L,w,I){if(d(b,L,w,I)===!0){let T=b.__offset,_=b.value;if(Array.isArray(_)){let E=0;for(let V=0;V<_.length;V++){let U=_[V],W=S(U,!0);x(U,b.__data,E),E+=W.storage/Float32Array.BYTES_PER_ELEMENT}}else x(_,b.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,b.__data)}}function x(b,L,w){typeof b=="number"||typeof b=="boolean"?L[w]=b:b.isMatrix3?(L[w]=b.elements[0],L[w+1]=b.elements[1],L[w+2]=b.elements[2],L[w+3]=0,L[w+4]=b.elements[3],L[w+5]=b.elements[4],L[w+6]=b.elements[5],L[w+7]=0,L[w+8]=b.elements[6],L[w+9]=b.elements[7],L[w+10]=b.elements[8],L[w+11]=0):ArrayBuffer.isView(b)?L.set(b.subarray(0,L.length-w),w):b.toArray(L,w)}function d(b,L,w,I){let T=b.value,_=L+"_"+w;if(Array.isArray(T)){I[_]===void 0&&(I[_]=[]);let E=I[_],V=!1;for(let U=0;U<T.length;U++)p(T[U],E,U)===!0&&(V=!0);return V}return p(T,I,_)}function p(b,L,w){if(L[w]===void 0)return typeof b=="number"||typeof b=="boolean"?L[w]=b:ArrayBuffer.isView(b)?L[w]=b.slice():L[w]=b.clone(),!0;{let I=L[w];if(typeof b=="number"||typeof b=="boolean"){if(I!==b)return L[w]=b,!0}else{if(ArrayBuffer.isView(b))return!0;if(I.equals(b)===!1)return I.copy(b),!0}}return!1}function v(b){let L=b.uniforms,w=0,I=16;for(let _=0,E=L.length;_<E;_++){let V=Array.isArray(L[_])?L[_]:[L[_]];for(let U=0,W=V.length;U<W;U++){let X=V[U],et=Array.isArray(X.value)?X.value:[X.value],F=Array.isArray(L[_])||Array.isArray(X.value),st=w;for(let $=0,Et=et.length;$<Et;$++){let rt=et[$],xt=S(rt,F),gt=w%I,qt=gt%xt.boundary,re=gt+qt;w+=qt,re!==0&&I-re<xt.storage&&(w+=I-re),$===0&&(st=w),w+=xt.storage}let nt=X.type==="int"?Int32Array:X.type==="uint"?Uint32Array:Float32Array;X.__data=new nt((w-st)/Float32Array.BYTES_PER_ELEMENT),X.__offset=st}}let T=w%I;return T>0&&(w+=I-T),b.__size=w,b.__cache={},this}function S(b,L){let w={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(w.boundary=4,w.storage=4):b.isVector2?(w.boundary=8,w.storage=8):b.isVector3||b.isColor?(w.boundary=16,w.storage=12):b.isVector4?(w.boundary=16,w.storage=16):b.isMatrix3?(w.boundary=16,w.storage=48):b.isMatrix4?(w.boundary=16,w.storage=64):b.isTexture?ne("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(w.boundary=16,w.storage=b.byteLength):ne("WebGLRenderer: Unsupported uniform value type.",b),L===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function f(b){let L=b.target;L.removeEventListener("dispose",f),i.deleteBuffer(s[L.id]),delete s[L.id],delete r[L.id]}function h(){for(let b in s)i.deleteBuffer(s[b]);s={},r={}}return{bind:a,update:o,dispose:h}}var I0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),fi=null;function P0(){return fi===null&&(fi=new va(I0,16,16,Gi,ri),fi.name="DFG_LUT",fi.minFilter=Tn,fi.magFilter=Tn,fi.wrapS=li,fi.wrapT=li,fi.generateMipmaps=!1,fi.needsUpdate=!0),fi}var Lo=class{constructor(t={}){let{canvas:e=vh(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:x=!1,reversedDepthBuffer:d=!1,outputBufferType:p=Nn}=t;this.isWebGLRenderer=!0;let v;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");v=n.getContextAttributes().alpha}else v=a;let S=p,f=new Set([Ka,$a,Ja]),h=new Set([Nn,ii,Is,Ki,Ya,Za]),b=new Uint32Array(4),L=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[]},I=null,T=null,_=[],E=[],V=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=di,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let U=this,W=!1,X=null,et=null,F=null,st=null;this._outputColorSpace=gn;let nt=0,$=0,Et=null,rt=-1,xt=null,gt=new Ze,qt=new Ze,re=null,dt=new le(0),Gt=0,Xt=e.width,te=e.height,Ht=1,ce=null,Ke=null,Kt=new Ze(0,0,Xt,te),Ae=new Ze(0,0,Xt,te),de=!1,be=new Fi,Ue=new ya,Je=!1,on=!1,Ge=new Ve,kn=new J,We=new Ze,tn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},yn=!1;function nn(){return Et===null?Ht:1}let H=n;function Ee(m,M){return e.getContext(m,M)}let Fe,Oe,Ft,qe,Qt,ie,R,y,Z,vt,pt,Ct,Pt,lt,ht,Nt,D,ft,ot,Dt,It,Lt,$t;try{let m={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:x};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Yt,!1),e.addEventListener("webglcontextrestored",fe,!1),e.addEventListener("webglcontextcreationerror",zt,!1),H===null){let M="webgl2";if(H=Ee(M,m),H===null)throw Ee(M)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}me()}catch(m){throw e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",fe,!1),e.removeEventListener("webglcontextcreationerror",zt,!1),ae("WebGLRenderer: "+m.message),m}function me(){Fe=new Hp(H),Fe.init(),It=new E0(H,Fe),Oe=new Pp(H,Fe,t,It),Ft=new S0(H,Fe),Oe.reversedDepthBuffer&&d&&Ft.buffers.depth.setReversed(!0),et=H.createFramebuffer(),F=H.createFramebuffer(),st=H.createFramebuffer(),qe=new Xp(H),Qt=new l0,ie=new b0(H,Fe,Ft,Qt,Oe,It,qe),R=new Gp(U),y=new qu(H),Lt=new Cp(H,y),Z=new Vp(H,y,qe,Lt),vt=new Yp(H,Z,y,Lt,qe),ft=new qp(H,Oe,ie),ht=new Lp(Qt),pt=new o0(U,R,Fe,Oe,Lt,ht),Ct=new R0(U,Qt),Pt=new h0,lt=new g0(Fe),D=new Rp(U,R,Ft,vt,v,c),Nt=new M0(U,vt,Oe),$t=new C0(H,qe,Oe,Ft),ot=new Ip(H,Fe,qe),Dt=new Wp(H,Fe,qe),qe.programs=pt.programs,U.capabilities=Oe,U.extensions=Fe,U.properties=Qt,U.renderLists=Pt,U.shadowMap=Nt,U.state=Ft,U.info=qe}S!==Nn&&(V=new Jp(S,e.width,e.height,o,s,r));let At=new rc(U,H);this.xr=At,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let m=Fe.get("WEBGL_lose_context");m&&m.loseContext()},this.forceContextRestore=function(){let m=Fe.get("WEBGL_lose_context");m&&m.restoreContext()},this.getPixelRatio=function(){return Ht},this.setPixelRatio=function(m){m!==void 0&&(Ht=m,this.setSize(Xt,te,!1))},this.getSize=function(m){return m.set(Xt,te)},this.setSize=function(m,M,N=!0){if(At.isPresenting){ne("WebGLRenderer: Can't change size while VR device is presenting.");return}Xt=m,te=M,e.width=Math.floor(m*Ht),e.height=Math.floor(M*Ht),N===!0&&(e.style.width=m+"px",e.style.height=M+"px"),V!==null&&V.setSize(e.width,e.height),this.setViewport(0,0,m,M)},this.getDrawingBufferSize=function(m){return m.set(Xt*Ht,te*Ht).floor()},this.setDrawingBufferSize=function(m,M,N){Xt=m,te=M,Ht=N,e.width=Math.floor(m*N),e.height=Math.floor(M*N),this.setViewport(0,0,m,M)},this.setEffects=function(m){if(S===Nn){ae("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(m){for(let M=0;M<m.length;M++)if(m[M].isOutputPass===!0){ne("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}V.setEffects(m||[])},this.getCurrentViewport=function(m){return m.copy(gt)},this.getViewport=function(m){return m.copy(Kt)},this.setViewport=function(m,M,N,C){m.isVector4?Kt.set(m.x,m.y,m.z,m.w):Kt.set(m,M,N,C),Ft.viewport(gt.copy(Kt).multiplyScalar(nn()).round())},this.getScissor=function(m){return m.copy(Ae)},this.setScissor=function(m,M,N,C){m.isVector4?Ae.set(m.x,m.y,m.z,m.w):Ae.set(m,M,N,C),Ft.scissor(qt.copy(Ae).multiplyScalar(nn()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(m){Ft.setScissorTest(de=m)},this.setOpaqueSort=function(m){ce=m},this.setTransparentSort=function(m){Ke=m},this.getClearColor=function(m){return m.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(m=!0,M=!0,N=!0){let C=0;if(m){let P=!1;if(Et!==null){let at=Et.texture.format;P=f.has(at)}if(P){let at=Et.texture.type,j=h.has(at),K=D.getClearColor(),mt=D.getClearAlpha(),tt=K.r,St=K.g,Ut=K.b;j?(b[0]=tt,b[1]=St,b[2]=Ut,b[3]=mt,H.clearBufferuiv(H.COLOR,0,b)):(L[0]=tt,L[1]=St,L[2]=Ut,L[3]=mt,H.clearBufferiv(H.COLOR,0,L))}else C|=H.COLOR_BUFFER_BIT}M&&(C|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),N&&(C|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),C!==0&&H.clear(C)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(m){m.setRenderer(this),X=m},this.dispose=function(){e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",fe,!1),e.removeEventListener("webglcontextcreationerror",zt,!1),D.dispose(),Pt.dispose(),lt.dispose(),ie.dispose(),Qt.dispose(),R.dispose(),vt.dispose(),Z.dispose(),Lt.dispose(),$t.dispose(),pt.dispose(),At.dispose(),At.removeEventListener("sessionstart",Ds),At.removeEventListener("sessionend",Us),zn.stop()};function Yt(m){m.preventDefault(),kl("WebGLRenderer: Context Lost."),W=!0}function fe(){kl("WebGLRenderer: Context Restored."),W=!1;let m=qe.autoReset,M=Nt.enabled,N=Nt.autoUpdate,C=Nt.needsUpdate,P=Nt.type;me(),qe.autoReset=m,Nt.enabled=M,Nt.autoUpdate=N,Nt.needsUpdate=C,Nt.type=P}function zt(m){ae("WebGLRenderer: A WebGL context could not be created. Reason: ",m.statusMessage)}function Le(m){let M=m.target;M.removeEventListener("dispose",Le),$e(M)}function $e(m){Dn(m),Qt.remove(m)}function Dn(m){let M=Qt.get(m).programs;M!==void 0&&(M.forEach(function(N){pt.releaseProgram(N)}),m.isShaderMaterial&&pt.releaseShaderCache(m))}this.renderBufferDirect=function(m,M,N,C,P,at){M===null&&(M=tn);let j=P.isMesh&&P.matrixWorld.determinantAffine()<0,K=z(m,M,N,C,P);Ft.setMaterial(C,j);let mt=N.index,tt=1;if(C.wireframe===!0){if(mt=Z.getWireframeAttribute(N),mt===void 0)return;tt=2}let St=N.drawRange,Ut=N.attributes.position,ct=St.start*tt,bt=(St.start+St.count)*tt;at!==null&&(ct=Math.max(ct,at.start*tt),bt=Math.min(bt,(at.start+at.count)*tt)),mt!==null?(ct=Math.max(ct,0),bt=Math.min(bt,mt.count)):Ut!=null&&(ct=Math.max(ct,0),bt=Math.min(bt,Ut.count));let Ot=bt-ct;if(Ot<0||Ot===1/0)return;Lt.setup(P,C,K,N,mt);let Tt,Wt=ot;if(mt!==null&&(Tt=y.get(mt),Wt=Dt,Wt.setIndex(Tt)),P.isMesh)C.wireframe===!0?(Ft.setLineWidth(C.wireframeLinewidth*nn()),Wt.setMode(H.LINES)):Wt.setMode(H.TRIANGLES);else if(P.isLine){let ue=C.linewidth;ue===void 0&&(ue=1),Ft.setLineWidth(ue*nn()),P.isLineSegments?Wt.setMode(H.LINES):P.isLineLoop?Wt.setMode(H.LINE_LOOP):Wt.setMode(H.LINE_STRIP)}else P.isPoints?Wt.setMode(H.POINTS):P.isSprite&&Wt.setMode(H.TRIANGLES);if(P.isBatchedMesh)if(Fe.get("WEBGL_multi_draw"))Wt.renderMultiDraw(P._multiDrawStarts,P._multiDrawCounts,P._multiDrawCount);else{let ue=P._multiDrawStarts,q=P._multiDrawCounts,Rt=P._multiDrawCount,Zt=mt?y.get(mt).bytesPerElement:1,Be=Qt.get(C).currentProgram.getUniforms();for(let ye=0;ye<Rt;ye++)Be.setValue(H,"_gl_DrawID",ye),Wt.render(ue[ye]/Zt,q[ye])}else if(P.isInstancedMesh)Wt.renderInstances(ct,Ot,P.count);else if(N.isInstancedBufferGeometry){let ue=N._maxInstanceCount!==void 0?N._maxInstanceCount:1/0,q=Math.min(N.instanceCount,ue);Wt.renderInstances(ct,Ot,q)}else Wt.render(ct,Ot)};function Ns(m,M,N,C){X!==null&&m.isNodeMaterial&&X.setObject(C,m),Je===!0&&ht.setState(m,N,!1),m.transparent===!0&&m.side===Ln&&m.forceSinglePass===!1?(m.side=An,m.needsUpdate=!0,B(m,M,C),m.side=zi,m.needsUpdate=!0,B(m,M,C),m.side=Ln):B(m,M,C)}this.compile=function(m,M,N=null){N===null&&(N=m),X!==null&&X.renderStart(m,M,N),T=lt.get(N),T.init(M),E.push(T),N.traverseVisible(function(P){P.isLight&&P.layers.test(M.layers)&&(T.pushLight(P),P.castShadow&&T.pushShadow(P))}),m!==N&&m.traverseVisible(function(P){P.isLight&&P.layers.test(M.layers)&&(T.pushLight(P),P.castShadow&&T.pushShadow(P))}),T.setupLights(),X!==null&&X.updateLights(T.state.lightsArray),on=this.localClippingEnabled,Je=ht.init(this.clippingPlanes,on),Je===!0&&ht.setGlobalState(this.clippingPlanes,M),X!==null&&Nt.render(T.state.shadowsArray,N,M);let C=new Set;return m.traverse(function(P){if(!(P.isMesh||P.isPoints||P.isLine||P.isSprite))return;let at=P.material;if(at)if(Array.isArray(at))for(let j=0;j<at.length;j++){let K=at[j];Ns(K,N,M,P),C.add(K)}else Ns(at,N,M,P),C.add(at)}),T=E.pop(),X!==null&&X.renderEnd(),C},this.compileAsync=function(m,M,N=null){let C=this.compile(m,M,N);return new Promise(P=>{function at(){if(C.forEach(function(j){let mt=Qt.get(j).currentProgram;(mt===void 0||mt.isReady())&&C.delete(j)}),C.size===0){P(m);return}setTimeout(at,10)}Fe.get("KHR_parallel_shader_compile")!==null?at():setTimeout(at,10)})};let Hi=null;function Ir(m){Hi&&Hi(m)}function Ds(){zn.stop()}function Us(){zn.start()}let zn=new Jh;zn.setAnimationLoop(Ir),typeof self<"u"&&zn.setContext(self),this.setAnimationLoop=function(m){Hi=m,At.setAnimationLoop(m),m===null?zn.stop():zn.start()},At.addEventListener("sessionstart",Ds),At.addEventListener("sessionend",Us),this.render=function(m,M){if(M!==void 0&&M.isCamera!==!0){ae("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(W===!0)return;X!==null&&X.renderStart(m,M);let N=At.enabled===!0&&At.isPresenting===!0,C=V!==null&&(Et===null||N)&&V.begin(U,Et);if(m.matrixWorldAutoUpdate===!0&&m.updateMatrixWorld(),M.parent===null&&M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),At.enabled===!0&&At.isPresenting===!0&&(V===null||V.isCompositing()===!1)&&(At.cameraAutoUpdate===!0&&At.updateCamera(M),M=At.getCamera()),m.isScene===!0&&m.onBeforeRender(U,m,M,Et),T=lt.get(m,E.length),T.init(M),T.state.textureUnits=ie.getTextureUnits(),E.push(T),Ge.multiplyMatrices(M.projectionMatrix,M.matrixWorldInverse),M.isArrayCamera?Ue.setFromArrayCamera(M):be.setFromProjectionMatrix(Ge,Wn,M.reversedDepth),on=this.localClippingEnabled,Je=ht.init(this.clippingPlanes,on),I=Pt.get(m,_.length),I.init(),_.push(I),this.info.render.frame++,At.enabled===!0&&At.isPresenting===!0){let j=U.xr.getDepthSensingMesh();j!==null&&Pr(j,M,-1/0,U.sortObjects)}Pr(m,M,0,U.sortObjects),I.finish(),X!==null&&X.updateLights(T.state.lightsArray),U.sortObjects===!0&&I.sort(ce,Ke),yn=At.enabled===!1||At.isPresenting===!1||At.hasDepthSensing()===!1,yn&&D.addToRenderList(I,m),this.info.autoReset===!0&&this.info.reset(),Je===!0&&ht.beginShadows();let P=T.state.shadowsArray;if(Nt.render(P,m,M),Je===!0&&ht.endShadows(),(C&&V.hasRenderPass())===!1){let j=I.opaque,K=I.transmissive;if(T.setupLights(),M.isArrayCamera){let mt=M.cameras;if(K.length>0)for(let tt=0,St=mt.length;tt<St;tt++){let Ut=mt[tt];Lr(j,K,m,Ut)}yn&&D.render(m);for(let tt=0,St=mt.length;tt<St;tt++){let Ut=mt[tt];Fs(I,m,Ut,Ut.viewport)}}else K.length>0&&Lr(j,K,m,M),yn&&D.render(m),Fs(I,m,M)}Et!==null&&$===0&&(ie.updateMultisampleRenderTarget(Et),ie.updateRenderTargetMipmap(Et)),C&&V.end(U),m.isScene===!0&&m.onAfterRender(U,m,M),Lt.resetDefaultState(),rt=-1,xt=null,E.pop(),E.length>0?(T=E[E.length-1],ie.setTextureUnits(T.state.textureUnits),Je===!0&&ht.setGlobalState(U.clippingPlanes,T.state.camera)):T=null,_.pop(),_.length>0?I=_[_.length-1]:I=null,X!==null&&X.renderEnd()};function Pr(m,M,N,C){if(m.visible===!1)return;if(m.layers.test(M.layers)){if(m.isGroup)N=m.renderOrder;else if(m.isLOD)m.autoUpdate===!0&&m.update(M);else if(m.isLight)T.pushLight(m),m.castShadow&&T.pushShadow(m);else if(m.isSprite){let j=M.isArrayCamera?Ue:be;if(!m.frustumCulled||m.intersectsFrustum(j)){C&&We.setFromMatrixPosition(m.matrixWorld).applyMatrix4(Ge);let K=vt.update(m),mt=m.material;mt.visible&&I.push(m,K,mt,N,We.z,null,M)}}else if(m.isMesh||m.isLine||m.isPoints){let j=M.isArrayCamera?Ue:be;if(!m.frustumCulled||m.intersectsFrustum(j)){let K=vt.update(m),mt=m.material;if(C&&(m.boundingSphere!==void 0?(m.boundingSphere===null&&m.computeBoundingSphere(),We.copy(m.boundingSphere.center)):(K.boundingSphere===null&&K.computeBoundingSphere(),We.copy(K.boundingSphere.center)),We.applyMatrix4(m.matrixWorld).applyMatrix4(Ge)),Array.isArray(mt)){let tt=K.groups;for(let St=0,Ut=tt.length;St<Ut;St++){let ct=tt[St],bt=mt[ct.materialIndex];bt&&bt.visible&&I.push(m,K,bt,N,We.z,ct,M)}}else mt.visible&&I.push(m,K,mt,N,We.z,null,M)}}}let at=m.children;for(let j=0,K=at.length;j<K;j++)Pr(at[j],M,N,C)}function Fs(m,M,N,C){let{opaque:P,transmissive:at,transparent:j}=m;T.setupLightsView(N),Je===!0&&ht.setGlobalState(U.clippingPlanes,N),C&&Ft.viewport(gt.copy(C)),P.length>0&&un(P,M,N),at.length>0&&un(at,M,N),j.length>0&&un(j,M,N),Ft.buffers.depth.setTest(!0),Ft.buffers.depth.setMask(!0),Ft.buffers.color.setMask(!0),Ft.setPolygonOffset(!1)}function Lr(m,M,N,C){if((N.isScene===!0?N.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[C.id]===void 0){let ct=Fe.has("EXT_color_buffer_half_float")||Fe.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[C.id]=new On(1,1,{generateMipmaps:!0,type:ct?ri:Nn,minFilter:Ei,samples:Math.max(4,Oe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:we.workingColorSpace})}let at=T.state.transmissionRenderTarget[C.id],j=C.viewport||gt;at.setSize(j.z*U.transmissionResolutionScale,j.w*U.transmissionResolutionScale);let K=U.getRenderTarget(),mt=U.getActiveCubeFace(),tt=U.getActiveMipmapLevel();U.setRenderTarget(at),U.getClearColor(dt),Gt=U.getClearAlpha(),Gt<1&&U.setClearColor(16777215,.5),U.clear(),yn&&D.render(N);let St=U.toneMapping;U.toneMapping=di;let Ut=C.viewport;if(C.viewport!==void 0&&(C.viewport=void 0),T.setupLightsView(C),Je===!0&&ht.setGlobalState(U.clippingPlanes,C),un(m,N,C),ie.updateMultisampleRenderTarget(at),ie.updateRenderTargetMipmap(at),Fe.has("WEBGL_multisampled_render_to_texture")===!1){let ct=!1;for(let bt=0,Ot=M.length;bt<Ot;bt++){let Tt=M[bt],{object:Wt,geometry:ue,material:q,group:Rt}=Tt;if(q.side===Ln&&Wt.layers.test(C.layers)){let Zt=q.side;q.side=An,q.needsUpdate=!0,g(Wt,N,C,ue,q,Rt),q.side=Zt,q.needsUpdate=!0,ct=!0}}ct===!0&&(ie.updateMultisampleRenderTarget(at),ie.updateRenderTargetMipmap(at))}U.setRenderTarget(K,mt,tt),U.setClearColor(dt,Gt),Ut!==void 0&&(C.viewport=Ut),U.toneMapping=St}function un(m,M,N){let C=M.isScene===!0?M.overrideMaterial:null;for(let P=0,at=m.length;P<at;P++){let j=m[P],{object:K,geometry:mt,group:tt}=j,St=j.material;St.allowOverride===!0&&C!==null&&(St=C),K.layers.test(N.layers)&&g(K,M,N,mt,St,tt)}}function g(m,M,N,C,P,at){X!==null&&P.isNodeMaterial&&X.setObject(m,P),m.onBeforeRender(U,M,N,C,P,at),m.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,m.matrixWorld),m.normalMatrix.getNormalMatrix(m.modelViewMatrix),P.onBeforeRender(U,M,N,C,m,at),P.transparent===!0&&P.side===Ln&&P.forceSinglePass===!1?(P.side=An,P.needsUpdate=!0,U.renderBufferDirect(N,M,C,P,m,at),P.side=zi,P.needsUpdate=!0,U.renderBufferDirect(N,M,C,P,m,at),P.side=Ln):U.renderBufferDirect(N,M,C,P,m,at),m.onAfterRender(U,M,N,C,P,at)}function A(m){let M=0;for(let N of m)N.texture!==null&&M++;return M}function B(m,M,N){M.isScene!==!0&&(M=tn);let C=Qt.get(m),P=T.state.lights,at=T.state.shadowsArray,j=P.state.version,K=pt.getParameters(m,P.state,at,M,N,T.state.lightProbeGridArray),mt=pt.getProgramCacheKey(K),tt=C.programs;C.environment=m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial?M.environment:null,C.fog=M.fog;let St=m.isMeshStandardMaterial||m.isMeshLambertMaterial&&!m.envMap||m.isMeshPhongMaterial&&!m.envMap;C.envMap=R.get(m.envMap||C.environment,St),C.envMapRotation=C.environment!==null&&m.envMap===null?M.environmentRotation:m.envMapRotation,tt===void 0&&(m.addEventListener("dispose",Le),tt=new Map,C.programs=tt,C.programVariants=new Map);let Ut=tt.get(mt);if(Ut!==void 0){if(C.currentProgram===Ut&&C.lightsStateVersion===j)return k(m,K),Ut}else K.uniforms=pt.getUniforms(m),X!==null&&m.isNodeMaterial&&X.build(m,N,K),m.onBeforeCompile(K,U),Ut=pt.acquireProgram(K,mt),tt.set(mt,Ut),C.uniforms=K.uniforms;let ct=C.uniforms;return(!m.isShaderMaterial&&!m.isRawShaderMaterial||m.clipping===!0)&&(ct.clippingPlanes=ht.uniform),k(m,K),C.needsLights=ut(m),C.lightsStateVersion=j,C.needsLights&&(ct.ambientLightColor.value=P.state.ambient,ct.lightProbe.value=P.state.probe,ct.sunLights.value=P.state.sun,ct.sunLightShadows.value=P.state.sunShadow,ct.directionalLights.value=P.state.directional,ct.directionalLightShadows.value=P.state.directionalShadow,ct.spotLights.value=P.state.spot,ct.spotLightShadows.value=P.state.spotShadow,ct.rectAreaLights.value=P.state.rectArea,ct.ltc_1.value=P.state.rectAreaLTC1,ct.ltc_2.value=P.state.rectAreaLTC2,ct.pointLights.value=P.state.point,ct.pointLightShadows.value=P.state.pointShadow,ct.hemisphereLights.value=P.state.hemi,ct.sunShadowMatrix.value=P.state.sunShadowMatrix,ct.sunShadowCascade.value=P.state.sunShadowCascade,ct.directionalShadowMatrix.value=P.state.directionalShadowMatrix,ct.spotLightMatrix.value=P.state.spotLightMatrix,ct.spotLightMap.value=P.state.spotLightMap,ct.pointShadowMatrix.value=P.state.pointShadowMatrix),C.numLightProbeGrids=A(T.state.lightProbeGridArray),C.currentProgram=Ut,C.uniformsList=null,Ut}function Y(m,M,N,C,P){let at=Qt.get(m),j=at.currentProgram.id+","+C+","+P,K=at.programVariants.get(j);return K===void 0?(K=B(m,M,N),at.programVariants.set(j,K)):(at.currentProgram=K,at.uniformsList=null,at.outputColorSpace=C,at.toneMapping=P),K}function O(m){if(m.uniformsList===null){let M=m.currentProgram.getUniforms();m.uniformsList=Ps.seqWithValue(M.seq,m.uniforms)}return m.uniformsList}function k(m,M){let N=Qt.get(m);N.outputColorSpace=M.outputColorSpace,N.batching=M.batching,N.batchingColor=M.batchingColor,N.instancing=M.instancing,N.instancingColor=M.instancingColor,N.instancingMorph=M.instancingMorph,N.skinning=M.skinning,N.morphTargets=M.morphTargets,N.morphNormals=M.morphNormals,N.morphColors=M.morphColors,N.morphTargetsCount=M.morphTargetsCount,N.numClippingPlanes=M.numClippingPlanes,N.numIntersection=M.numClipIntersection,N.vertexAlphas=M.vertexAlphas,N.vertexTangents=M.vertexTangents,N.toneMapping=M.toneMapping}function z(m,M,N,C,P){M.isScene!==!0&&(M=tn),ie.resetTextureUnits();let at=M.fog,j=C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial?M.environment:null,K=Et===null?U.outputColorSpace:Et.isXRRenderTarget===!0?Et.texture.colorSpace:we.workingColorSpace,mt=C.isMeshStandardMaterial||C.isMeshLambertMaterial&&!C.envMap||C.isMeshPhongMaterial&&!C.envMap,tt=R.get(C.envMap||j,mt),St=C.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,Ut=!!N.attributes.tangent&&(!!C.normalMap||C.anisotropy>0),ct=!!N.morphAttributes.position,bt=!!N.morphAttributes.normal,Ot=!!N.morphAttributes.color,Tt=di;C.toneMapped&&(Et===null||Et.isXRRenderTarget===!0)&&(Tt=U.toneMapping);let Wt=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ue=Wt!==void 0?Wt.length:0,q=Qt.get(C),Rt=T.state.lights;if(Je===!0&&(on===!0||m!==xt)){let Se=m===xt&&C.id===rt;ht.setState(C,m,Se)}let Zt=!1,Be=!1;C.version===q.__version?q.needsLights&&q.lightsStateVersion!==Rt.state.version||P.isBatchedMesh&&q.batching===!1||!P.isBatchedMesh&&q.batching===!0||P.isBatchedMesh&&q.batchingColor===!0&&P._colorsTexture===null||P.isBatchedMesh&&q.batchingColor===!1&&P._colorsTexture!==null||P.isInstancedMesh&&q.instancing===!1||!P.isInstancedMesh&&q.instancing===!0||P.isSkinnedMesh&&q.skinning===!1||!P.isSkinnedMesh&&q.skinning===!0||P.isInstancedMesh&&q.instancingColor===!0&&P.instanceColor===null||P.isInstancedMesh&&q.instancingColor===!1&&P.instanceColor!==null||P.isInstancedMesh&&q.instancingMorph===!0&&P.morphTexture===null||P.isInstancedMesh&&q.instancingMorph===!1&&P.morphTexture!==null||q.envMap!==tt||C.fog===!0&&q.fog!==at||q.numClippingPlanes!==void 0&&(q.numClippingPlanes!==ht.numPlanes||q.numIntersection!==ht.numIntersection)||q.vertexAlphas!==St||q.vertexTangents!==Ut||q.morphTargets!==ct||q.morphNormals!==bt||q.morphColors!==Ot||q.morphTargetsCount!==ue||q.numLightProbeGrids!==A(T.state.lightProbeGridArray)?Zt=!0:(q.outputColorSpace!==K||q.toneMapping!==Tt)&&(Be=!0):(Zt=!0,q.__version=C.version);let ye=q.currentProgram;(Zt===!0||Be===!0)&&(ye=Be===!0?Y(C,M,P,K,Tt):B(C,M,P),X&&C.isNodeMaterial&&X.onUpdateProgram(C,ye,q));let Mn=!1,dn=!1,Gn=!1,Me=ye.getUniforms(),ge=q.uniforms;if(Ft.useProgram(ye.program)&&(Mn=!0,dn=!0,Gn=!0),C.id!==rt&&(rt=C.id,dn=!0),Mn||xt!==m){Ft.buffers.depth.getReversed()&&m.reversedDepth!==!0&&(m._reversedDepth=!0,m.updateProjectionMatrix()),Me.setValue(H,"projectionMatrix",m.projectionMatrix),Me.setValue(H,"viewMatrix",m.matrixWorldInverse);let Ce=Me.map.cameraPosition;Ce!==void 0&&Ce.setValue(H,kn.setFromMatrixPosition(m.matrixWorld)),Oe.logarithmicDepthBuffer&&Me.setValue(H,"logDepthBufFC",2/(Math.log(m.far+1)/Math.LN2)),(C.isMeshPhongMaterial||C.isMeshToonMaterial||C.isMeshLambertMaterial||C.isMeshBasicMaterial||C.isMeshStandardMaterial||C.isShaderMaterial)&&Me.setValue(H,"isOrthographic",m.isOrthographicCamera===!0),xt!==m&&(xt=m,dn=!0,Gn=!0)}if(q.needsLights&&(Rt.state.sunShadowMap.length>0&&Me.setValue(H,"sunShadowMap",Rt.state.sunShadowMap,ie),Rt.state.directionalShadowMap.length>0&&Me.setValue(H,"directionalShadowMap",Rt.state.directionalShadowMap,ie),Rt.state.spotShadowMap.length>0&&Me.setValue(H,"spotShadowMap",Rt.state.spotShadowMap,ie),Rt.state.pointShadowMap.length>0&&Me.setValue(H,"pointShadowMap",Rt.state.pointShadowMap,ie)),P.isSkinnedMesh){Me.setOptional(H,P,"bindMatrix"),Me.setOptional(H,P,"bindMatrixInverse");let Se=P.skeleton;Se&&(Se.boneTexture===null&&Se.computeBoneTexture(),Me.setValue(H,"boneTexture",Se.boneTexture,ie))}P.isBatchedMesh&&(Me.setOptional(H,P,"batchingTexture"),Me.setValue(H,"batchingTexture",P._matricesTexture,ie),Me.setOptional(H,P,"batchingIdTexture"),Me.setValue(H,"batchingIdTexture",P._indirectTexture,ie),Me.setOptional(H,P,"batchingColorTexture"),P._colorsTexture!==null&&Me.setValue(H,"batchingColorTexture",P._colorsTexture,ie));let ke=N.morphAttributes;if((ke.position!==void 0||ke.normal!==void 0||ke.color!==void 0)&&ft.update(P,N,ye),(dn||q.receiveShadow!==P.receiveShadow)&&(q.receiveShadow=P.receiveShadow,Me.setValue(H,"receiveShadow",P.receiveShadow)),(C.isMeshStandardMaterial||C.isMeshLambertMaterial||C.isMeshPhongMaterial)&&C.envMap===null&&M.environment!==null&&(ge.envMapIntensity.value=M.environmentIntensity),ge.dfgLUT!==void 0&&(ge.dfgLUT.value=P0()),dn){if(Me.setValue(H,"toneMappingExposure",U.toneMappingExposure),q.needsLights&&it(ge,Gn),at&&C.fog===!0&&Ct.refreshFogUniforms(ge,at),Ct.refreshMaterialUniforms(ge,C,Ht,te,T.state.transmissionRenderTarget[m.id]),q.needsLights&&q.numLightProbeGrids>0){let Se=w,Ce=0;for(let Qe of T.state.lightProbeGridArray)Qe.texture!==null&&(Se.textures[Ce]=Qe.texture,Se.min[Ce]=Qe.boundingBox.min,Se.max[Ce]=Qe.boundingBox.max,Se.resolution[Ce]=Qe.resolution,Ce++);for(let Qe in Se)Se[Qe].length=Ce;ge.probesSH.value=Se.textures,ge.probesMin.value=Se.min,ge.probesMax.value=Se.max,ge.probesResolution.value=Se.resolution}Ps.upload(H,O(q),ge,ie)}if(C.isShaderMaterial&&C.uniformsNeedUpdate===!0&&(Ps.upload(H,O(q),ge,ie),C.uniformsNeedUpdate=!1),C.isSpriteMaterial&&Me.setValue(H,"center",P.center),Me.setValue(H,"modelViewMatrix",P.modelViewMatrix),Me.setValue(H,"normalMatrix",P.normalMatrix),Me.setValue(H,"modelMatrix",P.matrixWorld),C.uniformsGroups!==void 0){let Se=C.uniformsGroups;for(let Ce=0,Qe=Se.length;Ce<Qe;Ce++){let Hn=Se[Ce];$t.update(Hn,ye),$t.bind(Hn,ye)}}return ye}function it(m,M){m.ambientLightColor.needsUpdate=M,m.lightProbe.needsUpdate=M,m.sunLights.needsUpdate=M,m.sunLightShadows.needsUpdate=M,m.directionalLights.needsUpdate=M,m.directionalLightShadows.needsUpdate=M,m.pointLights.needsUpdate=M,m.pointLightShadows.needsUpdate=M,m.spotLights.needsUpdate=M,m.spotLightShadows.needsUpdate=M,m.rectAreaLights.needsUpdate=M,m.hemisphereLights.needsUpdate=M}function ut(m){return m.isMeshLambertMaterial||m.isMeshToonMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isShadowMaterial||m.isShaderMaterial&&m.lights===!0}this.getActiveCubeFace=function(){return nt},this.getActiveMipmapLevel=function(){return $},this.getRenderTarget=function(){return Et},this.setRenderTargetTextures=function(m,M,N){let C=Qt.get(m);C.__autoAllocateDepthBuffer=m.resolveDepthBuffer===!1,C.__autoAllocateDepthBuffer===!1&&(C.__useRenderToTexture=!1),Qt.get(m.texture).__webglTexture=M,Qt.get(m.depthTexture).__webglTexture=C.__autoAllocateDepthBuffer?void 0:N,C.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(m,M){let N=Qt.get(m);N.__webglFramebuffer=M,N.__useDefaultFramebuffer=M===void 0},this.setRenderTarget=function(m,M=0,N=0){Et=m,nt=M,$=N;let C=null,P=!1,at=!1;if(m){let K=Qt.get(m);if(K.__useDefaultFramebuffer!==void 0){Ft.bindFramebuffer(H.FRAMEBUFFER,K.__webglFramebuffer),gt.copy(m.viewport),qt.copy(m.scissor),re=m.scissorTest,Ft.viewport(gt),Ft.scissor(qt),Ft.setScissorTest(re),rt=-1;return}else if(K.__webglFramebuffer===void 0)ie.setupRenderTarget(m);else if(K.__hasExternalTextures)ie.rebindTextures(m,Qt.get(m.texture).__webglTexture,Qt.get(m.depthTexture).__webglTexture);else if(m.depthBuffer){let St=m.depthTexture;if(K.__boundDepthTexture!==St){if(St!==null&&Qt.has(St)&&(m.width!==St.image.width||m.height!==St.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ie.setupDepthRenderbuffer(m)}}let mt=m.texture;(mt.isData3DTexture||mt.isDataArrayTexture||mt.isCompressedArrayTexture)&&(at=!0);let tt=Qt.get(m).__webglFramebuffer;m.isWebGLCubeRenderTarget?(Array.isArray(tt[M])?C=tt[M][N]:C=tt[M],P=!0):m.samples>0&&ie.useMultisampledRTT(m)===!1?C=Qt.get(m).__webglMultisampledFramebuffer:Array.isArray(tt)?C=tt[N]:C=tt,gt.copy(m.viewport),qt.copy(m.scissor),re=m.scissorTest}else gt.copy(Kt).multiplyScalar(Ht).floor(),qt.copy(Ae).multiplyScalar(Ht).floor(),re=de;if(N!==0&&(C=et),Ft.bindFramebuffer(H.FRAMEBUFFER,C)&&Ft.drawBuffers(m,C),Ft.viewport(gt),Ft.scissor(qt),Ft.setScissorTest(re),P){let K=Qt.get(m.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+M,K.__webglTexture,N)}else if(at){let K=M;for(let mt=0;mt<m.textures.length;mt++){let tt=Qt.get(m.textures[mt]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+mt,tt.__webglTexture,N,K)}}else if(m!==null&&N!==0){let K=Qt.get(m.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,K.__webglTexture,N)}rt=-1};function Q(m){let M=Qt.get(m);return(M.__readFormat!==m.format||M.__readType!==m.type)&&(M.__readFormat=m.format,M.__readType=m.type,M.__formatReadable=Oe.textureFormatReadable(m.format),M.__typeReadable=Oe.textureTypeReadable(m.type)),M}this.readRenderTargetPixels=function(m,M,N,C,P,at,j,K=0){if(!(m&&m.isWebGLRenderTarget)){ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let mt=Qt.get(m).__webglFramebuffer;if(m.isWebGLCubeRenderTarget&&j!==void 0&&(mt=mt[j],Array.isArray(mt)&&(mt=mt[0])),mt){Ft.bindFramebuffer(H.FRAMEBUFFER,mt);try{let tt=m.textures[K],St=tt.format,Ut=tt.type;m.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+K);let ct=Q(tt);if(ct.__formatReadable===!1){ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ct.__typeReadable===!1){ae("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}M>=0&&M<=m.width-C&&N>=0&&N<=m.height-P&&H.readPixels(M,N,C,P,It.convert(St),It.convert(Ut),at)}finally{let tt=Et!==null?Qt.get(Et).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,tt)}}},this.readRenderTargetPixelsAsync=async function(m,M,N,C,P,at,j,K=0){if(!(m&&m.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let mt=Qt.get(m).__webglFramebuffer;if(m.isWebGLCubeRenderTarget&&j!==void 0&&(mt=mt[j],Array.isArray(mt)&&(mt=mt[0])),mt)if(M>=0&&M<=m.width-C&&N>=0&&N<=m.height-P){Ft.bindFramebuffer(H.FRAMEBUFFER,mt);let tt=m.textures[K],St=tt.format,Ut=tt.type;m.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+K);let ct=Q(tt);if(ct.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ct.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let bt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,bt),H.bufferData(H.PIXEL_PACK_BUFFER,at.byteLength,H.STREAM_READ),H.readPixels(M,N,C,P,It.convert(St),It.convert(Ut),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Ot=Et!==null?Qt.get(Et).__webglFramebuffer:null;Ft.bindFramebuffer(H.FRAMEBUFFER,Ot);let Tt=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await Mh(H,Tt,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,bt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,at),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(bt),H.deleteSync(Tt),at}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(m,M=null,N=0){let C=Math.pow(2,-N),P=Math.floor(m.image.width*C),at=Math.floor(m.image.height*C),j=M!==null?M.x:0,K=M!==null?M.y:0;ie.setTexture2D(m,0),H.copyTexSubImage2D(H.TEXTURE_2D,N,0,0,j,K,P,at),Ft.unbindTexture()},this.copyTextureToTexture=function(m,M,N=null,C=null,P=0,at=0){let j,K,mt,tt,St,Ut,ct,bt,Ot,Tt=m.isCompressedTexture?m.mipmaps[at]:m.image;if(N!==null)j=N.max.x-N.min.x,K=N.max.y-N.min.y,mt=N.isBox3?N.max.z-N.min.z:1,tt=N.min.x,St=N.min.y,Ut=N.isBox3?N.min.z:0;else{let Me=Math.pow(2,-P);j=Math.floor(Tt.width*Me),K=Math.floor(Tt.height*Me),m.isDataArrayTexture?mt=Tt.depth:m.isData3DTexture?mt=Math.floor(Tt.depth*Me):mt=1,tt=0,St=0,Ut=0}C!==null?(ct=C.x,bt=C.y,Ot=C.z):(ct=0,bt=0,Ot=0);let Wt=It.convert(M.format),ue=It.convert(M.type),q;M.isData3DTexture?(ie.setTexture3D(M,0),q=H.TEXTURE_3D):M.isDataArrayTexture||M.isCompressedArrayTexture?(ie.setTexture2DArray(M,0),q=H.TEXTURE_2D_ARRAY):(ie.setTexture2D(M,0),q=H.TEXTURE_2D),Ft.activeTexture(H.TEXTURE0),Ft.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,M.flipY),Ft.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),Ft.pixelStorei(H.UNPACK_ALIGNMENT,M.unpackAlignment);let Rt=Ft.getParameter(H.UNPACK_ROW_LENGTH),Zt=Ft.getParameter(H.UNPACK_IMAGE_HEIGHT),Be=Ft.getParameter(H.UNPACK_SKIP_PIXELS),ye=Ft.getParameter(H.UNPACK_SKIP_ROWS),Mn=Ft.getParameter(H.UNPACK_SKIP_IMAGES);Ft.pixelStorei(H.UNPACK_ROW_LENGTH,Tt.width),Ft.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Tt.height),Ft.pixelStorei(H.UNPACK_SKIP_PIXELS,tt),Ft.pixelStorei(H.UNPACK_SKIP_ROWS,St),Ft.pixelStorei(H.UNPACK_SKIP_IMAGES,Ut);let dn=m.isDataArrayTexture||m.isData3DTexture,Gn=M.isDataArrayTexture||M.isData3DTexture;if(m.isDepthTexture){let Me=Qt.get(m),ge=Qt.get(M),ke=Qt.get(Me.__renderTarget),Se=Qt.get(ge.__renderTarget);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,ke.__webglFramebuffer),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,Se.__webglFramebuffer);for(let Ce=0;Ce<mt;Ce++)dn&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Qt.get(m).__webglTexture,P,Ut+Ce),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Qt.get(M).__webglTexture,at,Ot+Ce)),H.blitFramebuffer(tt,St,tt+j,St+K,ct,bt,ct+j,bt+K,H.DEPTH_BUFFER_BIT,H.NEAREST);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(P!==0||m.isRenderTargetTexture||Qt.has(m)){let Me=Qt.get(m),ge=Qt.get(M);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,F),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,st);for(let ke=0;ke<mt;ke++)dn?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Me.__webglTexture,P,Ut+ke):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Me.__webglTexture,P),Gn?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,ge.__webglTexture,at,Ot+ke):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ge.__webglTexture,at),P!==0?H.blitFramebuffer(tt,St,tt+j,St+K,ct,bt,ct+j,bt+K,H.COLOR_BUFFER_BIT,H.NEAREST):Gn?H.copyTexSubImage3D(q,at,ct,bt,Ot+ke,tt,St,j,K):H.copyTexSubImage2D(q,at,ct,bt,tt,St,j,K);Ft.bindFramebuffer(H.READ_FRAMEBUFFER,null),Ft.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else Gn?m.isDataTexture||m.isData3DTexture?H.texSubImage3D(q,at,ct,bt,Ot,j,K,mt,Wt,ue,Tt.data):M.isCompressedArrayTexture?H.compressedTexSubImage3D(q,at,ct,bt,Ot,j,K,mt,Wt,Tt.data):H.texSubImage3D(q,at,ct,bt,Ot,j,K,mt,Wt,ue,Tt):m.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,at,ct,bt,j,K,Wt,ue,Tt.data):m.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,at,ct,bt,Tt.width,Tt.height,Wt,Tt.data):H.texSubImage2D(H.TEXTURE_2D,at,ct,bt,j,K,Wt,ue,Tt);Ft.pixelStorei(H.UNPACK_ROW_LENGTH,Rt),Ft.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Zt),Ft.pixelStorei(H.UNPACK_SKIP_PIXELS,Be),Ft.pixelStorei(H.UNPACK_SKIP_ROWS,ye),Ft.pixelStorei(H.UNPACK_SKIP_IMAGES,Mn),at===0&&M.generateMipmaps===!0&&M.mipmapsAutoUpdate===!0&&H.generateMipmap(q),Ft.unbindTexture()},this.initRenderTarget=function(m){Qt.get(m).__webglFramebuffer===void 0&&ie.setupRenderTarget(m)},this.initTexture=function(m){m.isCubeTexture?ie.setTextureCube(m,0):m.isData3DTexture?ie.setTexture3D(m,0):m.isDataArrayTexture||m.isCompressedArrayTexture?ie.setTexture2DArray(m,0):ie.setTexture2D(m,0),Ft.unbindTexture()},this.resetState=function(){nt=0,$=0,Et=null,Ft.reset(),Lt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=we._getDrawingBufferColorSpace(t),e.unpackColorSpace=we._getUnpackColorSpace()}};var pe=105,xe=68,Rn=Math.PI*2,Pe=(i,t,e)=>i<t?t:i>e?e:i,ee=(i,t,e)=>i+(t-i)*e,Jn=i=>{i=String(i);let t=2166136261;for(let e=0;e<i.length;e++)t^=i.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0},ac=(i,t)=>Jn(i+":"+t)%1e4/1e4,Rr=i=>{let t=/^#?([0-9a-f]{6})$/i.exec(i||"");if(!t)return .5;let e=parseInt(t[1],16);return(.299*(e>>16)+.587*(e>>8&255)+.114*(e&255))/255},De=i=>i-pe/2,Ie=i=>i-xe/2,Uo={low:{n:"Niedrig",pr:1,aa:!1,shadows:!1,crowd:2500,tex:1024,mat:"lambert",seg:6},mid:{n:"Mittel",pr:1.35,aa:!0,shadows:!1,crowd:6e3,tex:2048,mat:"standard",seg:8},high:{n:"Hoch",pr:1.75,aa:!0,shadows:!0,smap:2048,crowd:13e3,tex:2048,mat:"standard",seg:10},ultra:{n:"Ultra",pr:2,aa:!0,shadows:!0,smap:4096,crowd:24e3,tex:4096,mat:"standard",seg:12}};function N0(){let i=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent),t="";try{let e=document.createElement("canvas"),n=e.getContext("webgl2")||e.getContext("webgl"),s=n&&n.getExtension("WEBGL_debug_renderer_info");t=s?String(n.getParameter(s.UNMASKED_RENDERER_WEBGL)):""}catch{}return i?/Adreno \(TM\) (6[4-9]\d|7\d\d|8\d\d)|Mali-G7[1-9]|Mali-G[7-9]\d\d|Apple/i.test(t)?"high":"mid":/RTX|RX [6-9]\d\d\d|Radeon RX 7|Arc A7/i.test(t)?"ultra":/GTX|Radeon|Iris Xe|Apple M/i.test(t)?"high":"mid"}var D0=()=>{let i=typeof G<"u"&&G.settings,t=i&&i.gfx3d||"auto";return t==="auto"?N0():t};function ji(i,t,e,n={}){let s=document.createElement("canvas");s.width=i,s.height=t;let r=s.getContext("2d");e(r,i,t);let a=new ir(s);return a.colorSpace=gn,n.repeat&&(a.wrapS=a.wrapT=gs),a.anisotropy=n.aniso||1,a}var Fo=6,Oo=pe+2*Fo,oc=xe+2*Fo;function U0(i,t,e){let n=i,s=Math.round(i*oc/Oo);return ji(n,s,r=>{let a=n/Oo,o=h=>(h+Fo)*a,c=h=>(h+Fo)*a,l=e?[38,112,52]:[52,128,58];r.fillStyle=`rgb(${l})`,r.fillRect(0,0,n,s);let u=18,x=pe/u;for(let h=-1;h<=u;h++)h%2||(r.fillStyle="rgba(255,255,255,0.055)",r.fillRect(o(h*x),0,x*a,s));let d=Math.round(n*s/90);for(let h=0;h<d;h++){let b=Math.random()*n,L=Math.random()*s;r.fillStyle=Math.random()<.5?"rgba(0,0,0,0.035)":"rgba(255,255,255,0.03)",r.fillRect(b,L,1+Math.random()*2,1+Math.random()*2)}for(let h of[0,pe]){let b=r.createRadialGradient(o(h),c(xe/2),0,o(h),c(xe/2),9*a);b.addColorStop(0,"rgba(120,95,60,0.22)"),b.addColorStop(1,"rgba(120,95,60,0)"),r.fillStyle=b,r.fillRect(o(h)-10*a,c(xe/2)-10*a,20*a,20*a)}r.strokeStyle="rgba(255,255,255,0.92)",r.lineWidth=Math.max(1.5,.12*a),r.lineJoin="miter";let p=(h,b,L,w)=>r.strokeRect(o(h),c(b),(L-h)*a,(w-b)*a);p(0,0,pe,xe),r.beginPath(),r.moveTo(o(pe/2),c(0)),r.lineTo(o(pe/2),c(xe)),r.stroke(),r.beginPath(),r.arc(o(pe/2),c(xe/2),9.15*a,0,Rn),r.stroke();let v=40.32/2,S=18.32/2;p(0,xe/2-v,16.5,xe/2+v),p(pe-16.5,xe/2-v,pe,xe/2+v),p(0,xe/2-S,5.5,xe/2+S),p(pe-5.5,xe/2-S,pe,xe/2+S);let f=Math.acos(5.5/9.15);r.beginPath(),r.arc(o(11),c(xe/2),9.15*a,-f,f),r.stroke(),r.beginPath(),r.arc(o(pe-11),c(xe/2),9.15*a,Math.PI-f,Math.PI+f),r.stroke();for(let[h,b,L]of[[0,0,0],[pe,0,Math.PI/2],[pe,xe,Math.PI],[0,xe,Math.PI*1.5]])r.beginPath(),r.arc(o(h),c(b),1*a,L,L+Math.PI/2),r.stroke();r.fillStyle="rgba(255,255,255,0.95)";for(let[h,b]of[[11,xe/2],[pe-11,xe/2],[pe/2,xe/2]])r.beginPath(),r.arc(o(h),c(b),.15*a,0,Rn),r.fill()},{aniso:t})}function F0(i,t){return ji(1024,64,(e,n,s)=>{let r=0,a=0;for(;r<n*2;){let o=t[a%t.length];e.fillStyle=o[0],e.fillRect(r,0,256,s),e.fillStyle=o[1];let c=40,l=i[a%i.length];do e.font=`900 ${c}px system-ui, sans-serif`,c-=2;while(c>14&&e.measureText(l).width>236);e.textBaseline="middle",e.textAlign="center",e.fillText(l,r+128,s/2+2),r+=256,a++}},{repeat:!0})}function au(){return ji(256,128,(i,t,e)=>{i.fillStyle="#f4f4f2",i.fillRect(0,0,t,e),i.fillStyle="#1b1b1f";let n=[[20,30],[84,70],[148,30],[212,70],[52,100],[116,104],[180,100],[244,104],[0,70],[116,12]];for(let[s,r]of n){i.beginPath();for(let a=0;a<5;a++){let o=a/5*Rn-Math.PI/2;i.lineTo(s+Math.cos(o)*13,r+Math.sin(o)*11)}i.closePath(),i.fill()}})}function ou(){return ji(64,64,(i,t)=>{let e=i.createRadialGradient(t/2,t/2,0,t/2,t/2,t/2);e.addColorStop(0,"rgba(0,0,0,0.55)"),e.addColorStop(.6,"rgba(0,0,0,0.25)"),e.addColorStop(1,"rgba(0,0,0,0)"),i.fillStyle=e,i.fillRect(0,0,t,t)})}function O0(i){return ji(16,256,(t,e,n)=>{let s=t.createLinearGradient(0,0,0,n);i?(s.addColorStop(0,"#05070d"),s.addColorStop(.55,"#0d1424"),s.addColorStop(1,"#2a3346")):(s.addColorStop(0,"#5b8fd1"),s.addColorStop(.6,"#a9c7e8"),s.addColorStop(1,"#dfe8ef")),t.fillStyle=s,t.fillRect(0,0,e,n)})}var B0={"VfB Stuttgart":{s:"#ffffff",h:"#ffffff",st:"#ffffff",n:"#111111",pat:"ring",pc:"#e32219"},"VfB Stuttgart II":{s:"#ffffff",h:"#ffffff",st:"#ffffff",n:"#111111",pat:"ring",pc:"#e32219"},"1. FC K\xF6ln":{s:"#ffffff",h:"#ffffff",st:"#ffffff",n:"#ed1c24"},"FC Bayern M\xFCnchen":{s:"#dc052d",h:"#dc052d",st:"#dc052d",n:"#ffffff"},"Borussia Dortmund":{s:"#fde100",h:"#111111",st:"#fde100",n:"#111111"},"FC Schalke 04":{s:"#004d9d",h:"#ffffff",st:"#004d9d",n:"#ffffff"},"FC St. Pauli":{s:"#6b4c3b",h:"#6b4c3b",st:"#6b4c3b",n:"#ffffff"},"Real Madrid":{s:"#ffffff",h:"#ffffff",st:"#ffffff",n:"#1c1c1c"}},wt=null;function lc(){if(wt)return;let i=typeof UI<"u"&&UI.live;if(!i)return;let t=i.Ms[i.focus];if(!t||!t.sim)return;let e=D0(),n=Uo[e]||Uo.mid,s=t.fx&&t.fx.m&&t.fx.m[5]!=null?t.fx.m[5]/60:15.5,r=s>=18||s<7,a=document.createElement("div");a.id="l3d",a.innerHTML=`<style>
#l3d{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9000;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#l3d .stage{position:absolute;left:0;top:0;transform-origin:0 0}
#l3d canvas{display:block;width:100%;height:100%}
#l3d .bug{position:absolute;left:2.2%;top:4%;display:flex;align-items:stretch;height:30px;font-weight:800;font-size:15px;color:#fff;filter:drop-shadow(0 2px 6px rgba(0,0,0,.45))}
#l3d .bug .clk{background:#0d1118;padding:0 10px;display:flex;align-items:center;font-variant-numeric:tabular-nums;border-radius:6px 0 0 6px;min-width:58px;justify-content:center}
#l3d .bug .tm{display:flex;align-items:center;gap:7px;padding:0 9px;background:rgba(22,28,38,.94)}
#l3d .bug .chip{width:6px;height:20px;border-radius:2px}
#l3d .bug .sc{background:#f2f2f2;color:#0d1118;padding:0 9px;display:flex;align-items:center;font-variant-numeric:tabular-nums;font-size:17px}
#l3d .bug .last{border-radius:0 6px 6px 0}
#l3d .bug .add{background:#e8212b;color:#fff;padding:0 7px;display:none;align-items:center;margin-left:4px;border-radius:5px;font-size:13px}
#l3d .ban{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);display:none;align-items:center;gap:10px;background:rgba(13,17,24,.93);color:#fff;padding:9px 18px;border-radius:8px;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#l3d .ban.goal{background:linear-gradient(90deg,#0d1118,#13251c);border-left:6px solid #2ee59d}
#l3d .ban .big{font-size:22px;font-weight:900;letter-spacing:.5px;color:#2ee59d}
#l3d .ban .card{width:12px;height:17px;border-radius:2px}
#l3d .tag{position:absolute;right:2.2%;top:4%;background:rgba(13,17,24,.86);color:#ffd34d;font-weight:800;font-size:12px;padding:6px 10px;border-radius:6px;display:none;letter-spacing:.4px}
#l3d .msg{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:rgba(13,17,24,.9);color:#fff;padding:16px 24px;border-radius:12px;text-align:center;display:none;font-weight:700}
#l3d .msg b{display:block;font-size:30px;margin-top:4px}
#l3d .menu{position:absolute;left:0;right:0;bottom:0;padding:10px 12px 14px;background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.55) 70%,rgba(0,0,0,0));display:none;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}
#l3d .menu button{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:7px 12px;font-weight:700;font-size:13px}
#l3d .menu button.on{background:#2ee59d;color:#0b0f14;border-color:#2ee59d}
#l3d .menu .sep{width:1px;height:22px;background:rgba(255,255,255,.2);margin:0 4px}
#l3d .hint{position:absolute;left:50%;top:10%;transform:translateX(-50%);color:rgba(255,255,255,.85);font-size:12px;background:rgba(0,0,0,.45);padding:5px 10px;border-radius:12px;transition:opacity 1s}
#l3d .wipe{position:absolute;inset:0;pointer-events:none;overflow:hidden;visibility:hidden}
#l3d .wipe i{position:absolute;top:-10%;height:120%;width:60%;left:-70%;transform:skewX(-18deg);background:var(--wc,#2ee59d)}
#l3d .wipe i:nth-child(2){background:#0d1118;width:50%}#l3d .wipe i:nth-child(3){background:var(--wc2,#f2f2f2);width:8%}
#l3d .wipe b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font-weight:900;font-size:26px;letter-spacing:3px;opacity:0}
#l3d .wipe.go{visibility:visible}#l3d .wipe.go i{animation:kpw .62s cubic-bezier(.6,0,.4,1) forwards}#l3d .wipe.go i:nth-child(2){animation-delay:.05s}#l3d .wipe.go i:nth-child(3){animation-delay:.1s}#l3d .wipe.go b{animation:kpwb .62s forwards}
@keyframes kpw{0%{left:-70%}100%{left:130%}}@keyframes kpwb{0%,25%{opacity:0}45%,60%{opacity:1}80%,100%{opacity:0}}
#l3d .var{position:absolute;right:2.2%;bottom:8%;display:none;align-items:center;gap:10px;max-width:55%;background:rgba(13,17,24,.94);color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:600;border-left:5px solid #7b5cff}#l3d .var b{background:#7b5cff;color:#fff;padding:3px 7px;border-radius:4px;font-size:13px;letter-spacing:1px}
#l3d .pso{position:absolute;left:50%;top:4%;transform:translateX(-50%);display:none;align-items:center;gap:8px;background:rgba(13,17,24,.94);color:#fff;padding:6px 12px;border-radius:8px;font-weight:800;font-size:13px}#l3d .pso .r{display:flex;gap:3px}#l3d .pso i{width:11px;height:11px;border-radius:50%;border:1.5px solid rgba(255,255,255,.5);display:inline-block}#l3d .pso .n{font-size:16px;padding:0 6px}
#l3d .lineup{position:absolute;right:2.5%;top:12%;display:none;gap:8px}#l3d .lineup .col{background:rgba(13,17,24,.92);color:#fff;padding:8px 12px;border-radius:8px;font-size:11.5px;line-height:1.5;min-width:130px}#l3d .lineup .hd{font-weight:800;font-size:12.5px;border-left:4px solid;padding-left:6px;margin-bottom:4px}#l3d .lineup b{display:inline-block;width:20px;color:#2ee59d}
#l3d .load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700}
</style><div class="stage"><canvas></canvas>
<div class="bug"><span class="clk">00:00</span><span class="tm"><span class="chip h"></span><span class="hn">HEI</span></span><span class="sc">0:0</span><span class="tm last"><span class="an">GAS</span><span class="chip a"></span></span><span class="add"></span></div>
<div class="wipe"><i></i><i></i><i></i><b>KABINENPREDIGT</b></div><div class="ban"></div><div class="var"></div><div class="pso"></div><div class="lineup"></div><div class="tag"></div><div class="msg"></div><div class="hint">Tippen f\xFCr Men\xFC</div><div class="menu"></div></div>`,document.body.appendChild(a);let o=a.querySelector(".stage"),c=a.querySelector("canvas"),l=g=>a.querySelector(g),u=new Lo({canvas:c,antialias:n.aa,powerPreference:"high-performance"});u.outputColorSpace=gn,u.toneMapping=pr,u.toneMappingExposure=r?1.05:.95,u.shadowMap.enabled=!!n.shadows,u.shadowMap.type=Ga;let x=Math.min(n.tex>=4096?16:8,u.capabilities.getMaxAnisotropy()),d=new Ks;d.background=O0(r),d.fog=new $s(r?725276:13096676,140,420);let p=new En(24,16/9,.5,900),v=new hr(r?12374783:14675967,r?1714712:4020780,r?.75:1);d.add(v);let S=new Ts(r?16774374:16773596,r?2.4:2.7);if(S.position.set(r?-40:-60,r?90:70,r?-55:45),d.add(S),d.add(S.target),n.shadows){S.castShadow=!0;let g=S.shadow.camera;g.left=-70,g.right=70,g.top=50,g.bottom=-50,g.near=10,g.far=260,S.shadow.mapSize.set(n.smap,n.smap),S.shadow.bias=-4e-4,S.shadow.normalBias=.02}if(r){let g=new Ts(15266047,.9);g.position.set(60,80,50),d.add(g)}let f=(g,A={})=>n.mat==="lambert"?new Es(Object.assign({color:g},A)):new or(Object.assign({color:g,roughness:.82,metalness:0},A)),h=new Ye;d.add(h);{let g=U0(n.tex,x,r),A=new qn(Oo,oc);A.rotateX(-Math.PI/2);let B=new jt(A,f(16777215,{map:g,roughness:.95}));B.receiveShadow=!0,h.add(B);let Y=new qn(Oo+60,oc+60);Y.rotateX(-Math.PI/2);let O=new jt(Y,f(r?2249516:3107381,{roughness:1}));O.position.y=-.02,O.receiveShadow=!0,h.add(O)}let b=[],L=f(16777215,{roughness:.4}),w=g=>{let A=new Ye,B=g<0?0:pe;A.position.set(De(B),0,0);let Y=.06,O=7.32/2,k=2.44,z=2*g,it=tt=>new fn(Y,Y,tt,n.seg);for(let tt of[-O-Y,O+Y]){let St=new jt(it(k+Y),L);St.position.set(0,(k+Y)/2,tt),St.castShadow=!0,A.add(St)}let ut=new jt(it(7.32+4*Y),L);ut.rotation.x=Math.PI/2,ut.position.set(0,k+Y/2,0),ut.castShadow=!0,A.add(ut);let Q=f(14540253);for(let tt of[-O-Y,O+Y]){let St=new jt(new fn(.03,.03,Math.hypot(Math.abs(z),k)),Q);St.position.set(z/2,k/2,tt),St.rotation.z=Math.atan2(z,k)*-1,A.add(St);let Ut=new jt(new fn(.03,.03,Math.abs(z)),Q);Ut.rotation.z=Math.PI/2,Ut.position.set(z/2,.03,tt),A.add(Ut)}let m=26,M=10,N=7,C=[],P=[],at=(tt,St,Ut)=>{let ct=C.length/3;for(let bt=0;bt<=Ut;bt++)for(let Ot=0;Ot<=St;Ot++){let Tt=tt(Ot/St,bt/Ut);C.push(Tt[0],Tt[1],Tt[2])}for(let bt=0;bt<=Ut;bt++)for(let Ot=0;Ot<=St;Ot++){let Tt=ct+bt*(St+1)+Ot;Ot<St&&P.push(Tt,Tt+1),bt<Ut&&P.push(Tt,Tt+St+1)}};at((tt,St)=>[z*(.55+.45*St),k*(1-St),-O+7.32*tt],m,M),at((tt,St)=>[z*.55*St,k,-O+7.32*tt],m,4);for(let tt of[-O,O])at((St,Ut)=>[z*(St*(.55+.45*Ut)),k*(1-Ut),tt],N,M);let j=new Float32Array(C),K=new _n;K.setAttribute("position",new Xn(j,3)),K.setIndex(P);let mt=new tr(K,new Ss({color:16777215,transparent:!0,opacity:r?.55:.7}));A.add(mt),b.push({g:A,geo:K,base:Float32Array.from(C),d:new Float32Array(C.length),v:new Float32Array(C.length),x0:B,sx:g}),h.add(A)};w(-1),w(1);let I=[];for(let[g,A]of[[0,0],[pe,0],[0,xe],[pe,xe]]){let B=new Ye;B.position.set(De(g),0,Ie(A));let Y=new jt(new fn(.02,.02,1.5,6),f(15921906));Y.position.y=.75,Y.castShadow=!0,B.add(Y);let O=new qn(.45,.32,6,2);O.translate(.225,0,0);let k=new jt(O,f(16765952,{side:Ln}));k.position.y=1.34,B.add(k),I.push({f:k,base:Float32Array.from(O.attributes.position.array),ph:Math.random()*6}),h.add(B)}let T=typeof club=="function"?club(t.h):null,_=typeof club=="function"?club(t.a):null,E=F0(["KABINENPREDIGT",(T&&T.name||"").toUpperCase().slice(0,14),"FAIR PLAY",(_&&_.name||"").toUpperCase().slice(0,14),"TOOOR!","NACHWUCHS"],[[T&&T.c1||"#c8102e",Rr(T&&T.c1)>.6?"#111":"#fff"],["#0d1118","#2ee59d"],[_&&_.c1||"#003da5",Rr(_&&_.c1)>.6?"#111":"#fff"],["#f2f2f2","#0d1118"]]);E.repeat.set(8,1);let V=[],U=(g,A,B,Y)=>{let O=new xn(B,.9,.12),k=E.clone();k.needsUpdate=!0,k.repeat.set(B/12,1);let z=new jt(O,[f(1118481),f(1118481),f(1118481),f(1118481),f(16777215,{map:k,emissive:16777215,emissiveMap:k,emissiveIntensity:r?.75:.35}),f(1118481)]);z.position.set(g,.45,A),z.rotation.y=Y,z.castShadow=!0,h.add(z),V.push(k)};U(0,Ie(xe)+4.2,pe+8,Math.PI),U(0,Ie(0)-4.2,pe+8,0),U(De(0)-5,-16,24,Math.PI/2),U(De(0)-5,16,24,Math.PI/2),U(De(pe)+5,-16,24,-Math.PI/2),U(De(pe)+5,16,24,-Math.PI/2);for(let g of[-11,11]){let A=new Ye;A.position.set(g,0,Ie(xe)+6.5);let B=new jt(new xn(7,2.1,2),f(1844275,{transparent:!0,opacity:.9}));B.position.y=1.05,A.add(B);let Y=new jt(new xn(6.6,.5,.8),f(g<0?T&&T.c1||"#c00":_&&_.c1||"#03a"));Y.position.set(0,.5,.3),A.add(Y),h.add(A)}let W={time:{value:0},excite:{value:0},psize:{value:(u.getPixelRatio,1*210)}};{let g=f(r?2764600:9080728,{roughness:1}),A=f(1448482,{roughness:1}),B=[[0,Ie(0)-9,pe+20,0,-1],[0,Ie(xe)+10,pe+20,0,1],[De(0)-10,0,xe+18,-1,0],[De(pe)+10,0,xe+18,1,0]],Y=34,O=19,k=[],z=[],it=[],ut=n.crowd,Q=[.3,.3,.2,.2],m=new le(T&&T.c1||"#c8102e"),M=new le(_&&_.c1||"#003da5"),N=new le;B.forEach(([j,K,mt,tt,St],Ut)=>{let ct=new Ye;ct.position.set(j,0,K),ct.rotation.y=Math.atan2(tt,St);let bt=new jt(new xn(mt,.4,Math.hypot(Y,O)),g);bt.rotation.x=-Math.atan2(O,Y),bt.position.set(0,O/2+.6,Y/2),bt.receiveShadow=!0,ct.add(bt);let Ot=new jt(new xn(mt,O+10,1),A);Ot.position.set(0,(O+10)/2,Y+.5),ct.add(Ot);let Tt=new jt(new xn(mt+2,.6,Y*.85),f(r?1317154:10133930,{roughness:.7}));Tt.position.set(0,O+9.5,Y*.55),Tt.rotation.x=-.06,ct.add(Tt);let Wt=new jt(new xn(mt,1.4,.3),A);Wt.position.set(0,.7,.2),ct.add(Wt),ct.updateMatrixWorld(!0);let ue=Math.round(ut*Q[Ut]),q=new J;for(let Rt=0;Rt<ue;Rt++){let Zt=Math.random(),ye=1.5+Math.random()*(Y-3),Mn=1.4+ye/Y*O+.35;q.set((Zt-.5)*(mt-3),Mn,ye).applyMatrix4(ct.matrixWorld),k.push(q.x,q.y,q.z);let dn=Ut===3&&Zt>.62,Gn=Ut===2||Ut<2&&Math.random()<.35;dn?N.copy(M).offsetHSL(0,0,(Math.random()-.5)*.15):Gn&&Math.random()<.7?N.copy(m).offsetHSL(0,0,(Math.random()-.5)*.2):N.setHSL(Math.random(),.15+Math.random()*.3,.2+Math.random()*.45),z.push(N.r,N.g,N.b),it.push(Math.random()*6.28,dn?1:Ut===2?1.6:.6+Math.random()*.6)}h.add(ct)});let C=new _n;C.setAttribute("position",new ze(k,3)),C.setAttribute("color",new ze(z,3)),C.setAttribute("ph",new ze(it,2));let P=new Zn({uniforms:Object.assign({night:{value:r?1:0}},W),transparent:!1,vertexColors:!0,vertexShader:"attribute vec2 ph; uniform float time; uniform float excite; uniform float psize; varying vec3 vC; void main(){ vec3 p = position; float e = excite * ph.y; p.y += abs(sin(time * (5.0 + ph.y * 2.0) + ph.x)) * 0.45 * e + sin(time * 1.3 + ph.x) * 0.03; vC = color; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = psize / -mv.z; gl_Position = projectionMatrix * mv; }",fragmentShader:"uniform float night; varying vec3 vC; void main(){ vec2 c = gl_PointCoord - vec2(0.5); float head = length(c - vec2(0.0, -0.28)) - 0.16; float body = max(abs(c.x) - 0.24, abs(c.y - 0.14) - 0.3); if (min(head, body) > 0.0) discard; vec3 skin = vec3(0.86, 0.68, 0.55); vec3 col = head < 0.0 ? skin : vC; gl_FragColor = vec4(col * (night > 0.5 ? 0.62 : 0.95), 1.0); }"}),at=new er(C,P);at.frustumCulled=!1,h.add(at)}for(let[g,A]of[[-70,-50],[70,-50],[-70,52],[70,52]]){let B=new Ye;B.position.set(g,0,A);let Y=new jt(new fn(.6,1.1,46,8),f(8028556));Y.position.y=23,B.add(Y);let O=new jt(new xn(9,5,1),f(2236962,{emissive:r?16774880:3355443,emissiveIntensity:r?2.2:.2}));O.position.set(0,47,0),O.lookAt(0,0,0),B.add(O),h.add(B)}let X=t.kit||{h:T&&T.c1||"#c00",a:_&&_.c2||"#03a",gh:"#f6c453",ga:"#b58cff",ref:"#111111"},et=(g,A)=>{if(!A)return"#ffffff";let B=(g||"").toLowerCase();return B===(A.c1||"").toLowerCase()?A.c2:B===(A.c2||"").toLowerCase()?A.c1:Rr(g)>.6?"#1a1a1a":"#f2f2f2"},F=(g,A,B)=>{let Y=A&&B0[A.name];return Y&&(g||"").toLowerCase()===(A.c1||"").toLowerCase()?{shirt:Y.s,shorts:Y.h,socks:Y.st,gk:B,ks:Y}:{shirt:g,shorts:et(g,A),socks:g,gk:B}},st=[F(X.h,T,X.gh),F(X.a,_,X.ga)],nt=["#f1c9a5","#e0ac85","#c68a62","#a8704b","#8a5636","#5f3a25","#f6d7bd"],$=["#1b1410","#3a2618","#6b4426","#a87a46","#d8b77a","#111111","#55402f"],Et={},rt=(g,A)=>{let B=g+":"+A;if(!Et[B]){let Y=new bs(g,A,3,n.seg);Y.translate(0,-(A/2+g),0),Et[B]=Y}return Et[B]},xt={},gt=g=>xt[g]||(xt[g]=f(g)),qt=n.shadows?null:ou(),re=new qn(1,1);re.rotateX(-Math.PI/2);let dt=qt?new Si({map:qt,transparent:!0,depthWrite:!1}):null,Gt=g=>g&&g.a&&typeof AI<"u"?Pe(.93+((g.a[AI.kra]||60)-60)/380,.88,1.1):1,Xt=(g,A)=>g&&g.p&&typeof pHeight=="function"?pHeight(g.p)/100:({TW:1.9,IV:1.88,ZDM:1.84,ST:1.84,ZM:1.8,LV:1.79,RV:1.79,ZOM:1.77,LA:1.76,RA:1.76,LM:1.77,RM:1.77}[g&&g.pos]||1.8)+(ac(A,"h")-.5)*.12;function te(g,A,B,Y,O){return ji(256,128,(k,z,it)=>{if(k.fillStyle=g,k.fillRect(0,0,z,it),A==="ring")k.fillStyle=B,k.fillRect(0,it*.3,z,it*.16);else if(A==="hoops"){k.fillStyle=B;for(let Q=0;Q<it;Q+=it/6)k.fillRect(0,Q,z,it/12)}else if(A==="stripes"){k.fillStyle=B;for(let Q=z/20;Q<z;Q+=z/10)k.fillRect(Q,0,z/20,it)}let ut=k.createLinearGradient(0,0,z,0);ut.addColorStop(0,"rgba(0,0,0,0)"),ut.addColorStop(.25,"rgba(0,0,0,0.13)"),ut.addColorStop(.5,"rgba(0,0,0,0)"),ut.addColorStop(.75,"rgba(0,0,0,0.13)"),ut.addColorStop(1,"rgba(0,0,0,0)"),k.fillStyle=ut,k.fillRect(0,0,z,it),Y!=null&&(k.textAlign="center",k.textBaseline="middle",k.fillStyle=O,k.font="900 64px system-ui, sans-serif",A==="ring"&&(k.strokeStyle=g,k.lineWidth=5,k.strokeText(String(Y),z/2,it*.5)),k.fillText(String(Y),z/2,it*.5),k.font="900 17px system-ui, sans-serif",k.fillText(String(Y),0,it*.62),k.fillText(String(Y),z,it*.62))})}let Ht={},ce=g=>Ht[g]||(Ht[g]=f(16777215,{map:ji(128,64,(A,B,Y)=>{A.fillStyle=g,A.fillRect(0,0,B,Y);let O=B*.25,k=Rr(g)<.45;A.fillStyle=k?"#1a1210":"#3a2a22";for(let z of[-1,1])A.fillRect(O+z*6.5-3.5,Y*.4,7,1.6);for(let z of[-1,1])A.fillStyle="#f4f1ec",A.beginPath(),A.ellipse(O+z*6.5,Y*.47,3,1.7,0,0,Rn),A.fill(),A.fillStyle="#2a1c14",A.beginPath(),A.arc(O+z*6.5,Y*.47,1.5,0,Rn),A.fill();A.fillStyle=k?"rgba(0,0,0,0.35)":"rgba(120,40,40,0.45)",A.fillRect(O-4,Y*.64,8,1.6)})})),Ke=(()=>{let g=new bs(.045,.15,3,8);return g.rotateX(Math.PI/2),g.scale(1,.75,1),g})();function Kt(g){let A=g.h/1.8,B=g.w||1,Y=new Ye,O=n.seg,k=.45*A,z=.42*A,it=k+z+.06*A,ut=new Ye;ut.position.y=it,Y.add(ut);let Q=new fn(.16*A*B,.175*A*B,.24*A,O*2);Q.scale(1,1,.72);let m=new jt(Q,gt(g.shorts));m.position.y=.03*A,ut.add(m);let M=new Ye;M.position.y=.12*A,ut.add(M);let N=new fn(.2*A*B,.158*A*B,.5*A,O*2,1);N.scale(1,1,.62);let C=g.num!=null||g.pat?f(16777215,{map:te(g.shirt,g.pat,g.pc,g.num,g.nc||"#fff")}):gt(g.shirt),P=new jt(N,[C,gt(g.shirt),gt(g.shirt)]);P.position.y=.26*A,M.add(P);for(let Ot of[-1,1]){let Tt=new jt(new Yn(.08*A*B,O,O-2),gt(g.shirt));Tt.scale.set(1,.8,.85),Tt.position.set(Ot*.195*A*B,.49*A,0),M.add(Tt)}let at=new jt(new fn(.05*A,.058*A,.11*A,8),gt(g.skin));at.position.y=.56*A,M.add(at);let j=new Ye;j.position.y=.69*A,M.add(j);let K=new jt(new Yn(.108*A,O+2,O),ce(g.skin));if(K.scale.set(.9,1.06,1),j.add(K),n.seg>=10){let Ot=new jt(new Yn(.08*A,O,O-2),gt(g.skin));Ot.scale.set(.95,.75,1),Ot.position.set(0,-.055*A,.018*A),j.add(Ot);let Tt=new jt(new ar(.017*A,.045*A,5),gt(g.skin));Tt.rotation.x=Math.PI/2,Tt.position.set(0,-.01*A,.11*A),j.add(Tt);for(let Wt of[-1,1]){let ue=new jt(new Yn(.022*A,6,5),gt(g.skin));ue.scale.set(.5,1,.8),ue.position.set(Wt*.097*A,-.005*A,-.005*A),j.add(ue)}}if(g.hair){let Ot=new jt(new Yn(.115*A,O+2,O,0,Rn,0,Math.PI*(g.hairLen||.45)),gt(g.hair));Ot.scale.set(.94,1.06,1.04),Ot.position.set(0,.012*A,-.01*A),Ot.rotation.x=-.25,j.add(Ot)}let tt=[],St=[];for(let Ot of[-1,1]){let Tt=new Ye;Tt.position.set(Ot*.225*A*B,.47*A,0),M.add(Tt),Tt.add(new jt(rt(.06*A*B,.07*A),gt(g.shirt)));let Wt=new jt(rt(.048*A*B,.19*A),gt(g.gk||g.long?g.shirt:g.skin));Tt.add(Wt);let ue=new Ye;ue.position.y=-.29*A,Tt.add(ue),ue.add(new jt(rt(.04*A*B,.18*A),gt(g.gk||g.long?g.shirt:g.skin)));let q=new jt(new Yn(g.gk?.06*A:.045*A,7,6),gt(g.gk?g.glove||"#f5f5f5":g.skin));q.scale.set(.8,1.15,.6),q.position.y=-.275*A,ue.add(q),tt.push({sh:Tt,el:ue,sd:Ot,hand:q});let Rt=new Ye;Rt.position.set(Ot*.092*A*B,0,0),ut.add(Rt);let Zt=new jt(new fn(.088*A*B,.082*A*B,.2*A,O),gt(g.shorts));Zt.position.y=-.06*A,Rt.add(Zt),Rt.add(new jt(rt(.068*A*B,k-.12*A),gt(g.skin)));let Be=new Ye;Be.position.y=-k,Rt.add(Be),Be.add(new jt(rt(.054*A,.05*A),gt(g.skin)));let ye=new jt(new fn(.056*A,.04*A,z-.08*A,O),gt(g.socks));ye.position.y=-.07*A-(z-.08*A)/2,Be.add(ye);let Mn=new Ye;Mn.position.y=-z,Be.add(Mn);let dn=new jt(Ke,gt(g.boot||"#111111"));dn.scale.setScalar(A),dn.position.set(0,.03*A,.05*A),Mn.add(dn),St.push({hip:Rt,kn:Be,an:Mn,sd:Ot})}let Ut=null,ct=null;if(g.flag){Ut=new Ye;let Ot=new jt(new fn(.008,.008,.55,5),gt("#222222"));Ot.position.y=-.2,Ut.add(Ot);let Tt=new jt(new qn(.36,.28),new Es({color:g.flag,side:Ln}));Tt.position.set(0,-.33,.18),Tt.rotation.y=Math.PI/2,Ut.add(Tt),Ut.position.y=-.27*A,tt[0].el.add(Ut)}g.ref&&(ct=new jt(new qn(.13,.18),new Si({color:16765952,side:Ln,toneMapped:!1})),ct.position.set(0,-.33*A,.03),ct.visible=!1,tt[0].el.add(ct)),Y.rotation.order="YXZ",Y.traverse(Ot=>{Ot.isMesh&&(Ot.castShadow=!0)});let bt=null;return dt&&(bt=new jt(re,dt),bt.scale.set(.9,1,.9),bt.position.y=.02,Y.add(bt)),{root:Y,hips:ut,torso:M,head:j,arms:tt,legs:St,s:A,legL:it,ph:Math.random()*6,yaw:0,kick:-9,kpow:.7,recv:-9,head_:-9,kf:g.left?1:-1,vx:0,vz:0,blob:bt,flagM:Ut,flagArm:0,cardM:ct}}let Ae=(g,A)=>{!g.flagM||g.flagArm===A||(g.arms[A].el.add(g.flagM),g.flagArm=A)},de=new Map,be=(g,A,B)=>{let Y=t.T[A],O=g.p&&g.p.id||g.id,k=st[A],z=g.pos==="TW",it=typeof shirtNo=="function"?shirtNo(Y,g):B+1,ut=z?k.gk:k.shirt,Q=!z&&k.ks,m=Q?Q.n:Rr(ut)>.6?"#111111":"#ffffff",M=nt[Jn(O+"s")%nt.length],N=ac(O,"b")<.06?null:$[Jn(O+"hc")%$.length],C=Kt({shirt:ut,shorts:z?ut:k.shorts,socks:z?ut:k.socks,skin:M,hair:N,hairLen:.35+ac(O,"hl")*.25,num:it,nc:m,pat:Q&&Q.pat,pc:Q&&Q.pc,h:Xt(g,O),w:Gt(g.p),left:g.p&&g.p.ft==="L",gk:z,glove:z?"#f0f0f0":null,boot:["#111111","#f2f2f2","#ff4f2e","#1fb6ff","#ffd400"][Jn(O+"bt")%5]});return C.gk=z,C.side=A,C.m=g,C.jmp=g.p&&g.p.a&&typeof AI<"u"?(g.p.a[AI.spr]||60)/100:.6,d.add(C.root),C},Ue=[Kt({shirt:X.ref||"#111111",shorts:"#111111",socks:"#111111",skin:nt[2],hair:$[0],h:1.82,ref:!0,boot:"#111111"}),Kt({shirt:X.ref||"#111111",shorts:"#111111",socks:"#111111",skin:nt[0],hair:$[2],h:1.78,ref:!0,flag:16765952}),Kt({shirt:X.ref||"#111111",shorts:"#111111",socks:"#111111",skin:nt[4],hair:$[5],h:1.8,ref:!0,flag:16765952})];Ue.forEach(g=>d.add(g.root));let Je=[];{let g=new fn(.06,.17,.32,10),A=f("#ff6a00"),B=new Yn(.11,14,10),Y=f(16777215,{map:au(),roughness:.45}),O=[];for(let it of[-36,-18,0,18,36])for(let ut of[Ie(0)-2.4,Ie(xe)+2.4])O.push([it,ut]);for(let it of[De(0)-3,De(pe)+3])for(let ut of[-13,13])O.push([it,ut]);for(let[it,ut]of O){let Q=new jt(g,A);Q.position.set(it,.16,ut),Q.castShadow=!0,d.add(Q);let m=new jt(B,Y);m.position.set(it,.39,ut),m.castShadow=!0,d.add(m)}let k=["#2b3a55","#2b3a55"];[[-27,Ie(0)-3.6],[27,Ie(0)-3.6],[-27,Ie(xe)+3.6],[27,Ie(xe)+3.6],[De(0)-4.2,-22],[De(0)-4.2,22],[De(pe)+4.2,-22],[De(pe)+4.2,22]].forEach(([it,ut],Q)=>{let m=Kt({shirt:k[0],shorts:k[1],socks:"#111111",skin:nt[Q%nt.length],hair:$[Q%$.length],h:1.45});m.root.position.set(it,0,ut),m.root.rotation.y=Math.atan2(-it,-ut),m.legs.forEach(M=>{M.hip.rotation.x=-1.45,M.kn.rotation.x=1.5}),m.hips.position.y=.42,m.arms.forEach(M=>{M.sh.rotation.x=-.5}),d.add(m.root),Je.push({k:m,x:it,z:ut,busy:-99})})}let on=[15212843,3116287].map(g=>{let A=new jt(new xn(.1,.04,xe+4),new Si({color:g,transparent:!0,opacity:.9,depthTest:!1}));return A.position.y=.03,A.renderOrder=5,A.visible=!1,d.add(A),A}),Ge=[];for(let g of[0,1]){let A=g===0?-11:11,B=g===0?T:_,Y=B&&B.c1||"#333333",O=Kt({shirt:"#1d222b",shorts:"#1d222b",socks:"#1d222b",skin:nt[(g*3+1)%nt.length],hair:$[(g+3)%$.length],h:1.8,long:!0,ref:!0,boot:"#111111"});O.root.position.set(A+(g?-3:3),0,Ie(xe)+2.2),O.root.rotation.y=Math.PI,d.add(O.root),Ge.push(O);for(let k=0;k<6;k++){let z=Kt({shirt:Y,shorts:"#1d222b",socks:"#1d222b",skin:nt[(k+g*2)%nt.length],hair:$[(k*3+g)%$.length],h:1.78+k%3*.04,long:!0});z.root.position.set(A-2.6+k*1.05,0,Ie(xe)+6.75),z.root.rotation.y=Math.PI,z.legs.forEach(it=>{it.hip.rotation.x=-1.45,it.kn.rotation.x=1.45}),z.hips.position.y=.52,z.arms.forEach(it=>{it.sh.rotation.x=-.4,it.el.rotation.x=-.8}),d.add(z.root)}}let kn=au(),We=new jt(new Yn(.11,18,12),f(16777215,{map:kn,roughness:.45}));We.castShadow=!0,d.add(We);let tn=new jt(re,new Si({map:qt||ou(),transparent:!0,depthWrite:!1,opacity:.8}));tn.scale.set(.35,1,.35),d.add(tn);let yn=typeof G<"u"&&G.settings||{},nn=yn.cam3d||"tv",H={tv:"TV-Regie",nah:"Nah",hinter:"Hinter dem Tor",hoch:"Taktik"},Ee={x:0,y:25,z:-66,tx:0,ty:0,tz:0,hf:38},Fe=!1,Oe=0,Ft=0,qe=()=>{let g=window.innerWidth,A=window.innerHeight;Fe=A>g*1.05,Oe=Fe?A:g,Ft=Fe?g:A,o.style.width=Oe+"px",o.style.height=Ft+"px",o.style.transform=Fe?`translate(${g}px,0) rotate(90deg)`:"none",u.setPixelRatio(Math.min(window.devicePixelRatio||1,n.pr)),u.setSize(Oe,Ft,!1),p.aspect=Oe/Ft,p.updateProjectionMatrix()};qe(),window.addEventListener("resize",qe),screen.orientation&&screen.orientation.addEventListener&&screen.orientation.addEventListener("change",qe);let Qt=!1,ie=l(".menu"),R=[["Echtzeit",1],["3\xD7",3],["10\xD7",10],["Normal",45]],y=()=>{let g=UI.live;if(!g)return;let A=g.mode==="hl"?g.hlSpeed:g.speed;ie.innerHTML=`<button data-a="2d">\u25E7 2D</button><span class="sep"></span><button data-a="play">${g.playing?"\u23F8":"\u25B6"}</button>${R.map(([B,Y])=>`<button data-sp="${Y}" class="${A===Y?"on":""}">${B}</button>`).join("")}<span class="sep"></span><button data-a="cam">\u{1F3A5} ${H[nn]}</button><button data-a="gfx">\u2699\uFE0F Grafik: ${(yn.gfx3d||"auto")==="auto"?"Auto ("+Uo[e].n+")":Uo[e].n}</button><span class="sep"></span><button data-a="x">\u2715 Schlie\xDFen</button>${Yt?'<button data-a="skip">\u23ED Einlaufen \xFCberspringen</button>':""}`};ie.addEventListener("click",g=>{g.stopPropagation();let A=g.target.closest("button");if(!A)return;let B=UI.live;if(!B)return;if(A.dataset.sp){let O=+A.dataset.sp;B.mode==="hl"?B.hlSpeed=O:(B.speed=O,G.settings&&(G.settings.speed3d=O))}let Y=A.dataset.a;if(Y==="skip"&&zt(B),Y==="play"&&(B.playing=!B.playing,B.tickT=performance.now()),Y==="cam"){let O=Object.keys(H);nn=O[(O.indexOf(nn)+1)%O.length],G.settings.cam3d=nn}if(Y==="gfx"){let O=["auto","low","mid","high","ultra"],k=G.settings.gfx3d||"auto";G.settings.gfx3d=O[(O.indexOf(k)+1)%O.length],typeof save=="function"&&save(),Cr(!0),lc();return}if(Y==="2d"||Y==="x"){B.tab="2d",Cr(),typeof renderLive=="function"&&renderLive(!0);return}typeof save=="function"&&save(),y()}),a.addEventListener("click",()=>{Qt=!Qt,ie.style.display=Qt?"flex":"none",Qt&&y(),l(".hint").style.opacity=0}),setTimeout(()=>{let g=l(".hint");g&&(g.style.opacity=0)},3500);{let g=l(".wipe");g.style.setProperty("--wc",X.h),g.style.setProperty("--wc2",X.a)}{let g=l(".bug .chip.h"),A=l(".bug .chip.a");g.style.background=X.h,A.style.background=X.a,l(".hn").textContent=(T&&T.short||"HEIM").slice(0,3).toUpperCase(),l(".an").textContent=(_&&_.short||"GAST").slice(0,3).toUpperCase()}let Z=new J;function vt(g,A,B,Y){let O=Pe(A/7.5,0,1),k=.95+A*.13;g.ph+=A*B/k*Math.PI;let z=g.ph,it=.3+g.kpow*.18,ut=Y-g.kick,Q=ut>=0&&ut<it,m=Q?ut/it:0,M=Y-g.recv,N=M>=0&&M<.32&&!Q,C=N?Math.sin(M/.32*Math.PI):0,P=Y-g.head_,at=P>=0&&P<.6,j=at?Math.sin(P/.6*Math.PI)*(.3+.25*g.jmp):0,K=A<.25,mt=Math.sin(Y*2.2+g.ph)*.006;for(let ct of g.legs){let bt=z+(ct.sd>0?0:Math.PI),Tt=-Math.sin(bt)*(.12+.85*O),Wt=Math.max(0,Math.cos(bt))*(.2+1.35*O)+.08+.15*O,ue=Math.max(0,-Math.cos(bt))*.3*O;K&&(Tt=g.gk?-.25:-.04,Wt=g.gk?.5:.1,ue=0);let q=ct.sd===(g.kleg||g.kf);if(Q){let Rt=g.kpow;q?(Tt=m<.42?ee(-.1,.55+.45*Rt,m/.42):ee(.55+.45*Rt,-.7-.8*Rt,Math.min(1,(m-.42)/.3)),Wt=m<.42?ee(.3,1.2+.4*Rt,m/.42):ee(1.2+.4*Rt,.1,Math.min(1,(m-.42)/.22)),ue=.25):(Tt=-.12,Wt=.35,ue=0)}else N&&q&&(Tt=-.55*C,Wt=.55*C+.1,ue=.2*C);at&&(Tt=-.35*j,Wt=.9*j+Wt*(1-j)),ct.hip.rotation.x=Tt,ct.kn.rotation.x=Wt,ct.an.rotation.x=ue,ct.hip.rotation.z=0}for(let ct of g.arms){let bt=z+(ct.sd>0?Math.PI:0);ct.sh.rotation.set(Math.sin(bt)*(.1+.8*O),0,ct.sd*(.1+.06*O)),ct.el.rotation.set(-(.3+1.05*O),0,0),K&&(ct.sh.rotation.x=g.gk?-.55:.05,ct.sh.rotation.z=ct.sd*(g.gk?.45:.1),ct.el.rotation.x=g.gk?-.7:-.2),Q&&(ct.sh.rotation.z=ct.sd*(ct.sd===(g.kleg||g.kf)?.35:.95)*g.kpow+ct.sd*.2,ct.sh.rotation.x=ct.sd===(g.kleg||g.kf)?-.4:.3),at&&(ct.sh.rotation.x=ee(ct.sh.rotation.x,-1.2,j),ct.sh.rotation.z=ct.sd*.5*j),g.catchA&&(ct.sh.rotation.x=-2.7,ct.sh.rotation.z=ct.sd*.25,ct.el.rotation.x=-.25)}let tt=.03+.24*O+(g.gk&&K?.25:0)+(Q?m<.42?-.1:.12*g.kpow:0)+(at?.35*Math.sin(P/.6*Math.PI*2-.6)*j:0)+C*.12;g.torso.rotation.set(tt,Math.sin(z)*.13*O+(Q?(g.kleg||g.kf)*-.35*Math.sin(m*Math.PI):0),0),g.head.rotation.x=-tt*.6;let St=Math.abs(Math.sin(z))*.055*O-.02*O,Ut=g.gk&&K?-.16*g.s:K?mt:0;g.hips.position.y=g.legL+St+Ut+j-C*.05-(Q&&m>.35&&m<.7?.04:0),g.blob&&(g.blob.position.y=.02-j,g.blob.scale.setScalar(.9-j*.5))}let pt=(g,A,B,Y=A>0?1:0)=>{let O=g.arms[Y];return O.sh.rotation.set(0,0,A*B),O.el.rotation.set(0,0,0),Y},Ct=(g,A,B)=>{let Y=g.arms[A];Y.sh.rotation.set(-B,0,Y.sd*.05),Y.el.rotation.set(0,0,0)},Pt=g=>{for(let A of de.values())if(A.m&&A.m.p&&A.m.p.id===g&&A.root.visible)return A;return null},lt=(g,A,B)=>{let Y=null,O=1e9;for(let k of de.values()){if(!k.root.visible||B!=null&&k.side!==B)continue;let z=Math.hypot(k.root.position.x-g,k.root.position.z-A);z<O&&(O=z,Y=k)}return Y},ht=g=>{for(let A of de.values())if(A.gk&&A.side===g&&A.root.visible)return A;return null},Nt=(g,A)=>{let B=[];for(let Y of de.values())Y.root.visible&&!Y.gk&&(A==null||Y.side===A)&&Y.root.position.x*g>pe/2-17&&Math.abs(Y.root.position.z)<20&&B.push(Y);return B.length?B[Jn(B.length+":"+Math.floor(wt.ctxT||0))%B.length]:null};function D(g,A,B,Y,O,k,z){let it=t.ev.find(C=>C.t==="goal"&&C.h===g.half&&Y>=C.c+1.2&&Y<C.c+26),ut=!it&&t.ev.find(C=>(C.t==="yel"||C.t==="red"||C.t==="gelbrot")&&C.h===g.half&&Y>=C.c+.3&&Y<C.c+9),Q=!it&&!ut&&t.ev.find(C=>C.t==="sub"&&C.h===g.half&&Y>=C.c&&Y<C.c+5),m=O.call||"",M=it?"g"+it.c:ut?"k"+ut.c:Q?"s"+Q.c:m?"c"+m+(wt.callT||0):g.ht||g.done?"end":"live";if(M==="live")return wt.ctxK!=="live"&&(wt.ctxK="live",wt.lv={sh:null,t0:Y,mainT:Y-3}),ft(g,Y,O,k,z);if(!it&&m){for(let C=B+1;C<A.length&&A[C].c-Y<2.5;C++)if(A[C].h===O.h&&!A[C].call)return null}if(M!==wt.ctxK){wt.ctxK=M,wt.ctxT=Y;let C=[],P=(j,K,mt)=>C.push(Object.assign({k:j,d:K},mt||{})),at=j=>j===0?1:-1;if(it){let j=Pt(it.p);P("main",1.4),j&&P("close",5,{f:j,ang:.3}),P("crowd",3,{end:it.side===0?-1:1}),j&&P("half",3.5,{f:j,ang:-.4}),P("bench",3,{side:it.side});let K=ht(1-it.side);K&&P("close",3,{f:K}),P("main",99)}else if(ut){P("close",2.2,{f:de.get(ut.v)||Ue[0]}),P("close",3.8,{f:Ue[0],ang:.5});let j=Pt(ut.p);j&&P("close",3,{f:j}),P("main",99)}else if(Q){P("main",.5);let j=Pt(Q.inn);j&&P("half",3.5,{f:j}),P("bench",3,{side:Q.side}),P("main",99)}else if(M==="end")P("stadium",99);else if(/Ecke/.test(m)){let j=k>=0?1:-1,K=lt(k,z);P("main",2.2),K&&P("close",3.5,{f:K}),P("goalcam",3.5,{end:j});let mt=Nt(j);mt&&P("close",3,{f:mt,ang:.6});let tt=ht(j>0?1:0);tt&&P("close",2.5,{f:tt}),P("main",99)}else if(/🎯|Elfmeter/.test(m)){let j=k>=0?1:-1,K=lt(k,z);P("main",2.5),K&&P("close",4,{f:K});let mt=ht(j>0?1:0);mt&&P("close",3.5,{f:mt}),P("crowd",3,{end:-j}),K&&P("half",3,{f:K,ang:.5}),P("bench",2.5,{side:j>0?0:1}),P("main",99)}else if(/🦶/.test(m)&&!/Abseits/.test(m)){let j=lt(k,z);P("main",2.5),j&&P("close",3.2,{f:j}),P("close",2.6,{f:Ue[0],ang:-.4}),P("main",99)}else P("main",99);wt.seq=C,wt.seqI=0,wt.seqT=Y}for(;wt.seqI<wt.seq.length-1&&Y-wt.seqT>wt.seq[wt.seqI].d;)wt.seqT+=wt.seq[wt.seqI].d,wt.seqI++;let N=wt.seq[wt.seqI];return!N||N.k==="main"?null:(N.t0=wt.ctxK+wt.seqI,N)}function ft(g,A,B,Y,O){let k=wt.lv,z=B.car?de.get(B.car):null,it=A-k.t0,ut=k.sh&&it<k.sh.max&&(k.sh.f?k.sh.f.root.visible:!0)&&(!k.sh.needCar||z&&z===k.sh.f);if(k.sh&&!ut&&it<(k.sh.min||0)||k.sh&&ut)return k.sh;if(k.sh&&(k.sh=null,k.mainT=A),A-k.mainT<4)return null;let Q=M=>(M.t0="L"+A.toFixed(1),k.sh=M,k.t0=A,M),m=t.ev.find(M=>(M.t==="save"||M.t==="miss"||M.t==="post")&&M.h===g.half&&A>=M.c+.8&&A<M.c+3&&(M.xg||0)>.07);if(m&&(!z||z.gk||B.call)){let M=Pt(m.p);if(M)return Q({k:"close",f:M,min:2.2,max:2.8})}if(z&&!z.gk){let M=z.side===0?1:-1,N=z.root.position,C=N.x*M>5,P=99;for(let at of de.values())at.side!==z.side&&at.root.visible&&(P=Math.min(P,Math.hypot(at.root.position.x-N.x,at.root.position.z-N.z)));if(C&&P<3&&(z.spd||0)>2.5&&N.x*M<pe/2-14)return Q({k:"follow",f:z,min:2.5,max:6,needCar:!0});if((z.spd||0)>6.2&&(z.dirX||0)*M>4.5)return Q({k:"tight",f:z,min:3,max:7,needCar:!1})}return A-k.mainT>22&&Jn(Math.floor(A/7)+"z")%4===0&&Math.abs(Y)<30?Q({k:"tight",min:5,max:7}):null}function ot(){let g=l(".wipe");g&&(g.classList.remove("go"),g.offsetWidth,g.classList.add("go"))}function Dt(g,A,B,Y,O){let k=g.m.id,z=UI.live&&UI.live.half,it=null;for(let ut=t.ev.length-1;ut>=0;ut--){let Q=t.ev[ut];if(Q.h===z){if(Q.c<B-4)break;if(!(Q.c>B+.7)&&((Q.t==="save"||Q.t==="pensave")&&Q.k===k||Q.t==="goal"&&!Q.pen&&g.side===1-Q.side||Q.t==="cross"&&Q.cl===k)){it=Q;break}}}if(!it){g.dv=null;return}if(!g.dv||g.dv.e!==it){let ut=$e(A,it.h,it.c-.01),Q=Math.max(0,ut-1);if(!A[ut]||A[ut].h!==it.h)return;let m=A[ut].b,M=A[Q].b,N=Math.max(.05,A[ut].c-A[Q].c),C=Math.max(0,it.c-A[ut].c),P=[m[0]+(m[0]-M[0])/N*C,m[1]+(m[1]-M[1])/N*C,Math.max(0,(m[2]||0)+((m[2]||0)-(M[2]||0))/N*C)],at=De(P[1]),j=Ie(P[0]),K=P[2]||0;g.dv0={x:at,z:j,y:K};let mt={x:Math.cos(g.yaw),z:-Math.sin(g.yaw)},tt=(at-Y)*mt.x+(j-O)*mt.z,St=it.t==="cross",Ut=K>1.5,ct=it.t==="goal",bt=St?it.fa?"faust":"fang":Math.abs(tt)<.7?Ut?"fangH":"fangL":Math.abs(tt)<1.8&&!Ut?"schritt":"flug",Ot=null;ct&&(it.d||0)>=17&&Math.abs(tt)>1.3?(bt="flug",Ot=Math.max(.6,Math.min(Math.abs(tt)-.22,2.7))):ct&&((it.d||20)<9&&Math.abs(tt)>.6?(bt="schritt",Ot=.45):Math.abs(tt)<.7?(bt="schritt",Ot=.6):Ot=Math.max(.3,Math.min(Math.abs(tt)-.5,2.3)));let Tt=it.c;g.dv={e:it,type:bt,dl:Pe(tt,-3,3),bh:Pe(K,0,2.6),t0:Tt-(St?.45:bt==="flug"?.42:.3),ax:mt,goal:ct,reach:Ot,at:{x:at,z:j,y:K}},wt.lastSave=it.t==="save"||it.t==="pensave"?{c:it.c,h:it.h,at:g.dv.at}:wt.lastSave}g.dv.none||It(g,g.dv,B-g.dv.t0)}function It(g,A,B){if(B<0)return;let Y=Math.sign(A.dl)||1,O=g.arms[0],k=g.arms[1];if(A.type==="flug"||A.type==="schritt"){let z=A.type==="flug",it=z?.55:.4,ut=Pe(B/it,0,1),Q=Math.sin(Math.min(1,B/it)*Math.PI),M=(A.reach!=null?A.reach:z?Math.min(Math.abs(A.dl),2.4):Math.min(Math.abs(A.dl),1.2))*(B<it?ut:1)*Y;g.root.position.x+=A.ax.x*M,g.root.position.z+=A.ax.z*M;let N=(z?1.25+Math.min(.3,A.bh*.1):.45)*(B<it+.9?Math.min(1,B/(it*.7)):Math.max(0,1-(B-it-.9)/.6));g.root.rotation.z=-Y*N,g.hips.position.y=g.legL*(z?.55:.85)+Q*(z?.25+A.bh*.42:.1)-(B>it?.35*Math.min(1,(B-it)/.3)*(B<it+1.2?1:Math.max(0,1-(B-it-1.2)/.5)):0);for(let C of[O,k])C.sh.rotation.set(-2.6-(C.sd===Y?.25:0),0,C.sd*.15),C.el.rotation.set(-.15,0,0);for(let C of g.legs)C.hip.rotation.x=C.sd===Y?-.2:.3,C.kn.rotation.x=C.sd===Y?.3:.9;A.goal&&B>it&&(g.head.rotation.x=.4)}else if(A.type==="fangL"){let z=Math.sin(Pe(B/.5,0,1)*Math.PI/2);g.hips.position.y-=.32*z,g.torso.rotation.x=.55*z;for(let it of[O,k])it.sh.rotation.set(-.9*z,0,-it.sd*.15*z),it.el.rotation.set(-.5*z,0,0);for(let it of g.legs)it.hip.rotation.x=-.8*z,it.kn.rotation.x=1.3*z}else if(A.type==="fangH"){let z=Pe(B/.35,0,1);for(let it of[O,k])it.sh.rotation.set(-2.5*z,0,-it.sd*.1),it.el.rotation.set(-.35,0,0);g.hips.position.y+=Math.sin(Pe(B/.6,0,1)*Math.PI)*.2}else{let z=Pe(B/.45,0,1),it=Math.sin(Pe(B/.75,0,1)*Math.PI);if(g.hips.position.y+=it*.55,g.legs.forEach(ut=>{ut.sd===g.kf&&(ut.hip.rotation.x=-1.1*it,ut.kn.rotation.x=1.4*it)}),A.type==="faust"){let ut=B>.35&&B<.6;for(let Q of[O,k])Q.sh.rotation.set(ut?-2.9:-2.2*z,0,-Q.sd*.12),Q.el.rotation.set(ut?0:-1.2,0,0)}else for(let ut of[O,k])ut.sh.rotation.set(-2.7*z+(B>.55?Math.min(1.5,(B-.55)*4):0),0,-ut.sd*.2),ut.el.rotation.set(B>.55?-1.4:-.3,0,0)}}function Lt(g,A){let B=g.m.id,Y=UI.live&&UI.live.half,O=null,k=0;for(let ut=t.ev.length-1;ut>=0;ut--){let Q=t.ev[ut];if(Q.h===Y){if(Q.c<A-6)break;if(!(Q.c>A+.3)&&(Q.t==="foul"||Q.t==="yel"||Q.t==="red"||Q.t==="gelbrot"||Q.t==="pen")){if(Q.p===B&&Q.t!=="pen"){O=Q,k=1;break}if(Q.v===B){O=Q,k=2;break}}}}if(!O)return;let z=A-O.c+.25;if(z<0)return;let it=O.t==="red"||O.t==="gelbrot"||O.tac||O.fk==="hart"||O.fk==="hinten";if(k===1){if(it&&z<1.6){let ut=Math.min(1,z/.25),Q=z>1?Math.min(1,(z-1)/.6):0;g.root.rotation.x=-1.15*ut*(1-Q),g.hips.position.y=ee(g.hips.position.y,.35,ut*(1-Q)),g.legs.forEach(M=>{M.hip.rotation.x=M.sd===g.kf?-1.5*ut:-.4*ut,M.kn.rotation.x=M.sd===g.kf?.1:1.6*ut}),g.arms.forEach(M=>{M.sh.rotation.set(-.6,0,M.sd*1.1*ut)});let m=[Math.sin(g.yaw),Math.cos(g.yaw)];g.root.position.x+=m[0]*1.2*ut*(1-Q),g.root.position.z+=m[1]*1.2*ut*(1-Q)}else if(z<.5){let ut=g.legs.find(Q=>Q.sd===g.kf);ut.hip.rotation.x=-.9*Math.sin(z/.5*Math.PI),g.arms[1].sh.rotation.set(-1.4,0,.3)}}else{let ut=O.t==="red"?5:it||O.t==="yel"?3.2:1.6,Q=.45;if(z<Q+ut+.8){let m=Math.min(1,z/Q),M=z>Q+ut?(z-Q-ut)/.8:0;g.root.rotation.x=1.45*m*(1-M),g.hips.position.y=ee(g.hips.position.y,g.legL*.9,m),g.arms.forEach(N=>{N.sh.rotation.set(-2.4*m*(1-M),0,N.sd*.4),N.el.rotation.set(-.6,0,0)}),z>Q+.4&&M===0&&(g.legs.forEach(N=>{N.sd===g.kf&&(N.hip.rotation.x=-.9,N.kn.rotation.x=1.6+Math.sin(A*3)*.2)}),g.arms[0].sh.rotation.set(-.9,0,.2),g.arms[0].el.rotation.set(-1.3,0,0))}}}let $t=["arme","knie","faust","sprung","wappen","flieger"];function me(g,A,B){let Y=t.ev.find(z=>z.t==="goal"&&z.h===(UI.live&&UI.live.half)&&A>=z.c&&A<z.c+20),O=g.arms[0],k=g.arms[1];if(Y){let z=A-Y.c,it=g.m.p&&g.m.p.id;if(it===Y.p&&z<9){let ut=$t[Jn(it+"jubel")%$t.length],Q=Math.min(1,z/.6);if(ut==="arme"||ut==="flieger")O.sh.rotation.set(-.2,0,-1.45*Q),k.sh.rotation.set(-.2,0,1.45*Q),O.el.rotation.set(0,0,0),k.el.rotation.set(0,0,0),ut==="flieger"&&(g.root.rotation.z=Math.sin(z*2.2)*.3);else if(ut==="knie"){if(z>1.6&&z<4.5){let m=Math.min(1,(z-1.6)/.3);g.hips.position.y=ee(g.hips.position.y,g.legL*.42,m),g.legs.forEach(M=>{M.hip.rotation.x=-.15,M.kn.rotation.x=2.3*m}),g.torso.rotation.x=-.45*m}O.sh.rotation.set(-.4,0,-2.2*Q),k.sh.rotation.set(-.4,0,2.2*Q),O.el.rotation.set(-.3,0,0),k.el.rotation.set(-.3,0,0)}else if(ut==="faust"){let m=Math.abs(Math.sin(z*5));k.sh.rotation.set(-.6-m*.8,0,.4),k.el.rotation.set(-1.9+m*.6,0,0),g.torso.rotation.x=.25}else if(ut==="sprung"){let m=z>1.8&&z<2.5?Math.sin((z-1.8)/.7*Math.PI):0;g.hips.position.y+=m*.6,k.sh.rotation.set(-3,0,.2),k.el.rotation.set(-.4,0,0),g.legs.forEach(M=>{M.kn.rotation.x+=m*1.2})}else O.sh.rotation.set(-1.25,0,.35),O.el.rotation.set(-1.9,0,0),k.sh.rotation.set(-.3,0,.6*Q),k.el.rotation.set(-.6,0,0);return}g.side===Y.side?z>2.5&&z<16&&Math.hypot(g.root.position.x-De(B.b[1]),0)<999&&(Jn(g.m.id+"j")%2===0&&!g.gk?(O.sh.rotation.set(-2.7,0,-.3),k.sh.rotation.set(-2.7,0,.3),O.el.rotation.set(-.3,0,0),k.el.rotation.set(-.3,0,0),g.hips.position.y+=Math.abs(Math.sin(A*6+g.m.id))*.12):(O.sh.rotation.set(-1.4,0,.5),k.sh.rotation.set(-1.4,0,-.5),O.el.rotation.set(-.8,0,0),k.el.rotation.set(-.8,0,0))):z>1&&z<14&&(g.gk&&z<5?(g.hips.position.y=g.legL*.55,g.legs.forEach(ut=>{ut.hip.rotation.x=.2,ut.kn.rotation.x=1.9}),g.torso.rotation.x=.5,O.sh.rotation.set(-.2,0,-.2),k.sh.rotation.set(-.2,0,.2)):Jn(g.m.id+"e")%3!==0?(O.sh.rotation.set(.1,0,-.55),k.sh.rotation.set(.1,0,.55),O.el.rotation.set(-1.8,0,.3),k.el.rotation.set(-1.8,0,-.3),g.head.rotation.x=.35):(O.sh.rotation.set(-2.5,0,-.1),k.sh.rotation.set(-2.5,0,.1),O.el.rotation.set(-2.2,0,0),k.el.rotation.set(-2.2,0,0)));return}if(g.gk&&B.call&&/Elfmeter/.test(B.call)){let z=T&&B.call.endsWith(" "+T.short);(z&&g.side===1||!z&&g.side===0)&&(g.hips.position.y+=Math.abs(Math.sin(A*5.5))*.14,O.sh.rotation.set(-.3,0,-1-Math.sin(A*3)*.2),k.sh.rotation.set(-.3,0,1+Math.sin(A*3)*.2),O.el.rotation.set(-.2,0,0),k.el.rotation.set(-.2,0,0))}}function At(g,A,B,Y){let O=t.ev.filter(q=>q.t==="pso"&&q.h===g.half);if(!O.length||A<O[0].c-30||A>O[O.length-1].c+40)return!1;let k=O[0];for(let q of O)q.c-20<=A&&(k=q);let z=A-k.c,it=pe/2-11,ut=pe/2-.3,Q=Pt(k.p),m=ht(1-k.side),M=ht(k.side),N=[0,0];for(let q of de.values()){if(!q.root.visible||q===Q||q.gk)continue;let Rt=N[q.side]++,Zt=q.side===0?-1.2-Rt*.85:1.2+Rt*.85;q.root.position.set(0,0,Zt),q.yaw=Math.PI/2,q.root.rotation.set(0,q.yaw,0),vt(q,0,Y,A),q.arms[0].sh.rotation.set(0,0,-1.25),q.arms[1].sh.rotation.set(0,0,1.25),q.arms[0].el.rotation.set(0,0,0),q.arms[1].el.rotation.set(0,0,0)}M&&(M.root.position.set(pe/2-17,0,9),M.yaw=-Math.PI/2-.5,M.root.rotation.set(0,M.yaw,0),vt(M,0,Y,A));let C=it,P=0,at=0;if(Q){let q,Rt=-.8,Zt=0,Be=Math.PI/2;if(z<-12){let ye=Pe((z+20)/8,0,1);q=ee(1,it-1,ye),Rt=ee(0,-.8,ye),Zt=ye<1?1.5:0,C=q+.3,at=0}else if(z<-6)q=z<-9?it-.6:ee(it-.6,it-4.2,Pe((z+9)/2,0,1)),Zt=z>-9&&z<-7?1.2:0,Be=z<-9?Math.PI/2:-Math.PI/2+(z>-7?Math.PI:0);else if(z<-.9)q=it-4.2,Rt=-1.6,Be=Math.PI/2-.3;else if(z<0){let ye=(z+.9)/.9;q=ee(it-4.2,it-.5,ye),Rt=ee(-1.6,-.35,ye),Zt=5}else if(z<4)q=it-.5+Math.min(z,1)*.6,Rt=-.35,Zt=z<.6?1.5:0;else{let ye=Pe((z-4)/9,0,1);q=ee(it,1.5,ye),Rt=ee(-.4,-1.2-N[k.side]*.85,ye),Zt=ye<1?1.6:0,Be=-Math.PI/2}if(Q.root.position.set(q,0,Rt),Q.yaw=Be,Q.root.rotation.set(0,Be,0),z>=-.15&&Q.kickAt!==k.c&&(Q.kickAt=k.c,Q.kick=k.c-.1,Q.kpow=1,Q.kleg=Q.kf),vt(Q,Zt,Y,A),z>=4&&k.ok){let ye=Q.arms[0],Mn=Q.arms[1];z<8&&(ye.sh.rotation.set(-2.8,0,-.3),Mn.sh.rotation.set(-2.8,0,.3))}}let j=Jn(k.c+":"+k.p)%1e3/1e3,K=j<.5?-1:1,mt=Jn(k.p+"h")%3===0,tt=K*(2.3+j*.8),St=mt?1.6:.35;if(k.how==="post"?(tt=K*3.62,St=1.1):k.how==="miss"?(tt=K*4.4,St=j>.5?2.9:.6):k.how==="save"&&(tt=K*(1.6+j*.8)),z>=0&&z<.45){let q=z/.45;C=ee(it,ut,q),P=ee(0,tt,q),at=Math.sin(q*Math.PI)*.3+St*q}else if(z>=.45)if(k.ok){let q=Pe((z-.45)/.2,0,1);C=ut+1.4*q,P=tt,at=Math.max(0,St-q*St)}else if(k.how==="save"||k.how==="post"){let q=Pe((z-.45)/1.2,0,1);C=ut-9*q,P=tt+K*3*q,at=Math.max(0,Math.sin(q*Math.PI)*1.4)}else{let q=Pe((z-.45)/.6,0,1);C=ut+6*q,P=tt*(1+.3*q),at=St+q}else z<-12&&(C=Q?Q.root.position.x+.35:it,at=.9,P=-.5);if(We.position.set(C,.11+at,P),tn.position.set(C,.025,P),m)if(m.root.position.set(ut-.2,0,0),m.yaw=-Math.PI/2,m.root.rotation.set(0,m.yaw,0),vt(m,0,Y,A),z<-.2)m.hips.position.y+=Math.abs(Math.sin(A*5.5))*.14,m.arms[0].sh.rotation.set(-.3,0,-1),m.arms[1].sh.rotation.set(-.3,0,1);else{let q=k.how==="save"?K:Jn(k.c+"g")%10<6?-K:K,Rt={x:Math.cos(m.yaw),z:-Math.sin(m.yaw)},Zt=q*2.2*(Rt.z||1)*Math.sign(Rt.z||1);It(m,{type:"flug",dl:q*2.2*Math.sign(Rt.z),bh:mt?1.5:.4,ax:Rt},z+.2)}Ue[0].root.position.set(it-2,0,7),Ue[0].yaw=-2.6,Ue[0].root.rotation.set(0,Ue[0].yaw,0),vt(Ue[0],0,Y,A);let Ut=z<-12?0:it-9;p.position.set(z<-12?-6:it-13,z<-12?5:3.2,z<-12?-9:-1.5),p.lookAt(z<-12?Q?Q.root.position.x:0:ut,1.2,0);let ct=2*Math.atan(Math.tan((z<-12?40:34)*Math.PI/360)/p.aspect)*180/Math.PI;p.fov=ct,p.updateProjectionMatrix();let bt=O.filter(q=>q.c<=A-.6),Ot=q=>bt.filter(Rt=>Rt.side===q).map(Rt=>`<i style="background:${Rt.ok?"#2ee59d":"#e8212b"}"></i>`).join("")+"<i></i>".repeat(Math.max(0,5-bt.filter(Rt=>Rt.side===q).length)),Tt=[0,1].map(q=>bt.filter(Rt=>Rt.side===q&&Rt.ok).length),Wt=`<div>${un(T?T.short:"")}</div><div class="r">${Ot(0)}</div><div class="n">${Tt[0]}:${Tt[1]}</div><div class="r">${Ot(1)}</div><div>${un(_?_.short:"")}</div>`,ue=l(".pso");return ue.dataset.k!==Wt&&(ue.dataset.k=Wt,ue.innerHTML=Wt),ue.style.display="flex",!0}let Yt=null;function fe(g){let A=[];for(let B=0;B<22;B++){let Y=Kt({shirt:(B%2,"#f2f2f2"),shorts:"#1d222b",socks:"#f2f2f2",skin:nt[B*5%nt.length],hair:$[B*3%$.length],h:1.22+B%4*.04,hairLen:B%3?.4:.62});Y.root.visible=!1,d.add(Y.root),A.push(Y)}Yt={t0:performance.now(),kids:A,wasPlaying:g.playing},g.playing=!1,y&&Qt&&y()}function zt(g){if(!Yt)return;Yt.kids.forEach(B=>{d.remove(B.root)}),g.playing=Yt.wasPlaying!==!1,g.tickT=performance.now(),Yt=null;let A=l(".lineup");A.style.display="none"}function Le(g,A){let B=(performance.now()-Yt.t0)/1e3;if(B>33)return zt(g),!1;let Y=[0,1].map(M=>[...de.values()].filter(N=>N.side===M&&N.root.visible).sort((N,C)=>(N.gk?-1:0)-(C.gk?-1:0))),O=M=>({x:M.root.position.x,z:M.root.position.z}),k={x:0,z:Ie(0)-3};Y.forEach((M,N)=>M.forEach((C,P)=>{C._ko||(C._ko=O(C));let at=M.length,j,K,mt=0,tt=0,St=0,Ut=(N===0?-1:1)*(2.2+P*1.05),ct=3+P*.55,bt=ct+7;if(B<ct)j=k.x+(N?.9:-.9),K=k.z-2,C.root.visible=!1;else if(B<bt){C.root.visible=!0;let Tt=(B-ct)/7;if(j=ee(k.x+(N?.9:-.9),k.x+(N?.9:-.9),Tt),K=ee(k.z,-4,Math.min(1,Tt*1.4)),Tt>.7){let Wt=(Tt-.7)/.3;j=ee(j,Ut,Wt),K=-4}mt=Tt>.7?Ut>j?Math.PI/2:-Math.PI/2:0,tt=1.4}else if(B<21)j=Ut,K=-4,mt=Math.PI,B>14.5&&B<16.5&&(St=1),B>17&&B<19&&(mt=0,St=1);else if(B<25){if(j=Ut,K=-4,mt=Math.PI,N===1){let Tt=Pe((B-21)/4,0,1);j=ee(Ut,-Ut-.6,Tt),K=-3.2,mt=-Math.PI/2,tt=1.2}}else{let Tt=Pe((B-25)/6,0,1),Wt=N===1?-Ut-.6:Ut;j=ee(Wt,C._ko.x,Tt),K=ee(N===1?-3.2:-4,C._ko.z,Tt),mt=Math.atan2(C._ko.x-Wt,C._ko.z-(N?-3.2:-4)),tt=Tt<1?3:0}if(C.root.position.set(j,0,K),C.yaw=mt,C.root.rotation.set(0,mt,0),vt(C,tt,tt?.05:0,B),St){let Tt=C.arms[1];Tt.sh.rotation.set(-2.6,0,.4+Math.sin(B*9)*.25),Tt.el.rotation.set(-.2,0,0)}if(B>=21&&B<25&&N===1){let Tt=C.arms[0];Tt.sh.rotation.set(-1.2,0,-.5),Tt.el.rotation.set(-.3,0,0)}let Ot=Yt.kids[N*11+P];if(Ot)if(B>=ct&&B<19.5+P%3*.3)Ot.root.visible=!0,Ot.root.position.set(j+Math.cos(mt)*.55*(N?1:-1),0,K+(B<21&&B>=bt?-.7:-Math.sin(mt)*.55)),Ot.yaw=mt,Ot.root.rotation.set(0,mt,0),vt(Ot,tt,tt?.05:0,B);else if(B>=19.5&&B<26){Ot.root.visible=!0;let Tt=Pe((B-19.5)/4,0,1);Ot.root.position.set(ee(j,N?20:-20,Tt),0,ee(-4.7,-37,Tt)),Ot.yaw=Math.atan2((N?20:-20)-j,-33),Ot.root.rotation.set(0,Ot.yaw,0),vt(Ot,4,.05,B)}else Ot.root.visible=!1})),Ue.forEach((M,N)=>{let C=(N-1)*.9;if(B<3){M.root.visible=!1;return}M.root.visible=!0;let P=B<10?ee(k.z,-4,Pe((B-3)/5,0,1)):-4,at=C,j=B<8?0:Math.PI;if(B>25&&N===0){let K=Pe((B-25)/3,0,1);P=ee(-4,0,K),at=ee(C,0,K),j=Math.PI/2}else if(B>25){let K=Pe((B-25)/5,0,1);P=ee(-4,N===1?-35:35,K)}M.root.position.set(at,0,P),M.yaw=j,M.root.rotation.set(0,j,0),vt(M,B>3&&B<8?1.4:0,.05,B)});let z,it,ut;B<3?(z=[-30,55,-95],it=[0,0,0],ut=70):B<13?(z=[6,1.7,2],it=[0,1.3,-10],ut=46):B<21?(z=[0,4,-19],it=[0,1.2,-4],ut=58):B<25?(z=[-14,2.5,3],it=[0,1.3,-3.6],ut=40):(z=[0,21,Ie(0)-30],it=[0,.4,1],ut=40),p.position.set(...z),p.lookAt(...it),p.fov=2*Math.atan(Math.tan(ut*Math.PI/360)/p.aspect)*180/Math.PI,p.updateProjectionMatrix(),W.excite.value=B>3&&B<20?.6:.15;let Q=l(".lineup"),m=B>13&&B<24.5;return m&&!Q.dataset.k&&(Q.dataset.k=1,Q.innerHTML=[0,1].map(M=>{let N=t.T[M],C=M?_:T;return`<div class="col"><div class="hd" style="border-color:${M?X.a:X.h}">${un(C?C.name:"")}</div>${N.pl.slice(0,11).map(P=>`<div><b>${typeof shirtNo=="function"?shirtNo(N,P):""}</b> ${un(P.p?P.p.ln:"")}</div>`).join("")}</div>`}).join("")),Q.style.display=m?"flex":"none",!0}let $e=(g,A,B)=>{let Y=g.length-1;for(;Y>0&&(g[Y].h>A||g[Y].h===A&&g[Y].c>B);)Y--;return Y},Dn=-1,Ns=performance.now(),Hi=0,Ir="",Ds=0,Us=0,zn=null,Pr=new Map;function Fs(){if(!wt)return;wt.raf=requestAnimationFrame(Fs);let g=typeof UI<"u"&&UI.live;if(!g||UI.view!==viewLive||g.tab!=="3d"){Cr();return}if(g.Ms[g.focus]!==t){Cr(!0),lc();return}let B=performance.now(),Y=Math.min(.1,(B-Ns)/1e3);Ns=B;let O=g.clock;if(g.rp&&g.rp.n==null){let _t=/Tor/.test(g.rp.lab||"");g.rp.n=_t?2:1,g.rp.pass=1;let yt=t.ev.find(kt=>kt.h===g.rp.h&&Math.abs(kt.c-(g.rp.to-1.2))<.05);g.rp.end=yt?yt.side===0?1:-1:null}g.rp?(O=g.rp.from+(B-g.rp.t0)/1e3*g.rp.sp,O>g.rp.to&&(g.rp.pass<g.rp.n?(g.rp.pass++,g.rp.t0=B,g.rp.from=g.rp.to-4.5,O=g.rp.from):(g.rp=null,O=g.clock,g.tickT=B))):g.playing&&g.tickT&&(g.mode==="full"||g.inScene)&&(O=g.clock+Math.min(.1,(B-g.tickT)/1e3)*(g.mode==="full"?g.speed:g.hlSpeed));let k=t.sf;if(!k||!k.length){u.render(d,p);return}let z=O,it=k[$e(k,g.half,z)],ut=g.half,Q=null;if(!g.rp&&it&&it.call==="\u{1F4FA} VAR-Check"){let _t=t.ev.find(yt=>yt.t==="note"&&yt.vo&&yt.h===g.half&&z>=yt.c+5&&z<yt.c+220);_t&&_t.vo.c!=null&&(Q=_t.vo,O=Q.c,ut=Q.h||g.half)}let m=$e(k,ut,O),M=k[m],N=k[Math.min(k.length-1,m+1)],C=N!==M&&N.h===M.h?Math.max(.01,N.c-M.c):1,P=N!==M&&N.h===M.h?Pe((O-M.c)/C,0,1):0,at=Q?0:Math.max(0,Math.min(1,(g.rp?g.rp.sp:g.playing?g.mode==="full"?g.speed:g.hlSpeed:0)*Y));if(m!==Dn){for(let _t=Math.max(1,Dn<0?m-3:Math.max(m-3,Dn));_t<=Math.min(k.length-1,m+1);_t++){let yt=k[_t-1],kt=k[_t];if(!(!yt||!kt||yt.car===kt.car)){if(yt.car){let Mt=de.get(yt.car);if(Mt&&Mt.kickAt!==kt.c&&/Einwurf/.test(yt.call||""))Mt.kickAt=kt.c,Mt.throwT=kt.c-.1,wt.thrF=Mt;else if(Mt&&Mt.kickAt!==kt.c){Mt.kickAt=kt.c,Mt.kick=kt.c-.12,Mt.kleg=kt.wf===yt.car||yt.wf===yt.car||k[_t+1]&&k[_t+1].wf===yt.car?-Mt.kf:Mt.kf;let Jt=k[_t+1],Bt=Jt&&Jt.h===kt.h?Math.hypot(Jt.b[0]-kt.b[0],Jt.b[1]-kt.b[1])/Math.max(.05,Jt.c-kt.c):15;Mt.kpow=Pe(Bt/24,.45,1.15)}}if(kt.car){let Mt=de.get(kt.car);Mt&&Mt.recvAt!==kt.c&&(Mt.recvAt=kt.c,Mt.recv=kt.c-.12)}}}Dn=m}let j=new Set,K=M.b[2]||0,mt=De(M.b[1]),tt=Ie(M.b[0]);for(let _t=0;_t<2;_t++)t.T[_t].pl.forEach((kt,Mt)=>{if(Mt>=M.n[_t]||Mt>=N.n[_t])return;let Jt=2*(_t?M.n[0]+Mt:Mt),Bt=2*(_t?N.n[0]+Mt:Mt),se=M.p[Jt],he=M.p[Jt+1],He=N.p[Bt],Cn=N.p[Bt+1];if(se!==se||He!==He)return;let _e=de.get(kt.id);_e||(_e=be(kt,_t,Mt),de.set(kt.id,_e)),j.add(kt.id);let $n=De(ee(he,Cn,P)),In=Ie(ee(se,He,P)),sn=(Cn-he)/C,Os=(He-se)/C,Kn=Math.hypot(sn,Os);_e.root.position.set($n,0,In),_e.root.visible=!0,_e.spd=Kn,_e.dirX=sn;let je=Math.atan2(mt-$n,tt-In),Nr=Kn>3.2||M.car===kt.id?Math.atan2(sn,Os):Kn>.7?(()=>{let Ai=Math.atan2(sn,Os),uc=((je-Ai+Math.PI)%Rn+Rn)%Rn-Math.PI;return Math.abs(uc)<1.9?Ai+uc*.5:je})():je;M.car===kt.id&&Kn<.7&&(Nr=_e.yaw);let hc=((Nr-_e.yaw+Math.PI)%Rn+Rn)%Rn-Math.PI;_e.yaw+=hc*Math.min(1,at*6+Y*2),_e.root.rotation.y=_e.yaw;let Pn=Math.hypot(mt-$n,tt-In);K>1.3&&K<3.3&&Pn<1.9&&!_e.gk&&O-_e.head_>.9&&(_e.head_=O-(Pn>1.2?.05:0)),_e.catchA=_e.gk&&Pn<1.8&&K>.9&&K<2.9,vt(_e,M.car===kt.id?Math.max(Kn,1.2):Kn,at,O),_e.root.rotation.z=0,_e.root.rotation.x=0,_e.gk&&Dt(_e,k,O,$n,In),me(_e,O,M),Lt(_e,O)});for(let[_t,yt]of de)if(!j.has(_t)){let kt=t.ev.find(Mt=>(Mt.t==="red"||Mt.t==="gelbrot")&&Mt.p===_t&&Mt.h===g.half&&O>=Mt.c&&O<Mt.c+30);if(kt&&yt.root.visible!==!1){if(O-kt.c>6){let Jt=yt.root.position,Bt=0,se=Ie(0)-4,he=Math.hypot(Bt-Jt.x,se-Jt.z);if(he>.8){let He=Math.min(he,1.3*at);Jt.x+=(Bt-Jt.x)/he*He,Jt.z+=(se-Jt.z)/he*He,yt.yaw=Math.atan2(Bt-Jt.x,se-Jt.z),yt.root.rotation.set(0,yt.yaw,0),vt(yt,1.3,at,O),yt.head.rotation.x=.5}else yt.root.visible=!1}else vt(yt,0,at,O),Lt(yt,O);continue}yt.root.visible=!1}let St=k[m-1],Ut=k[m+2],ct=(_t,yt)=>_t&&yt&&_t.h===yt.h&&Math.hypot(_t.b[0]-yt.b[0],_t.b[1]-yt.b[1])<9,bt=_t=>{let yt=M.b[_t],kt=N.b[_t];if(!ct(M,N))return ee(yt,kt,P);let Mt=ct(St,M)?St.b[_t]:2*yt-kt,Jt=ct(N,Ut)?Ut.b[_t]:2*kt-yt,Bt=P,se=Bt*Bt,he=se*Bt;return .5*(2*yt+(-Mt+kt)*Bt+(2*Mt-5*yt+4*kt-Jt)*se+(-Mt+3*yt-3*kt+Jt)*he)},Ot=bt(0),Tt=bt(1),Wt=Math.max(0,bt(2)||0),ue=(M.b[2]||0)<-.5&&(N.b[2]||0)<-.5,q=De(Tt),Rt=Ie(Ot);{let _t=wt.lastSave;if(_t&&_t.h===ut&&O>=_t.c&&O<_t.c+.55&&!Q){let yt=(O-_t.c)/.55,kt=k[$e(k,ut,_t.c+.6)];if(kt){let Mt=De(kt.b[1]),Jt=Ie(kt.b[0]);Math.hypot(Mt-_t.at.x,Jt-_t.at.z)>2&&(q=ee(_t.at.x,Mt,yt),Rt=ee(_t.at.z,Jt,yt),Wt=ee(_t.at.y,0,yt)+Math.sin(yt*Math.PI)*1.2)}}}let Zt=M.car&&M.car===N.car?de.get(M.car):null;if(wt.carK=ee(wt.carK||0,Zt?1:0,Math.min(1,at*8+(Zt?0:1)*(wt.carK<.05?1:0))),Zt&&wt.carK>.01){let _t=.42+.38*Math.abs(Math.sin(Zt.ph*.5)),yt=Zt.kf*-.06,kt=Zt.root.position.x+Math.sin(Zt.yaw)*_t+Math.cos(Zt.yaw)*yt,Mt=Zt.root.position.z+Math.cos(Zt.yaw)*_t-Math.sin(Zt.yaw)*yt;q=ee(q,kt,wt.carK),Rt=ee(Rt,Mt,wt.carK),Wt=ee(Wt,0,wt.carK)}{let _t=M.call||"",yt=/Einwurf|Abstoß|Ecke|Freistoß/.exec(_t);if(yt&&!Zt&&!Q){let Mt=T&&_t.endsWith(" "+T.short)?0:1,Jt=yt[0]==="Absto\xDF"&&ht(Mt)||lt(q,Rt,Mt);if(Jt){let Bt=Jt.root.position,se=Math.hypot(Bt.x-q,Bt.z-Rt),he=[Math.sin(Jt.yaw),Math.cos(Jt.yaw)],He=Jt.arms[0],Cn=Jt.arms[1];if(se<1.4&&Wt>.5&&yt[0]==="Absto\xDF"){q=Bt.x+he[0]*.32,Rt=Bt.z+he[1]*.32,Wt=Jt.legL+.12*Jt.s;for(let _e of[He,Cn])_e.sh.rotation.set(-.95,0,-_e.sd*.28),_e.el.rotation.set(-.7,0,0)}else if(yt[0]==="Einwurf"&&se<1.3&&Wt<.4){q=Bt.x-he[0]*.05,Rt=Bt.z-he[1]*.05,Wt=Jt.legL+.95*Jt.s;for(let _e of[He,Cn])_e.sh.rotation.set(-2.85,0,-_e.sd*.25),_e.el.rotation.set(-1.25,0,0)}else if(yt[0]==="Einwurf"&&se<3&&Wt>.4)for(let _e of[He,Cn])_e.sh.rotation.set(-1.6,0,-_e.sd*.2),_e.el.rotation.set(-.3,0,0)}}let kt=Math.abs(Rt)>xe/2+.6||Math.abs(q)>pe/2+.6;if(M.call&&!ue&&kt&&Wt>.2&&(wt.prevHid||wt.kidT>O-1.2)&&wt.prevHid){let Mt=null,Jt=1e9;for(let Bt of Je){let se=Math.hypot(Bt.x-q,Bt.z-Rt);se<Jt&&(Jt=se,Mt=Bt)}Mt&&(wt.kidB=Mt,wt.kidT=O,wt.kidP=[q,Rt])}wt.prevHid=ue&&!!M.call;for(let Mt of Je){let Jt=Mt===wt.kidB&&O-wt.kidT<3.5&&O>=wt.kidT,Bt=Mt.k;if(Jt){let se=O-wt.kidT,[he,He]=wt.kidP,Cn=he+Math.sign(he)*(Math.abs(he)>pe/2?.6:0),_e=He+Math.sign(He)*(Math.abs(He)>xe/2?.6:0);Bt.root.position.set(Cn,0,_e),Bt.yaw=Math.atan2(-Cn,-_e),Bt.root.rotation.set(0,Bt.yaw,0),vt(Bt,0,0,O);let $n=Math.min(1,se/.6);for(let In of Bt.arms)In.sh.rotation.set(ee(-2.9,-1.3,$n),0,-In.sd*.2),In.el.rotation.set(ee(-1.3,0,$n),0,0)}else(Mt.k.root.position.x!==Mt.x||Mt.k.root.position.z!==Mt.z)&&(Bt.root.position.set(Mt.x,0,Mt.z),Bt.root.rotation.set(0,Math.atan2(-Mt.x,-Mt.z),0),Bt.legs.forEach(se=>{se.hip.rotation.x=-1.45,se.kn.rotation.x=1.5}),Bt.hips.position.y=.42,Bt.arms.forEach(se=>{se.sh.rotation.set(-.5,0,0),se.el.rotation.set(0,0,0)}),Bt.torso.rotation.set(0,0,0))}if(M.call&&!Zt&&wt.deadB){let Mt=Math.hypot(q-wt.deadB[0],Rt-wt.deadB[1]);if(at>0&&Mt/Math.max(Y,.001)>3&&!wt.deadMv&&!kt&&Wt<1.2){let Jt=lt(wt.deadB[0],wt.deadB[1]);Jt&&Math.hypot(Jt.root.position.x-wt.deadB[0],Jt.root.position.z-wt.deadB[1])<2.5&&(Jt.kick=O-.15,Jt.kpow=.5,Jt.kleg=Jt.kf),wt.deadMv=1}Mt/Math.max(Y,.001)<.3&&(wt.deadMv=0)}wt.deadB=M.call?[q,Rt]:null}We.visible=!ue,tn.visible=!ue;let Be=wt.thrF;if(Be&&O-(Be.throwT||-9)<.5&&O>=Be.throwT){let _t=(O-Be.throwT)/.5;for(let yt of Be.arms)yt.sh.rotation.set(ee(-2.85,-1.2,_t),0,-yt.sd*.2),yt.el.rotation.set(ee(-1.25,0,_t),0,0);Be.torso.rotation.x=ee(-.25,.35,_t)}if(zn){let _t=q-zn[0],yt=Rt-zn[1];Ds+=yt/.11,Us-=_t/.11}if(zn=[q,Rt],We.position.set(q,.11+Wt,Rt),We.rotation.set(Ds,0,Us),tn.position.set(q+Wt*.25,.025,Rt+Wt*.1),tn.scale.setScalar(Math.max(.15,.38-Wt*.03)),tn.material.opacity=Math.max(.15,.8-Wt*.08),M.r&&N.r){let _t=[0,1,2,3].map(Bt=>ee(M.r[Bt],N.r[Bt],P)),yt=M.call||"";yt!==wt.callK&&(wt.callK=yt,wt.callT=O);let kt=O-(wt.callT||0),Mt=/Freistoß|Einwurf|Ecke|Abstoß|Elfmeter/.test(yt)?T&&yt.endsWith(" "+T.short)?1:-1:0,Jt=[[De(_t[1]),Ie(_t[0])],[De(_t[2]),Ie(0)-1],[De(_t[3]),Ie(xe)+1]];Ue.forEach((Bt,se)=>{let[he,He]=Jt[se],Cn=Bt.root.position.x,_e=Bt.root.position.z;Bt.root.position.set(he,0,He);let $n=at>0?Math.min(9,Math.hypot(he-Cn,He-_e)/at):0,In=se===0?$n>.8?Math.atan2(he-Cn,He-_e):Math.atan2(q-he,Rt-He):se===1?0:Math.PI,sn=null;if(se===0){let Kn=t.ev.find(je=>(je.t==="yel"||je.t==="red"||je.t==="gelbrot")&&je.h===g.half&&O>=je.c+2.6&&O<=je.c+6.5);if(yt==="\u{1F4FA} VAR-Check")sn=()=>{let je=Bt.arms[0];je.sh.rotation.set(-.3,0,-2.6),je.el.rotation.set(0,0,-2)};else if(Kn)sn=()=>{Ct(Bt,0,3),Bt.arms[0].sh.rotation.z=-.12,Bt.cardM.visible=!0,Bt.cardM.material.color.set(Kn.t==="yel"?16765952:15212843)};else if(yt&&kt<3.2){if(/^⚽/.test(yt))In=Math.atan2(0-he,0-He),sn=()=>Ct(Bt,1,1.25);else if(/Elfmeter/.test(yt)){let je=De(Mt>0?pe-11:11);In=Math.atan2(je-he,0-He),sn=()=>Ct(Bt,1,1.3)}else if(/Ecke|Abstoß/.test(yt)&&!(Math.abs(q)>40))In=Math.atan2(q-he,Rt-He),sn=()=>Ct(Bt,1,2);else if(Mt&&!/Anstoß|Abstoß|Ecke/.test(yt)){In=Math.PI;let je=-Mt;sn=()=>pt(Bt,je,2.3)}}}else{let Kn=se===1?q<0:q>=0,je=se===1?1:-1,Nr=se===1?Rt<-28:Rt>28;if(se===2&&t.ev.find(Pn=>Pn.t==="sub"&&Pn.h===g.half&&O>=Pn.c&&O<=Pn.c+4))sn=()=>{Ct(Bt,0,2.9),Ct(Bt,1,2.9),Bt.arms[0].sh.rotation.z=.3,Bt.arms[1].sh.rotation.z=-.3,Ae(Bt,0)};else if(yt&&kt<3.5&&Kn){if(/Abseits/.test(yt))sn=()=>{Ae(Bt,0),kt<1.6?Ct(Bt,0,3.05):Ct(Bt,0,2.15)};else if(/Ecke/.test(yt)){let Pn=Math.sign(q)*je;sn=()=>{let Ai=pt(Bt,Pn,.8);Ae(Bt,Ai)}}else if(/Abstoß/.test(yt)){let Pn=Math.sign(q)*je;sn=()=>{let Ai=pt(Bt,Pn,1.57);Ae(Bt,Ai)}}else if(/Einwurf/.test(yt)&&Nr&&Mt){let Pn=Mt*je;sn=()=>{let Ai=pt(Bt,Pn,2.3);Ae(Bt,Ai)}}}}let Os=((In-Bt.yaw+Math.PI)%Rn+Rn)%Rn-Math.PI;Bt.yaw+=Os*Math.min(1,Y*5),Bt.root.rotation.y=Bt.yaw,Bt.cardM&&(Bt.cardM.visible=!1),vt(Bt,sn?Math.min($n,.2):$n,at,O),sn&&sn()})}{let _t=t.ev.find(yt=>yt.t==="goal"&&yt.h===g.half&&O>=yt.c&&O<yt.c+12);Ge.forEach((yt,kt)=>{let Mt=O*.35+kt*2,Jt=(kt===0?-11:11)+(kt?-3:3)+Math.sin(Mt)*1.6,Bt=yt.root.position.x;yt.root.position.x=Jt,vt(yt,Math.abs(Jt-Bt)/Math.max(.001,at)*.6,at,O),yt.root.rotation.y=Math.PI+Math.atan2(q-Jt,-40)*.6,_t&&_t.side===kt?(yt.arms.forEach(se=>{se.sh.rotation.set(-2.9,0,se.sd*.3),se.el.rotation.set(-.3,0,0)}),yt.hips.position.y=yt.legL+Math.abs(Math.sin(O*7))*.25):_t&&yt.arms.forEach(se=>{se.sh.rotation.set(-.3,0,se.sd*.6),se.el.rotation.set(-1.9,0,0)})})}for(let _t of b){let yt=_t.sx<0?q<De(0)+.3:q>De(pe)-.3,kt=_t.geo.attributes.position.array,Mt=_t.base,Jt=q-De(_t.x0),Bt=.11+Wt,se=Rt;for(let he=0;he<kt.length;he+=3){if(yt&&Math.abs(se)<4.2&&Bt<2.8){let He=Math.hypot(Mt[he]+_t.d[he]-Jt,Mt[he+1]-Bt,Mt[he+2]-se);if(He<.9){let Cn=(.9-He)*1.4;_t.v[he]+=Cn*_t.sx*3*Y*20}}_t.v[he]+=(-_t.d[he]*60-_t.v[he]*4.5)*Y,_t.d[he]+=_t.v[he]*Y,kt[he]=Mt[he]+_t.d[he]}_t.geo.attributes.position.needsUpdate=!0}let ye=B/1e3;for(let _t of I){let yt=_t.f.geometry.attributes.position.array;for(let kt=0;kt<yt.length;kt+=3){let Mt=_t.base[kt]/.45;yt[kt+2]=Math.sin(ye*6+_t.ph+Mt*4)*.06*Mt}_t.f.geometry.attributes.position.needsUpdate=!0}if(e!=="low")for(let _t of V)_t.offset.x=ye*.02%1;let Mn=t.ev.find(_t=>_t.t==="goal"&&_t.h===g.half&&O>=_t.c&&O-_t.c<9),dn=t.ev.find(_t=>(_t.t==="save"||_t.t==="post"||_t.t==="miss")&&_t.h===g.half&&O>=_t.c&&O-_t.c<2.5&&(_t.xg||0)>.2);Hi=ee(Hi,Mn?1:dn?.45:.04,Math.min(1,Y*3)),W.excite.value=Hi,W.time.value=ye;let Gn=M.car?t.T[0].pl.some(_t=>_t.id===M.car)?0:1:wt.att!=null?wt.att:0;wt.att=Gn;let Me=nn,ge=null;g.rp?Me="rp":nn==="tv"&&!Q&&(ge=D(g,k,m,O,M,q,Rt));let ke,Se,Ce,Qe=q,Hn=.4+Wt*.35,Sn=Rt*.55,bn=38,ts=!1;if(ge&&ge.k!=="main"){let _t=ge.k+":"+(ge.id||"")+":"+ge.t0;_t!==wt.shotK&&(wt.shotK=_t,ts=!0);let yt=ge.f,kt=yt?yt.root.position:null;if((ge.k==="close"||ge.k==="half")&&kt){let Mt=ge.k==="close",Jt=yt.s*1.8,Bt=ge.ang||0,se=yt.yaw+Bt,he=Mt?4.6:9.5;ke=kt.x+Math.sin(se)*he,Ce=Pe(kt.z+Math.cos(se)*he,-37.5,37.5),Se=Jt*(Mt?.85:1.25),Qe=kt.x,Hn=Jt*(Mt?.74:.55),Sn=kt.z,bn=Mt?30:40}else if(ge.k==="follow"&&kt){let Mt=yt.side===0?1:-1;ke=kt.x-Mt*6,Se=6.5,Ce=Math.max(Ie(0)-9,kt.z-22),Qe=kt.x+Mt*2,Hn=1,Sn=kt.z,bn=30}else if(ge.k==="tight"){let Mt=kt||{x:q,z:Rt};ke=Pe(Mt.x*.12,-6,6),Se=21,Ce=Ie(0)-30,Qe=Mt.x,Hn=.5,Sn=Mt.z*.8,bn=20}else if(ge.k==="goalcam")ke=ge.end*(pe/2+6.5),Se=1.9,Ce=Pe(Rt*.25,-5,5),Qe=q*.6,Hn=1.1,Sn=Rt*.6,bn=58;else if(ge.k==="crowd"){let Mt=ge.end;ke=Mt*40,Se=4.5,Ce=Mt>0?-12:0,Qe=Mt*75,Hn=14,Sn=Mt>0?-26:0,bn=46}else if(ge.k==="bench"){let Mt=ge.side===0?-11:11;ke=Mt+(Mt<0?9:-9),Se=2.3,Ce=39,Qe=Mt,Hn=1.1,Sn=Ie(xe)+6.6,bn=44}else ge.k==="stadium"?(ke=-20,Se=70,Ce=-120,Qe=0,Hn=0,Sn=0,bn=70):ge=null}if(!ge||ge.k==="main")if(wt.shotK!=="main"&&(wt.shotK&&(ts=!0),wt.shotK="main"),Me==="tv")ke=Pe(q*.12,-6,6),Se=21,Ce=Ie(0)-30,bn=34-Math.min(6,Math.abs(q)*.1)+(Rt<-20?3:0),Sn=Rt<0?Rt*.97+1:Rt*.6+1;else if(Me==="nah")ke=Pe(q*.95,-48,48),Se=10,Ce=Ie(0)-14,bn=24,Sn=Rt*.95;else if(Me==="hoch")ke=Pe(q*.6,-30,30),Se=45,Ce=Ie(0)-30,bn=62,Sn=0,Qe=q*.7;else if(Me==="rp"){let _t=g.rp.pass||1,yt=g.rp.end||(q>=0?1:-1);_t===1&&g.rp.n>1?(ke=yt*(pe/2+9),Se=4.2,Ce=Rt*.35,Qe=q,Hn=.6+Wt*.5,Sn=Rt,bn=44):g.rp.n>1?(ke=Pe(q-yt*10,-50,50),Se=9,Ce=Ie(xe)+12,Qe=q,Sn=Rt*.8,bn=26):(ke=Pe(q*.95,-48,48),Se=10,Ce=Ie(0)-14,bn=24,Sn=Rt*.75)}else{let _t=Gn===0?1:-1;ke=De(_t>0?pe:0)+_t*22,Se=9,Ce=Rt*.45,Qe=q+_t*6,Sn=Rt,bn=48}wt.rpK!==(g.rp?g.rp.t0+":"+(g.rp.pass||1):"")&&(wt.rpK=g.rp?g.rp.t0+":"+(g.rp.pass||1):"",ts=!0,ot());let Vi=ts?1:Math.min(1,Y*(g.rp?4:ge?3:2.2));Ee.x=ee(Ee.x,ke,Vi),Ee.y=ee(Ee.y,Se,Vi),Ee.z=ee(Ee.z,Ce,Vi),Ee.tx=ee(Ee.tx,Qe,ts?1:Vi*1.3),Ee.ty=ee(Ee.ty,Hn,Vi),Ee.tz=ee(Ee.tz,Sn,Vi),Ee.hf=ee(Ee.hf,bn,ts?1:Vi*.6),p.position.set(Ee.x,Ee.y,Ee.z),p.lookAt(Ee.tx,Ee.ty,Ee.tz);let cc=2*Math.atan(Math.tan(Ee.hf*Math.PI/360)/p.aspect)*180/Math.PI;if(Math.abs(p.fov-cc)>.01&&(p.fov=cc,p.updateProjectionMatrix()),W.psize.value=1.15*Ft*u.getPixelRatio()/(2*Math.tan(p.fov*Math.PI/360)),n.shadows&&(S.target.position.set(Ee.tx,0,Ee.tz*.5),S.position.set(Ee.tx+(r?-40:-60),r?90:70,r?-55:45)),on.forEach(_t=>_t.visible=!!Q),Q){let _t=Jt=>Q.side===0?Jt:pe-Jt,yt=De(_t(Q.ov)),kt=De(_t(Q.av));on[0].position.x=kt,on[1].position.x=yt;let Mt=Q.side===0?1:-1;p.position.set(yt-Mt*7,15,Ie(0)-12),p.lookAt(yt+Mt*1.5,0,6),p.fov=2*Math.atan(Math.tan(44*Math.PI/360)/p.aspect)*180/Math.PI,p.updateProjectionMatrix()}wt.vo=Q,Lr(g,z,it),wt.introChk||(wt.introChk=1,g.half===1&&g.clock<10&&!g.rp&&!t._intro3d&&(t._intro3d=1,fe(g))),Yt&&Le(g,Y),At(g,O,Y,at)||(l(".pso").style.display="none"),u.render(d,p)}function Lr(g,A,B){let Y=typeof liveScoreTxt=="function"?liveScoreTxt(t,g):t.sc;l(".sc").textContent=`${Y[0]}:${Y[1]}`;let O=g.ht?"HZ":g.done?"Ende":typeof clockTxt=="function"?clockTxt(g.half,Math.min(A,t.clock+.1)):"",k=/^(\d+:\d+)(?:\s*\+(.*))?$/.exec(O);l(".clk").textContent=k?k[1]:O;let z=l(".add"),it=(typeof HALF<"u"?HALF:2700)*(g.half===2?2:1),ut=g.half===1?t.st1:g.half===2?t.st2:null,m=(ut!=null&&g.half<=2&&A>=it-15?"+"+Math.max(1,Math.round(ut/60)):"")||(k&&k[2]?"+"+k[2]:"");m?(z.style.display="flex",z.textContent=m):z.style.display="none";let M="",N="",C=t.ev.find(tt=>tt.t==="goal"&&tt.h===g.half&&A>=tt.c+1.5&&A-tt.c<9);if(C){let tt=G.players[C.p],St=C.side===0?T:_;M=`<span class="big">TOR</span><span>${un(tt?(tt.fn?tt.fn[0]+". ":"")+tt.ln:"")}</span><span style="opacity:.7">${un(St?St.short:"")} \xB7 ${typeof minuteTxt=="function"?minuteTxt(g.half,C.c):""}</span>`,N="goal"}else{let tt=t.ev.find(bt=>(bt.t==="yel"||bt.t==="red"||bt.t==="gelbrot")&&bt.h===g.half&&A>=bt.c+2.2&&A<=bt.c+7),St=!tt&&t.ev.find(bt=>bt.t==="sub"&&bt.h===g.half&&A>=bt.c+.5&&A<=bt.c+6),Ut=(typeof HALF<"u"?HALF:2700)*(g.half===2?2:1),ct=g.half===1?t.st1:g.half===2?t.st2:null;if(St){let bt=G.players[St.inn],Ot=G.players[St.out];M=`<span style="color:#2ee59d">\u2B06 ${un(bt?bt.ln:"")}</span><span style="color:#ff6b6b">\u2B07 ${un(Ot?Ot.ln:"")}</span><span style="opacity:.7">${un((St.side===0?T:_)?(St.side===0?T:_).short:"")}</span>`}else!tt&&ct!=null&&g.half<=2&&A>=Ut-20&&A<Ut+4&&(M=`<span>\u23F1 Nachspielzeit</span><span class="big" style="color:#fff">+${Math.max(1,Math.round(ct/60))}</span>`);if(tt){let bt=G.players[tt.p];M=(tt.t==="yel"?["#ffd400"]:tt.t==="red"?["#e8212b"]:["#ffd400","#e8212b"]).map(Tt=>`<span class="card" style="background:${Tt}"></span>`).join("")+`<span>${un(bt?bt.ln:"")}</span><span style="opacity:.7">${un((tt.side===0?T:_)?(tt.side===0?T:_).short:"")}</span>`}}let P=M;if(P!==Ir){Ir=P;let tt=l(".ban");tt.className="ban "+N,tt.innerHTML=M,tt.style.display=M?"flex":"none"}{let tt=l(".var"),St=B&&B.call==="\u{1F4FA} VAR-Check",Ut=!St&&t.ev.find(bt=>bt.t==="note"&&bt.ic==="\u{1F4FA}"&&bt.h===g.half&&A>=bt.c&&A<bt.c+5),ct=St&&wt.vo?`<b>VAR</b><span>Abseits\xFCberpr\xFCfung \xB7 ${(Math.max(0,wt.vo.av-wt.vo.ov)*100).toFixed(0)} cm</span>`:St?"<b>VAR</b><span>\xDCberpr\xFCfung l\xE4uft \u2026</span>":Ut?"<b>VAR</b><span>"+un(Ut.txt)+"</span>":"";tt.dataset.k!==ct&&(tt.dataset.k=ct,tt.innerHTML=ct,tt.style.display=ct?"flex":"none")}let at=l(".tag"),j=g.rp?"\u{1F501} WIEDERHOLUNG":g.mode==="hl"&&!g.inScene&&g.playing?"\u23E9 VORSPULEN":"";at.textContent!==j&&(at.textContent=j,at.style.display=j?"block":"none");let K=l(".msg"),mt=g.ht?`Halbzeit<b>${Y[0]} : ${Y[1]}</b>`:g.done?`Abpfiff<b>${Y[0]} : ${Y[1]}</b>`:"";K.dataset.k!==mt&&(K.dataset.k=mt,K.innerHTML=mt?mt+'<div style="font-size:12px;font-weight:600;margin-top:8px;opacity:.8">Tippen \u2192 Men\xFC \u2192 \u2715 Schlie\xDFen, um weiterzumachen</div>':"",K.style.display=mt?"block":"none")}let un=g=>String(g).replace(/[&<>"]/g,A=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[A]);i.spd2d==null&&(i.spd2d=i.speed,i.speed=typeof G<"u"&&G.settings&&G.settings.speed3d||1),wt={root:a,renderer:u,scene:d,layout:qe,raf:0,refPrev:null,att:null},wt.raf=requestAnimationFrame(Fs),window.KP3D_R=wt}function Cr(i){if(wt){cancelAnimationFrame(wt.raf),window.removeEventListener("resize",wt.layout);try{wt.renderer.dispose(),wt.renderer.forceContextLoss&&wt.renderer.forceContextLoss()}catch{}if(wt.scene.traverse(t=>{t.geometry&&t.geometry.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(n=>{n.map&&n.map.dispose(),n.dispose()})}),wt.root.remove(),wt=null,window.KP3D_R=null,!i){try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch{}try{document.fullscreenElement&&document.exitFullscreen&&document.exitFullscreen()}catch{}}!i&&typeof UI<"u"&&UI.live&&UI.live.spd2d!=null&&(UI.live.speed=UI.live.spd2d,UI.live.spd2d=null)}}window.KP3D={open3D:lc,close3D:Cr};export{Cr as close3D,lc as open3D};
