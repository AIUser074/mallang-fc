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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:851000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});const E=[],G=[];let last=-9,ls="0,0",rs=(i*7919+13)%2147483647;const rnd=()=>{rs=rs*48271%2147483647;return rs/2147483647};
 CM._optHook=(p,o)=>{const M=CM,j=o.findIndex(x=>x.clr||x.cl||/clr=1/.test(x.go.toString()));if(j<0)return;if((p._nk||0)>M.clock){o.splice(j,1);if(!o.length)o.push({sc:0,go(){}});return}if(j!==0||o.length<2||M.clock-last<1||M.phase!=="play")return;last=M.clock;const a=rnd()<.5?1:0;let nr=1e9;for(const q of M.ps)if(q.t!==p.t&&!q.red)nr=Math.min(nr,cDist(p,q)/40);E.push({t:M.clock,tm:p.t,a,u:cU(p.t,p.x),df:o[0].sc-o[1].sc,nr});if(!a){p._nk=M.clock+1.2;o.splice(0,1)}};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,sc=M.score[0]+","+M.score[1];if(sc!==ls){const q=ls.split(",");G.push({t:M.clock,s:M.score[0]>+q[0]?0:1});ls=sc}}
 for(const e of E){e.v=e.w=0;for(const g of G)if(g.t>e.t){const s=g.s===e.tm?1:-1;if(g.t<e.t+12)e.v+=s;if(g.t<e.t+25)e.w+=s}}return E}
function reduce(R){const A=[].concat(...R),o=[],st=(z,k)=>{const m=z.reduce((s,e)=>s+e[k],0)/z.length;return [m,Math.sqrt(z.reduce((s,e)=>s+(e[k]-m)**2,0)/z.length/z.length)]},f=(l,q)=>{const x=q.filter(e=>e.a),y=q.filter(e=>!e.a);if(x.length<20)return;const a=st(x,"v"),b=st(y,"v"),c=st(x,"w"),d=st(y,"w");o.push(`${l} n${q.length}: 12초 차내기 ${a[0].toFixed(3)} 지키기 ${b[0].toFixed(3)} (차 ${(b[0]-a[0]).toFixed(3)}±${Math.hypot(a[1],b[1]).toFixed(3)}) · 25초 ${c[0].toFixed(3)}/${d[0].toFixed(3)} (${(d[0]-c[0]).toFixed(3)}±${Math.hypot(c[1],d[1]).toFixed(3)})`)};f("전체",A);for(const [a,b] of [[0,.15],[.15,.25],[.25,.35],[.35,.51]])f(`u${a}~${b}`,A.filter(e=>e.u>=a&&e.u<b));for(const [a,b] of [[0,.2],[.2,.5],[.5,9]])f(`점수차${a}~${b}`,A.filter(e=>e.df>=a&&e.df<b));for(const [a,b] of [[0,1.5],[1.5,3]])f(`상대거리${a}~${b}`,A.filter(e=>e.nr>=a&&e.nr<b));return o.join("\n")}
