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


/* scale audit: at a decision, toss a coin between the top option and the best option of another kind; what comes of each within 12 s */
function perMatch(i){let sd=(i+3)*2654435761>>>0;const rn=()=>{sd^=sd<<13;sd>>>=0;sd^=sd>>>17;sd^=sd<<5;sd>>>=0;return sd/4294967296};for(let k=0;k<5;k++)rn();
 const ST=mST(),mk=(k,col)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:60+(i%4)*6,flat:60+(i%4)*6}),PP=MP[i%28];cmNew({seed:111000+i*41,rec:true,me:null,teams:i%2?[mk(PP[0],"#fff"),mk(PP[1],"#000")]:[mk(PP[1],"#fff"),mk(PP[0],"#000")]});
 const D=[],last=[-9,-9];const kd=x=>x.oo?"1대1":x.wt?"기다림":x.clr?"걷어내기":x.carry?"운반":x.kk==="s"?"슛":x.kk==="c"?"크로스":x.bp?(x.bp.k==="t"?"스루":x.bp.k==="l"?"띄움":(x.bp.x-CM.ball.x)*cSg(x.bp.q.t)<-40?"백패스":"패스"):x.cl?"롱볼":x.iso?"1대1 몰기":x.fk2?"페이크":x.sh?"가리기":x.sk?"개인기":x.tn?"빠져나오기":"기타";
 let force=null;
 CM._optHook=(p,o)=>{const M=CM,t=p.t;if(force&&force.p===p.id&&M.clock<force.t){const j=o.findIndex(x=>kd(x)===force.k);if(j>0){const x=o.splice(j,1)[0];o.unshift(x)}return}
  const C=o.find(x=>x.clr);if(!C||M.clock-last[t]<3)return;const b=o.find(x=>!x.clr);if(!b||C.sc-b.sc<-.5)return;last[t]=M.clock;const kb=kd(b),pick=rn()<.5,h=cHoldV2(p,p),op=M.ps.filter(q=>q.t!==t&&!q.gk&&!q.red),pre=op.filter(q=>cDist(q,p)<110),sg=cSg(t);D.push({t:M.clock,tm:t,a:'걷',b:kb,gap:C.sc-b.sc,u:cU(t,p.x),pr:cPressure(p),A:pick?1:0,x:[+h.toFixed(3),+((C.sc-1.2)/10+h).toFixed(3),pre.length,pre.filter(q=>(q.x-p.x)*sg>-10).length,Math.round(Math.min(...op.map(q=>cDist(q,p)))),op.filter(q=>cDist(q,p)<240).length]});const w=pick?C:b;if(o[0]!==w){o.splice(o.indexOf(w),1);o.unshift(w)}const ka='걷';const k=pick?ka:kb;if(k==="운반"||k==="가리기"||k==="1대1 몰기")force={p:p.id,t:M.clock+.6,k}};
 while(CM.phase!=="end")cmStep(1/60);const G=CM.log.filter(e=>e.type==="goal");for(const d of D){d.r=0;for(const g of G)if(g.t>d.t&&g.t<d.t+12)d.r+=g.tm===d.tm?1:-1}return D.map(d=>[d.a,d.b,+d.gap.toFixed(2),+d.u.toFixed(2),+d.pr.toFixed(2),d.A,d.r,d.x])}
function reduce(R){return "n"+[].concat(...R).length}
