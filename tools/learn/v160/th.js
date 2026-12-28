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
function psOf(t,f,g,q){const l=cHyp(g.x-f.x,g.y-f.y),v0=gPassV(l,clamp(l*(CFK+.68),560,1150)),op=cmOpenAt(t,f,g,v0);return [cmPassP(t,f,g,cmSafeFar(t,f,g,v0),op,0,0),op,l]}
function perMatch(i){const ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});const P=[];cmNew({seed:731000+i*53,rec:true,me:null,teams:[mk("점유","#fff"),mk("중립","#000")]});const m=CM;let n=0,op=[],last=null;
 m._optHook=(p,o)=>{if(p.t!==0)return;last={id:p.id,t:m.clock,o:o.slice(0,3).map(x=>[x.bp?x.bp.k:x.keep?"keep":x.carry?"carry":x.drv?"drv":x.sh?"sh":x.clr?"clr":x.kk||"?",+x.sc.toFixed(2)])}};
 while(m.phase!=="end"){const pl=m.phase==="play";cmStep(1/60);for(;n<m.log.length;n++){const e=m.log[n];if(e.type==="kick"&&e.tm===0&&e.k==="t"&&pl&&!e.rs){const f={x:e.x,y:e.y},near=Math.min(...m.ps.filter(q=>q.t===1&&!q.gk&&!q.red).map(q=>cDist(q,f)))/40;op.push({e,t:m.clock,sc0:m.score[0],r:{near,u:cU(0,e.x),dx:e.tx!=null?(e.tx-e.x)*cSg(0)/40:0,l:e.tx!=null?cHyp(e.tx-e.x,e.ty-e.y)/40:0,alt:last&&last.id===e.p&&m.clock-last.t<.05&&last.o[0][0]==="t"?last.o:null}})}}
  for(let k=op.length-1;k>=0;k--){const q=op[k],w=m.ball.own||m.ball.held;if(q.r.ok==null){if(w&&m.clock-q.t>.1&&w.id!==q.e.p)q.r.ok=w.t===0?1:0;else if(m.phase!=="play")q.r.ok=m.score[0]>q.sc0||(m.rs&&m.rs.t===0)?1:0}if(m.clock-q.t>12){q.r.g=m.score[0]>q.sc0?1:0;P.push(q.r);op.splice(k,1)}}}
 return P}
function reduce(R){const a=[].concat(...R),N=R.length,o=[],T=(nm,f)=>{const b=a.filter(f);o.push(nm+": "+(b.length/N).toFixed(1)+"/경기 성공 "+(b.filter(x=>x.ok).length/b.length*100).toFixed(0)+"% 12초골 "+(b.reduce((s,x)=>s+x.g,0)/b.length*100).toFixed(1)+"%")};T("스루 전체",x=>1);for(const [l,h] of [[0,.33],[.33,.5],[.5,.67],[.67,1]])T("u "+l,x=>x.u>=l&&x.u<h);T("압박<2",x=>x.near<2);T("압박 2-4",x=>x.near>=2&&x.near<4);T("여유4+",x=>x.near>=4);T("짧음<10",x=>x.l<10);T("10-18",x=>x.l>=10&&x.l<18);T("18+",x=>x.l>=18);const z={};for(const x of a)if(x.alt&&x.alt[1])z[x.alt[1][0]]=(z[x.alt[1][0]]||0)+1;o.push("2순위 "+JSON.stringify(z));return o.join("\n")}