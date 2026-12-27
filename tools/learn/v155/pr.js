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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:791000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const o={n:0,t:0,m:{},att:0,def:0,tt:{},same:0,sw:[0,0,0,0],ev:0,tr:0};let nx=0,pl=0;const on={};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;if(M.phase!=="play"){pl=M.clock+2;for(const k in on)delete on[k];continue}if(M.clock<pl||M.clock<nx)continue;nx=M.clock+.1;o.t++;
  for(const t of [0,1]){const F=M.ps.filter(p=>p.t===t&&!p.gk&&!p.red),at=M.possTeam===t;const ys=F.map(p=>p.y).sort((a,b)=>a-b),k=at?0:2;o.sw[k]+=(ys[ys.length-1]-ys[0])/40;o.sw[k+1]++;
   for(let a=0;a<F.length;a++)for(let b=a+1;b<F.length;b++){const p=F[a],q=F[b],K=p.id+"-"+q.id,d=cHyp(p.x-q.x,p.y-q.y);if(d<90){on[K]=(on[K]||0)+1;if(on[K]>=5){if(on[K]===5){o.ev++;o.tt[PP[t]+(at?" 공격":" 수비")]=(o.tt[PP[t]+(at?" 공격":" 수비")]||0)+1}o.n++;const ow=B.own===p||B.own===q?"[공]":"",mm=[p,q].map(z=>B.own===z?"소유":(z.br&&z.br.mode||"-")+(z.br&&z.br.run?"*":"")).sort().join("+"),gg=cHyp((p.goX??p.x)-(q.goX??q.x),(p.goY??p.y)-(q.goY??q.y))<100;const kk=(at?"공격 ":"수비 ")+mm;(o.m[kk]=o.m[kk]||[0,0,0]);o.m[kk][0]++;if(gg)o.m[kk][1]++;o.m[kk][2]+=Math.min(cDist(p,B),cDist(q,B))/40}}else on[K]=0}}}
 return o}
function reduce(R){const n=R.length,s=k=>R.reduce((a,r)=>a+r[k],0),L=[],m={},tt={};R.forEach(r=>{for(const k in r.m){m[k]=m[k]||[0,0,0];for(let j=0;j<3;j++)m[k][j]+=r.m[k][j]}for(const k in r.tt)tt[k]=(tt[k]||0)+r.tt[k]});const N=s("n");L.push(`같은 편 2.25m 안에 0.5초+ 겹침: ${(s("ev")/n).toFixed(1)}번/경기, 겹친 짝 평균 ${(N/s("t")).toFixed(3)}쌍 · 팀 폭 공격 ${(R.reduce((a,r)=>a+r.sw[0],0)/R.reduce((a,r)=>a+r.sw[1],0)).toFixed(1)}m 수비 ${(R.reduce((a,r)=>a+r.sw[2],0)/R.reduce((a,r)=>a+r.sw[3],0)).toFixed(1)}m`);Object.entries(m).sort((a,b)=>b[1][0]-a[1][0]).slice(0,22).forEach(([k,v])=>L.push(`${k}: ${(v[0]/N*100).toFixed(1)}% 목표도 겹침 ${(v[1]/v[0]*100).toFixed(0)}% 공거리 ${(v[2]/v[0]).toFixed(1)}m`));L.push(Object.entries(tt).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+" "+(v/(n/4)).toFixed(1)).join(" · "));return L.join("\n")}
