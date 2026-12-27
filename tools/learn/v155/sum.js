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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1151000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const o={to:0,pos:0,len:0,s3:0,cr:0,play:0,l10:0};let ot=-1,t0=0,st=0,pl=0,g=0;const end=()=>{const d=CM.clock-t0;o.pos++;o.len+=d;if(d<3)o.s3++;if(d>=10)o.l10++};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;if(M.phase!=="play"){if(ot>=0)end();ot=-1;pl=M.clock+2;st=0;continue}o.play+=1/60;const w=B.own||B.held;if(w&&w.t!==ot){if(ot>=0){end();o.to++}ot=w.t;t0=M.clock}
  if(M.clock>pl&&B.z<=60){const n=M.ps.filter(p=>!p.gk&&!p.red&&cHyp(p.x-B.x,p.y-B.y)<160).length;if(n>=6){if(!st)st=M.clock;else if(st>0&&M.clock-st>.5){o.cr++;st=-1}}else st=0}}
 o.g=CM.score[0]+CM.score[1];o.sh=CM.log.filter(e=>e.type==="kick"&&e.k==="s").length;o.gp=CM.log.filter(e=>e.type==="kick"&&e.k==="g").length;o.pk=CM.log.filter(e=>e.type==="poke").length;o.po=CM.log.filter(e=>e.type==="poke"&&e.ok).length;o.sta=CM.ps.filter(p=>!p.gk&&!p.red).reduce((s,p)=>s+p.sta,0)/12;return o}
function reduce(R){const n=R.length,s=k=>R.reduce((a,r)=>a+r[k],0);return `플레이 중 소유 바뀜 팀당 ${(s("to")/n/2).toFixed(1)} · 소유횟수 ${(s("pos")/n/2).toFixed(1)} · 평균 ${(s("len")/s("pos")).toFixed(2)}초 · 3초미만 ${(s("s3")/s("pos")*100).toFixed(0)}% · 10초+ ${(s("l10")/n/2).toFixed(1)} · 몰림0.5초+ ${(s("cr")/n).toFixed(1)} · 골 ${(s("g")/n).toFixed(2)} 슛 ${(s("sh")/n).toFixed(1)} 땅볼패스 ${(s("gp")/n/2).toFixed(0)} 찌르기 ${(s("pk")/n/2).toFixed(1)}→${(s("po")/n/2).toFixed(1)} 플레이 ${(s("play")/n).toFixed(0)}초 체력 ${(s("sta")/n).toFixed(2)}`}
