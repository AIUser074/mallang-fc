/* 전술 리그 — 선수단 보정 없이 전원 같은 능력치(전술만 비교). tacan60sq.js와 같은 짝·시드. */
// league with squads suited to each style (equal total ability), see SQ
const SQ={"점유":[["spa","ctl","vis","com"],["pac","str","hea","lpa"]],"게겐프레스":[["sta","acc","tac","int"],["com","lpa","hea","vis"]],"카운터":[["pac","acc","dri","sho"],["spa","ctl","hea","com"]],
 "피보":[["str","ctl","spa","sho"],["pac","acc","lpa","tac"]],"롱볼":[["lpa","hea","str","sho"],["spa","dri","ctl","vis"]],"버스":[["tac","int","str","hea"],["dri","vis","pac","spa"]],
 "대인HP":[["sta","pac","tac","str"],["vis","com","ctl","lpa"]],"중립":null};
// 8-style round robin, with a full per-team breakdown of where the points come from (rec on): every pair plays MATRIX_N matches (sides swapped every other match). N passed to simnode = 28*MATRIX_N
const MATRIX_NN=60;
const MATRIX_N=(typeof MATRIX_NN!=="undefined"?MATRIX_NN:20),MS=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"],MP=[];for(let a=0;a<8;a++)for(let c=a+1;c<8;c++)MP.push([MS[a],MS[c]]);
function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}


const _cs=cmShoot;let SH=[];
cmShoot=function(p,d,pw,perfect,exact,ha){const M=CM,B=M.ball,gx=cGX(p.t),dg=cHyp(p.x-gx,p.y-CFD.GC)/40;if(M.phase!=="play"||dg<12)return _cs.apply(null,arguments);
 const K=M.teams[1-p.t].gk,pgSel=p.br._pg0,sel={};const ayT=CFD.GC+Math.sign(d.y*1e9||1)*0;
 const ay=B.y+d.y/(d.x||1e-6)*(gx-B.x);const pgNow=cmShotP(p,K,null,ay,0,0,ha??undefined);
 const sB=Object.assign({},B),sk=M.kick,sp=Object.assign({},p),sbr=Object.assign({},p.br),L=M.log.length,so=M.open,rnd0=M.rnd,rec=M.rec,ev=M.ev.length;const ts=M.poss;const kc=Object.assign({},K);
 const keep={};for(const k in M)if(typeof M[k]!=="object"&&typeof M[k]!=="function")keep[k]=M[k];
 let on=0,g=0,G=[],n=40,z=[],hi=0,cu=0;const pop=popup;popup=()=>{};const aT=Math.atan2(d.y,d.x);
 for(let i=0;i<n;i++){_cs(p,d,pw,perfect,exact,ha);const a=Math.atan2(B.vy,B.vx),v=cHyp(B.vx,B.vy);let da=a-aT;da=Math.atan2(Math.sin(da),Math.cos(da));z.push(da);if(B.curl)cu++;const hm=gx+cSg(1-p.t)*30,KM=Math.abs(K.x-hm)>40?{r:.38-cKS(K.st.com)*.22,h:hm,v:240+cKS(K.st.pac)*60}:null;
  const r=cmShotSim(sB.x,sB.y,a,v,B.vz,K.x,gx,B.curl||0,null,KM);if(r){const y=Math.abs(r.y-CFD.GC)<CFD.GH/2-2;if(y&&r.z>=80)hi++;if(y&&r.z<80){on++;if(!cmFKKeepSaves(K,K.y,r,false,Math.random(),Math.random())){g++;G.push({ky:(K.y-CFD.GC)/40,ko:Math.abs(K.x-gx)/40,kst:K.kst,need:Math.abs(r.K.y-K.y)/40,z:r.K.z/40,T:r.K.T,v:v/40,kv:cHyp(K.vx||0,K.vy||0)/40,mv:(K.mv||0)/40,by:Math.abs(p.y-CFD.GC)/40})}}}
  for(const k in B)if(!(k in sB))delete B[k];Object.assign(B,sB);M.kick=sk;M.log.length=L;M.open=so;M.ev.length=ev;for(const k in keep)M[k]=keep[k];Object.assign(p,sp);p.br=Object.assign({},sbr);Object.assign(K,kc)}
 popup=pop;const sd=Math.sqrt(z.reduce((s,x)=>s+x*x,0)/n);
 /* what cmShotP thinks the spread is */const press=1+cPressure(p)*(.45+(1-p.st.com/100)),FK=cFootK(p,gx-B.x,ay-B.y);
 SH.push({G,kst:K.kst,d:dg,pgSel,pgNow,on:on/n,g:g/n,hi:hi/n,sd,mu:z.reduce((a,b)=>a+b,0)/n,cu:cu/n,press,fk:FK.m,how:FK.how,ha:ha||0,ex:exact?1:0,ayo:Math.abs(ay-CFD.GC)/40,oo:p.br._pg0==null?1:0});return _cs.apply(null,arguments)};
function perMatch(i){SH=[];const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:691000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});while(CM.phase!=="end")cmStep(1/60);return SH}
function reduce(R){const A=[].concat(...R),o=[],m=(q,k)=>q.reduce((s,x)=>s+(x[k]||0),0)/q.length;for(const [a,b] of [[12,14],[14,18],[18,22],[22,40]]){const q=A.filter(s=>s.d>=a&&s.d<b);if(q.length)o.push(`${a}~${b} n${q.length} 고를때 ${(m(q,"pgSel")*100).toFixed(1)} 찰때 ${(m(q,"pgNow")*100).toFixed(1)} 실제발사+키퍼모델 ${(m(q,"g")*100).toFixed(1)} 골문안 ${(m(q,"on")*100).toFixed(0)} 위 ${(m(q,"hi")*100).toFixed(0)} 각도sd ${m(q,"sd").toFixed(3)} 치우침 ${m(q,"mu").toFixed(3)} 감아 ${m(q,"cu").toFixed(2)} 압박 ${m(q,"press").toFixed(2)} 발 ${m(q,"fk").toFixed(2)} 약발 ${q.filter(x=>x.how==="weak").length}`)}{const g=[].concat(...A.filter(s=>s.d>=18).map(s=>s.G)),r={};const h=(k,st)=>{const c={};g.forEach(x=>{const b=(Math.floor(x[k]/st)*st).toFixed(1);c[b]=(c[b]||0)+1});o.push(k+" "+JSON.stringify(Object.fromEntries(Object.entries(c).sort((a,b)=>a[0]-b[0]))))};h("ky",.5);h("ko",1);h("kst",1);h("need",.5);h("z",.4);h("T",.2);h("v",4);h("mv",1);o.push(g.length)}A.filter(s=>s.d>99).slice(0,12).forEach(s=>o.push(JSON.stringify(s,(k,v)=>typeof v==="number"?+v.toFixed(3):v)));return o.join("\n")}
