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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:791000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const o=[];let nx=0;const w=a=>Math.max(...a)-Math.min(...a);
 while(CM.phase!=="end"){cmStep(1/60);const M=CM;if(M.phase!=="play"||M.clock<nx)continue;nx=M.clock+.25;for(const t of [0,1]){const F=M.ps.filter(p=>p.t===t&&!p.gk&&!p.red),at=M.possTeam===t,s=M.clock-(M.possT0||0);const A=F.map(p=>cmAnchor(p,at?"atk":"def").y/40),Y=F.map(p=>p.y/40),G=F.map(p=>(p.goY??p.y)/40);o.push([PP[t],at?1:0,Math.min(9,Math.floor(s)),w(Y),w(A),w(G)])}}return o}
function reduce(R){const A=[].concat(...R),o=[],m=(q,j)=>(q.reduce((s,x)=>s+x[j],0)/q.length).toFixed(1);for(const at of [1,0]){o.push(at?"공격 (소유 후 초: 실제폭/자리폭/목표폭)":"수비");for(let s=0;s<10;s+=1){const q=A.filter(x=>x[1]===at&&x[2]===s);if(q.length)o.push(` ${s}초 n${q.length}: ${m(q,3)} / ${m(q,4)} / ${m(q,5)}`)}for(const k of MS){const q=A.filter(x=>x[1]===at&&x[0]===k&&x[2]>=3);o.push(`  ${k} 3초+: ${m(q,3)} / ${m(q,4)} / ${m(q,5)}`)}}return o.join("\n")}
