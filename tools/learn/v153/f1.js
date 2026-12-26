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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:491000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const E=[],G=[];let L=0,last=-9;let rs=(i*7919+13)%2147483647;const rnd=()=>{rs=rs*48271%2147483647;return rs/2147483647};
 CM._optHook=(p,o)=>{const M=CM;if(M.clock-last<1||M.phase!=="play")return;const s=o[0];if(!s||!(s.kk==="s"||s.oo))return;const t=p.t,GA={x:cGX(t),y:CFD.GC},d=cDist(p,GA)/40;
  let cut=0;const T={x:GA.x-cSg(t)*340,y:p.y+(GA.y-p.y)*.6},L0=cDist(p,T);for(const q of M.ps)if(q.t!==t&&!q.gk&&!q.red&&(q.x-p.x)*cSg(t)>-20){const dx=T.x-p.x,dy=T.y-p.y,f=clamp(((q.x-p.x)*dx+(q.y-p.y)*dy)/(L0*L0||1),0,1),X={x:p.x+dx*f,y:p.y+dy*f};if(cDist(q,X)-40<f*L0*.95)cut++}
  const isShot=x=>x.kk==="s"||x.oo;let g=null;if(d>22)g="22+";else if(d>9&&cut===0)g=s.oo?"1v1":"open";else if(d>16)g="16-22";if(!g)return;if(g==="1v1"&&!/act:"shot"/.test(s.go.toString()))return;
  last=M.clock;const a=rnd()<.5?1:0;const e={t:M.clock,tm:t,g,a,d,pg:p.br._pg};E.push(e);if(!a){/* not the shot: hold it from shooting for 1.2 s */p._ns=M.clock+1.2}};
 const h0=CM._optHook;CM._optHook=(p,o)=>{h0(p,o);if((p._ns||0)>CM.clock){for(let z=o.length-1;z>=0;z--){const x=o[z];if(x.kk==="s"||x.oo&&/act:"(shot|chip)"/.test(x.go.toString()))o.splice(z,1)}if(!o.length)o.push({sc:0,go(){}})}};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM;for(;L<M.log.length;L++){const e=M.log[L];if(e.type==="goal")G.push({t:M.clock,tm:e.tm??e.t??null,e:JSON.stringify(e).slice(0,120)})}
  const sc=M.score[0]+","+M.score[1];if(sc!==M._ls){if(M._ls){const o=M._ls.split(",");G.push({t:M.clock,s:M.score[0]>+o[0]?0:1,z:1})}M._ls=sc}}
 const Z=G.filter(g=>g.z);for(const e of E){e.v=0;for(const g of Z)if(g.t>e.t&&g.t<e.t+12)e.v+=g.s===e.tm?1:-1}return E}
function reduce(R){const A=[].concat(...R),o=[];for(const g of ["22+","16-22","open","1v1"]){const q=A.filter(e=>e.g===g),st=a=>{const z=q.filter(e=>e.a===a),m=z.reduce((s,e)=>s+e.v,0)/z.length,sd=Math.sqrt(z.reduce((s,e)=>s+(e.v-m)**2,0)/z.length/z.length);return [z.length,m,sd]};const s=st(1),n=st(0);o.push(`${g}: 슛 ${s[1].toFixed(3)}±${s[2].toFixed(3)} (${s[0]}) · 안 쏨 ${n[1].toFixed(3)}±${n[2].toFixed(3)} (${n[0]}) · 예상 ${(q.reduce((s,e)=>s+(e.pg||0),0)/q.length).toFixed(3)}`)}return o.join("\n")}
