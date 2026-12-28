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


/* 점유 vs 중립: 소유가 끝나는 방식 */
function perMatch(i){const ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:731000+i*53,rec:true,me:null,teams:[mk("점유","#fff"),mk("중립","#000")]});const m=CM,E=[{},{}];let cur=null,lk=null,ex=0;const add=(t,k,u)=>{const z=u<1/3?"자":u<2/3?"중":"상";E[t][k]=(E[t][k]||0)+1;E[t][k+z]=(E[t][k+z]||0)+1;E[t].n=(E[t].n||0)+1};let bt=null,bu=0;
 while(m.phase!=="end"){const ph=m.phase;cmStep(1/60);const B=m.ball,t=m.possTeam;if(m.phase==="play"&&B.own){bt=B.own.t;bu=cU(bt,B.x)}
  if(m.phase==="play"&&t!=null&&cur!=null&&t!==cur&&t>=0){const K=m.log.filter(e=>e.type==="kick").pop();const rec=K&&K.tm===cur&&m.clock-K.t<4;add(cur,rec?({g:"땅볼",t:"스루",l:"롱",x:"차냄",c:"크로스",s:"슛"})[K.k]+(K.rs?"":""):"몸",bu)}
  if(ph==="play"&&m.phase!=="play"&&m.rs&&cur!=null){if(m.phase==="goal"||false)add(cur,"골",bu);else if(m.rs.t!==cur)add(cur,"나감",bu)}
  if(m.phase==="play"&&t!=null&&t>=0)cur=t;else if(m.phase!=="play")cur=null}
 return E}
function reduce(R){return [0,1].map(t=>{const a={};for(const r of R)for(const k in r[t])a[k]=(a[k]||0)+r[t][k]/R.length;return ["점유","중립"][t]+" 소유 끝 "+a.n.toFixed(1)+": "+["땅볼","스루","롱","차냄","크로스","슛","몸","나감"].map(k=>`${k} ${(a[k]||0).toFixed(1)}(${["자","중","상"].map(z=>(a[k+z]||0).toFixed(1)).join("/")})`).join(" · ")}).join("\n")}