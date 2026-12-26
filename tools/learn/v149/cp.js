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


/* 65 v 70: neutral+cpress0, bus, counter against the eight styles */
function perMatch(i){const ST=mST(),who=["중립0","버스","카운터"][i%3],j=Math.floor(i/3),o=MS[j%8],sw=(j>>3)%2,b=who==="중립0"?{shape:ST["중립"].shape,tac:Object.assign({},ST["중립"].tac,{cpress:0})}:ST[who],A={name:"L",color:"#fff",phil:"pulse",tac:b.tac,shape:CSHAPES[b.shape],pi:b.pi,lv:65,flat:65},B={name:"S",color:"#000",phil:"pulse",tac:ST[o].tac,shape:CSHAPES[ST[o].shape],pi:ST[o].pi,lv:70,flat:70};
 const m=cmNew({seed:121000+j*17,rec:true,me:null,teams:sw?[B,A]:[A,B]});let n=0;while(m.phase!=="end"&&n++<40000)cmStep(1/60);const h=sw?1:0;return{who,gf:m.score[h],ga:m.score[1-h]}}
function reduce(R){return["중립0","버스","카운터","전부"].map(w=>{const x=R.filter(r=>w==="전부"||r.who===w),n=x.length,d=x.map(r=>r.gf-r.ga),m=d.reduce((a,b)=>a+b,0)/n,s=Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/n/n);return `${w} 승점 ${(x.reduce((a,r)=>a+(r.gf>r.ga?3:r.gf===r.ga?1:0),0)/n).toFixed(2)} 득 ${(x.reduce((a,r)=>a+r.gf,0)/n).toFixed(2)} 실 ${(x.reduce((a,r)=>a+r.ga,0)/n).toFixed(2)} 득실 ${m.toFixed(2)}±${s.toFixed(2)}`}).join("\n")}
