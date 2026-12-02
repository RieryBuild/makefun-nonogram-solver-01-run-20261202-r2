// Nonogram solver: exact line marginals (forward-backward) + belief
// propagation + batch decimation + DFS. Work budgets are counters only;
// the wall clock is never read. Node built-ins only.
import{readFileSync as A,writeFileSync as B,mkdirSync as C,readdirSync as D}from'node:fs';
import{join as E}from'node:path';
const F=process.env.MAKEFUN_INPUT_DIR??'/input',G=process.env.MAKEFUN_OUTPUT_DIR??'/output';
let W=0,K=6e4,GG=null;
const T=.45,U=.05,V=1e-9;
function H(t){const L=t.split('\n'),[a,b]=L[0].trim().split(/\s+/).map(Number),R=[],C=[],q=s=>{s=(s||'').trim();return s==='0'||s==='' ?[]:s.split(/\s+/).map(Number);};
for(let i=0;i<b;i++)R.push(q(L[1+i]));
for(let j=0;j<a;j++)C.push(q(L[1+b+j]));
return{W:a,H:b,R,C};}
function M(c,a,p){
const n=a.length,k=c.length,N=n+1,O=n+2;
const f=new Float64Array((k+1)*N),g=new Float64Array((k+1)*O);
const e=new Float64Array(N),h=new Float64Array(N),q=new Float64Array(N),r=new Float64Array(N);
q[0]=1;r[0]=1;
for(let i=0;i<n;i++){e[i+1]=e[i]+(a[i]===2?1:0);h[i+1]=h[i]+(a[i]===1?1:0);q[i+1]=q[i]*p[i];r[i+1]=r[i]*(1-p[i]);}
const s=(x,y)=>q[y]/q[x];
for(let i=0;i<=n;i++)f[i]=h[i]===0?r[i]:0;
for(let j=1;j<=k;j++)f[j*N]=0;
for(let j=1;j<=k;j++){const l=c[j-1],y=j*N,z=(j-1)*N;
for(let i=1;i<=n;i++){let v=f[y+i-1]*(1-p[i-1]);if(a[i-1]===1)v=0;
const t=i-l;
if(t>=0&&e[i]-e[t]===0){if(j===1)v+=f[t]*s(t,i);else if(t>=1&&a[t-1]!==1)v+=f[z+t-1]*(1-p[t-1])*s(t,i);}
f[y+i]=v;}}
const Z=f[k*N+n];
if(!Z)return null;
for(let i=0;i<=n;i++)g[k*O+i]=h[n]-h[i]===0?r[n]/r[i]:0;
for(let j=0;j<k;j++)g[j*O+n]=0;
for(let j=k-1;j>=0;j--){const l=c[j],y=j*O,z=(j+1)*O;
for(let i=n-1;i>=0;i--){let v=g[y+i+1]*(1-p[i]);if(a[i]===1)v=0;
const t=i+l;
if(t<=n&&e[t]-e[i]===0){if(j===k-1)v+=s(i,t)*g[k*O+t];else if(t<n&&a[t]!==1)v+=s(i,t)*(1-p[t])*g[z+t+1];}
g[y+i]=v;}}
const d=new Float64Array(N);
for(let j=0;j<k;j++){const l=c[j];
for(let t=0;t+l<=n;t++){if(e[t+l]-e[t]!==0)continue;
const u=j===0?f[t]:t>=1&&a[t-1]!==1?f[j*N+t-1]*(1-p[t-1]):0;
if(!u)continue;
const v=t+l,w=j===k-1?g[k*O+v]:v<n&&a[v]!==1?g[(j+1)*O+v+1]*(1-p[v]):0;
if(!w)continue;
const x=u*s(t,v)*w;d[t]+=x;d[v]-=x;}}
const m=new Float64Array(n);
let y=0;
for(let p2=0;p2<n;p2++){y+=d[p2];m[p2]=Math.min(1,Math.max(0,y/Z));}
return m;}
function S(p){
const{W:a,H:b,R,C:c}=p;
const g=new Int8Array(a*b),l=new Int8Array(Math.max(a,b)),o=new Float64Array(Math.max(a,b)),u=new Float64Array(Math.max(a,b)).fill(.5);
W=0;GG=g;
const y=p2=>Math.min(.999,Math.max(.001,p2)),z=p2=>p2/(1-p2);
function L(cl,A,B2,N){
for(let i=0;i<N;i++)l[i]=A(i);
W++;
const m=M(cl,l.subarray(0,N),u.subarray(0,N));
if(!m)return-1;
let x=0;
for(let i=0;i<N;i++){if(A(i))continue;if(m[i]>1-V){B2(i,1);x=1;}else if(m[i]<V){B2(i,2);x=1;}}
return x;}
function P(){
let ch=1;
while(ch){
ch=0;
for(let y2=0;y2<b;y2++){const t=L(R[y2],k=>g[y2*a+k],(k,v)=>{g[y2*a+k]=v;},a);
if(t===-1)return false;if(t===1)ch=1;}
for(let x=0;x<a;x++){const t=L(c[x],k=>g[k*a+x],(k,v)=>{g[k*a+x]=v;},b);
if(t===-1)return false;if(t===1)ch=1;}
if(W>K)return'over';}
return true;}
function Q(A,N,D,E2,F2,G2){
let m=0;
for(let i2=0;i2<N;i2++){
let u2=0;const st=F2?1:a,bs=F2?i2*a:i2;
for(let j=0;j<D;j++){const t=bs+j*st;o[j]=y(E2[t]);l[j]=g[t];if(!l[j])u2++;}
if(!u2){for(let j=0;j<D;j++){const t=bs+j*st;G2[t]=g[t]===1?1:0;}continue;}
const v=M(A[i2],l.subarray(0,D),o.subarray(0,D));
if(!v)return{ok:false,md:0};
for(let j=0;j<D;j++){const t=bs+j*st;
if(g[t]){G2[t]=g[t]===1?1:0;continue;}
let x=z(v[j])/z(o[j]);x=Math.min(1e4,Math.max(1e-4,x));
const s2=Math.log(z(G2[t])),n2=.5*s2+.5*Math.log(x);
m=Math.max(m,Math.abs(n2-s2));G2[t]=1/(1+Math.exp(-n2));}}
return{ok:true,md:m};}
function w(rP,cP){
const A=Q(R,b,a,cP,true,rP),B=Q(c,a,b,rP,false,cP);
return{ok:B.ok,md:Math.max(A.md,B.md)};}
function J(){
const rP=new Float64Array(a*b).fill(.5),cP=new Float64Array(a*b).fill(.5);
for(let d=0;d<60;d++){
let ok=true;
for(let s=0;s<8;s++){const t=w(rP,cP);
if(!t.ok){ok=false;break;}
if(W>K)return'budget';
if(t.md<1e-3)break;}
if(!ok)return'contradiction';
const e2=[];let f2=0;
for(let i=0;i<g.length;i++){if(g[i])continue;f2++;
const t=rP[i],v=cP[i];
if((t-.5)*(v-.5)<=0)continue;
const x=Math.min(Math.abs(t-.5),Math.abs(v-.5));
if(x<T)continue;
const s2=z(t)*z(v);
e2.push({i,pb:s2/(1+s2),ct:x});}
if(!e2.length)return'stuck';
e2.sort((t,v)=>v.ct-t.ct||t.i-v.i);
const h=e2.slice(0,Math.max(1,Math.floor(f2*U)));
const k2=g.slice();
for(const t of h)g[t.i]=t.pb>=.5?1:2;
const t2=P();
if(W>K){g.set(k2);return'budget';}
if(t2===true){let v2=true;for(let i=0;i<g.length;i++)if(!g[i]){v2=false;break;}
if(v2)return'solved';continue;}
g.set(k2);
return'contradiction';}
return'stuck';}
function F2(){
if(W>K)return'over';
let e2=-1;
for(let i=0;i<g.length;i++)if(!g[i]){e2=i;break;}
if(e2<0)return true;
const k2=g.slice(),y2=(e2/a)|0,x=e2%a;
for(const v2 of[1,2]){g.set(k2);g[e2]=v2;
const t2=P();
if(t2==='over')return'over';
if(t2===true){const d=F2();if(d!==false)return d;}}
g.set(k2);
return false;}
const t3=P();
if(t3!==true)return false;
const p2=g.slice(),d=J();
if(d==='solved')return true;
if(d==='budget')return false;
if(d==='contradiction')g.set(p2);
else{
const t=F2();
if(t!==true)return false;
return true;}
const t=F2();
return t===true;}
for(const id of D(F).sort()){
const p=H(A(E(F,id,'puzzle.txt'),'utf8'));
const ok=S(p);
C(E(G,id),{recursive:true});
let s='';const g2=ok?GG:new Int8Array(p.W*p.H);
for(let y=0;y<p.H;y++){for(let x=0;x<p.W;x++)s+=g2[y*p.W+x]===1?'#':'.';s+='\n';}
B(E(G,id,'solution.txt'),s);}
