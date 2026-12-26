/* Cerveau du sensei : règles du go, lecture d'échelles, réseau de neurones (poids KataGo g170, domaine public CC0)
   et recherche arborescente guidée par ce réseau. C sans bibliothèque, compilé en WebAssembly (voir build.sh). 
   Programme écrit pour Petit Goban. L'architecture du réseau et ses entrées (« V7 ») suivent le code source de KataGo,
   https://github.com/lightvector/KataGo, Copyright David J Wu ("lightvector") et contributeurs : licence complète dans LICENCES.txt. */
#include <stdint.h>
typedef uint8_t u8;typedef float f4 __attribute__((vector_size(16),aligned(16)));typedef float f4u __attribute__((vector_size(16),aligned(4)));
#define EX __attribute__((visibility("default")))
#ifdef __wasm_relaxed_simd__
#include <wasm_simd128.h>
#define MA(a,b,c) ((f4)wasm_f32x4_relaxed_madd((v128_t)(b),(v128_t)(c),(v128_t)(a)))
#else
#define MA(a,b,c) ((a)+(b)*(c))
#endif
#define SQ __builtin_sqrtf
void*memset(void*d,int v,unsigned long n){u8*p=d;while(n--)*p++=v;return d;}
void*memcpy(void*d,const void*s,unsigned long n){u8*p=d;const u8*q=s;while(n--)*p++=*q++;return d;}
static float ex(float x){if(x<-80)return 0;if(x>80)x=80;float t=x*1.44269504f,f=__builtin_floorf(t);float r=(t-f)*.69314718f;int i=(int)f;float y=1+r*(1+r*(.5f+r*(.16666667f+r*(.04166667f+r*(.00833333f+r*.00138889f)))));union{int i;float f;}u;u.i=(i+127)<<23;return y*u.f;}
static float lg(float x){union{float f;int i;}u;u.f=x;int e=(u.i>>23)-127;u.i=(u.i&0x7fffff)|0x3f800000;float m=u.f;if(m>1.41421356f){m*=.5f;e++;}float z=(m-1)/(m+1),z2=z*z;return e*.69314718f+2*z*(1+z2*(.33333333f+z2*(.2f+z2*(.14285714f+z2*.11111111f))));}
static float th(float x){float a=ex(x),b=ex(-x);return x>20?1:x<-20?-1:(a-b)/(a+b);}
static float at(float x){int n=x<0;if(n)x=-x;int inv=x>1;if(inv)x=1/x;float z=x*x;float r=x*(.99997726f+z*(-.33262347f+z*(.19354346f+z*(-.11643287f+z*(.05265332f-z*.01172120f)))));if(inv)r=1.57079633f-r;return n?-r:r;}

/* ---------- plateau : marges de 1, largeur 21 ---------- */
enum{W=21,S=441,MX=361};
typedef struct{u8 c[S];int ko;}Bd;
static int N,NN;static int PT[MX];static int IX[S];
static const int D[4]={-W,-1,1,W},G[4]={-W-1,-W+1,W-1,W+1};
static unsigned mark[S],stamp;
static int chain(const Bd*b,int p,int*L,int*libs,int max,int*nl){ // pierres dans L, libertés (au plus max) dans libs
 int c=b->c[p],n=0,l=0;unsigned m=++stamp;L[n++]=p;mark[p]=m;
 for(int i=0;i<n;i++)for(int k=0;k<4;k++){int q=L[i]+D[k];if(mark[q]==m)continue;if(b->c[q]==c){mark[q]=m;L[n++]=q;}else if(b->c[q]==0){mark[q]=m;if(l<max&&libs)libs[l]=q;l++;}}
 *nl=l;return n;}
static int T1[S],T2[S];
static int libs(const Bd*b,int p){int l;chain(b,p,T1,0,0,&l);return l;}
static int play(Bd*b,int p,int c){ // renvoie le nombre de prises, -1 si le coup est interdit
 if(!p){b->ko=0;return 0;}if(b->c[p]||p==b->ko)return -1;int cap=0,one=0,o=3-c,l;b->c[p]=c;
 for(int k=0;k<4;k++){int q=p+D[k];if(b->c[q]==o){int n=chain(b,q,T1,0,0,&l);if(!l){cap+=n;one=q;for(int i=0;i<n;i++)b->c[T1[i]]=0;}}}
 int n=chain(b,p,T1,0,0,&l);if(!l){b->c[p]=0;return -1;}
 b->ko=cap==1&&n==1&&l==1?one:0;return cap;}
static int legal(const Bd*b,int p,int c){if(b->c[p]||p==b->ko)return 0;for(int k=0;k<4;k++)if(!b->c[p+D[k]])return 1;Bd t=*b;return play(&t,p,c)>=0;}
static int eye(const Bd*b,int p,int c){for(int k=0;k<4;k++){int v=b->c[p+D[k]];if(v!=c&&v!=3)return 0;}int bad=0,e=0;for(int k=0;k<4;k++){int v=b->c[p+G[k]];if(v==3)e=1;else if(v==3-c)bad++;}return bad+e<2;}

/* échelles : le défenseur (chaîne en t) peut-il être pris par des ataris successifs ? */
static int lnod;
static int lad(const Bd*b,int t,int def,int dep){int L[MX],l[4],nl;int d=b->c[t],a=3-d;int n=chain(b,t,L,l,4,&nl);
 if(!def){if(nl<=1)return 1;if(nl>=3)return 0;}else{if(nl>=2)return 0;if(dep&&b->ko)return 0;}
 if(++lnod>3000||dep>150)return 0;
 if(def){int M[40],m=0;for(int i=0;i<n&&m<36;i++)for(int k=0;k<4;k++){int q=L[i]+D[k];if(b->c[q]==a){int z[2],zl;chain(b,q,T2,z,2,&zl);if(zl==1){int s=0;for(int j=0;j<m;j++)s|=M[j]==z[0];if(!s&&m<36)M[m++]=z[0];}}}
  {int s=0;for(int j=0;j<m;j++)s|=M[j]==l[0];if(!s)M[m++]=l[0];}
  for(int i=0;i<m;i++){Bd x=*b;if(!dep)x.ko=0;if(play(&x,M[i],d)<0)continue;if(!lad(&x,t,0,dep+1))return 0;}return 1;}
 int e[2];for(int i=0;i<2;i++){e[i]=0;for(int k=0;k<4;k++)e[i]+=b->c[l[i]+D[k]]==0;}
 int s=e[1]>e[0];for(int i=0;i<2;i++){Bd x=*b;int m=l[i^s];if(play(&x,m,a)<0)continue;if(lad(&x,t,1,dep+1))return 1;}return 0;}
static void ladders(const Bd*b,float*f,int nf,int ch,int opp){ // marque les chaînes prises en échelle ; si opp, aussi les coups qui marchent
 u8 seen[S];memset(seen,0,S);int L[MX],l[4],nl;for(int i=0;i<NN;i++){int p=PT[i],c=b->c[p];if(!c||seen[p])continue;int n=chain(b,p,L,l,4,&nl);for(int k=0;k<n;k++)seen[L[k]]=1;if(nl>2)continue;
  int ok=0,w[2]={0,0};lnod=0;if(nl==1)ok=lad(b,p,1,0);else for(int k=0;k<2;k++){Bd x=*b;if(play(&x,l[k],3-c)<0)continue;lnod=0;if(lad(&x,p,1,0))ok=w[k]=1;}
  if(ok){for(int k=0;k<n;k++)f[IX[L[k]]*nf+ch]=1;if(c==opp&&nl==2)for(int k=0;k<2;k++)if(w[k])f[IX[l[k]]*nf+17]=1;}}}
/* surface : groupes inconditionnellement vivants (Benson), leurs territoires, puis zones d'une seule couleur */
static void areaOf(const Bd*b,u8*r){memset(r,0,S);static int rg[S],hd[S];static int q[S];
 for(int pl=1;pl<=2;pl++){int nr=0,nc=0;static u8 dead[MX],opp[MX],bad[MX],in[MX];static int hs[MX];static u8 vit[MX][MX/2+2];int any=0;
  for(int i=0;i<S;i++)rg[i]=hd[i]=-1;
  for(int i=0;i<NN;i++){int p=PT[i];if(b->c[p]==pl&&hd[p]<0){int L[MX],l,n=chain(b,p,L,0,0,&l);for(int k=0;k<n;k++)hd[L[k]]=nc;hs[nc]=p;dead[nc++]=0;any=1;}}
  if(!any)continue;
  for(int i=0;i<NN;i++){int p=PT[i];if(b->c[p]||rg[p]>=0)continue;int n=0;q[n++]=p;rg[p]=nr;opp[nr]=bad[nr]=in[nr]=0;for(int k=0;k<nc;k++)vit[k][nr]=1;
   for(int j=0;j<n;j++){int s=q[j],adj=0;if(b->c[s])opp[nr]=1;int hh[4],h=0;for(int k=0;k<4;k++){int t=s+D[k];if(b->c[t]==pl){adj=1;hh[h++]=hd[t];}else if(b->c[t]!=3&&rg[t]<0){rg[t]=nr;q[n++]=t;}}
    if(!adj&&in[nr]<2)in[nr]++;if(!b->c[s])for(int k=0;k<nc;k++){int o=0;for(int z=0;z<h;z++)o|=hh[z]==k;if(!o)vit[k][nr]=0;}}
   nr++;}
  for(int ch=1;ch;){ch=0;for(int k=0;k<nc;k++)if(!dead[k]){int v=0;for(int j=0;j<nr;j++)v+=vit[k][j]&&!bad[j];if(v<2){dead[k]=1;ch=1;int L[MX],l,n=chain(b,hs[k],L,0,0,&l);for(int i=0;i<n;i++)for(int z=0;z<4;z++){int t=L[i]+D[z];if(b->c[t]!=3&&rg[t]>=0)bad[rg[t]]=1;}}}}
  for(int i=0;i<NN;i++){int p=PT[i];if(hd[p]>=0){if(!dead[hd[p]])r[p]=pl;}else if(rg[p]>=0){int j=rg[p];if((in[j]<=1||!opp[j])&&!bad[j])r[p]=pl;else if(!opp[j]&&!r[p])r[p]=pl;}}}
 for(int i=0;i<NN;i++){int p=PT[i];if(!r[p])r[p]=b->c[p];}}

/* ---------- réseau ---------- */
#define MAXC 128
enum{NF=22,NG=19};
typedef struct{int k,ic,oc;float*w;}Conv;      // k=3 : poids déjà transformés (Winograd 4x4) ; k=1 : panneaux de 8
typedef struct{int n;float*s,*b;}Norm;
typedef struct{int t;Norm n1,n2,ng;Conv c1,c2,cg;Conv mg;}Blk;
static float pool[15000000]__attribute__((aligned(16)));static long pp;
static float*al(long n){float*p=pool+pp;pp+=(n+3)&~3L;return p;}
static u8 file[4200000];EX u8*filePtr(void){return file;}
static const u8*fp;static int ri(void){int v;memcpy(&v,fp,4);fp+=4;return v;}static float rf(void){float v;memcpy(&v,fp,4);fp+=4;return v;}
static float wt[25*NF*MAXC],gw[NG*MAXC];static int C0;
static float qs[1024];static float tmpw[9*MAXC*MAXC];
static void rdw(int cnt,int oc,float*o){for(int i=0;i<oc;i++)qs[i]=rf();const signed char*q=(const signed char*)fp;for(int i=0;i<cnt;i++)o[i]=q[i]*qs[i%oc];fp+=cnt;}
static void pack(const float*w,int ic,int oc,float*o){for(int p=0;p<oc;p+=8)for(int i=0;i<ic;i++)for(int k=0;k<8;k++)*o++=p+k<oc?w[i*oc+p+k]:0;}
static int up8(int x){return(x+7)&~7;}
static Conv rconv(void){Conv c;c.k=ri();c.ic=ri();c.oc=ri();int o8=up8(c.oc);rdw(c.k*c.k*c.ic*c.oc,c.oc,tmpw);
 if(c.k==1){c.w=al(c.ic*o8);pack(tmpw,c.ic,c.oc,c.w);return c;}
 static const float g[6][3]={{.25f,0,0},{-1/6.f,-1/6.f,-1/6.f},{-1/6.f,1/6.f,-1/6.f},{1/24.f,1/12.f,1/6.f},{1/24.f,-1/12.f,1/6.f},{0,0,1}};
 static float t[MAXC*MAXC];c.w=al(36L*c.ic*o8);int m=c.ic*c.oc;
 for(int a=0;a<6;a++)for(int b=0;b<6;b++){for(int i=0;i<m;i++){float s=0;for(int y=0;y<3;y++)for(int x=0;x<3;x++)s+=g[a][y]*g[b][x]*tmpw[(y*3+x)*m+i];t[i]=s;}pack(t,c.ic,c.oc,c.w+(a*6+b)*(long)c.ic*o8);}
 return c;}
static Norm rnorm(void){Norm n;n.n=ri();n.s=al(n.n);n.b=al(n.n);for(int i=0;i<n.n;i++)n.s[i]=rf();for(int i=0;i<n.n;i++)n.b[i]=rf();return n;}
static int NB;static Blk B[24];static Norm tip,pgn,pn,vn;static Conv p1,g1,gpb,p2,gpp,v1,v2,v3,sv,vo;static float v2b[128],v3b[3],svb[8];
EX int load(void){fp=file;pp=0;if(ri()!=0x4f424f47)return 0;NB=ri();C0=ri();rdw(25*NF*C0,C0,wt);rdw(NG*C0,C0,gw);
 for(int i=0;i<NB;i++){Blk*b=B+i;b->t=ri();b->n1=rnorm();b->c1=rconv();if(b->t){b->cg=rconv();b->ng=rnorm();b->mg=rconv();}b->n2=rnorm();b->c2=rconv();}
 tip=rnorm();p1=rconv();g1=rconv();pgn=rnorm();gpb=rconv();pn=rnorm();p2=rconv();gpp=rconv();
 v1=rconv();vn=rnorm();v2=rconv();for(int i=0;i<v2.oc;i++)v2b[i]=rf();v3=rconv();for(int i=0;i<3;i++)v3b[i]=rf();sv=rconv();for(int i=0;i<sv.oc;i++)svb[i]=rf();vo=rconv();return ri()==0x4e4946?(int)pp:0;}
/* produit de matrices : r lignes de A (ic) par les panneaux w (oc) ; sorties espacées de os */
static void gemm(const float*A,int as,int r,int ic,int oc,const float*w,float*O,int os){int o8=up8(oc);
 for(int p=0;p<o8;p+=8,w+=ic*8){int i=0;
  for(;i+4<=r;i+=4){const float*a=A+i*as;f4 x0={0},x1={0},y0={0},y1={0},z0={0},z1={0},t0={0},t1={0};const f4*q=(const f4*)w;
   for(int k=0;k<ic;k++,q+=2){f4 u=q[0],v=q[1];float c0=a[k],c1=a[as+k],c2=a[2*as+k],c3=a[3*as+k];
    f4 e={c0,c0,c0,c0};x0=MA(x0,e,u);x1=MA(x1,e,v);f4 f={c1,c1,c1,c1};y0=MA(y0,f,u);y1=MA(y1,f,v);f4 g={c2,c2,c2,c2};z0=MA(z0,g,u);z1=MA(z1,g,v);f4 h={c3,c3,c3,c3};t0=MA(t0,h,u);t1=MA(t1,h,v);}
   float*o=O+i*os+p;((f4u*)o)[0]=x0;((f4u*)o)[1]=x1;o+=os;((f4u*)o)[0]=y0;((f4u*)o)[1]=y1;o+=os;((f4u*)o)[0]=z0;((f4u*)o)[1]=z1;o+=os;((f4u*)o)[0]=t0;((f4u*)o)[1]=t1;}
  for(;i<r;i++){const float*a=A+i*as;f4 x0={0},x1={0};const f4*q=(const f4*)w;for(int k=0;k<ic;k++,q+=2){float c=a[k];f4 e={c,c,c,c};x0=MA(x0,e,q[0]);x1=MA(x1,e,q[1]);}float*o=O+i*os+p;((f4u*)o)[0]=x0;((f4u*)o)[1]=x1;}}}
#define ST (MAXC)
static float wi[36*25*ST]__attribute__((aligned(16))),wo[36*25*ST]__attribute__((aligned(16)));
static const f4 Z4={0,0,0,0};
static void conv(const Conv*c,const float*in,float*out,int add){ // in/out : [point][ST]
 if(c->k==1){static float t[MX*ST]__attribute__((aligned(16)));gemm(in,ST,NN,c->ic,c->oc,c->w,t,ST);int o8=up8(c->oc);for(int i=0;i<NN;i++)for(int k=0;k<o8;k+=4){f4*o=(f4*)(out+i*ST+k),v=*(f4*)(t+i*ST+k);*o=add?*o+v:v;}return;}
 int T=(N+3)/4,TT=T*T,ic=up8(c->ic),oc=up8(c->oc);
 for(int ty=0;ty<T;ty++)for(int tx=0;tx<T;tx++){int t=ty*T+tx;const float*src[36];for(int y=0;y<6;y++)for(int x=0;x<6;x++){int Y=ty*4+y-1,X=tx*4+x-1;src[y*6+x]=Y>=0&&X>=0&&Y<N&&X<N?in+(Y*N+X)*ST:0;}
  for(int k=0;k<ic;k+=4){f4 d[36],e[36];for(int i=0;i<36;i++)d[i]=src[i]?*(const f4*)(src[i]+k):Z4;
#define BT(a,b,c2,d2,e2,f2,o0,o1,o2,o3,o4,o5) {f4 a_=a,b_=b,c_=c2,d_=d2,e_=e2,f_=f2,p_=e_-4*c_,q_=d_-4*b_,r_=e_-c_,s_=2*(d_-b_);o0=4*a_-5*c_+e_;o1=p_+q_;o2=p_-q_;o3=r_+s_;o4=r_-s_;o5=4*b_-5*d_+f_;}
   for(int i=0;i<6;i++){f4*r=d+i*6,*o=e+i*6;BT(r[0],r[1],r[2],r[3],r[4],r[5],o[0],o[1],o[2],o[3],o[4],o[5])}
   for(int i=0;i<6;i++){f4*r=e+i;f4 o0,o1,o2,o3,o4,o5;BT(r[0],r[6],r[12],r[18],r[24],r[30],o0,o1,o2,o3,o4,o5)
    long z=t*ST+k;*(f4*)(wi+(0*6+i)*25*ST+z)=o0;*(f4*)(wi+(6+i)*25*ST+z)=o1;*(f4*)(wi+(12+i)*25*ST+z)=o2;*(f4*)(wi+(18+i)*25*ST+z)=o3;*(f4*)(wi+(24+i)*25*ST+z)=o4;*(f4*)(wi+(30+i)*25*ST+z)=o5;}}}
 for(int f=0;f<36;f++)gemm(wi+f*25*ST,ST,TT,c->ic,c->oc,c->w+(long)f*c->ic*oc,wo+f*25*ST,ST);
 for(int ty=0;ty<T;ty++)for(int tx=0;tx<T;tx++){int t=ty*T+tx;for(int k=0;k<oc;k+=4){f4 m[36],e[24];for(int f=0;f<36;f++)m[f]=*(f4*)(wo+f*25*ST+t*ST+k);
#define AT(a,b,c2,d2,e2,f2,o0,o1,o2,o3) {f4 a_=a,b_=b,c_=c2,d_=d2,e_=e2,f_=f2,p_=b_+c_,q_=b_-c_,r_=d_+e_,s_=d_-e_;o0=a_+p_+r_;o1=q_+2*s_;o2=p_+4*r_;o3=q_+8*s_+f_;}
   for(int i=0;i<6;i++){f4*r=m+i;AT(r[0],r[6],r[12],r[18],r[24],r[30],e[i],e[6+i],e[12+i],e[18+i])}
   for(int y=0;y<4;y++){int Y=ty*4+y;if(Y>=N)break;f4*r=e+y*6,o[4];AT(r[0],r[1],r[2],r[3],r[4],r[5],o[0],o[1],o[2],o[3])
    for(int x=0;x<4&&tx*4+x<N;x++){f4*q=(f4*)(out+(Y*N+tx*4+x)*ST+k);*q=add?*q+o[x]:o[x];}}}}}
static void norm(const Norm*n,const float*in,float*out){int c=up8(n->n);for(int i=0;i<NN;i++)for(int k=0;k<c;k+=4){f4 v=*(f4*)(in+i*ST+k)*(*(f4u*)(n->s+k))+*(f4u*)(n->b+k);
#ifdef __wasm_simd128__
  *(f4*)(out+i*ST+k)=(f4)__builtin_wasm_pmax_f32x4(Z4,v);
#else
  for(int z=0;z<4;z++)out[i*ST+k+z]=v[z]>0?v[z]:0;
#endif
 }}
static float bufA[MX*ST]__attribute__((aligned(16))),bufB[MX*ST]__attribute__((aligned(16))),bufC[MX*ST]__attribute__((aligned(16))),trunk[MX*ST]__attribute__((aligned(16)));
static float gv[512]__attribute__((aligned(16))),gr[512]__attribute__((aligned(16)));
static void poolG(const float*x,int c,int max){float dv=NN,sq=SQ(dv),k1=(sq-14)*.1f,k2=(sq-14)*(sq-14)*.01f-.1f;for(int k=0;k<c;k++){float s=0,m=-1;for(int i=0;i<NN;i++){float v=x[i*ST+k];s+=v;if(v>m)m=v;}s/=dv;gv[k]=s;gv[c+k]=s*k1;gv[2*c+k]=max?m:s*k2;}}
static void addB(float*x,const float*b,int c){c=up8(c);for(int i=0;i<NN;i++)for(int k=0;k<c;k+=4)*(f4*)(x+i*ST+k)+=*(f4*)(b+k);}
static float F[MX*NF],GF[NG];static float oP[MX+1],oV,oL,oO[MX]; // politique (logits), valeur, avance, appartenance : point de vue du joueur au trait
static void forward(void){int c8=up8(C0);memset(trunk,0,sizeof(float)*NN*ST);
 for(int y=0;y<N;y++)for(int x=0;x<N;x++)for(int f=0;f<NF;f++){float v=F[(y*N+x)*NF+f];if(v==0)continue;
  for(int dy=-2;dy<=2;dy++)for(int dx=-2;dx<=2;dx++){int Y=y+dy,X=x+dx;if(Y<0||X<0||Y>=N||X>=N)continue;const float*w=wt+((2-dy)*5+(2-dx))*NF*C0+f*C0;float*o=trunk+(Y*N+X)*ST;for(int k=0;k<C0;k+=4)*(f4*)(o+k)+=v**(f4u*)(w+k);}}
 for(int k=0;k<c8;k++){float s=0;for(int g=0;g<NG;g++)s+=GF[g]*gw[g*C0+k];gr[k]=s;}addB(trunk,gr,C0);
 for(int i=0;i<NB;i++){Blk*b=B+i;norm(&b->n1,trunk,bufA);conv(&b->c1,bufA,bufB,0);if(b->t){conv(&b->cg,bufA,bufC,0);norm(&b->ng,bufC,bufC);poolG(bufC,b->cg.oc,1);gemm(gv,0,1,b->mg.ic,b->mg.oc,b->mg.w,gr,0);addB(bufB,gr,b->c1.oc);}
  norm(&b->n2,bufB,bufB);conv(&b->c2,bufB,trunk,1);}
 norm(&tip,trunk,trunk);
 conv(&p1,trunk,bufA,0);conv(&g1,trunk,bufB,0);norm(&pgn,bufB,bufB);poolG(bufB,g1.oc,1);gemm(gv,0,1,gpb.ic,gpb.oc,gpb.w,gr,0);addB(bufA,gr,p1.oc);norm(&pn,bufA,bufA);conv(&p2,bufA,bufC,0);for(int i=0;i<NN;i++)oP[i]=bufC[i*ST];gemm(gv,0,1,gpp.ic,1,gpp.w,gr,0);oP[NN]=gr[0];
 conv(&v1,trunk,bufA,0);norm(&vn,bufA,bufA);poolG(bufA,v1.oc,0);static float h[256]__attribute__((aligned(16))),r[8]__attribute__((aligned(16)));gemm(gv,0,1,v2.ic,v2.oc,v2.w,h,0);for(int i=0;i<v2.oc;i++){h[i]+=v2b[i];if(h[i]<0)h[i]=0;}
 gemm(h,0,1,v3.ic,3,v3.w,r,0);float a=r[0]+v3b[0],l=r[1]+v3b[1],m=a>l?a:l;float ea=ex(a-m),el=ex(l-m);oV=(ea-el)/(ea+el);
 gemm(h,0,1,sv.ic,sv.oc,sv.w,r,0);oL=20*(r[2]+svb[2]);conv(&vo,bufA,bufC,0);for(int i=0;i<NN;i++)oO[i]=th(bufC[i*ST]);}

/* ---------- position : plateau, deux plateaux précédents, cinq derniers coups ---------- */
typedef struct{Bd b,p1,p2;int h[5],hc[5],t;}Pos; // h[0] = dernier coup (0 passe, -1 inconnu), t = trait
static Pos R0;static float komi;
static void posPlay(Pos*q,int p,int c){q->p2=q->p1;q->p1=q->b;play(&q->b,p,c);for(int i=4;i;i--){q->h[i]=q->h[i-1];q->hc[i]=q->hc[i-1];}q->h[0]=p;q->hc[0]=c;q->t=3-c;}
static void feats(const Pos*q){memset(F,0,sizeof(float)*NN*NF);memset(GF,0,sizeof GF);const Bd*b=&q->b;int me=q->t,op=3-me;u8 ar[S];areaOf(b,ar);
 for(int i=0;i<NN;i++){int p=PT[i],v=b->c[p];float*f=F+i*NF;f[0]=1;if(v){f[v==me?1:2]=1;int l=libs(b,p);if(l<4)f[2+l]=1;}if(ar[p])f[ar[p]==me?18:19]=1;}
 if(b->ko)F[IX[b->ko]*NF+6]=1;int nh=0;for(int i=0;i<5;i++){if(q->h[i]<0||q->hc[i]!=(i&1?me:op))break;nh++;if(q->h[i])F[IX[q->h[i]]*NF+9+i]=1;else GF[i]=1;}
 ladders(b,F,NF,14,op);const Bd*a=nh<1?b:&q->p1,*z=nh<2?a:&q->p2;ladders(a,F,NF,15,0);ladders(z,F,NF,16,0);
 float k=me==2?komi:-komi;GF[5]=k/20;if(!q->h[0])GF[14]=1;/* l'autre vient de passer : passer terminerait la partie */int even=NN%2==0;float fl=even?__builtin_floorf(k/2)*2:__builtin_floorf((k-1)/2)*2+1,d=k-fl;GF[18]=d<.5f?d:d<1.5f?1-d:d-2;}

/* ---------- première capture ---------- : qui prend une pierre gagne, on ne passe pas.
   KataGo ne connaît pas cette règle : son réseau propose les coups et juge le terrain, la capture elle-même est lue ici, exactement. */
static int prem;EX void setMode(int m){prem=m;}
static int ataris(const Bd*b,int c,int*o){static u8 sn[S];memset(sn,0,S);int m=0;for(int i=0;i<NN;i++){int p=PT[i];if(b->c[p]!=c||sn[p])continue;int l[1],nl,n=chain(b,p,T1,l,1,&nl);for(int k=0;k<n;k++)sn[T1[k]]=1;if(nl!=1)continue;int s=0;for(int k=0;k<m;k++)s|=o[k]==l[0];if(!s&&m<8)o[m++]=l[0];}return m;}
/* prise forcée par une suite d'ataris : nombre de coups jusqu'à la capture, 0 si rien n'est forcé ; *mv = premier coup */
static int vus;
static int force_(const Bd*b,int c,int dep,int*mv){int o=3-c,l[8],a[8];if(ataris(b,o,l)){if(mv)*mv=l[0];return 1;}if(dep>60||++vus>600)return 0;
 int na=ataris(b,c,a);if(na>1)return 0;u8 sn[S],dj[S];memset(sn,0,S);memset(dj,0,S);
 for(int i=0;i<NN;i++){int q=PT[i];if(b->c[q]!=o||sn[q])continue;int z[2],nl,n=chain(b,q,T1,z,2,&nl);for(int k=0;k<n;k++)sn[T1[k]]=1;if(nl!=2)continue;
  for(int k=0;k<2;k++){int p=z[k],r[8],y[8];if(dj[p]||na&&p!=a[0])continue;dj[p]=1;Bd x=*b;if(play(&x,p,c)<0||ataris(&x,c,y))continue;int nr=ataris(&x,o,r),f=0;if(!nr)continue;
   if(nr>1||play(&x,r[0],o)<0)f=3;else if((f=force_(&x,c,dep+2,0)))f+=2;
   if(f){if(mv)*mv=p;return f;}}}
 return 0;}

/* ---------- recherche ---------- */
typedef struct{int n,ch,nc,t,pv,dl;float w,l,u,v0;}Nd; /* pv : issue prouvée (couleur gagnante) ; dl : en combien de coups */ typedef struct{short p;int nd;float pr;}Ed;
enum{MND=6000,MED=700000,SL=26};
static Nd nd[MND];static Ed ed[MED];static int nn,ne;static float own[MX],so[SL][MX];static int slotOf[SL],nsl;static float c0;static int must[8],mq[8],nmust;
static float rootL;
static float score(float s){return .6366f*at((s-rootL)/(.8f*N));}
static float prouve(Nd*x,int g,int dl){float s=g==1?1:-1;x->pv=g;x->dl=dl;x->w=s*x->n;x->u=1.35f*s*x->n;return 1.35f*s;}
static float expand(int i,const Pos*q){ // évalue la position, crée les branches ; renvoie l'utilité vue de Noir
 static u8 sur[S];int fm=0,ns=0;if(prem){int c=q->t,y[8];if(i)for(int j=0;j<NN;j++)if(q->p1.c[PT[j]]&&!q->b.c[PT[j]]){Nd*x=nd+i;x->t=c;x->ch=ne;x->nc=0;x->n=1;x->l=rootL;for(int z=0;z<NN;z++)oO[z]=0;return prouve(x,3-c,0);}vus=0;int k=force_(&q->b,c,0,&fm);if(!(k&&i)){for(int j=0;j<NN;j++){int p=PT[j];sur[p]=0;if(q->b.c[p])continue;Bd z=q->b;int r=play(&z,p,c);if(r>0||r==0&&!ataris(&z,c,y)){sur[p]=1;ns++;}}}
  if(i&&(k||!ns)){Nd*x=nd+i;x->t=c;x->ch=ne;x->nc=0;x->n=1;x->l=rootL;for(int j=0;j<NN;j++)oO[j]=0;return prouve(x,k?c:3-c,k?k:2);}}
 feats(q);forward();Nd*x=nd+i;x->t=q->t;x->ch=ne;x->nc=0;float mx=-1e9f,s=0;static float pr[MX+1];static int mv[MX+1];int m=0;
 for(int k=0;k<NN;k++){int p=PT[k];if(prem?ns?!sur[p]:!legal(&q->b,p,q->t):q->b.c[p]||eye(&q->b,p,q->t)||!legal(&q->b,p,q->t))continue;mv[m]=p;pr[m++]=oP[k];}if(!prem||!m){mv[m]=0;pr[m++]=oP[NN];}
 float T=i?1:.87f;for(int k=0;k<m;k++){pr[k]*=T;if(pr[k]>mx)mx=pr[k];}for(int k=0;k<m;k++)s+=pr[k]=ex(pr[k]-mx);
 for(int k=0;k<m;k++){float v=pr[k]/s;int keep=!i||prem||v>.002f||m<12;if(fm&&mv[k]==fm&&v<.6f)v=.6f;if(keep&&ne<MED){ed[ne].p=mv[k];ed[ne].pr=v;ed[ne].nd=-1;ne++;x->nc++;}}
 float sg=q->t==1?1:-1;x->v0=oV*sg;float L=oL*sg;if(!i&&!x->n)rootL=L;for(int k=0;k<NN;k++)oO[k]*=sg;x->n=1;x->w=x->v0;x->l=L;x->u=x->v0+.35f*score(L);return x->u;}
EX void init(int n,float k){N=n;NN=n*n;komi=k;Bd*b=&R0.b;memset(b->c,3,S);b->ko=0;for(int y=0;y<n;y++)for(int x=0;x<n;x++){int p=(y+1)*W+x+1;PT[y*n+x]=p;IX[p]=y*n+x;b->c[p]=0;}R0.p1=R0.p2=*b;for(int i=0;i<5;i++)R0.h[i]=-1;R0.t=1;nn=0;}
EX void setStone(int i,int c){R0.b.c[PT[i]]=c;R0.p1=R0.p2=R0.b;}
EX void setTurn(int c){R0.t=c;}
EX void setKo(int i){R0.b.ko=i<0?0:PT[i];}
EX int move(int i,int c){Pos q=R0;int p=i<0?0:PT[i];if(p&&(R0.b.c[p]||(play(&q.b,p,c)<0)))return -1;posPlay(&R0,p,c);return 0;}
EX void begin(void){nn=1;ne=0;memset(nd,0,sizeof(Nd));memset(own,0,sizeof own);nsl=0;nmust=0;c0=1;expand(0,&R0);for(int i=0;i<NN;i++)own[i]+=oO[i];}
EX void force(int i,int q){if(nmust<8){mq[nmust]=q;must[nmust++]=i<0?0:PT[i];}}
EX void unforce(void){nmust=0;}
static int due(void){for(int j=0;j<nmust;j++)for(int e=nd->ch;e<nd->ch+nd->nc;e++)if(ed[e].p==must[j]&&(ed[e].nd<0||!nd[ed[e].nd].pv&&nd[ed[e].nd].n<mq[j]))return 1;return 0;}
EX int fini(void){return nd[0].pv&&!due();} // issue prouvée : inutile de chercher plus
static void remonte(int*path,int j){for(;j>=0;j--){Nd*y=nd+path[j];if(y->pv)continue;int g=0,d=0,all=1;for(int e=y->ch;e<y->ch+y->nc;e++){Nd*z=ed[e].nd<0?0:nd+ed[e].nd;if(!z||!z->pv){all=0;continue;}if(z->pv==y->t){if(!g||z->dl<d){g=1;d=z->dl;}}else if(!g&&z->dl>d)d=z->dl;}
  if(g)prouve(y,y->t,d+1);else if(all&&y->nc)prouve(y,3-y->t,d+1);else return;}}
EX int run(int k){ // k visites de plus ; renvoie le total
 while(k-->0&&nn<MND-1&&ne<MED-400&&!fini()){Pos q=R0;int path[64],np=0,i=0,slot=-1;path[np++]=0;float u;
  for(;;){Nd*x=nd+i;float sg=x->t==1?1:-1,par=0,best=-1e9f;int bi=-1;
   for(int e=x->ch;e<x->ch+x->nc;e++)if(ed[e].nd>=0)par+=ed[e].pr;
   float cp=(i?1.05f:1.35f)+.45f*lg((x->n+500)/500.f),sq=SQ((float)x->n)*cp,qp=sg*x->u/x->n-(i?.2f:.1f)*SQ(par);
   if(!i)for(int j=0;j<nmust;j++)for(int e=x->ch;e<x->ch+x->nc;e++)if(ed[e].p==must[j]){int v=ed[e].nd<0?0:nd[ed[e].nd].pv?9999:nd[ed[e].nd].n;if(v<mq[j]&&v<=x->n/2){bi=e;goto go;}}
   for(int e=x->ch;e<x->ch+x->nc;e++){int z=ed[e].nd;if(z>=0&&nd[z].pv)continue;float v=z<0?qp+ed[e].pr*sq:sg*nd[z].u/nd[z].n+ed[e].pr*sq/(1+nd[z].n);if(v>best){best=v;bi=e;}}
go:if(bi<0){u=x->u/x->n;break;}
   if(!i){int e=bi-x->ch;slot=-1;for(int j=0;j<nsl;j++)if(slotOf[j]==e)slot=j;if(slot<0&&nsl<SL){slot=nsl;slotOf[nsl++]=e;memset(so[slot],0,sizeof so[0]);}}
   posPlay(&q,ed[bi].p,x->t);
   if(ed[bi].nd<0){int z=nn++;nd[z].n=nd[z].pv=0;ed[bi].nd=z;u=expand(z,&q);path[np++]=-1;for(int j=0;j<NN;j++)own[j]+=oO[j];if(slot>=0)for(int j=0;j<NN;j++)so[slot][j]+=oO[j];
    float w=nd[z].w,l=nd[z].l;for(int j=0;j<np-1;j++){Nd*y=nd+path[j];y->n++;y->u+=u;y->w+=w;y->l+=l;}if(nd[z].pv)remonte(path,np-2);break;}
   i=ed[bi].nd;path[np++]=i;if(np>60){int z=i;Nd*y=nd+z;float a=y->u/y->n,w=y->w/y->n,l=y->l/y->n;for(int j=0;j<np;j++){y=nd+path[j];y->n++;y->u+=a;y->w+=w;y->l+=l;}break;}}}
 return nd[0].n;}
/* résultat : [visites, gain (-1..1 Noir), avance (Noir), nb] puis par coup [point ou -1, visites, a priori, gain, avance, case d'appartenance, utilité, pv x 10] */
static float res[8+40*17];EX float*result(void){Nd*x=nd;res[0]=x->n;res[1]=x->pv?x->pv==1?1:-1:x->w/x->n;res[2]=x->l/x->n;int m=0;static int o[MX+1];for(int e=x->ch;e<x->ch+x->nc;e++)if(ed[e].nd>=0||ed[e].pr>.01f)o[m++]=e;
 #define PV(e) (ed[e].nd<0||!nd[ed[e].nd].pv?0:nd[ed[e].nd].pv==x->t?1e6f-nd[ed[e].nd].dl:nd[ed[e].nd].dl-1e6f)
 #define VS(e) (PV(e)?PV(e):ed[e].nd<0?ed[e].pr*.5f:nd[ed[e].nd].n+(x->t==1?1:-1)*nd[ed[e].nd].u/nd[ed[e].nd].n*.01f)
 for(int i=1;i<m;i++){int t=o[i],j=i;for(;j&&VS(o[j-1])<VS(t);j--)o[j]=o[j-1];o[j]=t;}if(m>38)m=38;res[3]=m;
 for(int i=0;i<m;i++){float*r=res+4+i*17;Ed*e=ed+o[i];r[0]=e->p?IX[e->p]:-1;r[2]=e->pr;r[5]=-1;for(int j=0;j<nsl;j++)if(slotOf[j]==o[i]-x->ch)r[5]=j;for(int j=0;j<10;j++)r[7+j]=-2;
  if(e->nd<0){r[1]=0;r[3]=r[4]=r[6]=0;continue;}Nd*y=nd+e->nd;r[1]=y->n;r[3]=y->w/y->n;r[4]=y->l/y->n;r[6]=y->u/y->n;int z=e->nd;r[7]=r[0];
  for(int j=1;j<10;j++){Nd*w=nd+z;int b=-1,bn=0;for(int f=w->ch;f<w->ch+w->nc;f++)if(ed[f].nd>=0){Nd*g=nd+ed[f].nd;int h=!g->pv?g->n+1000:g->pv==w->t?1000000-g->dl:g->dl;if(h>bn){bn=h;b=f;}}if(b<0){float bp=0;if(j<4)for(int f=w->ch;f<w->ch+w->nc;f++)if(ed[f].pr>bp){bp=ed[f].pr;b=f;}if(b>=0)r[7+j]=ed[b].p?IX[ed[b].p]:-1;break;}r[7+j]=ed[b].p?IX[ed[b].p]:-1;z=ed[b].nd;}
  if(prem){Bd t=R0.b;int c=R0.t,j=0;for(;j<10&&r[7+j]>=0;j++){int k=play(&t,PT[(int)r[7+j]],c);c=3-c;if(k)break;}if(j<10&&r[7+j]>=0){for(j++;j<10;j++)r[7+j]=-2;continue;} // la suite s'arrête à la capture
   while(j<10){int f=0,l[8];vus=0;if(!force_(&t,c,0,&f))break;r[7+j++]=IX[f];if(play(&t,f,c))break;if(j>9||!ataris(&t,3-c,l))break;r[7+j++]=IX[l[0]];if(play(&t,l[0],3-c)<0){r[7+--j]=-2;break;}}}}
 return res;}
EX float*ownPtr(int s){static float o[MX];float*a=s<0?own:so[s];int n=0;if(s<0)n=nd[0].n;else{Ed*e=ed+nd[0].ch+slotOf[s];n=nd[e->nd].n;}for(int i=0;i<NN;i++)o[i]=a[i]/n;return o;}
/* sortie brute du réseau, pour les tests */
EX float*raw(void){feats(&R0);forward();static float o[2*MX+4];for(int i=0;i<=NN;i++)o[i]=oP[i];o[NN+1]=oV;o[NN+2]=oL;for(int i=0;i<NN;i++)o[NN+3+i]=oO[i];return o;}
EX float*featPtr(void){return F;}EX float*globPtr(void){return GF;}
EX int ladder(int i){int p=PT[i],l;chain(&R0.b,p,T1,0,0,&l);if(l>2)return 0;lnod=0;return l==1?lad(&R0.b,p,1,0):lad(&R0.b,p,0,0);}
EX void areaTest(u8*o){u8 r[S];areaOf(&R0.b,r);for(int i=0;i<NN;i++)o[i]=r[PT[i]];}
EX u8*areaPtr(void){static u8 o[MX];areaTest(o);return o;}
