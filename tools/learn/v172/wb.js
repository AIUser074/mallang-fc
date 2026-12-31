function mST(){const N1={tempo:1,pas:1,chan:1,runs:1,cross:1,shoot:1,press:1,line:1,width:1,mark:0,trans:1,combo:1,screen:0,dbl:1};return{
  "점유":{shape:"제로톱 2-1-3",tac:Object.assign({},CPHIL.carousel,{thru:1,shoot:1})},"게겐프레스":{shape:"2-1-2-1",tac:Object.assign({},CPHIL.pulse)},
  "카운터":{shape:"3-2-1",tac:Object.assign({},CPHIL.counter)},"피보":{shape:"다이아 2-1-1-2",tac:Object.assign({},CPHIL.pivo)},
  "롱볼":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:2,chan:2,runs:2,cross:2,shoot:1,press:1,line:1,width:2,mark:0,trans:2,combo:0,screen:0,dbl:1,rest:2,setp:2,pivot:1,cpress:1,compact:1})},
  "중립":{shape:"2-2-2",tac:Object.assign({},CTAC_DEF,N1)},"대인HP":{shape:"2-1-2-1",tac:Object.assign({},CTAC_DEF,{tempo:2,pas:1,chan:1,runs:1,cross:1,shoot:1,press:2,line:2,width:1,mark:2,trans:2,combo:1,screen:0,dbl:0,cpress:2,rest:1,compact:1,foul:1})},
  "버스":{shape:"3-2-1",pi:[{},{},{},{},{},{tb:1}],tac:Object.assign({},CTAC_DEF,{tempo:1,pas:2,chan:1,runs:1,cross:1,shoot:1,press:0,line:0,width:1,mark:1,trans:2,combo:0,screen:0,dbl:2,rest:2,cpress:0,compact:0,foul:1,state:1,setp:2})}}}


const WS=["버스","카운터","중립"],SN=128,ALL=["점유","게겐프레스","카운터","피보","롱볼","버스","중립","대인HP"];
function perMatch(idx){const w="버스",i=idx,ST=mST(),s=ALL[i%8],weakHome=i%2===0;
 const mk=(k,col,lv)=>({name:k,color:col,phil:"pulse",tac:ST[k].tac,shape:CSHAPES[ST[k].shape],pi:ST[k].pi,lv,flat:lv});
 cmNew({seed:71003+i*41,rec:true,me:null,teams:weakHome?[mk(w,"#fff",65),mk(s,"#000",70)]:[mk(s,"#000",70),mk(w,"#fff",65)]});while(CM.phase!=="end")cmStep(1/60);
 const wt=weakHome?0:1,st=1-wt;let z=0,zg=0,sh=0;for(const e of CM.log)if(e.type==="kick"&&e.k==="s"&&!e.rs&&e.tm===st){sh++;const d=Math.hypot(cGX(st)-e.x,CFD.GC-e.y)/40;if(d>=16&&d<22){z++;if(e.res==="goal")zg++}}
 return {w,gw:CM.score[wt],gs:CM.score[st],sh,z,zg}}
function reduce(R){const G={};for(const r of R){const g=G[r.w]=G[r.w]||{n:0,p:0,gw:0,gs:0,sh:0,z:0,zg:0};g.n++;g.gw+=r.gw;g.gs+=r.gs;g.sh+=r.sh;g.z+=r.z;g.zg+=r.zg;g.p+=r.gw>r.gs?3:r.gw===r.gs?1:0}
 for(const k of ["버스"]){const g=G[k];console.log(k.padEnd(4),"승점",(g.p/g.n).toFixed(2),"득",(g.gw/g.n).toFixed(2),"실",(g.gs/g.n).toFixed(2),"허용슛",(g.sh/g.n).toFixed(1),"16~22m 허용",(g.z/g.n).toFixed(1),"골",(g.zg/g.n).toFixed(2))}return ""}
