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
const PR2=[["점유","중립"],["점유","버스"],["중립","게겐프레스"],["롱볼","피보"]];
function perMatch(i){const [a,c]=PR2[i%4],k=i>>2,ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:731000+k*53,rec:true,me:null,teams:[mk(a,"#fff"),mk(c,"#000")]});const m=CM,o={};const T=new Map();
 while(m.phase!=="end"){cmStep(1/60);const w=m.phase==="play"?m.ball.own:null;for(const q of m.ps){const near=w&&!w.gk&&q!==w&&q.t===w.t&&!q.gk&&!q.red&&cDist(q,w)<120;if(!near){T.delete(q.id);continue}const s=(T.get(q.id)||0)+1/60;T.set(q.id,s);if(s<.6)continue;/* stuck */const md=q.br.run?"run":q.br.mode,gx=q.goX,gy=q.goY,gd=gx!=null?cHyp(gx-w.x,gy-w.y)/40:9,ux=(q.x-w.x),uy=(q.y-w.y),l=cHyp(ux,uy)||1,vr=((q.vx-w.vx)*ux+(q.vy-w.vy)*uy)/l/40;const k2=md+"|목표"+(gd<3?"<3":gd<5?"3-5":"5+")+"|"+(vr>1?"멀어짐":vr<-1?"다가감":"그대로")+"|공가진"+(cHyp(w.vx,w.vy)/40>3?"달림":"느림");o[k2]=(o[k2]||0)+1/60}}
 return o}
function reduce(R){const w={};let t=0;for(const r of R)for(const k in r){w[k]=(w[k]||0)+r[k]/R.length;t+=r[k]/R.length}return "0.6초+ 합 "+t.toFixed(1)+"초\n"+Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>k+" "+v.toFixed(2)).join("\n")}