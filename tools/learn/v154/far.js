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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:691000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const S=[];let L=0,c=null;
 while(CM.phase!=="end"){const pz=CM.ball.z;cmStep(1/60);const M=CM,B=M.ball;
  if(c){const el=M.clock-c.t,K=c.K;c.tr.push([B.x,B.y,B.z,K.x,K.y,K.kst]);if(!c.res){if((K.x-B.x)*c.sg<0&&c.kc==null){c.kc=1;c.kz=+(B.z/40).toFixed(1);c.kdy=+((B.y-K.y)/40).toFixed(1);c.kT=+el.toFixed(2);c.kgx=+(cHyp(K.x-c.gx,0)/40).toFixed(1)}}}
  for(;L<M.log.length;L++){const e=M.log[L];
   if(c&&!c.res){if(e.type==="goal")c.res="goal";else if(e.type==="block"||e.type==="deflect")c.res="block";else if(e.type==="post")c.res="post";else if(e.type==="restart")c.res="out:"+e.rs;else if(e.type==="recov"||e.type==="kick"){const q=M.ps.find(q=>q.id===e.p);c.res=(q&&q.gk?"gk ":"")+e.type}}
   if(e.type==="kick"&&e.k==="s"){const p=M.ps.find(q=>q.id===e.p);if(!p)continue;const gx=cGX(p.t),d=cHyp(p.x-gx,p.y-CFD.GC)/40;if(d<14)continue;const K=M.teams[1-p.t].gk;c={t:M.clock,K,gx,sg:cSg(p.t),d,pg:e.pg,nb:e.nb,chp:e.chip?e.chp:null,ko:+(Math.abs(K.x-gx)/40).toFixed(1),kst:K.kst,dbg:e,tr:[],res:null,ha:e.ha,v:cHyp(B.vx,B.vy)/40,i};S.push(c)}}
  if(c&&!c.res&&B.held){c.res="gk held"}if(c&&!c.res&&M.clock-c.t>4)c.res="none";
  if(c&&c.res){const l=c.tr[c.tr.length-1]||[];c.end=[+(Math.abs(l[0]-c.gx)/40).toFixed(1),+((l[1]-CFD.GC)/40).toFixed(1),+((l[2])/40).toFixed(1)];delete c.tr;delete c.K;delete c.dbg;c=null}}
 S.forEach(s=>{delete s.tr;delete s.K;delete s.dbg});return S}
function reduce(R){const A=[].concat(...R),n=R.length,o=[];const f=(l,q)=>{const r={};q.forEach(s=>r[s.res]=(r[s.res]||0)+1);const g=q.filter(s=>s.res==="goal").length,m=k=>q.reduce((a,s)=>a+k(s),0)/q.length;o.push(`${l}: ${q.length} (${(q.length/n).toFixed(2)}/경기) pg ${(m(s=>s.pg??0)*100).toFixed(1)} pg*nb ${(m(s=>(s.pg??0)*(s.nb??1))*100).toFixed(1)} 실제 ${(g/q.length*100).toFixed(1)} ${JSON.stringify(r)}`)};
 for(const [a,b] of [[14,18],[18,22],[22,26],[26,40]])for(const [k0,k1] of [[-1,2],[2,4],[4,30]]){const q=A.filter(s=>s.d>=a&&s.d<b&&s.ko>=k0&&s.ko<k1);if(q.length)f(`${a}~${b}m 키퍼나옴 ${k0}~${k1}`,q)}
 A.filter(s=>s.d>=22).slice(0,30).forEach(s=>o.push(JSON.stringify(s)));return o.join("\n")}
