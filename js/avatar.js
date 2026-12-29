"use strict";
/* ================= 선수 외형: 얼굴·헤어·체형·유니폼·축구화 (대기실 캐릭터 대체) ================= */
const AV_SKIN=["#f6d7bf","#ecc19c","#d9a47a","#b97f56","#8d5a3a","#5e3a26"];
const AV_HAIRC=["#16110e","#3b2a1d","#6b4a2e","#a8743f","#d9b26a","#8a8a8a"];
const AV_BOOT=["#141418","#f4f4f6","#ff4d3d","#2f7dff","#ffd23f","#3fd16a","#ff6fc8","#ff8a1f"];
/* hair: 0 buzz, 1 short, 2 side part, 3 curly, 4 long tied, 5 bald, 6 top knot, 7 fringe */
const AV_HAIR_N=["버즈컷","짧은 머리","가르마","곱슬","장발 묶음","민머리","상투","앞머리"];
const AV_BEARD_N=["없음","수염 자국","턱수염"];
const AV_BUILD_N=["마른","보통","단단한"];
function avGen(r){const s=Math.floor(r()*6),hs=Math.floor(r()*8);return{v:2,skin:s,hair:hs===5&&r()<.5?1:hs,hairC:s>=4?(r()<.85?0:1):Math.floor(r()*(r()<.7?3:6)),beard:r()<.62?0:r()<.6?1:2,build:Math.floor(r()*3),ht:+(0.95+r()*.1).toFixed(3),boot:Math.floor(r()*AV_BOOT.length)}}
/* old lobby looks (hat/eye) become a stable random footballer */
function avNorm(look,seed){if(look&&look.v===2)return look;let h=(seed|0)||7;const src=JSON.stringify(look||{});for(const ch of src)h=(h*31+ch.charCodeAt(0))|0;let x=h>>>0||1;const r=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296};return avGen(r)}
function avLum(hex){const n=parseInt(hex.slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255}
function avShade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return"#"+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}
/* a kit from a club colour: shirt, shorts, socks, number */
function avKit(col,gk){const L=avLum(col);return{shirt:col,dark:avShade(col,-.28),shorts:gk?avShade(col,-.45):L>.72?"#20222b":L<.25?"#f2f2f5":"#f2f2f5",socks:col,num:L>.6?"#15161c":"#ffffff",gk:!!gk}}
const AV_INK="#121218";
/* the figure, upright and turned three-quarters toward f (+1 right), feet at (x,y). Units: the old 52-tall character box (PH).
   st: {mv (0..1 run), phase, tumble, num} */
function avDraw(g,x,y,f,look,kit,st){look=look&&look.v===2?look:avNorm(look,1);const H=48*(look.ht||1),bw=[.88,1,1.12][look.build??1],sk=AV_SKIN[look.skin||0];
  const mv=st.mv||0,ph=st.phase||0,sw=Math.sin(ph)*mv,bob=Math.abs(Math.sin(ph))*mv*1.2;
  g.save();g.translate(x,y);if(st.tumble){g.rotate(f*1.4);g.translate(0,-4)}g.lineJoin="round";g.lineCap="round";
  const hipY=-H*.36-bob,shY=-H*.64-bob,headY=-H*.8-bob,headR=H*.14,tw=8.6*bw,boot=AV_BOOT[look.boot||0];
  /* legs: the stride shows as one foot forward (toward f) and lifted */
  const leg=(side,a)=>{const hx=side*3.3*bw,fx=side*3+f*a*4.5,fy=-Math.max(0,a)*mv*3.5;g.strokeStyle=AV_INK;g.lineWidth=7.2;g.beginPath();g.moveTo(hx,hipY+2);g.lineTo(fx,fy-2.4);g.stroke();
    g.strokeStyle=sk;g.lineWidth=4.8;g.beginPath();g.moveTo(hx,hipY+3);g.lineTo((hx+fx)/2,(hipY+fy)/2);g.stroke();
    g.strokeStyle=kit.socks;g.lineWidth=5;g.beginPath();g.moveTo(hx+(fx-hx)*.55,hipY+(fy-hipY)*.55);g.lineTo(fx,fy-2.6);g.stroke();
    g.fillStyle=boot;g.strokeStyle=AV_INK;g.lineWidth=1.4;g.beginPath();g.ellipse(fx+f*1.6,fy-1.4,4.2,2.4,0,0,7);g.fill();g.stroke()};
  leg(-f,-sw);leg(f,sw);
  /* shorts */
  g.fillStyle=kit.shorts;g.strokeStyle=AV_INK;g.lineWidth=1.6;g.beginPath();g.moveTo(-tw*.86,hipY-2);g.lineTo(tw*.86,hipY-2);g.lineTo(tw*.9,hipY+5);g.quadraticCurveTo(tw*.45,hipY+6.5,0,hipY+4);g.quadraticCurveTo(-tw*.45,hipY+6.5,-tw*.9,hipY+5);g.closePath();g.fill();g.stroke();
  /* arms swing against the legs */
  const arm=(side,a)=>{const sx=side*tw*.92,hx=side*(tw+1.2)+f*a*2.6,hy=hipY+1-Math.abs(a)*1.2;g.strokeStyle=AV_INK;g.lineWidth=6.2;g.beginPath();g.moveTo(sx,shY+2.2);g.lineTo(hx,hy);g.stroke();
    g.strokeStyle=sk;g.lineWidth=3.9;g.beginPath();g.moveTo((sx+hx)/2,(shY+hy)/2+1);g.lineTo(hx,hy);g.stroke();
    g.strokeStyle=side===f?kit.shirt:kit.dark;g.lineWidth=4.4;g.beginPath();g.moveTo(sx,shY+2.2);g.lineTo(sx+(hx-sx)*.42,shY+(hy-shY)*.42);g.stroke();
    if(kit.gk){g.fillStyle="#f4f4f6";g.strokeStyle=AV_INK;g.lineWidth=1.2;g.beginPath();g.arc(hx,hy+.5,2.6,0,7);g.fill();g.stroke()}};
  arm(-f,sw);
  /* shirt */
  g.fillStyle=kit.shirt;g.strokeStyle=AV_INK;g.lineWidth=1.7;g.beginPath();g.moveTo(-tw,shY+2);g.quadraticCurveTo(-tw,shY-.5,-tw*.55,shY-1);g.lineTo(tw*.55,shY-1);g.quadraticCurveTo(tw,shY-.5,tw,shY+2);g.lineTo(tw*.86,hipY-1);g.lineTo(-tw*.86,hipY-1);g.closePath();g.fill();g.stroke();
  g.save();g.clip();g.fillStyle=kit.dark;g.globalAlpha=.5;g.fillRect(-f*tw*1.1,shY-2,f*tw*.55,hipY-shY+3);g.restore();g.globalAlpha=1;
  g.fillStyle=kit.dark;g.beginPath();g.moveTo(-2.6+f*.8,shY-1);g.lineTo(f*.8,shY+2.6);g.lineTo(2.6+f*.8,shY-1);g.closePath();g.fill();
  if(st.num!=null){g.fillStyle=kit.num;g.font="700 8px 'Oswald','Noto Sans KR',sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(String(st.num),f*1.2,(shY+hipY)/2+1)}
  arm(f,-sw);
  /* neck + head (the portrait's head, small, turned toward f) */
  g.fillStyle=avShade(sk,-.1);g.fillRect(-2,shY-3.2,4,3);
  g.save();g.translate(f*.6,headY);const k=headR/22;g.scale(k,k);g.translate(0,18);avHead(g,look,f*.32,4.2);g.restore();
  g.restore()}
function avHead(g,look,turn,lw){const sk=AV_SKIN[look.skin||0],hc=AV_HAIRC[look.hairC||0],tx=turn*9;g.strokeStyle=AV_INK;g.lineWidth=lw;
  /* ears */
  g.fillStyle=sk;for(const s2 of [-1,1]){g.beginPath();g.ellipse(s2*21-tx*.35,-14,4.5,7,0,0,7);g.fill();g.stroke()}
  /* head */
  g.beginPath();g.moveTo(-20,-24);g.quadraticCurveTo(-21,4,0,9);g.quadraticCurveTo(21,4,20,-24);g.quadraticCurveTo(19,-44,0,-45);g.quadraticCurveTo(-19,-44,-20,-24);g.closePath();g.fill();g.stroke();
  /* beard */
  if(look.beard){g.fillStyle=hc;g.globalAlpha=look.beard===1?.28:.85;g.beginPath();g.moveTo(-19,-12);g.quadraticCurveTo(-18,7,0,9);g.quadraticCurveTo(18,7,19,-12);g.quadraticCurveTo(14,0,8+tx,-3);g.quadraticCurveTo(tx,-6,-8+tx,-3);g.quadraticCurveTo(-14,0,-19,-12);g.closePath();g.fill();g.globalAlpha=1}
  /* face */
  g.fillStyle=AV_INK;for(const s2 of [-1,1]){g.beginPath();g.ellipse(s2*8+tx,-18,2.4+lw*.25,2.9+lw*.25,0,0,7);g.fill()}
  g.strokeStyle=avShade(hc,.1);g.lineWidth=Math.max(2.4,lw*.8);for(const s2 of [-1,1]){g.beginPath();g.moveTo(s2*4+tx,-25);g.lineTo(s2*12+tx,-26);g.stroke()}
  if(lw<3){g.strokeStyle=avShade(sk,-.35);g.lineWidth=1.8;g.beginPath();g.moveTo(tx,-14);g.lineTo(tx-1.5,-7);g.lineTo(tx+1.5,-6.5);g.stroke();
    g.strokeStyle=avShade(sk,-.45);g.lineWidth=2;g.beginPath();g.moveTo(tx-5,1);g.quadraticCurveTo(tx,2.6,tx+5,1);g.stroke()}
  g.lineWidth=lw;avPHair(g,look.hair||0,hc,lw)}
/* head-and-shoulders, front-on, for cards and lists. cx,cy = centre of the frame, s = frame size */
/* the portrait is the in-game player himself, close up: the same head and shirt the match draws, so the face you pick is the face you see on the pitch */
function avPortrait(g,cx,cy,s,look,kit,num){look=look&&look.v===2?look:avNorm(look,1);const H=AJ_H*(look.ht||1),k=s/(H*1.25);
  g.save();g.translate(cx,cy);g.scale(k,k);g.translate(0,H*.62);avJelly(g,0,0,1,look,kit,{mv:0,num});g.restore()}
function avPortraitOld(g,cx,cy,s,look,kit){look=look&&look.v===2?look:avNorm(look,1);const k=s/100,sk=AV_SKIN[look.skin||0],hc=AV_HAIRC[look.hairC||0],bw=[.9,1,1.1][look.build??1];
  g.save();g.translate(cx,cy);g.scale(k,k);g.lineJoin="round";g.lineCap="round";
  /* shoulders + shirt */
  g.fillStyle=kit.shirt;g.strokeStyle=AV_INK;g.lineWidth=2.4;g.beginPath();g.moveTo(-40*bw,50);g.quadraticCurveTo(-38*bw,22,-14,16);g.lineTo(14,16);g.quadraticCurveTo(38*bw,22,40*bw,50);g.closePath();g.fill();g.stroke();
  g.fillStyle=kit.dark;g.beginPath();g.moveTo(-9,16);g.lineTo(0,27);g.lineTo(9,16);g.closePath();g.fill();
  /* neck */
  g.fillStyle=avShade(sk,-.1);g.beginPath();g.rect(-8,4,16,15);g.fill();g.strokeStyle=AV_INK;g.lineWidth=2;g.beginPath();g.moveTo(-8,4);g.lineTo(-8,17);g.moveTo(8,4);g.lineTo(8,17);g.stroke();
  avHead(g,look,0,2.2);
  g.restore()}
function avPHair(g,s,hc,lw){g.fillStyle=hc;g.strokeStyle=AV_INK;g.lineWidth=lw||2;
  const top=(h,sideY)=>{g.beginPath();g.moveTo(-21,sideY);g.quadraticCurveTo(-23,-46-h,0,-48-h);g.quadraticCurveTo(23,-46-h,21,sideY);g.quadraticCurveTo(14,-36,0,-37);g.quadraticCurveTo(-14,-36,-21,sideY);g.closePath();g.fill();g.stroke()};
  if(s===5)return;
  if(s===0){g.globalAlpha=.7;top(0,-24);g.globalAlpha=1;return}
  if(s===1){top(3,-22);return}
  if(s===2){top(5,-20);g.beginPath();g.moveTo(-6,-47);g.quadraticCurveTo(14,-46,21,-28);g.quadraticCurveTo(10,-38,-4,-38);g.closePath();g.fill();g.stroke();return}
  if(s===3){for(const [x,y,r] of [[-16,-34,9],[-6,-44,10],[7,-44,10],[17,-34,9],[-20,-22,7],[20,-22,7],[0,-38,10]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}g.beginPath();g.arc(0,-38,11,0,7);g.fill();return}
  if(s===4){top(4,-20);g.beginPath();g.ellipse(0,-50,7,5,0,0,7);g.fill();g.stroke();return}
  if(s===6){top(2,-22);g.beginPath();g.arc(0,-53,6.5,0,7);g.fill();g.stroke();return}
  if(s===7){top(4,-21);g.beginPath();g.moveTo(-20,-30);g.quadraticCurveTo(-8,-26,0,-31);g.quadraticCurveTo(8,-26,20,-30);g.lineTo(20,-36);g.quadraticCurveTo(0,-40,-20,-36);g.closePath();g.fill();g.stroke()}}
/* ================= 말랑 젤리 선수 (v76) =================
   대기실의 젤리 몸에 선수다운 것만 얹는다: 피부색 얼굴, 클럽 유니폼(아랫부분)·등번호, 헤어 8종, 수염, 체형(폭), 키, 축구화.
   (x,y) = 발밑, f = 보는 방향(±1). st: {mv 0~1 달리는 정도, phase 걸음 위상, tumble, num, gk, t 시간} */
const AJ_W=46,AJ_H=52,AJ_INK="#1b1530";
function ajBlob(g,w,h){const rt=Math.min(22,w/2),rb=13,x=-w/2,y=-h/2;g.beginPath();g.moveTo(x+rt,y);g.arcTo(x+w,y,x+w,y+h,rt);g.arcTo(x+w,y+h,x,y+h,rb);g.arcTo(x,y+h,x,y,rb);g.arcTo(x,y,x+w,y,rt);g.closePath()}
function avJelly(g,x,y,f,look,kit,st){look=look&&look.v===2?look:avNorm(look,1);st=st||{};f=f||1;
  const sk=AV_SKIN[look.skin||0],hc=AV_HAIRC[look.hairC||0],boot=AV_BOOT[look.boot||0],bw=[.9,1,1.1][look.build??1],ht=look.ht||1,w=AJ_W*bw,h=AJ_H*ht;
  const t=st.t!=null?st.t:(typeof performance!=="undefined"?performance.now()/1000:0),mv=Math.min(1,st.mv||0),ph=st.phase||0,step=Math.sin(ph),run=mv>.15&&!st.tumble;
  let sx=1,sy=1,lift=0,lean=0,rot=0;if(st.tumble)rot=t*14*f;else if(run){const b=Math.abs(step);lift=b*4*mv;sy=.97+b*.05;sx=1.02-b*.03;lean=f*.06*mv}else{sy=1+Math.sin(t*2.6+(look.skin||0))*.02;sx=2-sy}
  /* he put a foot in and missed: thrown forward over it, rocking to get his balance back */
  if(st.off&&!st.tumble){rot=(st.offx>=0?1:-1)*(.42*st.off+Math.sin(t*22)*.1*st.off);sy=.92;sx=1.06;lift=0}
  g.save();g.translate(x,y);g.lineJoin="round";
  /* boots */
  /* the planted foot goes back as fast as the body goes forward (stride = ground covered), along the way he is really moving; the other one swings through in the air. No skating */
  const ux=st.dx!=null?st.dx:1,uy=st.dy||0,sw=run?10:0;for(const k of [-1,1]){const a=((ph/Math.PI+(k<0?0:1))%2+2)%2,on=a<1,q=on?1-2*a:-Math.cos((a-1)*Math.PI),lx=k*(11-Math.abs(uy)*2)*bw+q*sw*ux,ly=-2+q*sw*uy*.55-(run&&!on?Math.sin((a-1)*Math.PI)*5:0);g.fillStyle=AJ_INK;g.beginPath();g.ellipse(lx+f*2,ly,9.2,6.2,0,0,7);g.fill();g.fillStyle=boot;g.beginPath();g.ellipse(lx+f*2,ly-.5,7.4,4.6,0,0,7);g.fill()}
  g.translate(0,-h/2*sy-lift-4);g.rotate(rot+lean);g.scale(sx,sy);
  /* back hand */
  const swing=run?step*5:Math.sin(t*2.6)*1.2,hand=(hx,hy)=>{const gk=st.gk;g.fillStyle=AJ_INK;g.beginPath();g.arc(hx,hy,gk?8.4:7.7,0,7);g.fill();g.fillStyle=gk?"#f4f4f6":sk;g.beginPath();g.arc(hx,hy,gk?6.2:5.5,0,7);g.fill()};
  hand(-f*(w/2-1),13-swing);
  /* body: skin on top (the face), the club shirt below */
  ajBlob(g,w+6,h+6);g.fillStyle=AJ_INK;g.fill();
  g.save();ajBlob(g,w,h);g.clip();
  const gr=g.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,avShade(sk,.1));gr.addColorStop(.5,sk);gr.addColorStop(1,avShade(sk,-.15));g.fillStyle=gr;g.fillRect(-w/2-2,-h/2-2,w+4,h+4);
  const sy0=-h*.04;/* shirt line: the club shirt is half the jelly, so the two sides read at a glance */g.fillStyle=kit.shirt;g.beginPath();g.moveTo(-w/2-2,sy0);g.quadraticCurveTo(0,sy0+3,w/2+2,sy0);g.lineTo(w/2+2,h/2+2);g.lineTo(-w/2-2,h/2+2);g.closePath();g.fill();
  g.fillStyle=kit.dark;g.beginPath();g.moveTo(f*6-6,sy0+1.5);g.lineTo(f*6,sy0+7);g.lineTo(f*6+6,sy0+1.5);g.closePath();g.fill();/* collar */
  g.fillStyle=kit.shorts;g.fillRect(-w/2-2,h/2-6,w+4,8);
  if(st.num!=null&&st.num!==""){g.fillStyle=kit.num||"#fff";g.font=`700 ${Math.round(h*.2)}px Oswald, sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(String(st.num),f*7,sy0+h*.24)}
  /* beard: stubble, or a full beard sitting on the shirt line */
  const by=sy0-1,fx=f*6;if((look.beard||0)===1){g.fillStyle=avShade(hc,.05)+"";g.globalAlpha=.45;for(let i=0;i<14;i++){const a=i/13;g.beginPath();g.arc(fx-14+a*28,by-2-Math.sin(a*Math.PI)*5,1.1,0,7);g.fill()}g.globalAlpha=1}
  else if((look.beard||0)===2){const ey=-h/2+h*.27;g.fillStyle=hc;g.beginPath();g.moveTo(fx-19,ey+1);g.quadraticCurveTo(fx-19,by+5,fx,by+5);g.quadraticCurveTo(fx+19,by+5,fx+19,ey+1);g.quadraticCurveTo(fx+13,ey+7,fx+7,ey+6);g.quadraticCurveTo(fx,ey+4,fx-7,ey+6);g.quadraticCurveTo(fx-13,ey+7,fx-19,ey+1);g.fill()}
  /* hair, inside the head */
  const top=-h/2,hs=look.hair||0;g.fillStyle=hc;
  if(hs===0){g.globalAlpha=.75;g.beginPath();g.ellipse(0,top+2,w*.5,8,0,0,7);g.fill();g.globalAlpha=1}
  else if(hs===1){g.beginPath();g.ellipse(0,top+3,w*.56,12,0,0,7);g.fill();g.beginPath();g.ellipse(f*8,top+12,10,4,f*.3,0,7);g.fill()}
  else if(hs===2){g.beginPath();g.ellipse(0,top+3,w*.56,13,0,0,7);g.fill();g.beginPath();g.moveTo(-f*w*.5,top+10);g.quadraticCurveTo(f*2,top+20,f*w*.5,top+8);g.lineTo(f*w*.5,top);g.lineTo(-f*w*.5,top);g.fill();g.strokeStyle=avShade(hc,.25);g.lineWidth=1.6;g.beginPath();g.moveTo(-f*5,top);g.lineTo(-f*3,top+12);g.stroke()}
  else if(hs===4){g.beginPath();g.ellipse(0,top+3,w*.58,14,0,0,7);g.fill()}
  else if(hs===6){g.beginPath();g.ellipse(0,top+2,w*.56,11,0,0,7);g.fill()}
  else if(hs===7){g.beginPath();g.ellipse(0,top+3,w*.58,13,0,0,7);g.fill();for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(f*6+i*7-4,top+10);g.lineTo(f*6+i*7,top+20);g.lineTo(f*6+i*7+4,top+10);g.fill()}}
  g.restore();
  /* hair outside the head: curls, a tied tail, a topknot; a bald head's shine */
  if(hs===3){g.fillStyle=hc;g.strokeStyle=AJ_INK;g.lineWidth=2;for(let i=0;i<7;i++){const a=Math.PI*(1.08+i*.14),r=w*.44;g.beginPath();g.arc(Math.cos(a)*r,top+10+Math.sin(a)*r*.62+6,7.2,0,7);g.fill();g.stroke()}g.beginPath();g.ellipse(0,top+6,w*.42,9,0,0,7);g.fill()}
  if(hs===4){g.fillStyle=hc;g.strokeStyle=AJ_INK;g.lineWidth=2;g.beginPath();g.ellipse(-f*(w/2+3),top+12,5,9,-f*.5,0,7);g.fill();g.stroke()}
  if(hs===6){g.fillStyle=hc;g.strokeStyle=AJ_INK;g.lineWidth=2;g.beginPath();g.arc(0,top-4,7,0,7);g.fill();g.stroke()}
  if(hs===5){g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=3;g.lineCap="round";g.beginPath();g.arc(-w*.1,top+14,10,Math.PI*1.15,Math.PI*1.5);g.stroke();g.lineCap="butt"}
  else{g.strokeStyle="rgba(255,255,255,.35)";g.lineWidth=2.5;g.lineCap="round";g.beginPath();g.arc(-w*.12,-h*.08,h*.36,Math.PI*1.2,Math.PI*1.38);g.stroke();g.lineCap="butt"}
  /* face: cheeks, eyes (a blink now and then), mouth */
  const ok=!st.tumble,eyY=top+h*.27;
  g.fillStyle="rgba(255,110,140,.3)";for(const k of [-1,1]){g.beginPath();g.ellipse(fx+k*14,eyY+8,4.2,2.4,0,0,7);g.fill()}
  const blink=ok&&((t*.31+(look.hairC||0)*.37)%1)<.035;g.fillStyle=AJ_INK;g.strokeStyle=AJ_INK;g.lineWidth=2.4;
  for(const o of [-8,8]){if(blink){g.beginPath();g.moveTo(fx+o-4,eyY);g.lineTo(fx+o+4,eyY);g.stroke()}else if(!ok){g.beginPath();g.moveTo(fx+o-3,eyY-3);g.lineTo(fx+o+3,eyY+3);g.moveTo(fx+o+3,eyY-3);g.lineTo(fx+o-3,eyY+3);g.stroke()}else{g.beginPath();g.ellipse(fx+o,eyY,3.2,4,0,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.arc(fx+o+f*1,eyY-1.5,1.2,0,7);g.fill();g.fillStyle=AJ_INK}}
  g.lineCap="round";if(run){g.beginPath();g.arc(fx,eyY+9,3.6,0,Math.PI);g.fill()}else if(!ok){g.beginPath();g.ellipse(fx,eyY+10,3,3,0,0,7);g.fill()}else{g.beginPath();g.arc(fx,eyY+8,3.4,.25,Math.PI-.25);g.stroke()}g.lineCap="butt";
  hand(f*(w/2-1),13+swing);
  g.restore()}
