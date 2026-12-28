// Motor común: cámara, luces, trazos, controles, gráficas. Cada experimento se registra con Lab.add({...}).
'use strict';
const Lab=(()=>{
const $=i=>document.getElementById(i),T=window.THREE,defs=[],store={};
const HOT='#ff7d5e',ICE='#9fd6e8',SAND='#f0d9a8',ROSE='#e88fb0',LIME='#c3d98a';
let th,ren,scene,cam,root,sun,hemi,cur,sim,P,playing=true,speed=1,acc=0,last=0,W=1,H=1,time=0,labels=[],hist=[],histT=0,clock=0;
const view={r:20,az:.6,el:.4,t:null},goal={r:20,az:.6,el:.4,t:null};
const f=(x,d=2)=>!isFinite(x)?'–':Math.abs(x)>=1e5||(x!==0&&Math.abs(x)<10**-d/2)?x.toExponential(1).replace(/e\+?(-?\d+)/,(m,n)=>' × 10'+sup(n)):x.toLocaleString('es-MX',{minimumFractionDigits:d,maximumFractionDigits:d});

const fx=(x,d=2)=>isFinite(x)?(Math.abs(x)<10**-d/2?0:x).toLocaleString('es-MX',{minimumFractionDigits:d,maximumFractionDigits:d}):'–';
const sup=n=>String(n).replace(/[-0-9]/g,c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);

// ---------- piezas 3D ----------
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),put=o=>(root.add(o),o);
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.45,metalness:.15,...o});
function ball(r,c,o={}){const m=new T.Mesh(new T.SphereGeometry(r,40,24),mat(c,o));m.castShadow=m.receiveShadow=true;return put(m)}
function box(x,y,z,c,o={}){const m=new T.Mesh(new T.BoxGeometry(x,y,z),mat(c,o));m.castShadow=m.receiveShadow=true;return put(m)}
function cyl(a,b,h,c,o={}){const m=new T.Mesh(new T.CylinderGeometry(a,b,h,40),mat(c,o));m.castShadow=m.receiveShadow=true;return put(m)}
const UP={x:0,y:1,z:0};
function rod(r,c,o={}){const m=cyl(r,r,1,c,o),d=V();m.set=(a,b)=>{d.subVectors(b,a);const l=d.length()||1e-6;m.position.addVectors(a,b).multiplyScalar(.5);m.scale.y=l;m.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(l));return m};return m}
function floor(y=0,r=14){const m=new T.Mesh(new T.CircleGeometry(r,80),mat(th.fl,{roughness:.95,metalness:0}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;put(m);
 const g=new T.PolarGridHelper(r,24,7,120,th.gr[0],th.gr[1]);g.position.y=y+.01;put(g);return m}
// Línea gruesa en píxeles: un quad por segmento
const lineVS=`attribute vec3 a,b;uniform vec2 res;uniform float w,n,fade;varying float al;
void main(){vec4 p=modelViewMatrix*vec4(a,1.),q=modelViewMatrix*vec4(b,1.);float nr=-.1;
if(p.z>nr&&q.z>nr){gl_Position=vec4(2.,2.,2.,1.);return;}
if(p.z>nr)p=mix(q,p,(nr-q.z)/(p.z-q.z));if(q.z>nr)q=mix(p,q,(nr-p.z)/(q.z-p.z));
vec4 c=projectionMatrix*p,d=projectionMatrix*q;vec2 s=(d.xy/d.w-c.xy/c.w)*res;float l=length(s);s=l>1e-4?s/l:vec2(1.,0.);
vec4 o=position.x<.5?c:d;vec2 k=vec2(-s.y,s.x)*position.y+s*(position.x*2.-1.)*.5;o.xy+=k*w/res*o.w;gl_Position=o;
float t=(float(gl_InstanceID)+position.x)/max(n,1.);al=mix(1.,t*t,fade);}`;
function line(max,c,w=2,{fade=0,op=1,add=false}={}){
 const g=new T.InstancedBufferGeometry(),arr=new Float32Array(max*3),ib=new T.InstancedInterleavedBuffer(arr,3,1);ib.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('a',new T.InterleavedBufferAttribute(ib,3,0));g.setAttribute('b',new T.InterleavedBufferAttribute(ib,3,3));g.instanceCount=0;
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:lineVS,fragmentShader:`uniform vec3 c;uniform float op;varying float al;void main(){gl_FragColor=vec4(c,al*op);
#include <colorspace_fragment>
}`,uniforms:{res:{value:resV},w:{value:w*dprNow},n:{value:0},fade:{value:fade},c:{value:new T.Color(c)},op:{value:op}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:add?T.AdditiveBlending:T.NormalBlending}));
 m.frustumCulled=false;m.n=0;put(m);
 const sync=()=>{g.instanceCount=Math.max(0,m.n-1);m.visible=m.n>1;m.material.uniforms.n.value=m.n-1;ib.needsUpdate=true};
 m.push=(x,y,z)=>{if(m.n===max){arr.copyWithin(0,3);m.n--}arr[m.n*3]=x;arr[m.n*3+1]=y;arr[m.n*3+2]=z;m.n++;sync()};
 m.all=(k,fn)=>{for(let i=0;i<k;i++){const q=fn(i);arr[i*3]=q[0];arr[i*3+1]=q[1];arr[i*3+2]=q[2]}m.n=k;sync();return m};
 m.clear=()=>{m.n=0;sync()};sync();return m}
// Muchos segmentos sueltos, cada uno con su color; se suman como la luz
function segs(max,w=2){const g=new T.InstancedBufferGeometry(),A=['a','b','c'].map(()=>new T.InstancedBufferAttribute(new Float32Array(max*3),3));g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);['a','b','c'].forEach((k,i)=>g.setAttribute(k,A[i]));g.instanceCount=0;
 const m=put(new T.Mesh(g,new T.ShaderMaterial({vertexShader:lineVS.replace('varying float al;','attribute vec3 c;varying float al;varying vec3 cc;').replace('void main(){','void main(){cc=c;'),fragmentShader:'varying vec3 cc;void main(){gl_FragColor=vec4(cc,1.);}',uniforms:{res:{value:resV},w:{value:w*dprNow},n:{value:0},fade:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})));m.frustumCulled=false;m.n=0;
 m.clear=()=>{m.n=0};m.push=(...v)=>{if(m.n<max){for(let k=0;k<3;k++)A[k].array.set(v.slice(3*k,3*k+3),3*m.n);m.n++}};m.done=()=>{g.instanceCount=m.n;A.forEach(a=>a.needsUpdate=true)};return m}
let resV,dprNow=1;
const ring=(r,y,c,w=1.5,op=.8)=>line(129,c,w,{op}).all(129,i=>[r*Math.cos(i*Math.PI/64),y,r*Math.sin(i*Math.PI/64)]);
function label(txt,c=''){const e=document.createElement('span');e.textContent=txt;e.style.color=c;$('lab').append(e);const l={e,p:V(),dy:14,on:true};labels.push(l);return l}
// Sonido: fn(t) → [-1,1]
let au;function sound(sec,fn,rate=44100){try{au||=new(window.AudioContext||window.webkitAudioContext)();au.resume();const b=au.createBuffer(1,sec*rate|0,rate),d=b.getChannelData(0);let m=1e-9;for(let i=0;i<d.length;i++){d[i]=fn(i/rate);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<d.length;i++)d[i]*=.6/m*Math.min(1,(d.length-i)/2000,i/200);const s=au.createBufferSource();s.buffer=b;s.connect(au.destination);s.start()}catch{}}
let glowT,holeT;
const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
function glow(size,c,op=1){glowT||=canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.18,'#fffa');r.addColorStop(.45,'#fff2');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)});glowT.keep=1;
 const s=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);return s}
const noise3=`float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*ns(p)+.25*ns(p*2.1)+.125*ns(p*4.3)+.0625*ns(p*8.7);}`;
function tempColor(K){const t=Math.min(400,Math.max(10,K/100)),cl=x=>Math.min(255,Math.max(0,x))/255;
 const r=t<=66?255:329.7*(t-60)**-.1332,g=t<=66?99.47*Math.log(t)-161.12:288.12*(t-60)**-.0755,b=t>=66?255:t<=19?0:138.52*Math.log(t-10)-305.04;
 return new T.Color().setRGB(cl(r),cl(g),cl(b),T.SRGBColorSpace)}
function star(r,col){const g=put(new T.Group()),u={c:{value:new T.Color(col)},t:{value:0}};
 const m=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec3 p,n,e;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
 fragmentShader:`uniform vec3 c;uniform float t;varying vec3 p,n,e;${noise3}void main(){float m=max(dot(n,e),0.),k=fb(p*5.+t*.12)*1.1+fb(p*14.-t*.2)*.5;vec3 o=c*(.4+.75*k)*(.3+.7*m)*1.25+vec3(.12)*m*k;gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`}));
 g.add(m);const gl=glow(5.5,col,.75);g.add(gl);g.scale.setScalar(r);g.tick=()=>{u.t.value=clock};return g}
function hole(r,disk=true){const g=put(new T.Group());g.add(new T.Mesh(new T.SphereGeometry(1,40,24),new T.MeshBasicMaterial({color:'#000'})));
 holeT||=canvasTex(256,256,c=>{const r=c.createRadialGradient(128,128,0,128,128,128);r.addColorStop(.36,'#0000');r.addColorStop(.4,'#fff6ea');r.addColorStop(.46,'#ffb98a88');r.addColorStop(1,'#ff7d5e00');c.fillStyle=r;c.fillRect(0,0,256,256)});holeT.keep=1;
 const s=new T.Sprite(new T.SpriteMaterial({map:holeT,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(5.4);g.add(s);
 if(disk){const d=new T.Mesh(new T.RingGeometry(1.7,3.6,64,1),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;void main(){float r=length(p),k=smoothstep(3.6,1.7,r);gl_FragColor=vec4(mix(vec3(.9,.25,.12),vec3(1.,.85,.65),k)*k,k*.9);}'}));d.rotation.x=-Math.PI/2;g.add(d)}
 g.scale.setScalar(r);g.tick=()=>{};return g}
function sky(n=2600){const p=[],c=[],q=new T.Color();for(let i=0;i<n;i++){let x,y,z,l;do{x=Math.random()*2-1;y=Math.random()*2-1;z=Math.random()*2-1;l=Math.hypot(x,y,z)}while(l>1||l<.1);if(i%2)y=y*.18+x*.35;l=Math.hypot(x,y,z);p.push(x/l*900,y/l*900,z/l*900);q.copy(tempColor(3500+Math.random()**2*12000)).multiplyScalar(.25+.75*Math.random()**3);c.push(q.r,q.g,q.b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const m=put(new T.Points(g,new T.PointsMaterial({size:2*dprNow,sizeAttenuation:false,vertexColors:true,depthWrite:false})));m.frustumCulled=false;return m}
// Superficie de alturas n×n
function sheet(n,size,lo,mid,hi){const g=new T.PlaneGeometry(size,size,n-1,n-1);g.rotateX(-Math.PI/2);const pos=g.attributes.position.array,nor=g.attributes.normal.array,col=new Float32Array(n*n*3);g.setAttribute('color',new T.BufferAttribute(col,3));
 const m=put(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.1,side:T.DoubleSide})));m.receiveShadow=true;m.frustumCulled=false;const A=new T.Color(lo),B=new T.Color(mid),C=new T.Color(hi),h=new Float32Array(n*n),d=size/(n-1);
 m.h=h;m.n=n;m.col=col;m.flush=s=>{for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){const y=h[k],a=k*3;pos[a+1]=y;const dx=(h[i<n-1?k+1:k]-h[i?k-1:k])/(2*d),dz=(h[j<n-1?k+n:k]-h[j?k-n:k])/(2*d),l=1/Math.sqrt(1+dx*dx+dz*dz);nor[a]=-dx*l;nor[a+1]=l;nor[a+2]=-dz*l;
  let t=y/s;t=t>1?1:t<-1?-1:t;const D=t>0?C:A,u=Math.abs(t);col[a]=B.r+(D.r-B.r)*u;col[a+1]=B.g+(D.g-B.g)*u;col[a+2]=B.b+(D.b-B.b)*u}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.color.needsUpdate=true};return m}
// Malla de líneas que se hunde con el potencial gravitacional
function well(size,n=46,c='#7f98a5'){const pos=new Float32Array(n*n*3),ix=[];for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k++){pos[k*3]=(i/(n-1)-.5)*size;pos[k*3+2]=(j/(n-1)-.5)*size;if(i<n-1)ix.push(k,k+1);if(j<n-1)ix.push(k,k+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(ix);const m=put(new T.LineSegments(g,new T.LineBasicMaterial({color:c,transparent:true,opacity:.34,depthWrite:false})));m.frustumCulled=false;
 m.sink=(bs,k,soft=.5,y0=0)=>{for(let i=0;i<n*n;i++){let u=0;for(const b of bs)u+=b[2]/Math.sqrt((pos[i*3]-b[0])**2+(pos[i*3+2]-b[1])**2+soft*soft);pos[i*3+1]=y0-k*u}g.attributes.position.needsUpdate=true};return m}
function rk4(y,dt,d){const n=y.length,a=d(y),t=new Array(n);for(let i=0;i<n;i++)t[i]=y[i]+a[i]*dt/2;const b=d(t);for(let i=0;i<n;i++)t[i]=y[i]+b[i]*dt/2;const c=d(t);for(let i=0;i<n;i++)t[i]=y[i]+c[i]*dt;const e=d(t);for(let i=0;i<n;i++)y[i]+=dt/6*(a[i]+2*b[i]+2*c[i]+e[i])}
function kepler(M,e){M=M%(2*Math.PI);let E=e>.8?Math.PI*Math.sign(M||1):M;for(let i=0;i<30;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-12)break}return E}

// ---------- ciclo de vida ----------
function clean(){root.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){for(const k of['map','alphaMap'])if(m[k]&&!m[k].keep)m[k].dispose();m.dispose()}});scene.remove(root);labels=[];$('lab').textContent='';root=new T.Group();scene.add(root)}
function build(){clean();const d=cur;if(d.space)goal.t.set(...(d.cam[3]||[0,0,0]));time=acc=next=0;hist=[];histT=0;setDpr(d.dpr?d.dpr(P):Math.min(2,devicePixelRatio||1));
 {const o=scene.background;scene.background=canvasTex(4,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,th.sky[0]);q.addColorStop(d.space?1:.46,th.sky[1]);g.fillStyle=q;g.fillRect(0,0,w,h)});o?.dispose?.()}scene.fog=d.space?null:new T.Fog(th.sky[1],26,64);
 sun.castShadow=!d.space;sun.position.set(7,16,9);sun.intensity=d.space&&!d.lit?1.2:2.6;hemi.intensity=d.space&&!d.lit?.5:1.25;
 if(d.space&&!d.nosky&&(d.g==='Gravedad'||d.g==='Relatividad'||P.c==='dip'))sky();sim=d.make(P)||{};$('stage').classList.toggle('aim',!!sim.aim?.());sim.draw?.();readout();chart()}
const clone=x=>JSON.parse(JSON.stringify(x));
const ic=p=>`<svg class="i" viewBox="0 0 24 24">${p}</svg>`,FLE='<path d="M5 12h14M13 6l6 6-6 6"/>';let home=false,tab='jugar',big=false;
function load(id){const d=defs.find(x=>x.id===id)||defs[0],otra=cur!==d;if(otra&&cur)Pagina.alCambiar();cur=d;th=Areas[d.g];P=store[d.id]||={};for(const q of d.p)if(!(q.k in P))P[q.k]=q.doc?clone(q.v):q.v;ult[d.g]=d.id;const G=Guia[d.id];
 document.documentElement.style.setProperty('--acc',th.c);
 for(const b of $('rail').children)b.dataset.g===d.g?(b.setAttribute('aria-current','true'),b.scrollIntoView({block:'nearest',inline:'nearest'})):b.removeAttribute('aria-current');
 const L=defs.filter(x=>x.g===d.g);$('exps').innerHTML=L.map(x=>`<a href="#${x.id}"${x===d?' aria-current="page"':''}>${x.n}</a>`).join('');$('exps').querySelector('[aria-current]').scrollIntoView({block:'nearest',inline:'center'});
 $('name').textContent=d.n;$('corto').textContent=G.c;$('mira').textContent=G.m;$('sim').innerHTML=G.s.map(q=>`<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('');$('eq').innerHTML=d.eq;$('txt').textContent=d.txt;
 $('try').innerHTML=d.tries.map((t,i)=>`<button data-i="${i}">${ic('<path d="M7 4l12 8-12 8z" fill="currentColor"/>')}<span>${t[0]}</span></button>`).join('');mas=false;if(otra)grande(false);center(true);panel();build();pest(d.ui||tab!=='armar'?tab:'jugar');$('cont').scrollTop=0;save()}
function pest(t){tab=t;for(const b of $('tabs').children){b.hidden=b.dataset.t==='armar'&&!cur.ui;b.setAttribute('aria-selected',b.dataset.t===t)}for(const s of $('cont').children)s.hidden=s.dataset.s!==t;if(t==='resolver')Resolver.muestra(cur.id);readout();chart()}
function grande(x){big=x;const b=$('plotbox');(x?$('stage'):$('cont').querySelector('[data-s=medir]')).append(b);$('big').textContent=x?'Regresar al panel':'Ver en grande';if(cur&&sim)chart()}
function portada(x){home=x;$('inicio').hidden=!x;$('app').inert=x;if(x){const d=cur&&store[cur.id]&&visto?cur:null;$('arranque').innerHTML=`<a class="go" style="--acc:#ffc83d" href="#agujero-negro">${ic('<path d="M7 4l12 8-12 8z" fill="currentColor"/>')}Ver el agujero negro</a><a class="otro" href="#constructor">Armar mi propio sistema</a><a class="otro" href="#resolver">Resolver un problema</a>`+(d&&!/^(agujero-negro|constructor)$/.test(d.id)?`<a class="otro" href="#${d.id}">Seguir con: ${d.n}</a>`:'')}else visto=true}
let visto=false,mas=false;const ult={};
function center(now){const c=cur.cam;goal.r=c[0];goal.az=c[1];goal.el=c[2];goal.t=V(...(c[3]||[0,0,0]));if(now){Object.assign(view,goal);view.t=goal.t.clone()}}
const show=q=>q.o||q.b||q.num?'':(q.fmt?q.fmt(P[q.k]):f(P[q.k],q.d??1))+(q.u?' '+q.u:'');
const fill=e=>e.style.setProperty('--f',(e.value-e.min)/(e.max-e.min)*100+'%');
function campo(q){const id='p-'+cur.id+'-'+q.k,v=P[q.k],seg=q.o&&q.o.length<4&&q.o.reduce((s,o)=>s+o[1].length,0)<34;
 if(q.b)return`<div class="f"><label class="sw" for="${id}">${q.l}<input id="${id}" data-k="${q.k}" type="checkbox"${v?' checked':''}></label></div>`;
 if(seg)return`<div class="f" role="radiogroup" aria-label="${q.l}"><p>${q.l}</p><div class="seg">${q.o.map((o,i)=>`<label><input id="${id}-${i}" name="${id}" data-k="${q.k}" type="radio" value="${o[0]}"${o[0]===v?' checked':''}>${o[1]}</label>`).join('')}</div></div>`;
 if(q.o)return`<div class="f"><label for="${id}">${q.l}</label><select id="${id}" data-k="${q.k}">${q.o.map(o=>`<option value="${o[0]}"${o[0]===v?' selected':''}>${o[1]}</option>`).join('')}</select></div>`;
 if(q.num)return`<div class="f"><label for="${id}">${q.l}</label><input id="${id}" data-k="${q.k}" type="number" class="num" step="any" value="${v}"></div>`;
 return`<div class="f"><label class="ft" for="${id}"><span>${q.l}</span><output id="${id}-o">${show(q)}</output></label><input id="${id}" data-k="${q.k}" type="range" min="${q.r[0]}" max="${q.r[1]}" step="${q.r[2]}" value="${v}"></div>`}
function panel(){const x=$('ext'),p=cur.p.filter(q=>!q.doc),n=p.length>7?5:p.length;x.textContent='';x.onclick=x.onchange=null;
 $('par').innerHTML=(cur.acts?.length?`<div class="row" style="margin:0 0 16px">${cur.acts.map((a,i)=>`<button class="go" data-a="${i}">${a[0]}</button>`).join('')}</div>`:'')+p.slice(0,n).map(campo).join('')+(n<p.length?`<details class="mas"${mas?' open':''}><summary>${ic('<path d="M9 5l7 7-7 7"/>')}Más ajustes (${p.length-n})</summary>${p.slice(n).map(campo).join('')}</details>`:'');for(const e of $('par').querySelectorAll('[type=range]'))fill(e);cur.ui?.(x,P)}
function lista(e,r,k){if(e.children.length!==r.length)e.innerHTML=r.map(()=>'<div><dt></dt><dd></dd></div>').join('');r.forEach((x,i)=>{x=[Idioma.tr(x[0]),Idioma.tr(x[1])];const d=e.children[i];if(d.firstChild.textContent!==x[0])d.firstChild.textContent=x[0];if(d.lastChild.textContent!==x[1])d.lastChild.textContent=x[1]})}
function readout(){const r=sim?.read?.()||[];Pagina.tic(r);lista($('read'),r);lista($('hud'),r.filter(x=>!/^(Tiempo|\s|Cuerpos$|Estrellas$|Pares)/.test(x[0])).slice(0,3))}
const pl=()=>sim?.plot||cur.plot;let hov=null;
function chart(){const has=pl();$('plotbox').hidden=!has;if(!has)return;const c=$('plot'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)return;if(c.width!==(w*d|0)||c.height!==(h*d|0)){c.width=w*d;c.height=h*d}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.font='13px Figtree,system-ui,sans-serif';
 {const t=Idioma.tr(has.t);if($('plt').textContent!==t)$('plt').textContent=t}$('exp').hidden=!!sim.curve&&!sim.csv;
 const N=hist.length,rows=hist.slice(-(has.n||N_H)),st=Math.max(1,Math.floor(rows.length/900)),hi_=hov!=null&&rows.length?rows[Math.min(rows.length-1,Math.max(0,Math.round(hov*((has.xy?rows.length:Math.max(rows.length,has.full?0:has.n||N_H))-1))))]:null;
 const key=has.s.map((s,k)=>`<span style="color:${s[1]}">${s[0]}${hi_&&!has.xy?' '+f(hi_[k+1],has.d??2):''}</span>`).join('')+(rows.length>1&&!sim.curve?`<span style="color:#c4b4ae">${hi_?'t = '+f(hi_[0],3):has.xy?'':'t de '+fx(rows[0][0],1)+' a '+fx(rows.at(-1)[0],1)}${has.xy?'':' '+(has.tu??'s')}</span>`:'');if($('key').dataset.k!==key){$('key').dataset.k=key;$('key').innerHTML=key}
 if(sim.curve)return sim.curve(g,w,h);
 const rg=k=>{let lo=1/0,hi=-1/0;for(const a of rows)for(const q of k)if(isFinite(a[q])){lo=Math.min(lo,a[q]);hi=Math.max(hi,a[q])}if(!(hi>=lo)){lo=-1;hi=1}if(hi-lo<1e-9*(Math.abs(hi)+1e-3)){const e=Math.abs(hi)*.1||1;lo-=e;hi+=e}return[lo,hi]};
 const sep=has.sep&&!has.xy,own=sep?has.s.map((_,k)=>rg([k+1])):null,ks=has.s.map((_,k)=>k+1),[lo,hi]=has.r||rg(has.xy?[2]:ks),y=(v,k)=>{const[a,b]=sep&&k!=null?own[k]:[lo,hi];return h-14-(v-a)/(b-a)*(h-30)};g.strokeStyle='#ffffff2e';g.lineWidth=1;g.beginPath();for(const v of[lo,hi]){g.moveTo(0,y(v));g.lineTo(w,y(v))}if(!sep&&lo<0&&hi>0){g.moveTo(0,y(0));g.lineTo(w,y(0))}g.stroke();g.lineWidth=1.8;
 if(has.xy){const[a,b]=rg([1]),X=v=>4+(v-a)/(b-a)*(w-8);g.strokeStyle=has.s[1]?.[1]||HOT;g.beginPath();rows.forEach((q,i)=>{if(i%st)return;i?g.lineTo(X(q[1]),y(q[2])):g.moveTo(X(q[1]),y(q[2]))});g.stroke();const z=rows.at(-1);if(z){g.fillStyle='#fff';g.beginPath();g.arc(X(z[1]),y(z[2]),4,0,7);g.fill()}g.fillStyle='#c4b4ae';const u=f(b,has.d??2);g.fillText(u,w-g.measureText(u).width-2,h-1);g.fillText(f(a,has.d??2),60,h-1)}
 else{const D=Math.max(1,(has.full?rows.length:Math.max(rows.length,has.n||N_H))-1);has.s.forEach((s,k)=>{g.strokeStyle=s[1];g.beginPath();rows.forEach((a,i)=>{if(i%st&&i<rows.length-1)return;const X=i/D*w;i?g.lineTo(X,y(a[k+1],k)):g.moveTo(X,y(a[k+1],k))});g.stroke()});if(hi_){const X=rows.indexOf(hi_)/D*w;g.strokeStyle='#fff8';g.lineWidth=1;g.beginPath();g.moveTo(X,14);g.lineTo(X,h-14);g.stroke();g.fillStyle='#fff';ks.forEach(k=>{g.beginPath();g.arc(X,y(hi_[k],k-1),3.5,0,7);g.fill()})}}
 g.fillStyle='#c4b4ae';if(sep){g.fillText('cada curva con su propia escala',2,11);return}g.fillText(f(hi,has.d??1)+(has.u?' '+has.u:''),2,11);g.fillText(Math.abs(lo)<(hi-lo)*.005?'0':f(lo,has.d??1),2,h-1)}
function csv(){if(sim.csv)return sim.csv();const has=pl(),q=x=>{const d=document.createElement('textarea');d.innerHTML=x.replace(/<[^>]+>/g,'');return'"'+d.value.replace(/"/g,'""')+'"'};return[[q('tiempo ('+(has.tu??'s')+')'),...has.s.map(s=>q(s[0]))].join(','),...hist.map(a=>a.map(v=>+v.toPrecision(10)).join(','))].join('\n')}
async function exportar(b){const t=csv(),n='lab-'+cur.id+'.csv',say=x=>{const o=b.dataset.t||=b.textContent;b.textContent=x;setTimeout(()=>b.textContent=o,1800)};try{await Pagina.guardar(n,t,'text/csv');return say('Listo')}catch(e){}try{await navigator.clipboard.writeText(t);say('Copiado al portapapeles')}catch{say('No se pudo exportar')}}
const N_H=360;
const run=x=>{playing=x;const b=$('play');b.innerHTML=ic(x?'<path d="M8 5v14M16 5v14" stroke-width="4"/>':'<path d="M7 4l12 8-12 8z" fill="currentColor"/>')+(x?'Pausa':'Correr')};
function save(){try{localStorage.setItem('lab3d',JSON.stringify({id:cur.id,store}))}catch{}}
function setP(k,v){const q=cur.p.find(x=>x.k===k);P[k]=v;const o=$('p-'+cur.id+'-'+k+'-o');if(o)o.textContent=show(q);save();if(!q.live)build();else{sim.onp?.(k);$('stage').classList.toggle('aim',!!sim.aim?.());sim.draw?.();readout()}}
function setDpr(x){dprNow=x;ren.setPixelRatio(x);resize()}
function resize(){W=$('stage').clientWidth||1;H=$('stage').clientHeight||1;ren.setSize(W,H,false);resV.set(W*dprNow,H*dprNow);cam.aspect=W/H;const a=W/H;cam.fov=a<1.3?2*Math.atan(Math.tan(20*Math.PI/180)*1.3/a)*180/Math.PI:40;cam.updateProjectionMatrix()}
let next=0;const rec=()=>{const v=sim.sample();hist.push([time*(sim.ts||1),...v]);if(hist.length>24000)hist.splice(0,4000)};
function advance(s){const dt=sim.dt||cur.dt,m=cur.max||400,ev=sim.every,t0=performance.now();acc+=s*(sim.rate||cur.rate||1);let n=0;while(acc>=dt&&n<m){sim.step?.(dt);time+=dt;acc-=dt;n++;if(ev&&time>=next-1e-9){rec();next+=ev}if(!Lab.manual&&performance.now()-t0>15)break}if(acc>dt*3)acc=0;
 if(!ev&&pl()&&sim.sample&&n){histT+=s;if(histT>.03){histT=0;rec()}}}
let rt=0;
function frame(now){requestAnimationFrame(frame);const s=Math.min(.05,(now-last)/1000||0);last=now;if(home)return;if(playing){clock+=s*Math.min(speed,2);advance(s*speed)}render(s);rt+=s;if(rt>.12){rt=0;readout();chart()}}
function render(s=1){const k=1-Math.exp(-s*12);const lim=cur.lim||[2,300];goal.r=Math.min(lim[1],Math.max(lim[0],goal.r));for(const q of['r','az','el'])view[q]+=(goal[q]-view[q])*k;view.t.lerp(goal.t,k);
 const c=Math.cos(view.el);cam.position.set(view.t.x+view.r*c*Math.sin(view.az),view.t.y+view.r*Math.sin(view.el),view.t.z+view.r*c*Math.cos(view.az));cam.lookAt(view.t);cam.near=Math.max(.02,view.r*.005);cam.far=2500;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sim.draw?.();sim.pinta?sim.pinta(ren,scene,cam):ren.render(scene,cam);
 const q=V();for(const l of labels){q.copy(l.p).project(cam);const on=l.on&&q.z<1&&Math.abs(q.x)<1.05&&Math.abs(q.y)<1.05;l.e.hidden=!on;if(on)l.e.style.transform=`translate(${(q.x*.5+.5)*W+8}px,${(-q.y*.5+.5)*H-l.dy}px)`}}
// Punto del plano y=0 bajo el puntero
function ray(e){const b=$('stage').getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);return r}
function hit(e){const b=$('stage').getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const p=V();return r.ray.intersectPlane(new T.Plane(V(0,1,0),0),p)}
function input(el){const ps=new Map();let moved=0,aim=null,pinch=0,grab=false;
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);ps.set(e.pointerId,[e.clientX,e.clientY]);if(ps.size===1){moved=0;if(sim.aim?.()&&e.button===0){aim=hit(e);if(aim)sim.aiming?.(aim,aim)}else if(e.button===0&&sim.grab)grab=!!sim.grab(ray(e))}else{if(grab){grab=false;sim.drop?.()}if(aim)sim.aiming?.(null);aim=null;pinch=0}});
 el.addEventListener('pointermove',e=>{const p=ps.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
  if(ps.size===2){const[a,b]=[...ps.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)goal.r*=pinch/d;pinch=d;return}
  if(grab){if(moved>4)sim.drag(ray(e));return}
  if(aim){const h=hit(e);if(h)sim.aiming?.(aim,h);return}
  if(e.buttons&2||e.shiftKey){const s=view.r*.0011,r=V(1,0,0).applyQuaternion(cam.quaternion),u=V(0,1,0).applyQuaternion(cam.quaternion);if(!cur.fix)goal.t.addScaledVector(r,-dx*s).addScaledVector(u,dy*s);return}
  goal.az-=dx*.0062;goal.el=Math.min(1.55,Math.max(-1.5,goal.el+dy*.0062))});
 const up=e=>{if(!ps.delete(e.pointerId))return;if(grab){grab=false;sim.drop?.(moved>4)}else if(aim){const h=e.type==='pointerup'&&hit(e);sim.aiming?.(null);if(h)sim.launch?.(aim,h);aim=null}else if(moved<6&&e.type==='pointerup'&&!ps.size&&sim.tap)sim.tap(ray(e));else if(moved<6&&e.type==='pointerup'&&!ps.size&&sim.click){const h=hit(e);if(h)sim.click(h)}};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{e.preventDefault();goal.r*=Math.exp(Math.max(-100,Math.min(100,e.deltaY))*.0014)},{passive:false})}
const valida=(d,o)=>{const c={};for(const q of d.p){if(!Object.hasOwn(o,q.k))continue;const v=o[q.k];if(v!=null&&typeof v===typeof q.v&&(!q.doc||q.ok(v))&&(!q.num||isFinite(v))&&(!q.o||q.o.some(z=>z[0]===v))&&(!q.r||(v>=q.r[0]&&v<=q.r[1])))c[q.k]=v}return c};
const abre=(id,p)=>{store[id]=p;portada(false);load(id);run(true)};
const ruta=()=>{const id=location.hash.slice(1);Resolver.pantalla(id==='resolver');if(id==='resolver'){if(!cur)portada(true);return}if(id.includes('~'))return Pagina.abrir();if(defs.some(d=>d.id===id)){const v=home;portada(false);if(cur?.id!==id)load(id);else if(v)chart()}else if(!id||id==='inicio')portada(true)};
function start(){
 const gs=Object.keys(Areas),ai=g=>`<svg class="i" viewBox="0 0 32 32">${Areas[g].i}</svg>`,sl=g=>'area-'+gs.indexOf(g);
 $('rail').innerHTML=`<button data-home="1">${ic('<path d="M3 11l9-8 9 8M6 9v11h12V9"/>')}Inicio</button>`+gs.map(g=>`<button data-g="${g}" style="--c:${Areas[g].c}">${ai(g)}<span>${Areas[g].r||g}</span></button>`).join('');
 $('rail').onclick=e=>{const b=e.target.closest('button');if(!b)return;location.hash=b.dataset.home?'inicio':ult[b.dataset.g]||defs.find(d=>d.g===b.dataset.g).id};
 $('chips').innerHTML='<a href="#retos" style="--c:#fff">'+ic('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>')+'Retos</a>'+gs.map(g=>`<a href="#${sl(g)}" style="--c:${Areas[g].c}">${ai(g)}${g}</a>`).join('');$('chips').onclick=e=>{const a=e.target.closest('a');if(a){e.preventDefault();document.getElementById(a.hash.slice(1)).scrollIntoView()}};
 $('areas').innerHTML=gs.map(g=>`<section class="area" id="${sl(g)}" style="--c:${Areas[g].c}"><header>${ai(g)}<div><h2>${g}</h2><p>${Areas[g].f}</p></div></header><div class="cards">${defs.filter(d=>d.g===g).map(d=>`<a class="card" href="#${d.id}"><span><img src="img/${d.id}.webp" alt="" loading="lazy" width="900" height="600"></span><b>${d.n}${ic(FLE)}</b><p>${Guia[d.id].c}</p></a>`).join('')}</div></section>`).join('');portada(true);
 $('tabs').onclick=e=>{const t=e.target.dataset.t;if(t){pest(t);$('cont').scrollTop=0}};
 $('orig').onclick=()=>{for(const q of cur.p)P[q.k]=q.doc?clone(q.v):q.v;for(const b of $('try').children)b.removeAttribute('aria-pressed');panel();build();save()};$('par').addEventListener('toggle',e=>{if(e.target.matches('.mas'))mas=e.target.open},true);
 if(!T){$('msg').textContent='No se pudo cargar three.js. Revisa tu conexión y recarga la página.';return}
 try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch{$('msg').textContent='Este navegador no tiene WebGL activo. Actívalo o prueba con Chrome, Edge o Firefox.';return}
 $('msg').remove();$('stage').prepend(ren.domElement);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;resV=new T.Vector2(1,1);
 scene=new T.Scene();cam=new T.PerspectiveCamera(40,1,.1,2500);root=new T.Group();scene.add(root);sun=new T.DirectionalLight('#fff1e2',2.6);sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:50});hemi=new T.HemisphereLight('#dff0f6','#5b3a38',1.2);scene.add(sun,hemi);
 view.t=V();goal.t=V();input(ren.domElement);new ResizeObserver(()=>{resize();chart()}).observe($('stage'));
 $('play').onclick=()=>run(!playing);$('reset').onclick=build;$('cam').onclick=()=>center();$('step').onclick=()=>{run(false);acc=0;advance(1/30);readout();chart()};
 $('exp').onclick=e=>exportar(e.currentTarget);$('big').onclick=()=>grande(!big);$('plot').addEventListener('pointermove',e=>{const b=$('plot').getBoundingClientRect();hov=(e.clientX-b.left)/b.width;chart()});$('plot').addEventListener('pointerleave',()=>{hov=null;chart()});
 fill($('speed'));$('speed').oninput=e=>{fill(e.target);speed=2**+e.target.value;$('spv').textContent=(speed<1?'1/'+Math.round(1/speed):f(speed,speed%1?1:0))+'×'};
 $('par').addEventListener('input',e=>{const k=e.target.dataset.k;if(e.target.type==='range')fill(e.target);if(k)setP(k,e.target.type==='checkbox'?e.target.checked:/range|number/.test(e.target.type)?(isFinite(e.target.valueAsNumber)?e.target.valueAsNumber:P[k]):e.target.value)});
 $('par').addEventListener('click',e=>{const a=e.target.dataset.a;if(a!=null)cur.acts[a][1](sim,P)});
 $('try').addEventListener('click',e=>{const bt=e.target.closest('button'),i=bt?.dataset.i;if(i==null)return;for(const b of $('try').children)b===bt?b.setAttribute('aria-pressed','true'):b.removeAttribute('aria-pressed');for(const q of cur.p)P[q.k]=q.doc?clone(q.v):q.v;Object.assign(P,clone(cur.tries[i][1]));if(cur.tries[i][2]){const c=cur.tries[i][2];goal.r=c[0];goal.az=c[1];goal.el=c[2]}panel();build();run(true);save()});
 addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON|TEXTAREA|^A$/.test(e.target.tagName))return;if(home)return;if(e.key===' '){e.preventDefault();run(!playing)}else if(e.key==='r')build();else if(e.key==='ArrowLeft')goal.az-=.12;else if(e.key==='ArrowRight')goal.az+=.12;else if(e.key==='ArrowUp')goal.el=Math.min(1.55,goal.el+.08);else if(e.key==='ArrowDown')goal.el=Math.max(-1.5,goal.el-.08)});
 addEventListener('hashchange',ruta);Pagina.start();
 const h=window.claude?.hot;h?.snapshot?.(()=>({id:home?null:cur.id,store}));
 const boot=d=>{let s=d;if(!s?.store)try{s=JSON.parse(localStorage.getItem('lab3d'))}catch{}for(const x of defs){const o=s?.store?.[x.id];if(!o)continue;store[x.id]=valida(x,o)}
  const id=location.hash.slice(1);const va=defs.some(x=>x.id===id)?id:d?.store?d.id:null;visto=!!s?.id;load(va||s?.id);portada(!va);if(id.includes('~'))Pagina.abrir();run(!matchMedia('(prefers-reduced-motion:reduce)').matches);if(!Lab.manual)requestAnimationFrame(frame)};
 h?.ready?h.ready(boot):boot(h?.data)}
return{add:d=>defs.push(d),start,f,fx,sup,V,put,mat,ball,box,cyl,rod,floor,line,segs,ring,label,glow,star,hole,sky,sheet,well,rk4,kepler,tempColor,canvasTex,noise3,HOT,ICE,SAND,ROSE,LIME,
 get T(){return T},get cam(){return cam},get goal(){return goal},get view(){return view},get time(){return time},get clock(){return clock},get root(){return root},setP,panel,build,run:x=>run(x),save,clone,sound,get hist(){return hist},pxh:()=>H*dprNow/Math.tan(cam.fov*Math.PI/360)*.5,get th(){return th},get playing(){return playing},get P(){return P},get sim(){return sim},
 api:{get cur(){return cur},get ren(){return ren},defs,valida,abre,ruta,pest},render,
 // para pruebas
 test:{load:id=>{portada(false);load(id)},portada,pest,advance,render,readout,chart,get sim(){return sim},get P(){return P},defs}}
})();
