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


/* 보통·빠른 템포, 붙은 수비 없음, 1등이 운반일 때: 운반 / 가장 좋은 패스 / 걸으며 기다리기를 무작위로 시키고 12초 순득점 비교 (엔진 사본 eng_m.js 필요) */
function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:963000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 let rs=(i*7919+13)%2147483647;const rnd=()=>{rs=rs*48271%2147483647;return rs/2147483647};for(let k=0;k<5;k++)rnd();const E=[],G=[],last=[-9,-9];let force=null,ls="0,0";
 const walk=p=>()=>{const M=CM,br=p.br;br.keep=M.clock+.6;br.fast=false;const w=cmStroll(p);br.kw=!!w;br.dir=w||cmNorm({x:cSg(p.t),y:0})};
 CM._optHook=(p,o)=>{const M=CM,t=p.t;if(p.gk||!(M.teams[t].tac.tempo|0)||M.phase!=="play")return;
  if(force&&force.p===p.id&&M.clock<force.t){if(force.a===0){const j=o.findIndex(x=>x.carry);if(j>0)o.unshift(o.splice(j,1)[0])}else if(force.a===2)o.unshift({sc:9,go:walk(p)});return}
  if(M.clock-last[t]<4)return;const c=o[0];if(!c.carry||c.np)return;const b=o.find(x=>x.bp);if(!b)return;last[t]=M.clock;const a=Math.floor(rnd()*3);
  E.push({t:M.clock,tm:t,a,u:cU(t,p.x),deep:c.deep/40,bns:c.bns,mv:c.mv,sc:c.sc,bs:b.sc,bk:b.bp.k,bb:(b.bp.x-p.x)*cSg(t)<-40?1:0});
  if(a===1){o.splice(o.indexOf(b),1);o.unshift(b)}else{if(a===2)o.unshift({sc:9,go:walk(p)});force={p:p.id,a,t:M.clock+.9}}};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,sc=M.score[0]+","+M.score[1];if(sc!==ls){const q=ls.split(",");G.push({t:M.clock,s:M.score[0]>+q[0]?0:1});ls=sc}}
 return E.map(e=>{let v=0;for(const g of G)if(g.t>e.t&&g.t<e.t+12)v+=g.s===e.tm?1:-1;return [e.a,v,+e.u.toFixed(2),+e.deep.toFixed(1),+e.bns.toFixed(2),+e.mv.toFixed(2),+e.sc.toFixed(2),+e.bs.toFixed(2),e.bk,e.bb]})}
function reduce(R){return "n"+[].concat(...R).length}
