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


function perMatch(i){const ST=mST(),mk=(k,c)=>({name:k,color:c,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv:75,flat:75}),PP=MP[i%28];cmNew({seed:791000+i*41,rec:true,me:null,teams:[mk(PP[0],"#fff"),mk(PP[1],"#000")]});
 const o={h4:Array(13).fill(0),h6:Array(13).fill(0),n:0,m:{},ev:[],loose:0,lc:0,own:0,oc:0,def:{},u:{}};let nx=0,pl=0,ev=null,k0=0;
 while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;if(M.phase!=="play"){pl=M.clock+2;if(ev){o.ev.push(ev);ev=null}continue}if(M.clock<pl||M.clock<nx)continue;nx=M.clock+.1;if(M.kick&&B.z>60)continue;
  const F=M.ps.filter(p=>!p.gk&&!p.red),d=F.map(p=>cHyp(p.x-B.x,p.y-B.y)),n4=d.filter(x=>x<160).length,n6=d.filter(x=>x<240).length;o.n++;o.h4[n4]++;o.h6[n6]++;const ow=B.own;if(ow)o.own++;else o.loose++;
  if(n4>=6){if(ow)o.oc++;else o.lc++;const t=ow?ow.t:B.lastT;F.forEach((p,j)=>{if(d[j]<160&&p!==ow){const k=(ow?(p.t===t?"공격":"수비"):(p.t===t?"흘린팀":"상대"))+" "+(p.br&&p.br.mode||"-");o.m[(ow?"소유중 ":"빈공 ")+k]=(o.m[(ow?"소유중 ":"빈공 ")+k]||0)+1}});
   if(!ev)ev={t:+M.clock.toFixed(1),t1:0,mx:0,a:0,b:0,ow:0,n:0,u:+cU(ow?ow.t:0,B.x).toFixed(2),y:+(Math.abs(B.y-CFD.GC)/CFD.HH).toFixed(2),k:M.kick&&M.kick.kind,T:PP.join("/")};ev.t1=M.clock;ev.mx=Math.max(ev.mx,n4);ev.n++;if(ow)ev.ow++}
  else if(ev&&M.clock-ev.t1>.3){o.ev.push(ev);ev=null}}
 return o}
function reduce(R){const n=R.length,s=k=>R.reduce((a,r)=>a+r[k],0),L=[],N=s("n"),h=k=>Array.from({length:12},(_,j)=>(R.reduce((a,r)=>a+r[k][j],0)/N*100).toFixed(1)).join(" ");L.push("공 4m 안 인원 분포% (0~11): "+h("h4"));L.push("공 6m 안: "+h("h6"));L.push(`6명+ 비율: 소유 중 ${(s("oc")/s("own")*100).toFixed(1)}% · 빈 공 ${(s("lc")/s("loose")*100).toFixed(1)}% (빈 공이 전체의 ${(s("loose")/N*100).toFixed(0)}%)`);
 const E=[].concat(...R.map(r=>r.ev)),dur=e=>e.t1-e.t;L.push(`몰림(4m 6명+) ${(E.length/n).toFixed(1)}/경기, 0.5초+ ${(E.filter(e=>dur(e)>=.5).length/n).toFixed(1)}, 1초+ ${(E.filter(e=>dur(e)>=1).length/n).toFixed(1)}, 2초+ ${(E.filter(e=>dur(e)>=2).length/n).toFixed(2)}, 7명+ ${(E.filter(e=>e.mx>=7).length/n).toFixed(1)}, 8명+ ${(E.filter(e=>e.mx>=8).length/n).toFixed(1)}`);
 const m={};R.forEach(r=>{for(const k in r.m)m[k]=(m[k]||0)+r.m[k]});const cc=s("oc")+s("lc");L.push(...Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,24).map(([k,v])=>`  ${k}: ${(v/cc).toFixed(2)}명`));
 const T={};E.filter(e=>dur(e)>=.5).forEach(e=>e.T.split("/").forEach(k=>T[k]=(T[k]||0)+1));L.push("전술별 0.5초+: "+Object.entries(T).map(([k,v])=>k+" "+(v/(n/4)).toFixed(1)).join(" · "));const y={};E.filter(e=>dur(e)>=.5).forEach(e=>{const k=(e.u<.33?"진영1/3":e.u<.67?"중원":"공격1/3")+(e.y>.6?" 측면":" 중앙");y[k]=(y[k]||0)+1});L.push(JSON.stringify(y));return L.join("\n")}
