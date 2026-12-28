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
function perMatch(i){const [a,c]=PR2[i%4],k=i>>2,ST=mST(),mk=(s,col)=>({name:s,color:col,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75,flat:75});cmNew({seed:831000+k*53,rec:true,me:null,teams:[mk(a,"#fff"),mk(c,"#000")]});const m=CM,out=[];let r5=0;const HS=[];
 while(m.phase!=="end"){cmStep(1/60);if(m.phase!=="play"){r5=0;HS.length=0;continue}
  HS.push([m.ball.x,m.ball.y,m.ps.map(q=>[q.id,q.x,q.y,q.br.mode,q.goX,q.goY])]);if(HS.length>91)HS.shift();
  const C=m.ps.filter(q=>!q.gk&&!q.red&&cDist(q,m.ball)<120);if(C.length>=5){r5+=1/60;if(r5>.5&&r5-1/60<=.5&&HS.length>90){const w=m.ball.own,at=w?w.t:m.possTeam,D=C.filter(q=>q.t!==at),A=C.filter(q=>q.t===at),h=HS[0],by=cHyp(m.ball.x-h[0],m.ball.y-h[1])/40;
    out.push({na:A.length,nd:D.length,by,u:cU(at??0,m.ball.x),z:D.filter(q=>q.br.mode==="zone").map(q=>{const p0=h[2].find(x=>x[0]===q.id),near=Math.min(...m.ps.filter(o=>o.t===at&&!o.gk&&!o.red&&o!==w).map(o=>cDist(o,q)))/40;return {d0:p0?cHyp(p0[1]-h[0],p0[2]-h[1])/40:9,mv:p0?cHyp(q.x-p0[1],q.y-p0[2])/40:0,gd:q.goX!=null?cHyp(q.goX-m.ball.x,q.goY-m.ball.y)/40:-1,near,rest:cmRest(q.t).has(q)?1:0,lead:p0?p0[3]:""}})})}}else r5=0}
 return out}
function reduce(R){const a=[].concat(...R),z=[].concat(...a.map(x=>x.z)),n=a.length,pc=(b,f)=>(b.filter(f).length/b.length*100).toFixed(0)+"%",md=(b,k)=>{const v=b.map(x=>x[k]).sort((x,y)=>x-y);return v.length?v[v.length>>1].toFixed(1):"-"};const c={};for(const x of a){const k=x.na+"대"+x.nd;c[k]=(c[k]||0)+1}const l={};for(const x of z)l[x.lead]=(l[x.lead]||0)+1;
 return "뭉침 "+n+" 구성(공격대수비) "+JSON.stringify(c)+"\n공이 1.5초간 움직인 거리 중앙 "+md(a,"by")+"m · 공이 온 경우(4m+) "+pc(a,x=>x.by>4)+" · 상대 1/3 "+pc(a,x=>x.u>.667)+"\n지역수비 "+z.length+": 1.5초 전 공까지 "+md(z,"d0")+"m, 자기가 움직인 "+md(z,"mv")+"m, 목표-공 거리 "+md(z,"gd")+"m (3m 안 "+pc(z,x=>x.gd>=0&&x.gd<3)+"), 가까운 다른 공격수 "+md(z,"near")+"m (2.5m 안 "+pc(z,x=>x.near<2.5)+") 1.5초 전 모드 "+JSON.stringify(l)}