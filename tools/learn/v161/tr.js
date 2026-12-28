const LV_ST=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"];
function lvST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}


function perMatch(i){const ST=lvST(),mk=(s,c)=>({name:s,color:c,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75});cmNew({seed:1311,me:null,rec:true,teams:[mk("점유","#e8423f"),mk("중립","#3f7be8")]});const o=[];let nx=19,n=0;while(cmMT(CM)<27&&CM.phase!=="end"){cmStep(1/60);const m=CM;for(;n<m.log.length;n++){const e=m.log[n];if(m.clock>19&&["kick","skill","tackle","poke","combo","run"].includes(e.type))o.push("   "+cmMT(m).toFixed(2)+" "+e.type+" "+(e.k||e.kind||"")+" p"+e.p+(e.to!=null?"->"+e.to:"")+" "+(e.res||""))}
 if(cmMT(m)>=nx){nx+=.4;const B=m.ball,w=B.own;o.push(cmMT(m).toFixed(1)+" 공 "+(B.x/40).toFixed(0)+","+(B.y/40).toFixed(0)+" own "+(w?w.id+"("+w.t+")":"-")+" | "+m.ps.filter(q=>!q.gk&&!q.red&&cDist(q,B)<240).sort((a,b)=>a.t-b.t||cDist(a,B)-cDist(b,B)).map(q=>(q.t?"파":"빨")+q.id+q.pos+" "+(cDist(q,B)/40).toFixed(1)+"m "+(q===w?"★":q.br.run?"run":q.br.mode)+(cmRest(q.t).has(q)?"R":"")).join(" · "))}}return o}
function reduce(R){return R[0].join("\n")}