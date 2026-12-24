// Núcleo numérico sin gráficos: integrador adaptable, Kerr, post-newtoniano y mecánica de cuerpos rígidos.
'use strict';
const Fis=(()=>{
// ---------- Dormand-Prince 5(4) con paso adaptable ----------
const C5=[[1/5],[3/40,9/40],[44/45,-56/15,32/9],[19372/6561,-25360/2187,64448/6561,-212/729],[9017/3168,-355/33,46732/5247,49/176,-5103/18656],[35/384,0,500/1113,125/192,-2187/6784,11/84]],E5=[71/57600,0,-71/16695,71/1920,-17253/339200,22/525,-1/40];
// y: Float64Array, f(y,out). st guarda el paso entre llamadas. Devuelve pasos usados.
function dopri(y,T,f,st,tol=1e-10,max=4000){const n=y.length;if(!st.k||st.k[0].length!==n){st.k=[...Array(7)].map(()=>new Float64Array(n));st.t=new Float64Array(n);st.h=st.h||T/4}
 const k=st.k,t=st.t;let left=T,c=0;f(y,k[0]);while(left>T*1e-12&&c++<max){let h=Math.min(st.h,left);for(let s=0;s<6;s++){const a=C5[s];for(let i=0;i<n;i++){let q=0;for(let j=0;j<=s;j++)q+=a[j]*k[j][i];t[i]=y[i]+h*q}f(t,k[s+1])}
  let e=0;for(let i=0;i<n;i++){let q=0;for(let j=0;j<7;j++)q+=E5[j]*k[j][i];const w=Math.abs(q*h)/(tol*(1e-3+Math.max(Math.abs(y[i]),Math.abs(t[i]))));if(w>e)e=w}
  if(!(e<1e300))e=1e9;const g=Math.min(4,Math.max(.15,.9*(e+1e-10)**-.2));if(e<=1){y.set(t);left-=h;const q=k[0];k[0]=k[6];k[6]=q;if(h>=st.h||g<1)st.h=h*g}else st.h=h*g;if(st.h<1e-13)break}return c}

// ---------- Kerr en coordenadas de Kerr-Schild (G=c=M=1, giro sobre z) ----------
const kr=(x,y,z,a)=>{const b=x*x+y*y+z*z-a*a;return Math.sqrt(.5*(b+Math.sqrt(b*b+4*a*a*z*z)))};
const kfl=(x,y,z,a)=>{const r=kr(x,y,z,a),d=r*r+a*a;return{r,f:2*r**3/(r**4+a*a*z*z),l:[(r*x+a*y)/d,(r*y-a*x)/d,z/r]}};
// q=[x,y,z,px,py,pz], energía E=-p_t. Escribe la derivada en o (o[6]=dt/dλ si cabe)
function kerrD(q,o,a,E){const[x,y,z,u,v,w]=q,r=kr(x,y,z,a),r2=r*r,d=r2+a*a,D=r2*r2+a*a*z*z,f=2*r2*r/D,N=(r*x+a*y)*u+(r*y-a*x)*v,L=E+N/d+z*w/r;
 const S=r*(x*x+y*y)/(d*d)+z*z/(r2*r),gx=x/d/S,gy=y/d/S,gz=z/r2/S,l=[(r*x+a*y)/d,(r*y-a*x)/d,z/r],A=6*r2/D-8*r2*r2*r2/(D*D),B=-4*r2*r*a*a*z/(D*D),P=(x*u+y*v)/d-2*r*N/(d*d)-z*w/r2,h=.5*L*L,k=f*L;
 o[0]=u-k*l[0];o[1]=v-k*l[1];o[2]=w-k*l[2];o[3]=h*A*gx+k*(P*gx+(r*u-a*v)/d);o[4]=h*A*gy+k*(P*gy+(r*v+a*u)/d);o[5]=h*(A*gz+B)+k*(P*gz+w/r);if(o.length>6)o[6]=E+k}
const kerrH=(q,a,E)=>{const{f,l}=kfl(q[0],q[1],q[2],a),L=E+l[0]*q[3]+l[1]*q[4]+l[2]*q[5];return .5*(-E*E+q[3]**2+q[4]**2+q[5]**2-f*L*L)};
const horizon=a=>1+Math.sqrt(1-a*a);
function isco(a){const z1=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a)),z2=Math.sqrt(3*a*a+z1*z1);return 3+z2-Math.sign(a||1)*Math.sqrt((3-z1)*(3+z1+2*z2))}
const photonR=a=>2*(1+Math.cos(2/3*Math.acos(-a)));
// Estado inicial en el plano ecuatorial (Boyer-Lindquist r, p_r=0) con Lz y pθ
function kerrStart(r,Lz,pth,a,mu=1){const D=r*r-2*r+a*a,S=r*r,A=(r*r+a*a)**2-a*a*D,gtt=-A/(S*D),gtf=-2*a*r/(S*D),gff=(D-a*a)/(S*D),c=gff*Lz*Lz+pth*pth/S+mu,b=-2*gtf*Lz,E=(-b-Math.sqrt(b*b-4*gtt*c))/(2*gtt),pr=(2*r*E-a*Lz)/D;
 // φ=0, θ=90°: x=r, y=a. J: ∂r=(1,0,0), ∂φ=(-a,r,0), ∂θ=(0,0,-r)
 return{E,q:[r,a,0,pr,(Lz+a*pr)/r,-pth/r]}}
const kerrCirc=(r,a)=>{const q=r**-1.5,s=Math.sqrt(1-3/r+2*a*q);return{E:(1-2/r+a*q)/s,L:Math.sqrt(r)*(1-2*a*q+a*a/(r*r))/s,O:1/(r**1.5+a)}};
// Flujo de Page-Thorne (disco delgado relativista), adimensional: F = Mdot c² /(GM/c²)² · ntF
function ntF(r,a){const x=Math.sqrt(r),x0=Math.sqrt(isco(a));if(x<=x0)return 0;const c=Math.acos(a),p=[2*Math.cos((c-Math.PI)/3),2*Math.cos((c+Math.PI)/3),-2*Math.cos(c/3)];let s=x-x0-1.5*a*Math.log(x/x0);for(let i=0;i<3;i++){const u=p[i],v=p[(i+1)%3],w=p[(i+2)%3],k=u*(u-v)*(u-w);if(Math.abs(k)>1e-12)s-=3*(u-a)**2/k*Math.log((x-u)/(x0-u))}return 1.5/(x*x*(x**3-3*x+2*a))*s/(4*Math.PI*r)}
const effic=a=>1-kerrCirc(isco(a),a).E;
// Tétrada de un observador quieto: devuelve covectores [t,x,y,z] de u, eR, eU, eF
function kerrCam(p,R,U,F,a){const{f,l}=kfl(p[0],p[1],p[2],a),lo=v=>{const s=v[0]+l[0]*v[1]+l[1]*v[2]+l[2]*v[3];return[-v[0]+f*s,v[1]+f*s*l[0],v[2]+f*s*l[1],v[3]+f*s*l[2]]},dot=(v,w)=>{const c=lo(w);return v[0]*c[0]+v[1]*c[1]+v[2]*c[2]+v[3]*c[3]},u=[1/Math.sqrt(1-f),0,0,0],es=[];
 for(const d of[F,R,U]){let v=[0,...d],k=dot(v,u);v=v.map((x,i)=>x+u[i]*k);for(const e of es){k=dot(v,e);v=v.map((x,i)=>x-e[i]*k)}k=Math.sqrt(dot(v,v));es.push(v.map(x=>x/k))}return[lo(u),lo(es[1]),lo(es[2]),lo(es[0])]}

// ---------- N cuerpos: Newton + 1PN (Einstein-Infeld-Hoffmann) + 2.5PN por pares, G=1 ----------
// y = [x,y,z,...,vx,vy,vz,...]
function nbody(m,ic2=0,rad=false,e2=0){const n=m.length,U=new Float64Array(n),A=new Float64Array(3*n);return(y,o)=>{const N=3*n;A.fill(0);U.fill(0);for(let i=0;i<N;i++)o[i]=y[N+i];
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=3*i,b=3*j,x=y[b]-y[a],q=y[b+1]-y[a+1],z=y[b+2]-y[a+2],r2=x*x+q*q+z*z+e2,r=Math.sqrt(r2),k=1/(r2*r);A[a]+=m[j]*k*x;A[a+1]+=m[j]*k*q;A[a+2]+=m[j]*k*z;A[b]-=m[i]*k*x;A[b+1]-=m[i]*k*q;A[b+2]-=m[i]*k*z;U[i]+=m[j]/r;U[j]+=m[i]/r}
 for(let i=0;i<N;i++)o[N+i]=A[i];if(!ic2)return;
 for(let i=0;i<n;i++){const a=3*i,va=N+a,v2=y[va]**2+y[va+1]**2+y[va+2]**2;for(let j=0;j<n;j++){if(j===i||m[j]<1e-14)continue;const b=3*j,vb=N+b,dx=[y[a]-y[b],y[a+1]-y[b+1],y[a+2]-y[b+2]],r2=dx[0]**2+dx[1]**2+dx[2]**2,r=Math.sqrt(r2),w=[y[va]-y[vb],y[va+1]-y[vb+1],y[va+2]-y[vb+2]];
  const u2=y[vb]**2+y[vb+1]**2+y[vb+2]**2,uv=y[va]*y[vb]+y[va+1]*y[vb+1]+y[va+2]*y[vb+2],nb=(dx[0]*y[vb]+dx[1]*y[vb+1]+dx[2]*y[vb+2])/r,ra=-(dx[0]*A[b]+dx[1]*A[b+1]+dx[2]*A[b+2]);
  const s=v2+2*u2-4*uv-1.5*nb*nb-4*U[i]-U[j]+.5*ra,k=-m[j]/(r2*r)*s,g=m[j]/(r2*r)*(4*(dx[0]*y[va]+dx[1]*y[va+1]+dx[2]*y[va+2])-3*(dx[0]*y[vb]+dx[1]*y[vb+1]+dx[2]*y[vb+2])),c=3.5*m[j]/r;
  for(let d=0;d<3;d++)o[va+d]+=ic2*(k*dx[d]+g*w[d]+c*A[b+d]);
  if(rad){const M=m[i]+m[j],mu=m[i]*m[j]/M,rd=(dx[0]*w[0]+dx[1]*w[1]+dx[2]*w[2])/r,ww=w[0]**2+w[1]**2+w[2]**2,q=1.6*M*mu/(r2*r)*ic2**2.5*m[j]/M;for(let d=0;d<3;d++)o[va+d]+=q*(rd*dx[d]/r*(3*ww+17/3*M/r)-w[d]*(ww+3*M/r))}}}}}

// ---------- Binaria compacta cuasicircular: TaylorT4 a 3.5PN con espín-órbita a 1.5PN ----------
function pnDx(x,e,beta){const p=Math.PI,v=Math.sqrt(x);return 64*e/5*x**5*(1-(743/336+11/4*e)*x+(4*p-beta)*x*v+(34103/18144+13661/2016*e+59/18*e*e)*x*x-(4159/672+189/8*e)*p*x*x*v+(16447322263/139708800-1712/105*.5772156649+16*p*p/3-856/105*Math.log(16*x)+(-56198689/217728+451/48*p*p)*e+541/896*e*e-5605/2592*e**3)*x**3+(-4415/4032+358675/6048*e+91495/1512*e*e)*p*x**3*v)}
function remnant(q,c1,c2){const m1=1/(1+q),m2=1-m1,e=m1*m2,S=m1*m1*c1+m2*m2*c2,sh=S/(1-2*e);const af=Math.min(.998,Math.max(-.998,S+2*Math.sqrt(3)*e-4.399*e*e+9.397*e**3-13.181*e**4+(-.085*S+.102*S*S-1.355*S**3-.868*S**4)*e+(-5.837*S-2.097*S*S+4.109*S**3+2.064*S**4)*e*e)),Er=(.0559745*e+.580951*e*e-.960673*e**3+3.35241*e**4)*(1+sh*(-.0030302-2.00661*e+7.70506*e*e))/(1+sh*(-.671440-1.47569*e+7.30468*e*e));
 const j=Math.max(0,af);return{af,Mf:1-Er,w:(1.5251-1.1568*(1-j)**.1292)/(1-Er),Q:.7+1.4187*(1-j)**-.499}}

// ---------- Mundo de cuerpos rígidos ----------
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ad=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],nm=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);
const rot=(q,v)=>{const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]},inv=q=>[-q[0],-q[1],-q[2],q[3]];
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qex=(w,h)=>{const t=nm(w)*h;if(t<1e-14)return[w[0]*h/2,w[1]*h/2,w[2]*h/2,1];const s=Math.sin(t/2)/(t/h);return[w[0]*s,w[1]*s,w[2]*s,Math.cos(t/2)]};
const qn=q=>{const l=Math.hypot(...q);return q.map(x=>x/l)};
const euler=(x,y,z)=>{const r=Math.PI/360,Q=(a,i)=>{const q=[0,0,0,Math.cos(a*r)];q[i]=Math.sin(a*r);return q};return qm(Q(z,2),qm(Q(y,1),Q(x,0)))};
const vol=b=>b.s==='esf'?4/3*Math.PI*b.R**3:b.s==='caja'?8*b.h[0]*b.h[1]*b.h[2]:Math.PI*b.R**2*2*b.H;
function inertia(b){const m=b.m;if(b.s==='esf'){const i=(b.hollow?2/3:.4)*m*b.R**2;return[i,i,i]}if(b.s==='caja'){const[x,y,z]=b.h.map(v=>v*v*4);return[m*(y+z)/12,m*(x+z)/12,m*(x+y)/12]}const a=(b.hollow?1:.5)*m*b.R**2,t=a/2+m*(2*b.H)**2/12;return[t,a,t]}
class Mundo{
 constructor({g=9.81,rho=0,mu=0,wind=[0,0,0],plane=false,ground=true,h=1/1200}={}){Object.assign(this,{g,rho,mu,wind,plane,ground,h,B:[],J:[],S:[],t:0,warm:new Map(),n:0,diss:0});this.gr={im:0,fix:true,s:'plano',x:[0,0,0],v:[0,0,0],w:[0,0,0],q:[0,0,0,1],ii:[0,0,0],us:.6,uk:.45,e:1,cr:0,id:-1,Rb:0,N:0,fr:0}}
 body(o){const b={x:[0,0,0],q:[0,0,0,1],v:[0,0,0],w:[0,0,0],us:.5,uk:.4,e:.5,cr:0,m:1,F:null,...o,id:this.B.length};b.V=vol(b);b.me=b.m+(b.fix?0:.5*this.rho*b.V);b.im=b.fix?0:1/b.me;b.I=inertia(b);b.ii=b.fix?[0,0,0]:b.I.map(i=>1/i);b.Rb=b.s==='esf'?b.R:b.s==='caja'?nm(b.h):Math.hypot(b.R,b.H);b.w0=b.w;b.L=this.Iw(b,b.w);b.pv=[...b.v];b.N=0;if(b.fix){b.v=[0,0,0];b.w=[0,0,0];b.L=[0,0,0]}this.B.push(b);return b}
 Iw(b,w){const l=rot(inv(b.q),w);return rot(b.q,[l[0]*b.I[0],l[1]*b.I[1],l[2]*b.I[2]])}
 iI(b,t,q=b.q){if(!b.im)return[0,0,0];if(this.plane){const z=rot(inv(q),[0,0,1]);return[0,0,t[2]/(z[0]**2*b.I[0]+z[1]**2*b.I[1]+z[2]**2*b.I[2])]}const l=rot(inv(q),t);return rot(q,[l[0]*b.ii[0],l[1]*b.ii[1],l[2]*b.ii[2]])}
 // conexiones: {k:'var'|'cue'|'pol'|'bis', a,b (cuerpo o null), ra,rb (ancla local o punto fijo), L, ...}; resorte va en S
 pt(b,r){return b?ad(b.x,rot(b.q,r)):r}
 join(o){const c={lam:0,lam2:0,lv:[0,0,0],T:0,...o};if(c.k==='res'){c.L??=nm(ad(this.pt(c.b,c.rb),this.pt(c.a,c.ra),-1));this.S.push(c);return c}
  const A=this.pt(c.a,c.ra),B=this.pt(c.b,c.rb);if(c.k==='pol'){c.la=nm(ad(A,c.P,-1));c.lb=nm(ad(B,c.Q,-1));c.L??=c.la+c.lb;c.s=0;c.vs=0;const ex=c.L-c.la-c.lb;c.la+=ex/2;c.lb+=ex/2}else if(c.k!=='bis')c.L??=nm(ad(B,A,-1));this.J.push(c);return c}
 imp(b,r,J,s){if(!b||!b.im)return;const m=b.im*s;b.v[0]+=J[0]*m;b.v[1]+=J[1]*m;if(!this.plane)b.v[2]+=J[2]*m;const t=cr(r,J);b.L[0]+=t[0]*s;b.L[1]+=t[1]*s;b.L[2]+=t[2]*s;const w=this.iI(b,t);b.w[0]+=w[0]*s;b.w[1]+=w[1]*s;b.w[2]+=w[2]*s}
 K(b,r,n){if(!b||!b.im)return 0;const t=cr(r,n);return b.im*(this.plane?n[0]**2+n[1]**2:1)+dt3(t,this.iI(b,t))}
 vel(b,r){return b?ad(b.v,cr(b.w,r)):[0,0,0]}
 pred(b,r,rl){const h=this.h;return b?ad(ad(b.x,b.v,h),rot(qex(b.w,h),r)):rl}
 forces(first){const h=first?this.h/2:this.h,{rho,mu,g}=this;for(const b of this.B){b.pv=[b.v[0],b.v[1],b.v[2]];if(!b.im)continue;let F=[0,-(b.m-rho*b.V)*g,0];if(b.F){const c=b.f?Math.cos(2*Math.PI*b.f*this.t):1;F=ad(F,b.F,c)}
   if(rho>0){const u=ad(b.v,this.wind,-1),s=nm(u);if(s>1e-9){let A,Cd;if(b.s==='esf'){A=Math.PI*b.R**2;const Re=Math.max(1e-9,rho*s*2*b.R/mu);Cd=24/Re*(1+.15*Re**.687)+.42/(1+42500*Re**-1.16)}else{const d=rot(inv(b.q),u).map(x=>Math.abs(x/s));if(b.s==='caja')A=4*(d[0]*b.h[1]*b.h[2]+d[1]*b.h[0]*b.h[2]+d[2]*b.h[0]*b.h[1]);else A=d[1]*Math.PI*b.R**2+Math.sqrt(1-Math.min(1,d[1]**2))*4*b.R*b.H;const Re=Math.max(1e-9,rho*s*2*b.Rb/mu);Cd=1.05+24/Re}
     const c=.5*rho*Cd*A*s*b.im,k=1/(1+h*c),dv=u.map(x=>x*(k-1));b.v=ad(b.v,dv);if(b.s==='esf'){const w=nm(b.w);if(w>1e-6){const S=b.R*w/s,Cl=1/(2+1/S);F=ad(F,cr(b.w,u),.5*rho*A*Cl*s/w)}}}
    const w=nm(b.w),R=b.Rb,k=8*Math.PI*mu*R**3+.05*rho*R**5*w,i=Math.min(...b.I),q=1/(1+h*k/i);b.L=b.L.map(x=>x*q)}
   b.v=ad(b.v,F,h*b.im);if(this.plane){b.v[2]=0;b.L=[0,0,b.L[2]]}b.w=this.iI(b,b.L)}
  for(const s of this.S){const ra=s.a?rot(s.a.q,s.ra):s.ra,rb=s.b?rot(s.b.q,s.rb):s.rb,A=s.a?ad(s.a.x,ra):ra,B=s.b?ad(s.b.x,rb):rb,d=ad(B,A,-1),l=nm(d)||1e-9,n=d.map(x=>x/l);let f=s.k_*(l-s.L);const kk=this.K(s.a,ra,n)+this.K(s.b,rb,n);if(s.c&&kk){const v=dt3(ad(this.vel(s.b,rb),this.vel(s.a,ra),-1),n);f+=s.c*v/(1+h*s.c*kk)}s.T=f;this.imp(s.a,ra,n,f*h);this.imp(s.b,rb,n,-f*h)}}
 // punto más cercano en superficie de B para el centro de una esfera
 near(b,p){if(b.s==='plano')return{d:p[1],n:[0,1,0]};const l=rot(inv(b.q),ad(p,b.x,-1));let d,n;if(b.s==='caja'){const q=l.map((x,i)=>Math.abs(x)-b.h[i]),o=q.map(x=>Math.max(x,0)),s=nm(o);if(s>1e-12){d=s;n=o.map((x,i)=>x/s*Math.sign(l[i]))}else{const i=q.indexOf(Math.max(...q));d=q[i];n=[0,0,0];n[i]=Math.sign(l[i])||1}}
  else{const r=Math.hypot(l[0],l[2])||1e-12,a=r-b.R,c=Math.abs(l[1])-b.H,sy=Math.sign(l[1])||1;if(b.hollow&&c<0&&a<0){d=a;n=[l[0]/r,0,l[2]/r]}else if(a>0&&c>0){d=Math.hypot(a,c);n=[l[0]/r*a/d,sy*c/d,l[2]/r*a/d]}else if(a>c){d=a;n=[l[0]/r,0,l[2]/r]}else{d=c;n=[0,sy,0]}}return{d,n:rot(b.q,n)}}
 ext(b,n){if(b.s==='esf')return b.R;const l=rot(inv(b.q),n);return b.s==='caja'?Math.abs(l[0])*b.h[0]+Math.abs(l[1])*b.h[1]+Math.abs(l[2])*b.h[2]:b.R*Math.hypot(l[0],l[2])+b.H*Math.abs(l[1])}
 ray(b,p,d){const o=rot(inv(b.q),ad(p,b.x,-1)),e=rot(inv(b.q),d);let t0=-1/0,t1=1/0;const slab=(x,v,h)=>{h+=2e-4;if(Math.abs(v)<1e-9)return Math.abs(x)<=h;let a=(-h-x)/v,c=(h-x)/v;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);return true};
  if(b.s==='caja'){for(let i=0;i<3;i++)if(!slab(o[i],e[i],b.h[i]))return null}else{if(!slab(o[1],e[1],b.H))return null;const A=e[0]**2+e[2]**2,B=o[0]*e[0]+o[2]*e[2],C=o[0]**2+o[2]**2-(b.R+2e-4)**2;if(A<1e-12){if(C>0)return null}else{const D=B*B-A*C;if(D<0)return null;const s=Math.sqrt(D);t0=Math.max(t0,(-B-s)/A);t1=Math.min(t1,(-B+s)/A)}}return t0<=t1?t0:null}
 pts(b,n,edges){const o=[];if(b.s==='caja'){const h=b.h;for(let i=0;i<8;i++)o.push([i&1?h[0]:-h[0],i&2?h[1]:-h[1],i&4?h[2]:-h[2]]);if(edges)for(let a=0;a<3;a++)for(let i=0;i<4;i++)for(const t of[-.5,0,.5]){const p=[0,0,0];p[a]=t*h[a]*1.6;p[(a+1)%3]=i&1?h[(a+1)%3]:-h[(a+1)%3];p[(a+2)%3]=i&2?h[(a+2)%3]:-h[(a+2)%3];o.push(p)}}
  else{const l=rot(inv(b.q),n),r=Math.hypot(l[0],l[2]);if(r>1e-6)for(const y of[-b.H,b.H])o.push([l[0]/r*b.R,y,l[2]/r*b.R]);if(Math.abs(l[1])>.97)for(let i=0;i<8;i++)for(const y of[-b.H,b.H])o.push([b.R*Math.cos(i*Math.PI/4),y,b.R*Math.sin(i*Math.PI/4)])}return o.map(p=>ad(b.x,rot(b.q,p)))}
 pair(a,b,out){const mg=.001+2*this.h*(nm(a.v)+nm(b.v)+nm(a.w)*a.Rb+nm(b.w)*b.Rb),add=(p,n,g,k)=>out.push({a,b,n,ra:ad(p,a.x,-1),rb:ad(p,b.x,-1),g,key:((a.id+1)*512+b.id+1)*128+k});
  if(b.s==='esf'&&a.s!=='esf')return this.pair(b,a,out);if(a.s==='esf'){if(b.s==='esf'){const d=ad(a.x,b.x,-1),l=nm(d);if(l-a.R-b.R<mg){const n=l>1e-12?d.map(x=>x/l):[0,1,0];add(ad(b.x,n,b.R),n,l-a.R-b.R,0)}return}const c=this.near(b,a.x),g=c.d-a.R;if(g<mg)add(ad(a.x,c.n,-a.R),c.n,g,0);return}
  if(b.s==='plano'){let k=0;for(const p of this.pts(a,[0,-1,0]))if(p[1]<mg&&k<120)add(p,[0,1,0],p[1],k++);else k++;return}
  const ax=[],d=ad(a.x,b.x,-1);for(const c of[a,b]){if(c.s==='caja')for(let i=0;i<3;i++){const e=[0,0,0];e[i]=1;ax.push(rot(c.q,e))}else{const y=rot(c.q,[0,1,0]);ax.push(y);const r=ad(d,y,-dt3(d,y)),l=nm(r);if(l>1e-9)ax.push(r.map(x=>x/l))}}
  let best=-1/0,n=null;for(let e of ax){const s=dt3(d,e);if(s<0)e=e.map(x=>-x);const q=Math.abs(s)-this.ext(a,e)-this.ext(b,e);if(q>best+1e-5){best=q;n=e}}if(best>mg)return;const neg=n.map(x=>-x);
  for(const E of[false,true]){let k=0,c=0;for(const p of this.pts(a,neg,E)){const t=this.ray(b,p,neg);if(t!=null&&t<mg&&t>best*1.5-.02){add(p,n,t,k);c++}k++}k=60;if(c<4)for(const p of this.pts(b,n,E)){const t=this.ray(a,p,n);if(t!=null&&t<mg&&t>best*1.5-.02){add(p,n,t,k);c++}k++}if(c>1||a.s!=='caja'&&b.s!=='caja')break;if(!E)out.length-=c}}
 contacts(){const o=[],B=this.B;this.gr.v=[0,0,0];for(const b of B)b.hit=false;for(let i=0;i<B.length;i++){const a=B[i];if(this.ground&&a.im&&a.x[1]-a.Rb<.05+2*this.h*nm(a.v))this.pair(a,this.gr,o);for(let j=i+1;j<B.length;j++){const b=B[j];if(!a.im&&!b.im)continue;if(nm(ad(a.x,b.x,-1))>a.Rb+b.Rb+.02+2*this.h*(nm(a.v)+nm(b.v)))continue;if(this.skip?.has(i*1000+j))continue;this.pair(a,b,o)}}
  const W=this.warm;for(const c of o){c.ln=0;c.lr=[0,0,0];const n=c.n,q=Math.abs(n[0])<.7?[0,n[2],-n[1]]:[-n[2],0,n[0]],z=nm(q),t=q.map(x=>x/z);c.R=new Float64Array(48);this.row(c.R,0,c.a,c.b,c.ra,c.rb,n);this.row(c.R,16,c.a,c.b,c.ra,c.rb,t);this.row(c.R,32,c.a,c.b,c.ra,c.rb,cr(n,t));c.kn=c.R[15];c.f1=c.f2=0;c.us=Math.sqrt(c.a.us*c.b.us);c.uk=Math.sqrt(c.a.uk*c.b.uk);c.cr=Math.max(c.a.cr,c.b.cr);c.e=Math.min(c.a.e,c.b.e);c.hit=false}
  // choques: se resuelven uno por uno, empezando por el más rápido
  const th=.02+3*this.g*this.h;for(let it=0;it<300;it++){let k=null,m=-th;for(const c of o){const v=this.rv(c.R,0,c.a,c.b);if(v<m&&c.g<=-v*this.h*1.01){m=v;k=c}}if(!k)break;const c=k,l=-(1+c.e)*m/c.kn;if(!c.hit&&c.g>0)c.back=(1+c.e)*c.g;c.hit=c.a.hit=c.b.hit=true;this.imp(c.a,c.ra,c.n,l);this.imp(c.b,c.rb,c.n,-l);let v=ad(this.vel(c.a,c.ra),this.vel(c.b,c.rb),-1);v=ad(v,c.n,-dt3(v,c.n));const s=nm(v);if(s>1e-12){const t=v.map(x=>x/s),q=this.K(c.a,c.ra,t)+this.K(c.b,c.rb,t),f=s/q<=c.us*l?s/q:c.uk*l;this.imp(c.a,c.ra,t,-f);this.imp(c.b,c.rb,t,f)}}
  for(const c of o){const w=W.get(c.key);c.vt=c.g>0?-c.g/this.h:0;
   if(w&&!c.hit){const f=.95;c.ln=w[0]*f;c.f1=(w[1]*c.R[16]+w[2]*c.R[17]+w[3]*c.R[18])*f;c.f2=(w[1]*c.R[32]+w[2]*c.R[33]+w[3]*c.R[34])*f;this.ap(c.R,0,c.a,c.b,c.ln);this.ap(c.R,16,c.a,c.b,c.f1);this.ap(c.R,32,c.a,c.b,c.f2)}}return o}
 // fila: 0-2 dirección, 3-5 ja, 6-8 jb, 9-11 I⁻¹ja, 12-14 I⁻¹jb, 15 masa inversa efectiva
 row(R,o,a,b,ra,rb,d){const p=cr(ra,d),q=cr(rb,d),u=this.iI(a,p),w=this.iI(b,q);for(let i=0;i<3;i++){R[o+i]=d[i];R[o+3+i]=p[i];R[o+6+i]=q[i];R[o+9+i]=u[i];R[o+12+i]=w[i]}const s=this.plane?d[0]*d[0]+d[1]*d[1]:1;R[o+15]=(a.im+b.im)*s+dt3(p,u)+dt3(q,w)||1e300}
 rv(R,o,a,b){const u=a.v,w=b.v,p=a.w,q=b.w;return R[o]*(u[0]-w[0])+R[o+1]*(u[1]-w[1])+R[o+2]*(u[2]-w[2])+R[o+3]*p[0]+R[o+4]*p[1]+R[o+5]*p[2]-R[o+6]*q[0]-R[o+7]*q[1]-R[o+8]*q[2]}
 ap(R,o,a,b,l){if(a.im){const v=a.v,w=a.w,k=l*a.im;v[0]+=R[o]*k;v[1]+=R[o+1]*k;if(!this.plane)v[2]+=R[o+2]*k;w[0]+=R[o+9]*l;w[1]+=R[o+10]*l;w[2]+=R[o+11]*l}if(b.im){const v=b.v,w=b.w,k=l*b.im;v[0]-=R[o]*k;v[1]-=R[o+1]*k;if(!this.plane)v[2]-=R[o+2]*k;w[0]-=R[o+12]*l;w[1]-=R[o+13]*l;w[2]-=R[o+14]*l}}
 solveC(c){const{a,b,R}=c,h=this.h;let l=(c.vt-this.rv(R,0,a,b))/R[15],m=c.ln+l;if(m<0)m=0;l=m-c.ln;c.ln=m;let er=Math.abs(l*R[15]*h);if(l)this.ap(R,0,a,b,l);if(!m&&!c.f1&&!c.f2)return er;const x=c.f1-this.rv(R,16,a,b)/R[31];let y=c.f2;this.ap(R,16,a,b,x-c.f1);y-=this.rv(R,32,a,b)/R[47];const q=Math.sqrt(x*x+y*y);let X=x;if(q>c.us*m){const s=c.uk*m/q;X*=s;y*=s;this.ap(R,16,a,b,X-x)}this.ap(R,32,a,b,y-c.f2);er=Math.max(er,(Math.abs(X-c.f1)*R[31]+Math.abs(y-c.f2)*R[47])*h*.3);c.f1=X;c.f2=y;
  if(c.cr>0&&m>0){const w=ad(a.w,b.w,-1),q=nm(w);if(q>1e-12){const t=w.map(x=>x/q),ka=this.iI(a,t),kb=this.iI(b,t),k=dt3(t,ka)+dt3(t,kb);if(k){let N=ad(c.lr,t,-q/k),z=nm(N),mx=c.cr*m;if(z>mx)N=N.map(x=>x*mx/z);const d=ad(N,c.lr,-1);c.lr=N;if(a.im)a.w=ad(a.w,this.iI(a,d));if(b.im)b.w=ad(b.w,this.iI(b,d),-1)}}}return er}
 step(){const h=this.h,first=this.n++===0;this.forces(first);for(const c of this.J){c.lam*=0;c.lam2*=0;c.lv=[0,0,0]}const Cs=this.contacts(),jn=this.J.map(c=>{const o={c,ra:c.a?rot(c.a.q,c.ra):c.ra,rb:c.b?rot(c.b.q,c.rb):c.rb},A=c.a?ad(c.a.x,o.ra):o.ra,B=c.b?ad(c.b.x,o.rb):o.rb;const u=(p,q)=>{const d=ad(q,p,-1),l=nm(d)||1e-9;return d.map(x=>x/l)};
   if(c.k==='pol'){o.na=u(c.P,A);o.nb=u(c.Q,B);o.ka=this.K(c.a,o.ra,o.na);o.kb=this.K(c.b,o.rb,o.nb);o.ks=c.mp>0?2/c.mp:0}else if(c.k==='bis'){const M=[];for(let i=0;i<3;i++){const e=[0,0,0];e[i]=1;const f=(b,r)=>{if(!b||!b.im)return[0,0,0];return ad(cr(this.iI(b,cr(r,e)),r),e,b.im)};M.push(ad(f(c.a,o.ra),f(c.b,o.rb)))}if(this.plane)M[2]=[0,0,1];o.M=M}else{o.n=u(A,B);o.kk=this.K(c.a,o.ra,o.n)+this.K(c.b,o.rb,o.n)}
   if(c.w0){if(c.k==='bis'){const J=c.w0;this.imp(c.a,o.ra,J,1);this.imp(c.b,o.rb,J,-1);c.lv=[...J]}else if(c.k!=='pol'){c.lam=c.w0;this.imp(c.a,o.ra,o.n,-c.lam);this.imp(c.b,o.rb,o.n,c.lam)}}return o});
  const itMax=jn.length?80:Math.min(44,8+Cs.length);for(let it=0;it<itMax;it++){let er=0;for(const o of jn){const c=o.c,A=this.pred(c.a,o.ra,c.ra),B=this.pred(c.b,o.rb,c.rb);if(c.k==='bis'){const d=ad(A,B,-1);if(this.plane)d[2]=0;const M=o.M,D=dt3(M[0],cr(M[1],M[2]));if(Math.abs(D)<1e-30)continue;const J=[dt3(d,cr(M[1],M[2]))/D,dt3(M[0],cr(d,M[2]))/D,dt3(M[0],cr(M[1],d))/D].map(x=>-x/h);this.imp(c.a,o.ra,J,1);this.imp(c.b,o.rb,J,-1);c.lv=ad(c.lv,J);er=Math.max(er,nm(d))}
    else if(c.k==='pol'){const la=nm(ad(A,c.P,-1)),lb=nm(ad(B,c.Q,-1)),ap=(b,r,n,l)=>this.imp(b,r,n,l);if(!(c.mp>0)){const e=la+lb-c.L,k=o.ka+o.kb;let l=k?-e/(h*k):0;const n=Math.min(0,c.lam+l);l=n-c.lam;c.lam=c.lam2=n;ap(c.a,o.ra,o.na,l);ap(c.b,o.rb,o.nb,l);if(n<0)er=Math.max(er,Math.abs(l*h*k))}
     else{let e=la-(c.la+c.s+h*c.vs),k=o.ka+o.ks,l=-e/(h*k),n=Math.min(0,c.lam+l);l=n-c.lam;c.lam=n;ap(c.a,o.ra,o.na,l);c.vs-=l*o.ks;er=Math.max(er,Math.abs(l*h*k));e=lb-(c.lb-c.s-h*c.vs);k=o.kb+o.ks;l=-e/(h*k);n=Math.min(0,c.lam2+l);l=n-c.lam2;c.lam2=n;ap(c.b,o.rb,o.nb,l);c.vs+=l*o.ks;er=Math.max(er,Math.abs(l*h*k))}}
    else{if(!o.kk)continue;const e=nm(ad(B,A,-1))-c.L;let l=-e/(h*o.kk);if(c.k==='cue'){const n=Math.min(0,c.lam+l);l=n-c.lam}c.lam+=l;this.imp(c.a,o.ra,o.n,-l);this.imp(c.b,o.rb,o.n,l);er=Math.max(er,Math.abs(l*h*o.kk))}}
   for(const c of Cs){const e=this.solveC(c);if(e>er)er=e}
   if(er<(jn.length?1e-10:3e-9))break}
  for(const c of Cs){const R=c.R,l=c.ln,p=c.f1,q=c.f2;for(let i=0;i<3;i++){if(c.a.im)c.a.L[i]+=l*R[3+i]+p*R[19+i]+q*R[35+i]+c.lr[i];if(c.b.im)c.b.L[i]-=l*R[6+i]+p*R[22+i]+q*R[38+i]+c.lr[i]}}
  this.its=0;this.warm=new Map();for(const b of this.B){b.N=0;b.fr=0}for(const c of Cs){if(c.ln>0){{const R=c.R;this.warm.set(c.key,[c.ln,c.f1*R[16]+c.f2*R[32],c.f1*R[17]+c.f2*R[33],c.f1*R[18]+c.f2*R[34]])}c.a.N+=c.ln/h;c.b.N+=c.ln/h;c.a.fr+=Math.hypot(c.f1,c.f2)/h;c.b.fr+=Math.hypot(c.f1,c.f2)/h}}this.C=Cs;const hf=first?h/2:h;
  for(const o of jn){const c=o.c;if(c.k==='bis'){c.w0=c.lv;c.T=nm(c.lv)/h}else{c.w0=c.k==='pol'?0:c.lam;c.T=-c.lam/h;c.T2=-c.lam2/h}if(c.k==='pol'&&c.mp>0)c.s+=h*c.vs}
  for(const b of this.B){if(!b.im)continue;b.x=ad(b.x,b.v,h);const q2=qn(qm(qex(b.w,h/2),b.q)),w=this.iI(b,b.L,q2);b.q=qn(qm(qex(w,h),b.q));const o=b.w;b.w=this.iI(b,b.L);b.hv=ad(b.v,ad(b.v,b.pv,-1),b.N>0||b.hit?0:h/2/hf);b.ac=ad(b.v,b.pv,-1).map(x=>x/hf)}
  for(const c of Cs)if(c.back){const k=-c.back/(c.a.im+c.b.im);c.a.x=ad(c.a.x,c.n,k*c.a.im);c.b.x=ad(c.b.x,c.n,-k*c.b.im)}
  this.push(Cs)
  this.t+=h}
 // corrige el traslape residual sin meter velocidad (pseudoimpulsos)
 push(Cs){const D=Cs.filter(c=>!c.back&&c.g<-2e-5);if(!D.length)return;const M=new Map(),f=b=>{let q=M.get(b);if(!q)M.set(b,q={im:b.im,v:[0,0,0],w:[0,0,0]});return q};for(const c of D){c.A=f(c.a);c.Bq=f(c.b);c.p=Math.min(.002,.2*(-c.g-1e-5));c.lp=0}for(let i=0;i<8;i++)for(const c of D){let l=(c.p-this.rv(c.R,0,c.A,c.Bq))/c.R[15];const m=Math.max(0,c.lp+l);l=m-c.lp;c.lp=m;if(l)this.ap(c.R,0,c.A,c.Bq,l)}for(const[b,q]of M)if(b.im){b.x=ad(b.x,q.v);b.q=qn(qm(qex(q.w,1),b.q))}}
 vs(b){return b.hv||b.v}
 energy(){let K=0,R=0,U=0,E=0;for(const b of this.B){if(!b.im)continue;const v=this.vs(b);K+=.5*b.me*dt3(v,v);R+=.5*dt3(b.w,b.L);U+=(b.m-this.rho*b.V)*this.g*b.x[1]}for(const s of this.S){const l=nm(ad(this.pt(s.b,s.rb),this.pt(s.a,s.ra),-1));E+=.5*s.k_*(l-s.L)**2}for(const c of this.J)if(c.k==='pol'&&c.mp>0)R+=.25*c.mp*c.vs**2;return{K,R,U,E,T:K+R+U+E}}
}
return{dopri,kr,kfl,kerrD,kerrH,horizon,isco,photonR,kerrStart,kerrCirc,ntF,effic,kerrCam,nbody,pnDx,remnant,Mundo,cr,dt3,ad,nm,rot,inv,qm,qex,qn,euler,vol}})();
if(typeof module!=='undefined')module.exports=Fis;
