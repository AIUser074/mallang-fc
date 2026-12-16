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
function avPortrait(g,cx,cy,s,look,kit){look=look&&look.v===2?look:avNorm(look,1);const H=48*(look.ht||1),k=s/(H*.72);
  g.save();g.translate(cx,cy);g.scale(k,k);g.translate(0,H*.6);avDraw(g,0,0,1,look,kit,{mv:0,phase:0});g.restore()}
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
