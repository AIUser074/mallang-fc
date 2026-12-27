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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:791000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const O=[],E=[];let st=0,pl=0,lo=null,lt=0,nt=0,H=[],T0=[],own0=0,chg=[];
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;const o=B.own?B.own.t:-1;if(o>=0&&o!==lo){chg.push(M.clock);lo=o}while(chg.length&&chg[0]<M.clock-6)chg.shift();
  if(M.phase!=="play"){pl=M.clock+2;st=0;continue}
  H.push([M.clock,B.x,B.y]);while(H[0][0]<M.clock-2)H.shift();
  if(M.clock<pl||B.z>60)continue;const F=M.ps.filter(p=>!p.gk&&!p.red),nr=F.filter(p=>cHyp(p.x-B.x,p.y-B.y)<160);if(nr.length>=6){if(!st)st=M.clock;else if(st>0&&M.clock-st>.4){st=-1;E.push({since:M.clock-(chg[chg.length-1]??-9),c6:chg.length,mv:cHyp(B.x-H[0][1],B.y-H[0][2])/40,own:o>=0?1:0});
    for(const p of nr){if(p===B.own)continue;const gx=p.goX??p.x,gy=p.goY??p.y;O.push({m:(o>=0?(p.t===o?"공격 ":"수비 "):"빈공 ")+(p.br&&p.br.mode)+(p.br&&p.br.run?"(침투)":""),d:cHyp(p.x-B.x,p.y-B.y)/40,gd:cHyp(gx-B.x,gy-B.y)/40,l:cHyp(gx-p.x,gy-p.y)/40,v:cHyp(p.vx,p.vy)/40})}}}else st=0}
 return{O,E}}
function reduce(R){const A=[].concat(...R.map(r=>r.O)),E=[].concat(...R.map(r=>r.E)),o=[],m=(q,k)=>(q.reduce((s,x)=>s+x[k],0)/q.length).toFixed(1),n=E.length;o.push(`몰림 ${n} (${(n/R.length).toFixed(1)}/경기) 소유 바뀐지 평균 ${m(E,"since")}초 · 6초 안 소유 전환 ${m(E,"c6")}번 (0:${E.filter(e=>e.c6===0).length} 1:${E.filter(e=>e.c6===1).length} 2:${E.filter(e=>e.c6===2).length} 3+:${E.filter(e=>e.c6>2).length}) · 2초간 공 이동 ${m(E,"mv")}m (5m미만 ${(E.filter(e=>e.mv<5).length/n*100).toFixed(0)}%)`);const g={};A.forEach(x=>(g[x.m]=g[x.m]||[]).push(x));Object.entries(g).sort((a,b)=>b[1].length-a[1].length).slice(0,20).forEach(([k,q])=>o.push(`${k}: 몰림당 ${(q.length/n).toFixed(2)}명 공까지 ${m(q,"d")}m 목표-공 ${m(q,"gd")}m 목표까지 ${m(q,"l")}m 속도 ${m(q,"v")} | 목표가 공 4m 안 ${(q.filter(x=>x.gd<4).length/q.length*100).toFixed(0)}%`));return o.join("\n")}
