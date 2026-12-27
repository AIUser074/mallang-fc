function perMatch(i){const mk=c=>({name:c,color:c,phil:"pulse",tac:Object.assign({},CTAC_DEF),shape:CSHAPES["2-2-2"],lv:75,flat:75});cmNew({seed:55000+i*41,rec:true,me:null,teams:[mk("#fff"),mk("#000")]});const o={n:0,g:0,w:0};for(let k=0;k<600;k++)cmStep(1/60);
 for(let j=0;j<20;j++){const M=CM,t=j%2,gx=cGX(t);M.phase="play";M.score=[0,0];const c0=M.clock;cmRestart("pk",t,gx-cSg(t)*200,CFD.GC,null);let r=0,ks=0;for(let k=0;k<720;k++){cmStep(1/60);if(!ks&&M.phase==="play"){ks=k}if(M.phase==="goal"){r=M.goalTeam===t?1:0;break}if(ks&&k>ks+90)break}o.n++;o.g+=r}
 return o}
function reduce(R){const n=R.reduce((a,r)=>a+r.n,0),g=R.reduce((a,r)=>a+r.g,0);return `PK ${n}번 ${(g/n*100).toFixed(1)}%`}
