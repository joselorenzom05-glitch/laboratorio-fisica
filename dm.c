// Fuerzas y lista de vecinos de la dinámica molecular. Mismas cuentas que nucleo4.js.
#include <math.h>
#include <wasm_simd128.h>
#define MAG 6755399441055744.0
#define X __attribute__((visibility("default")))
typedef double D;
#define PI 3.14159265358979323846
X void cs_(int ns,const int*L,const D*M,D*cs){for(int q=0;q<ns;q++){D a=L[3*q],b=L[3*q+1],c=L[3*q+2];for(int k=0;k<3;k++)cs[3*q+k]=a*M[k]+b*M[3+k]+c*M[6+k];}}
// devuelve el número de pares, o -1 si no caben
static int hk[8192],hv[8192];
X int lista(int n,int full,D rl,const D*x,const D*M,const D*R,int*ini,int*J,int*Sh,int*L,int capL,int cap,D*F,int*E,int*cab,int*sig,int*ci,int maxc,int*ns){
 D w[3];int nc[3];for(int k=0;k<3;k++){w[k]=1/sqrt(R[k]*R[k]+R[3+k]*R[3+k]+R[6+k]*R[6+k]);nc[k]=(int)floor(w[k]/rl);if(nc[k]>maxc)nc[k]=maxc;}
 for(int i=0;i<n;i++)for(int k=0;k<3;k++){D f=x[3*i]*R[k]+x[3*i+1]*R[3+k]+x[3*i+2]*R[6+k],e=floor(f);E[3*i+k]=(int)e;F[3*i+k]=f-e;}
 for(int i=0;i<8192;i++)hk[i]=-1;int m=0,s=0;D r2=rl*rl;
#define PRUE(i,j,a,b,c) {int A_=a,B_=b,C_=c;if(full?!(i==j&&!A_&&!B_&&!C_):(j>i||(j==i&&(A_>0||(A_==0&&(B_>0||(B_==0&&C_>0)))))))\
{D u=F[3*j]-F[3*i]+A_,v=F[3*j+1]-F[3*i+1]+B_,q=F[3*j+2]-F[3*i+2]+C_,dx=u*M[0]+v*M[3]+q*M[6],dy=u*M[1]+v*M[4]+q*M[7],dz=u*M[2]+v*M[5]+q*M[8];\
if(dx*dx+dy*dy+dz*dz<r2){int p=A_-E[3*j]+E[3*i],t=B_-E[3*j+1]+E[3*i+1],o=C_-E[3*j+2]+E[3*i+2];if(p<-500||p>500||t<-500||t>500||o<-500||o>500)return -1;int K=((p+512)<<20)|((t+512)<<10)|(o+512),h=(unsigned)(K*2654435761u)>>19;while(hk[h]!=-1&&hk[h]!=K)h=(h+1)&8191;if(hk[h]==-1){if(s>=capL)return -1;hk[h]=K;hv[h]=s;L[3*s]=p;L[3*s+1]=t;L[3*s+2]=o;s++;}if(m>=cap)return -1;J[m]=j;Sh[m++]=hv[h];}}}
 if(nc[0]>=3&&nc[1]>=3&&nc[2]>=3){int N=nc[0]*nc[1]*nc[2];for(int i=0;i<N;i++)cab[i]=-1;for(int i=n-1;i>=0;i--){int q[3];for(int k=0;k<3;k++){q[k]=(int)(F[3*i+k]*nc[k]);if(q[k]>=nc[k])q[k]=nc[k]-1;}int c=(q[2]*nc[1]+q[1])*nc[0]+q[0];ci[i]=c;sig[i]=cab[c];cab[c]=i;}
  for(int i=0;i<n;i++){ini[i]=m;int c=ci[i],a=c%nc[0],b=(c/nc[0])%nc[1],d=c/nc[0]/nc[1];for(int p=-1;p<2;p++)for(int q=-1;q<2;q++)for(int r=-1;r<2;r++){int A=a+p,B=b+q,G=d+r,sa=0,sb=0,sc=0;if(A<0){A+=nc[0];sa=-1;}else if(A>=nc[0]){A-=nc[0];sa=1;}if(B<0){B+=nc[1];sb=-1;}else if(B>=nc[1]){B-=nc[1];sb=1;}if(G<0){G+=nc[2];sc=-1;}else if(G>=nc[2]){G-=nc[2];sc=1;}for(int j=cab[(G*nc[1]+B)*nc[0]+A];j>=0;j=sig[j])PRUE(i,j,sa,sb,sc)}}}
 else{D g[3]={rl/w[0],rl/w[1],rl/w[2]};for(int i=0;i<n;i++){ini[i]=m;for(int j=full?0:i;j<n;j++){D p=F[3*i]-F[3*j],q=F[3*i+1]-F[3*j+1],r=F[3*i+2]-F[3*j+2];int a1=(int)floor(p+g[0]),b1=(int)floor(q+g[1]),c1=(int)floor(r+g[2]);for(int a=(int)ceil(p-g[0]);a<=a1;a++)for(int b=(int)ceil(q-g[1]);b<=b1;b++)for(int c=(int)ceil(r-g[2]);c<=c1;c++)PRUE(i,j,a,b,c)}}}
 ini[n]=m;*ns=s;return m;}
#define PON(FF) D X_=(FF)*dx,Y_=(FF)*dy,Z_=(FF)*dz;fx+=X_;fy+=Y_;fz+=Z_;f[3*j]-=X_;f[3*j+1]-=Y_;f[3*j+2]-=Z_;w0-=X_*dx;w1-=Y_*dy;w2-=Z_*dz;w3-=X_*dy;w4-=X_*dz;w5-=Y_*dz;
#define GW W[0]+=w0;W[1]+=w1;W[2]+=w2;W[3]+=w3;W[4]+=w4;W[5]+=w5;
// tb: tabla en r² por par de tipos, un polinomio cúbico por renglón: [R0..R3, V0..V3]. Después del corte vale cero.
X void pares(int n,int k,int eam,D ih,int TS,const D*x,D*f,D*pe,D*W,D*rh,D*dF,const int*ini,const int*J,const int*Sh,const D*cs,const signed char*ty,const D*tb){D w0=0,w1=0,w2=0,w3=0,w4=0,w5=0;const D um=TS/8-1,i2=2*ih;
#define DIS int j=J[p];const D*s=cs+3*Sh[p],*xj=x+3*j;D dx=xj[0]-xi[0]+s[0],dy=xj[1]-xi[1]+s[1],dz=xj[2]-xi[2]+s[2],u=wasm_f64x2_extract_lane(wasm_f64x2_pmin(wasm_f64x2_splat((dx*dx+dy*dy+dz*dz)*ih),wasm_f64x2_splat(um)),0);D g_=u-.5+MAG;union{D d;long long l;}b_;b_.d=g_;int q=(int)b_.l;D w=u-(g_-MAG);const D*t=T+ty[j]*TS+8*q;
 if(eam){for(int i=0;i<n;i++)rh[i]=0;for(int i=0;i<n;i++){const D*xi=x+3*i,*T=tb+ty[i]*k*TS;D r_=0;for(int p=ini[i];p<ini[i+1];p++){DIS D d=t[0]+w*(t[1]+w*(t[2]+w*t[3]));r_+=d;rh[j]+=d;}rh[i]+=r_;}
  for(int i=0;i<n;i++){D s=sqrt(rh[i]>1e-12?rh[i]:1e-12);pe[i]-=s;dF[i]=-.5/s;}}
 for(int i=0;i<n;i++){const D*xi=x+3*i,*T=tb+ty[i]*k*TS;D fx=0,fy=0,fz=0,e_=0,di=eam?dF[i]:0;for(int p=ini[i];p<ini[i+1];p++){DIS D e=.5*(t[4]+w*(t[5]+w*(t[6]+w*t[7]))),F=t[5]+w*(2*t[6]+3*w*t[7]);e_+=e;pe[j]+=e;if(eam)F+=(t[1]+w*(2*t[2]+3*w*t[3]))*(di+dF[j]);F*=i2;PON(F)}f[3*i]+=fx;f[3*i+1]+=fy;f[3*i+2]+=fz;pe[i]+=e_;}GW}
// cuenta distancias desde un átomo de cada `pa`, empezando en i0
X void gr(int n,int i0,int pa,int nb,D R,const D*x,const D*M,const D*I,D*y){D w[3];int g[3];for(int k=0;k<3;k++){w[k]=1/sqrt(I[k]*I[k]+I[3+k]*I[3+k]+I[6+k]*I[6+k]);g[k]=(int)fmax(0,ceil(R/w[k]-.5));}D R2=R*R,h=nb/R;for(int i=i0;i<n;i+=pa)for(int j=0;j<n;j++){D a=x[3*j]-x[3*i],b=x[3*j+1]-x[3*i+1],c=x[3*j+2]-x[3*i+2],q[3];for(int k=0;k<3;k++)q[k]=floor(a*I[k]+b*I[3+k]+c*I[6+k]+.5);for(int A=-g[0];A<=g[0];A++)for(int B=-g[1];B<=g[1];B++)for(int C=-g[2];C<=g[2];C++){if(i==j&&!A&&!B&&!C)continue;D u=A-q[0],v=B-q[1],s=C-q[2],X_=a+u*M[0]+v*M[3]+s*M[6],Y=b+u*M[1]+v*M[4]+s*M[7],Z=c+u*M[2]+v*M[5]+s*M[8],r=X_*X_+Y*Y+Z*Z;if(r<R2)y[(int)(sqrt(r)*h)]+=1;}}}
#define MV 96
static int cerca(int i,D rc,const D*x,const int*ini,const int*J,const int*Sh,const D*cs,D(*nl)[5],int*nj){const D*xi=x+3*i;D r2=rc*rc;int m=0;for(int p=ini[i];p<ini[i+1]&&m<MV;p++){int j=J[p];const D*s=cs+3*Sh[p];D a=x[3*j]-xi[0]+s[0],b=x[3*j+1]-xi[1]+s[1],c=x[3*j+2]-xi[2]+s[2],d=a*a+b*b+c*c;if(d<r2){nl[m][0]=a;nl[m][1]=b;nl[m][2]=c;nl[m][3]=sqrt(d);nj[m++]=j;}}return m;}
#define AP(j,X_,Y_,Z_,v) {f[3*(j)]+=X_;f[3*(j)+1]+=Y_;f[3*(j)+2]+=Z_;w0+=X_*v[0];w1+=Y_*v[1];w2+=Z_*v[2];w3+=X_*v[1];w4+=X_*v[2];w5+=Y_*v[2];fx-=X_;fy-=Y_;fz-=Z_;}
static inline void cor(D r,D R,D Dd,D*c){if(r<R-Dd){c[0]=1;c[1]=0;}else if(r>R+Dd){c[0]=c[1]=0;}else{D u=PI/2*(r-R)/Dd;c[0]=.5-.5*sin(u);c[1]=-PI/4/Dd*cos(u);}}
X void tersoff(int n,int k,D rc,const D*x,D*f,D*pe,D*W,const int*ini,const int*J,const int*Sh,const D*cs,const signed char*ty,const D*q3){D w0=0,w1=0,w2=0,w3=0,w4=0,w5=0,nl[MV][5],H[MV][3],fk[MV][2];int nj[MV],us[MV];
 for(int i=0;i<n;i++){int m=cerca(i,rc,x,ini,J,Sh,cs,nl,nj),ti=ty[i];D fx=0,fy=0,fz=0;for(int a=0;a<m;a++){int j=nj[a],tj=ty[j];const D*o=q3+((ti*k+tj)*k+tj)*14;D r=nl[a][3];if(r>=o[10]+o[11])continue;D*d=nl[a],c[2];cor(r,o[10],o[11],c);D fR=o[13]*exp(-o[12]*r),fA=-o[9]*exp(-o[8]*r),z=0,gx=0,gy=0,gz=0;
  for(int b=0;b<m;b++){us[b]=0;if(b==a)continue;const D*t=q3+((ti*k+tj)*k+ty[nj[b]])*14;D s=nl[b][3];if(s>=t[10]+t[11])continue;us[b]=1;D*e=nl[b],h[2];cor(s,t[10],t[11],h);D co=(d[0]*e[0]+d[1]*e[1]+d[2]*e[2])/r/s,c2=t[3]*t[3],d2=t[4]*t[4],hc=co-t[5],de=d2+hc*hc,g=t[1]*(1+c2/d2-c2/de),dg=t[1]*2*c2*hc/de/de,E=1,dE=0;if(t[2]!=0){D y=t[2]*(r-s);int c3=t[0]==3;D q=c3?y*y*y:y;E=exp(q>60?60:q);dE=E*(c3?3*t[2]*y*y:t[2]);}
   D A=h[0]*dg*E,B=h[0]*g*dE,q=h[1]*g*E,ia=1/r/s,ir=co/r/r,is=co/s/s,p1=B/r,p2=(q-B)/s;z+=h[0]*g*E;gx+=A*(e[0]*ia-d[0]*ir)+p1*d[0];gy+=A*(e[1]*ia-d[1]*ir)+p1*d[1];gz+=A*(e[2]*ia-d[2]*ir)+p1*d[2];for(int v=0;v<3;v++)H[b][v]=A*(d[v]*ia-e[v]*is)+p2*e[v];}
  D N=o[6],be=o[7],bo=1,db=0;if(z>0&&be>0){D u=pow(be*z,N);bo=pow(1+u,-.5/N);db=-.5*bo/(1+u)*u/z;}pe[i]+=.5*c[0]*(fR+bo*fA);D F=-.5*(c[1]*(fR+bo*fA)+c[0]*(-o[12]*fR-bo*o[8]*fA))/r,Q=-.5*c[0]*fA*db,Xa=F*d[0]+Q*gx,Ya=F*d[1]+Q*gy,Za=F*d[2]+Q*gz;AP(j,Xa,Ya,Za,d)if(Q!=0)for(int b=0;b<m;b++)if(us[b]){D Xb=Q*H[b][0],Yb=Q*H[b][1],Zb=Q*H[b][2];AP(nj[b],Xb,Yb,Zb,nl[b])}}f[3*i]+=fx;f[3*i+1]+=fy;f[3*i+2]+=fz;}GW}
X void sw(int n,int k,D rc,D le,const D*x,D*f,D*pe,D*W,const int*ini,const int*J,const int*Sh,const D*cs,const signed char*ty,const D*s2){D w0=0,w1=0,w2=0,w3=0,w4=0,w5=0,nl[MV][5],dg[MV];int nj[MV];
 for(int i=0;i<n;i++){int m=cerca(i,rc,x,ini,J,Sh,cs,nl,nj),ti=ty[i];D fx=0,fy=0,fz=0;for(int a=0;a<m;a++){const D*o=s2+(ti*k+ty[nj[a]])*9;D r=nl[a][3],sg=o[1],rm=sg*o[2];if(r>=rm-1e-6){nl[a][4]=0;continue;}D*d=nl[a],iv=1/(r-rm),x_=exp(sg*iv),p=o[7],Ae=o[0]*o[5],bp=o[6]*pow(sg/r,p),e=Ae*(bp-1)*x_,de=Ae*x_*(-p*bp/r)-e*sg*iv*iv,F=-.5*de/r;pe[i]+=e/2;D Xa=F*d[0],Ya=F*d[1],Za=F*d[2];AP(nj[a],Xa,Ya,Za,d)nl[a][4]=exp(o[4]*sg*iv);dg[a]=-o[4]*sg*iv*iv;}
  for(int a=0;a<m;a++){D ga=nl[a][4];if(ga==0)continue;D*d=nl[a],r=d[3];for(int b=a+1;b<m;b++){D gb=nl[b][4];if(gb==0)continue;D*e=nl[b],s=e[3],c=(d[0]*e[0]+d[1]*e[1]+d[2]*e[2])/r/s,h=c+1./3,E=le*ga*gb*h*h,dc=2*le*ga*gb*h,u=(E*dg[a]-dc*c/r)/r,v=(E*dg[b]-dc*c/s)/s,q=dc/r/s;pe[i]+=E;D Xa=-(u*d[0]+q*e[0]),Ya=-(u*d[1]+q*e[1]),Za=-(u*d[2]+q*e[2]),Xb=-(v*e[0]+q*d[0]),Yb=-(v*e[1]+q*d[1]),Zb=-(v*e[2]+q*d[2]);AP(nj[a],Xa,Ya,Za,d)AP(nj[b],Xb,Yb,Zb,e)}}f[3*i]+=fx;f[3*i+1]+=fy;f[3*i+2]+=fz;}GW}
