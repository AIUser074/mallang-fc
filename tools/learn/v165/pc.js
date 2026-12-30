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


/* 수비가 붙어 있을 때(pres): 몰고 나가기 / 가장 좋은 패스 / 몸으로 지키기를 무작위로 시키고 12초 순득점·3초 안 뺏김 비교. 1등이 셋 중 하나일 때만 (엔진 사본 eng_m.js 필요) */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:1101000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 let rs=(i*7919+13)%2147483647;const rnd=()=>{rs=rs*48271%2147483647;return rs/2147483647};for(let k=0;k<5;k++)rnd();const E=[],G=[],P=[],last=[-9,-9];let force=null,ls="0,0";
 CM._optHook=(p,o)=>{const M=CM,t=p.t;if(p.gk||M.phase!=="play"||!o.length)return;
  if(force&&force.p===p.id&&M.clock<force.t){const j=o.findIndex(x=>force.a===0?x.carry:x.sh);if(j>0)o.unshift(o.splice(j,1)[0]);return}
  if(M.clock-last[t]<4)return;const top=o[0],c=o.find(x=>x.carry);if(!c||!c.np||!(top.carry||top.bp||top.sh))return;const b=o.find(x=>x.bp),s=o.find(x=>x.sh);if(!b||!s)return;last[t]=M.clock;const a=Math.floor(rnd()*3);
  const e={t:M.clock,tm:t,a,top:top.carry?0:top.bp?1:2,u:cU(t,p.x),np:c.np,nf:c.nf,mv:c.mv,lq:c.lqm,cs:c.sc,bs:b.sc,ss:s.sc,k:b.bp.k,bb:(b.bp.x-p.x)*cSg(t)<-40?1:0,l:0,tp:M.teams[t].tac.tempo|0};E.push(e);P.push(e);
  const x=[c,b,s][a];o.splice(o.indexOf(x),1);o.unshift(x);if(a!==1)force={p:p.id,a,t:M.clock+(a?.5:.7)}};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,sc=M.score[0]+","+M.score[1];if(sc!==ls){const q=ls.split(",");G.push({t:M.clock,s:M.score[0]>+q[0]?0:1});ls=sc}
  const w=M.ball.own;for(let k=P.length-1;k>=0;k--){const e=P[k];if(M.clock>e.t+3)P.splice(k,1);else if(w&&w.t!==e.tm){e.l=1;P.splice(k,1)}}}
 const f=(x,n)=>+x.toFixed(n);return E.map(e=>{let v=0;for(const g of G)if(g.t>e.t&&g.t<e.t+12)v+=g.s===e.tm?1:-1;return [e.a,v,e.l,e.top,f(e.u,2),e.np,e.nf,f(e.mv,2),f(e.lq,2),f(e.cs,2),f(e.bs,2),f(e.ss,2),e.k,e.bb,e.tp]})}
function reduce(R){const A=[].concat(...R);return "n"+A.length+" 1등 "+[0,1,2].map(k=>A.filter(e=>e[3]===k).length)}
