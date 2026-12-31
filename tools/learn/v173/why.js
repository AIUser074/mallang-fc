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



/* 공을 압박하는 동안 앞쪽에 비어 있는 상대(4m 안 수비 없음): 왜 아무도 안 붙나 — 제일 가까운 수비의 모드·거리·이미 맡은 상대 */
function perMatch(i){const ST=mST(),h=i%2,me={name:"X",color:"#fff",phil:"pulse",tac:Object.assign({},ST["중립"].tac,{press:2}),shape:CSHAPES["2-2-2"],lv:75,flat:75},op={name:"중립",color:"#000",phil:"pulse",tac:ST["중립"].tac,shape:CSHAPES["2-2-2"],lv:75,flat:75};
 cmNew({seed:5120007+i*37,rec:true,me:null,teams:h?[op,me]:[me,op]});const c={};let n=0,fr=0,pn=0;const add=k=>c[k]=(c[k]||0)+1;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,o=M.ball.own;if(M.phase!=="play"||!o||o.t===h||o.gk||cU(o.t,o.x)>.4||Math.round(M.clock*60)%6)continue;const D=M.ps.filter(q=>q.t===h&&!q.gk&&!q.red),b=cU(h,o.x);n++;const pr=D.some(q=>cDist(q,o)<150&&/^(press|contain|trap|double)/.test(q.br.mode||""));if(pr)pn++;
  for(const q of M.ps){if(q.t===h||q.gk||q.red||q===o||cU(h,q.x)>=b-.05||D.some(w=>cDist(w,q)<160))continue;fr++;if(!pr){add("공에 아무도 안 붙음");continue}
   const s=D.slice().sort((x,y)=>cDist(x,q)-cDist(y,q)),w=s[0],z=(M.zc||{})[q.id],cl=z&&z.p.t===h&&M.clock-z.t<.12?z.p:null,deep=D.some(d=>d!==w&&cU(h,d.x)<cU(h,q.x)-.02);const other=Object.keys(M.zc||{}).find(k=>{const y=M.zc[k];return +k!==q.id&&y.p===w&&M.clock-y.t<.12});
   add((cl?"맡은 사람 있음("+cl.br.mode+", "+(cDist(cl,q)/40>8?"8m+":cDist(cl,q)/40>6?"6~8m":"4~6m")+")":!deep?"뒤에 남는 수비 없음":w.br.mode!=="zone"?"가까운 수비가 "+w.br.mode:other?"가까운 수비가 다른 상대 맡음":cDist(w,q)>560?"14m+ 멀다":"그 외"))}}
 return{c,n,fr,pn}}
function reduce(R){const c={};let n=0,f=0,p=0;for(const r of R){n+=r.n;f+=r.fr;p+=r.pn;for(const k in r.c)c[k]=(c[k]||0)+r.c[k]}return `비어 있는 상대 ${(f/n).toFixed(2)}명 · 공 압박 중 ${(p/n*100).toFixed(0)}%\n`+Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>`  ${(v/f*100).toFixed(0)}% ${k}`).join("\n")}
