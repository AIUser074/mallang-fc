/* fit a learned model and check it against the game: node tools/learn/fit.js pass|carry data.json [engine coefficients as JSON]
   prints new coefficients, predicted vs actual by band, and whether the engine's coefficients have gone stale (>3%p off in any band of 200+) */
const fs=require("fs");const kind=process.argv[2],R=JSON.parse(fs.readFileSync(process.argv[3]));const cur=process.argv[4]?JSON.parse(process.argv[4]):null;
const FE={pass:r=>{const [th,L,ln,op,pr,pas,ctl,u]=r;return [1,th,L/10,Math.exp(-Math.max(0,ln)/1.5),Math.exp(-Math.max(0,op)/3),pr,pas,ctl,u,th*L/10]},
  carry:r=>{const [u,n5,cone,nd,dri]=r;return [1,u,Math.min(n5,4),Math.min(cone,4),Math.exp(-nd/3),dri]}}[kind];
const X=R.map(r=>FE(r)),y=R.map(r=>r[r.length-1]);
const sig=z=>1/(1+Math.exp(-z)),dot=(w,x)=>w.reduce((s,v,i)=>s+v*x[i],0);let w=new Array(X[0].length).fill(0);
/* Newton (IRLS) — converges exactly */
const solve=(A,b)=>{const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}return M.map((r,i)=>r[n]/r[i])};
for(let it=0;it<30;it++){const d=w.length,H=Array.from({length:d},()=>new Array(d).fill(0)),g=new Array(d).fill(0);for(let i=0;i<X.length;i++){const p=sig(dot(w,X[i])),e=p-y[i],v=p*(1-p);for(let j=0;j<d;j++){g[j]+=e*X[i][j];for(let k=0;k<d;k++)H[j][k]+=v*X[i][j]*X[i][k]}}for(let j=0;j<d;j++)H[j][j]+=1e-6;const st=solve(H,g);let mx=0;for(let j=0;j<d;j++){w[j]-=st[j];mx=Math.max(mx,Math.abs(st[j]))}if(mx<1e-6)break}
const BANDS=kind==="pass"?[[0,.5],[.5,.7],[.7,.8],[.8,.9],[.9,.95],[.95,1.01]]:[[0,.1],[.1,.15],[.15,.2],[.2,.3],[.3,.45],[.45,1]];
const band=ws=>{let worst=0;const out=BANDS.map(([a,b])=>{let n=0,pp=0,yy=0;for(let i=0;i<X.length;i++){const p=sig(dot(ws,X[i]));if(p>=a&&p<b){n++;pp+=p;yy+=y[i]}}if(!n)return null;const d=Math.abs(pp/n-yy/n);if(n>200)worst=Math.max(worst,d);return `${a}-${b}: n${n} 예상 ${(pp/n*100).toFixed(0)}% 실제 ${(yy/n*100).toFixed(0)}%`}).filter(Boolean);return {out,worst}};
console.log(kind,"n",X.length,"양성",(y.reduce((a,b)=>a+b,0)/y.length*100).toFixed(1)+"%");
const nb=band(w);console.log("새 계수",JSON.stringify(w.map(v=>+v.toFixed(3))));console.log(nb.out.join("\n"));
if(cur){const cb=band(cur);console.log("엔진 계수 검증 (최대 오차 "+(cb.worst*100).toFixed(1)+"%p, 새로 맞춘 계수 "+(nb.worst*100).toFixed(1)+"%p)");console.log(cb.out.join("\n"));/* stale = the engine's coefficients do clearly worse than a fresh fit (what no fit can capture is the model's shape, not drift) */if(cb.worst-nb.worst>.03){console.log("⚠ 엔진 계수가 낡음");process.exitCode=2}}
