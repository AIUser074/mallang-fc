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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:591000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const E=[],G=[];let last=-9,ls="0,0";let rs=(i*7919+13)%2147483647;const rnd=()=>{rs=rs*48271%2147483647;return rs/2147483647};
 const isD=x=>x.drv||x.oo&&/act:"carry"/.test(x.go.toString()),isS=x=>x.kk==="s"||x.oo&&/act:"shot"/.test(x.go.toString());
 CM._optHook=(p,o)=>{const M=CM;if((p._fd||0)>M.clock){const z=o.findIndex(isD);if(z>0){const x=o.splice(z,1)[0];o.unshift(x)}return}if(M.clock-last<1.5||M.phase!=="play")return;const s=o.find(isS),d=o.find(isD);if(!s||!d)return;const top=o[0];if(top!==s&&top!==d)return;const df=d.sc-s.sc;if(Math.abs(df)>2)return;
  last=M.clock;const a=rnd()<.5?1:0,dg=cHyp(p.x-cGX(p.t),p.y-CFD.GC)/40;const R=cmDrive(p);E.push({t:M.clock,tm:p.t,a,dg,oo:s.oo?1:0,df,D:R?R.D/40:0,dv:R?R.v:null});const k=o.indexOf(a?s:d),x=o.splice(k,1)[0];o.unshift(x);if(!a)p._fd=M.clock+Math.min(.35,(R?R.D:60)/300)};
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,sc=M.score[0]+","+M.score[1];if(sc!==ls){const q=ls.split(",");G.push({t:M.clock,s:M.score[0]>+q[0]?0:1});ls=sc}}
 for(const e of E){e.v=0;for(const g of G)if(g.t>e.t&&g.t<e.t+12)e.v+=g.s===e.tm?1:-1}return E}
function reduce(R){const A=[].concat(...R),o=[],row=(l,q)=>{const st=a=>{const z=q.filter(e=>e.a===a),m=z.reduce((s,e)=>s+e.v,0)/z.length,sd=Math.sqrt(z.reduce((s,e)=>s+(e.v-m)**2,0)/z.length/z.length);return [z.length,m,sd]};const s=st(1),n=st(0);o.push(`${l}: 슛 ${s[1].toFixed(3)}±${s[2].toFixed(3)} (${s[0]}) · 몰기 ${n[1].toFixed(3)}±${n[2].toFixed(3)} (${n[0]}) · 몰기예상 ${(q.reduce((s,e)=>s+(e.dv||0),0)/q.length).toFixed(3)} 점수차 ${(q.reduce((s,e)=>s+e.df,0)/q.length).toFixed(2)}`)};
 row("전체",A);for(const [a,b] of [[0,9],[9,13],[13,18],[18,40]])row(`${a}~${b}m`,A.filter(e=>e.dg>=a&&e.dg<b));for(const [a,b] of [[-2,-.7],[-.7,-.2],[-.2,.2],[.2,.7],[.7,2]])row(`점수차 ${a}~${b}`,A.filter(e=>e.df>=a&&e.df<b));row("1대1",A.filter(e=>e.oo));return o.join("\n")}
