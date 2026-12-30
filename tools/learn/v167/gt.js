const LV_ST=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"];
function lvST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}


/* 영상과 같은 경기에서 골마다 6초 전부터: 공·가진 선수, 골문 쪽 수비들(골문 거리 순)의 자리·모드·속도 */
function perMatch(i){const ST=lvST(),mk=(s,c)=>({name:s,color:c,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75});cmNew({seed:1661,me:null,rec:true,teams:[mk("중립","#e8423f"),mk("게겐프레스","#3f7be8")]});const H=[],o=[];let nx=0,g=0,n=0;while(CM.phase!=="end"){cmStep(1/60);const M=CM,B=M.ball;for(;n<M.log.length;n++){const e=M.log[n];if(["kick","skill","tackle","poke","shot","combo","save"].includes(e.type))H.push([M.clock,"     · "+e.type+" "+(e.k||e.kind||"")+" p"+e.p+(e.to!=null?"->"+e.to:"")+" "+(e.res||"")])}
 if(M.clock>=nx&&M.phase==="play"){nx=M.clock+.3;const w=B.own,L=[0,1].map(t=>{const G={x:cGX(1-t),y:CFD.GC};return (t?"파":"빨")+": "+M.ps.filter(q=>q.t===t&&!q.gk&&!q.red).sort((a,b)=>cDist(a,G)-cDist(b,G)).slice(0,4).map(q=>q.id+q.pos+"("+(q.x/40).toFixed(0)+","+(q.y/40).toFixed(0)+") "+q.br.mode+" v"+(cHyp(q.vx,q.vy)/40).toFixed(1)+(q.s!=="ok"?"!"+q.s:"")+" 공"+(cDist(q,B)/40).toFixed(1)).join(" | ")});H.push([M.clock,cmMT(M).toFixed(1)+" 공("+(B.x/40).toFixed(1)+","+(B.y/40).toFixed(1)+") "+(w?"p"+w.id+(w.t?"파":"빨"):"-"),L])}
 const s=M.score[0]+M.score[1];if(s>g){g=s;const t=M.score[1]>(perMatch.s1||0)?1:0;perMatch.s1=M.score[1];o.push("=== 골 "+M.score.join(":")+" "+cmMT(M).toFixed(1)+"초 ("+(t?"파랑":"빨강")+" 득점)");for(const h of H)if(h[0]>M.clock-5.5)o.push(h[1]+(h[2]?"  "+h[2][1-t]:""))}}return o}
function reduce(R){return R[0].join("\n")}
