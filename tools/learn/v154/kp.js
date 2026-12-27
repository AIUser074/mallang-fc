/* identical ball, set keeper: engine keeper vs the shooter's keeper. No other men near. */
function perMatch(i){const ds=[640,720,880,1040,1200],O=[];cmNew({seed:9100+i,rec:false,me:null,teams:[{name:"a",color:"#fff",phil:"pulse",shape:CSHAPES["2-2-2"],lv:75,flat:75},{name:"b",color:"#000",phil:"pulse",shape:CSHAPES["2-2-2"],lv:75,flat:75}]});for(let s=0;s<120;s++)cmStep(1/60);
 for(let n=0;n<60;n++){const M=CM,B=M.ball,d=ds[n%5],gx=cGX(0),K=M.teams[1].gk,sg=cSg(0);const p=M.ps.find(q=>q.t===0&&!q.gk);if(M.phase!=="play"){M.phase="play";M.rs=null}
  for(const q of M.ps)if(q!==p&&!q.gk){q.x=gx-sg*(1500+q.id*10);q.y=CFD.Y0+20+q.id*8;q.vx=q.vy=0}
  p.x=gx-sg*d;p.y=CFD.GC+(M_r()-.5)*300;p.vx=p.vy=0;p.dir={x:sg,y:0};B.x=p.x+sg*14;B.y=p.y;B.z=0;B.vz=0;B.held=null;B.own=p;B.curl=0;B.vx=B.vy=0;
  K.kst=0;K.ksv=0;K.x=gx-sg*32;K.y=CFD.GC+(p.y-CFD.GC)*.12;K.vx=K.vy=0;K.mv=0;K.leave=null;K.kuntil=0;
  for(const q of M.ps){q.imm=0;q.s=q.s==="down"||q.s==="tumble"?"run":q.s}M.open=null;
  const ay=CFD.GC+(M_r()-.5)*(CFD.GH-30),v=1000+M_r()*300,h=5+M_r()*65,L=cHyp(gx-B.x,ay-B.y),qq=1-L*.223/v,T=-Math.log(qq)/.223,vz=(h+CM_GV/2*T*T)/T,a=Math.atan2(ay-B.y,gx-B.x);
  const hm=gx+cSg(1)*30,r=cmShotSim(B.x,B.y,a,v,vz,K.x,gx,0,null,null);let ms=0;for(let k=0;k<20;k++)if(cmFKKeepSaves(K,K.y,r,false,M_r(),M_r()))ms++;ms/=20;
  const ky=K.y;cmRelease(p,Math.cos(a)*v,Math.sin(a)*v,vz,"s");const sc=M.score[0];let res=null,dy0=null,dive=null,t0=M.clock,trk=[],zz=0,sy=null;
  for(let s=0;s<200&&!res;s++){cmStep(1/60);if(K.kst===1&&dive==null){dive=M.clock-t0;sy=Math.abs(K.y-ky)}if(M.score[0]>sc)res="goal";else if(B.held||B.last===K)res="save";else if(M.phase!=="play")res="other"}
  O.push({d:d/40,need:Math.abs(r.K.y-ky)/40,z:r.K.z/40,T:r.K.T,ms,s:res==="save"?1:0,g:res==="goal"?1:0,o:res==="other"||!res?1:0,dive,sy:sy==null?null:sy/40});M.phase="play";M.rs=null;M.score[0]=sc;M.msg=null}return O}
function reduce(R){const A=[].concat(...R),o=[],f=(l,q)=>{if(!q.length)return;const m=k=>q.reduce((s,x)=>s+x[k],0)/q.length,dv=q.filter(x=>x.dive!=null);o.push(`${l} n${q.length} 계산키퍼 막음 ${(m("ms")*100).toFixed(0)} 실제 ${(m("s")*100).toFixed(0)} 골 ${(m("g")*100).toFixed(0)} 기타 ${(m("o")*100).toFixed(0)} | 다이빙 ${(dv.length/q.length*100).toFixed(0)}% 시점 ${(dv.reduce((s,x)=>s+x.dive,0)/dv.length).toFixed(2)} 그전 이동 ${(dv.reduce((s,x)=>s+x.sy,0)/dv.length).toFixed(2)}m 비행 ${m("T").toFixed(2)}`)};
 for(const d of [16,18,22,26,30])f(d+"m",A.filter(x=>x.d===d));for(const [a,b] of [[0,.8],[.8,1.4],[1.4,2],[2,3]])f(`22m+ 필요이동 ${a}~${b}m`,A.filter(x=>x.d>=22&&x.need>=a&&x.need<b));for(const [a,b] of [[0,.7],[.7,1.3],[1.3,2.2]])f(`22m+ 높이 ${a}~${b}`,A.filter(x=>x.d>=22&&x.z>=a&&x.z<b));return o.join("\n")}
