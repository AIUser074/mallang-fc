"use strict";
/* ================= 말랑 FC 커리어 앱: 시작 · 선수 만들기 · 홈 · 탭 · 경기 연결 · 결과 ================= */
const APP={W:null,tab:"home",draft:null,last:null};
/* ---------- look ---------- */
(function(){const st=document.createElement("style");st.textContent=`
#mfc{--pitch:#0c271d;--turf:#123526;--turf2:#184330;--turf3:#1f5139;--chalk:#eef3ec;--chalk2:#a7bfb1;--chalk3:#6f8c7d;--line:rgba(238,243,236,.13);--line2:rgba(238,243,236,.24);
  --win:#6fdc8c;--draw:#e2cd6b;--loss:#ff7d6e;--club:#ffd23f;--clubInk:#1a1a14;
  position:fixed;inset:0;z-index:60;background:var(--pitch);color:var(--chalk);font:15px/1.5 "IBM Plex Sans KR",system-ui,sans-serif;overflow:auto;-webkit-font-smoothing:antialiased}
#mfc[hidden]{display:none}
#mfc .card,#mfc .btn,#mfc .pill,#mfc .sub,#mfc .seg,#mfc .row,#mfc .modal,#mfc .hl{box-shadow:none;max-width:none;transform:none;text-align:inherit;border-bottom-width:1px}
#mfc .btn:active,#mfc .btn:hover{transform:none}#mfc .btn{text-align:center}#mfc .pill{border:0}#mfc .sub{text-align:left}
#mfc .prh i{border:1px solid rgba(0,0,0,.5)}
#mfc .pr{background:var(--turf2);border:1px solid var(--line);color:var(--chalk);border-radius:8px}
#mfc .pr:hover{border-color:var(--line2)}#mfc .pr.me{border-color:var(--club);background:var(--turf3)}#mfc .pr.sel{outline:2px solid var(--club)}
#mfc .pr .ab{color:var(--chalk3);opacity:1}#mfc .pr .nm{color:var(--chalk)}#mfc .pr .sb.in{color:var(--win)}#mfc .pr .sb.out{color:var(--loss)}
#mfc .pdet{background:var(--turf2);border:1px solid var(--line);color:var(--chalk)}

#mfc *{box-sizing:border-box}
#mfc button{font:inherit;color:inherit;cursor:pointer}
#mfc .num{font-family:Oswald,"IBM Plex Sans KR",sans-serif;font-weight:500;letter-spacing:.01em}
#mfc .top{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:14px;padding:10px max(16px,3vw);background:var(--pitch);border-bottom:1px solid var(--line)}
#mfc .top .club{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px;white-space:nowrap}
#mfc .top .when{margin-left:auto;color:var(--chalk2);font-size:13px;white-space:nowrap}
#mfc nav{display:flex;gap:2px;margin-left:18px}
#mfc nav button{background:none;border:0;padding:8px 12px;border-radius:8px;color:var(--chalk2);font-weight:500}
#mfc nav button.on{color:var(--chalk);background:var(--turf2);box-shadow:inset 0 -2px 0 var(--club)}
#mfc .page{max-width:1180px;margin:0 auto;padding:18px max(16px,3vw) 90px;overflow-x:clip}
#mfc h1{font-family:"IBM Plex Sans KR",sans-serif;font-size:26px;margin:0 0 4px;font-weight:700;letter-spacing:-.01em;color:var(--chalk);text-shadow:none;white-space:normal}
#mfc h2{font-size:17px;margin:0 0 10px;font-weight:700}
#mfc h3{font-size:14px;margin:0 0 8px;font-weight:700;color:var(--chalk2)}
#mfc .sub{color:var(--chalk2);margin:0 0 16px}
#mfc .panel{background:var(--turf);border:1px solid var(--line);border-radius:12px;padding:16px}
#mfc .grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:16px;align-items:start}
#mfc .stack{display:flex;flex-direction:column;gap:16px}
#mfc .btn{border:1px solid var(--line2);background:var(--turf2);border-radius:10px;padding:10px 16px;font-weight:500}
#mfc .btn:hover{background:var(--turf3)}
#mfc .btn.main{background:var(--club);color:var(--clubInk);border-color:transparent;font-weight:700;font-size:16px;padding:12px 22px}
#mfc .btn.main:hover{filter:brightness(1.06)}
#mfc .btn:disabled{opacity:.45;cursor:default}
#mfc .btn:focus-visible,#mfc nav button:focus-visible,#mfc .opt:focus-visible{outline:2px solid var(--club);outline-offset:2px}
#mfc .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#mfc .muted{color:var(--chalk2)}#mfc .dim{color:var(--chalk3)}
#mfc .w{color:var(--win)}#mfc .d{color:var(--draw)}#mfc .l{color:var(--loss)}
#mfc .badge{display:inline-grid;place-items:center;width:30px;height:34px;flex:none}
#mfc .form{display:inline-flex;gap:3px}#mfc .form i{width:18px;height:18px;border-radius:4px;display:inline-grid;place-items:center;font:600 11px Oswald,sans-serif;font-style:normal;color:#0c271d}
#mfc .form i.W{background:var(--win)}#mfc .form i.D{background:var(--draw)}#mfc .form i.L{background:var(--loss)}
/* the scoreboard: the one loud thing on the home screen */
#mfc .board{background:#071a12;border:1px solid var(--line2);border-radius:14px;overflow:hidden}
#mfc .board .comp{display:flex;justify-content:space-between;padding:10px 16px;color:var(--chalk2);font-size:13px;border-bottom:1px solid var(--line)}
#mfc .board .vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;padding:22px 16px 18px}
#mfc .board .side{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;min-width:0}
#mfc .board .side b{font-size:18px;line-height:1.25}
#mfc .board .side small{color:var(--chalk2)}
#mfc .board .mid{font:500 44px/1 Oswald,sans-serif;color:var(--chalk2);letter-spacing:.04em}
#mfc .board .mid.score{color:var(--chalk);font-size:56px}
#mfc .board .foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px;background:var(--turf);border-top:1px solid var(--line)}
#mfc .board .foot .sel{flex:1;min-width:200px}
#mfc .sel b{font-weight:700}
#mfc .pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:700}
#mfc .pill.on{background:var(--win);color:#0c271d}#mfc .pill.off{background:var(--draw);color:#0c271d}#mfc .pill.hurt{background:var(--loss);color:#0c271d}
/* cards for the week */
#mfc .card{background:var(--turf);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
#mfc .card .k{font-size:12px;color:var(--chalk3);margin-bottom:4px}
#mfc .card p{margin:0 0 10px}
#mfc .opts{display:grid;gap:6px}
#mfc .opt{display:flex;gap:10px;align-items:flex-start;text-align:left;background:var(--turf2);border:1px solid var(--line);border-radius:10px;padding:9px 12px}
#mfc .opt:hover{border-color:var(--line2);background:var(--turf3)}
#mfc .opt .t{font-weight:700;white-space:nowrap}
#mfc .opt .q{color:var(--chalk2)}
#mfc .meter{height:6px;border-radius:3px;background:var(--turf3);overflow:hidden}#mfc .meter i{display:block;height:100%;background:var(--chalk2)}
#mfc .cbgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin:0 0 14px}
#mfc .cb{display:flex;flex-direction:column;gap:8px}#mfc .cb p{font-size:12.5px}
#mfc .cbh{display:flex;gap:10px;align-items:center}#mfc .cbi{font-size:24px;width:40px;height:40px;display:grid;place-items:center;border-radius:10px;background:var(--turf3)}
#mfc .cb .k{font-size:11.5px;color:var(--chalk2)}
#mfc .cb .chip{align-self:flex-start;font-size:12px;padding:3px 9px;border-radius:999px;background:var(--turf3)}#mfc .cb .lchip{background:#5b1d1d;color:#ffb4b4}
#mfc .cbrow{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;font-size:12.5px}#mfc .cbrow .big{font-family:Oswald,sans-serif;font-size:20px}
#mfc .meter.fin{display:flex}#mfc .meter.fin i{display:block}
#mfc .mshw{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px}
#mfc .mshape rect{fill:#2f7a3a;stroke:#ffffff55}#mfc .mshape line{stroke:#ffffff44}#mfc .mshape circle{fill:#ffffffaa}#mfc .mshape circle.gk{fill:#ffffff66}#mfc .mshape{opacity:.45}#mfc .mshape.on{opacity:1}#mfc .mshape circle{fill:#fff}#mfc .mshape.on rect{stroke:#fff;stroke-width:1.5}
#mfc table{width:100%;border-collapse:collapse;font-size:14px}
#mfc th{font-weight:500;color:var(--chalk3);text-align:left;padding:6px 8px;border-bottom:1px solid var(--line);font-size:12px}
#mfc td{padding:7px 8px;border-bottom:1px solid var(--line)}
#mfc td.n,#mfc th.n{text-align:right;font-family:Oswald,sans-serif}
#mfc tr.me td{background:rgba(255,255,255,.05)}
#mfc tr.my td:first-child{box-shadow:inset 3px 0 0 var(--club)}
#mfc .stat{display:grid;grid-template-columns:92px 1fr 34px;gap:10px;align-items:center;font-size:14px;padding:3px 0}
#mfc .stat .sbr{height:8px;border-radius:4px;background:var(--turf3);position:relative;overflow:hidden}#mfc .stat .sbr i{position:absolute;inset:0 auto 0 0;border-radius:4px}
#mfc .stat .v{text-align:right;font-family:Oswald,sans-serif;font-size:16px}
#mfc .mood{font-size:12px;margin-left:4px}
#mfc .mood.bad{background:var(--loss);color:#1a0b08;border-radius:5px;padding:1px 5px;font-weight:700}
#mfc .confbar{position:relative;height:8px;border-radius:4px;background:var(--turf3);width:140px}
#mfc .confbar i{position:absolute;top:0;bottom:0;border-radius:4px}
#mfc .confbar b{position:absolute;left:50%;top:-2px;bottom:-2px;width:2px;background:var(--chalk2)}
#mfc .pill.on{background:var(--club);color:#0b1a12}
#mfc .hlrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}#mfc .hlchip{border:0;border-left:4px solid var(--tc);background:var(--turf);color:var(--chalk);padding:8px 12px;border-radius:8px;font:inherit;font-size:14px;cursor:pointer}#mfc .hlchip:hover{background:var(--turf3)}
#mfc .trow{display:flex;flex-wrap:wrap;gap:6px}#mfc .tbtn{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:56px;padding:8px 6px;border-radius:10px;border:1px solid var(--line);background:var(--turf3);color:var(--chalk);font:inherit;cursor:pointer}#mfc .tbtn span{font-size:20px}#mfc .tbtn small{font-size:11.5px}#mfc .tbtn.sm span{font-size:16px}#mfc .tbtn.on{border-color:var(--club);background:color-mix(in srgb,var(--club) 22%,var(--turf3))}
#mfc .ohead{display:flex;gap:14px;align-items:center}#mfc .oname{font-size:18px;font-weight:700}
#mfc .rchip{font-weight:700;font-size:15px;padding:6px 14px;border-radius:999px}#mfc .rchip.st{background:#3fd16a;color:#08240f}#mfc .rchip.bk{background:#e2cd6b;color:#2a2205}#mfc .rchip.ac{background:#a78bfa;color:#1c1236}
#mfc .obody{display:flex;gap:16px;align-items:center;margin-top:12px;flex-wrap:wrap}#mfc .oright{flex:1;min-width:180px;display:flex;flex-direction:column;gap:10px}
#mfc .opitch{width:130px;height:84px;flex:none}#mfc .opitch rect,#mfc .opitch line,#mfc .opitch circle[fill=none]{stroke:#ffffff55;stroke-width:1}#mfc .opitch>rect:first-child{fill:#2f7a3a}
#mfc .lvt{position:relative;height:72px;margin:0 18px}#mfc .lvt-bar{position:absolute;left:0;right:0;top:34px;height:4px;border-radius:2px;background:linear-gradient(90deg,#ffffff22,#ffffff55)}
#mfc .lvt-m{position:absolute;transform:translateX(-50%);display:flex;align-items:center;gap:3px}#mfc .lvt-m::after{content:"";position:absolute;left:50%;width:2px;height:8px;background:currentColor}#mfc .lvt-m b{font-family:Oswald,sans-serif;font-size:14px}
#mfc .lvt-m.me{top:0;z-index:2;color:#ffd23f}#mfc .lvt-m.me::after{top:30px;margin-left:-1px}#mfc .lvt-m.me{flex-direction:row}#mfc .lvt-m.me b{position:absolute;left:100%;margin-left:3px}#mfc .lvt-m.me canvas{border-radius:50%;background:#ffd23f;box-shadow:0 0 0 2px #0b1a12}#mfc .lvt-m.me b{color:#ffd23f}#mfc .lvt-m.club{top:42px;color:#ffffffaa}#mfc .lvt-m.club::after{top:-8px;margin-left:-1px}#mfc .lvt-m.club b{position:absolute;left:100%;margin-left:3px}
#mfc .ofac{font-size:14px}
#mfc .lvcmp{position:relative;height:6px;border-radius:3px;background:var(--turf3);margin-top:10px;max-width:320px}
#mfc .lvcmp i{position:absolute;top:-3px;width:12px;height:12px;border-radius:50%;margin-left:-6px}
#mfc .lvcmp i.c{background:var(--chalk)}
#mfc .lvcmp i.m{background:var(--club);box-shadow:0 0 0 2px #0b1a12}
#mfc .lgpick{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
#mfc .lgpick select{background:var(--turf2);color:var(--chalk);border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;font:inherit;font-size:15px}
#mfc .look{display:grid;gap:4px;margin:12px auto 6px;max-width:260px}
#mfc .lk{display:grid;grid-template-columns:56px 32px 1fr 32px;align-items:center;gap:6px;text-align:left}
#mfc .lk button{height:30px;border-radius:8px;background:var(--turf2);border:1px solid var(--line2);color:var(--chalk);cursor:pointer;font-size:12px}
#mfc .lk .lv{text-align:center;font-weight:600;font-size:14px}
#mfc .lk .sw{display:inline-block;width:20px;height:20px;border-radius:50%;vertical-align:middle;border:2px solid rgba(255,255,255,.4)}
#mfc .flag{font-size:1.05em;line-height:1;vertical-align:-1px}
#mfc .feet{display:inline-flex;gap:2px;vertical-align:middle}
#mfc .pchip{display:inline-block;min-width:30px;text-align:center;padding:1px 6px;border-radius:6px;color:#0b1a12;font:600 12px/1.5 Oswald,sans-serif;letter-spacing:.03em}
#mfc .natrow{display:flex;flex-wrap:wrap;gap:6px}
#mfc .nat{font-size:22px;line-height:1;padding:6px 8px;border-radius:10px;background:var(--turf2);border:1.5px solid transparent;cursor:pointer}
#mfc .nat.on{border-color:var(--club);background:var(--turf3)}
#mfc .namerow{display:flex;gap:8px;margin-top:8px;align-items:stretch;max-width:480px}
#mfc .namerow .tx{flex:1;min-width:0;width:auto}
#mfc .dice{font-size:20px;padding:6px 12px}
#mfc .posrow{display:flex;gap:18px;align-items:center}
#mfc .ppick{width:min(46vw,210px);height:auto;flex:none}
#mfc .footpick{display:flex;gap:12px}
#mfc .footpick .foot{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 16px;min-width:130px;border-radius:12px;background:var(--turf2);border:1.5px solid var(--line);color:var(--chalk);cursor:pointer}
#mfc .footpick .foot.on{border-color:var(--club)}
#mfc .footpick .foot .fl{font-weight:700}
#mfc .footpick .foot .fs{font-size:13px;color:var(--club)}
#mfc .stars i{font-style:normal;font-size:19px;color:var(--chalk3);padding:0 1px;cursor:pointer}
#mfc .stars i.on{color:var(--club)}
#mfc .stats2{display:grid;grid-template-columns:1fr 1fr;gap:2px 22px}
#mfc .kv{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#mfc .kv div{background:var(--turf2);border-radius:10px;padding:10px;text-align:center}#mfc .kv b{display:block;font:500 26px/1.1 Oswald,sans-serif}#mfc .kv small{color:var(--chalk2);font-size:12px}
#mfc .news{display:flex;flex-direction:column;gap:6px;font-size:14px}#mfc .news div{padding:6px 0;border-bottom:1px solid var(--line)}
#mfc .seg{display:flex;flex-wrap:wrap;gap:6px;min-width:0;flex:1;background:none;border:0;padding:0;border-radius:0;box-shadow:none;overflow:visible}
#mfc .seg button{border:1px solid var(--line2);background:var(--turf2);border-radius:9px;padding:7px 12px}
#mfc .seg button.on{background:var(--club);color:var(--clubInk);border-color:transparent;font-weight:700}
#mfc .seg.sw button{width:30px;height:30px;padding:0;border-radius:50%}
#mfc .seg.sw button.on{outline:2px solid var(--chalk);outline-offset:2px}
#mfc input.tx{font:inherit;color:var(--chalk);background:var(--turf2);border:1px solid var(--line2);border-radius:10px;padding:9px 12px;width:min(300px,100%)}
#mfc .create{display:grid;grid-template-columns:300px minmax(0,1fr);gap:20px;align-items:start}
#mfc .create .preview{position:sticky;top:76px}
#mfc .create section{padding:14px 0;border-bottom:1px solid var(--line)}
#mfc .create section:last-child{border:0}
#mfc .pts{display:flex;gap:4px}#mfc .pts i{width:11px;height:11px;border-radius:50%;background:var(--club)}#mfc .pts i.u{background:var(--turf3)}
#mfc .pm{display:flex;gap:4px}#mfc .pm button{width:26px;height:26px;border:1px solid var(--line2);background:var(--turf2);border-radius:7px;padding:0;line-height:1}
#mfc .pm button:disabled{opacity:.3}
#mfc .scr{position:fixed;inset:0;z-index:5;background:rgba(5,15,10,.72);display:grid;place-items:center;padding:16px}
#mfc .modal{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--turf);border:1px solid var(--line2);border-radius:14px;padding:20px}
#mfc .hl{font-size:22px;font-weight:700;line-height:1.3;margin:6px 0 8px}
#mfc .paper{background:#f2efe6;color:#151515;border-radius:6px;padding:16px 18px;font-family:"IBM Plex Sans KR",serif}
#mfc .paper .mast{display:flex;justify-content:space-between;border-bottom:2px solid #151515;padding-bottom:4px;margin-bottom:8px;font-weight:700;font-size:13px}
#mfc .paper .hl{color:#151515;font-size:24px}
@media (max-width:860px){
  #mfc nav{position:fixed;left:0;right:0;bottom:0;margin:0;justify-content:space-around;background:var(--pitch);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom,0px))}
  #mfc nav button{flex:1;padding:8px 4px;font-size:13px}
  #mfc .grid,#mfc .create{grid-template-columns:1fr}
  #mfc .create .preview{position:static}
  #mfc .board .mid{font-size:34px}#mfc .board .mid.score{font-size:44px}
  #mfc .kv{grid-template-columns:repeat(2,1fr)}
  #mfc .stats2{grid-template-columns:1fr}
  #mfc .create .opts{grid-template-columns:1fr!important}
}
`;document.head.appendChild(st)})();
const appRoot=document.createElement("div");appRoot.id="mfc";appRoot.hidden=true;document.body.appendChild(appRoot);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function appInk(col){return avLum(col)>.55?"#15150f":"#ffffff"}
function appBadge(c,sz){sz=sz||30;const ink=appInk(c.color);return`<svg class="badge" style="width:${sz}px;height:${sz*1.13}px" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 1 L28 5 V16 C28 25 22 30 15 33 C8 30 2 25 2 16 V5 Z" fill="${c.color}" stroke="rgba(0,0,0,.55)" stroke-width="1.5"/><text x="15" y="21" text-anchor="middle" font-size="12" font-weight="700" fill="${ink}" font-family="IBM Plex Sans KR,sans-serif">${esc(c.short[0])}</text></svg>`}
function appShow(){appRoot.hidden=false;document.documentElement.classList.add("car-on")}
function appSetClub(c){appRoot.style.setProperty("--club",c?c.color:"#ffd23f");appRoot.style.setProperty("--clubInk",c?appInk(c.color):"#1a1a14")}
/* portraits: <canvas data-pv="pid" data-sz> redrawn after each render */
function appPaint(){for(const cv of appRoot.querySelectorAll("canvas[data-pv],canvas[data-body]")){const W=APP.W,d=APP.draft;let look,col,num;
  if(cv.dataset.pv==="draft"||cv.dataset.body==="draft"){look=d.look;col="#ffd23f";num=d.num}else{const p=W.players[cv.dataset.pv||cv.dataset.body];if(!p)continue;look=p.look;col=W.clubs[p.club]?W.clubs[p.club].color:"#888";num=p.num}
  if(!cv.dataset.w){cv.dataset.w=cv.getAttribute("width");cv.dataset.h=cv.getAttribute("height")}const g=cv.getContext("2d"),dpr=Math.min(2,window.devicePixelRatio||1),w=+cv.dataset.w,h=+cv.dataset.h;if(!cv.dataset.sized){cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+"px";cv.style.height=h+"px";cv.dataset.sized=1}
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const kit=avKit(col,false);
  if(cv.dataset.pv){if(!cv.dataset.nobg){g.fillStyle="#184330";g.fillRect(0,0,w,h)}avPortrait(g,w/2,h*.5,w*.9,look,kit)}
  else{const t=performance.now()/1000;g.fillStyle="rgba(0,0,0,.25)";g.beginPath();g.ellipse(w/2,h-12,h*.2,h*.05,0,0,7);g.fill();g.save();const k=h/80;g.translate(w/2,h-12);g.scale(k,k);avJelly(g,0,0,1,look,kit,{mv:APP.bodyRun?1:0,phase:t*11,num,t});g.restore()}}}
let appRaf=0;function appAnim(){cancelAnimationFrame(appRaf);const loop=()=>{if(appRoot.hidden||!appRoot.querySelector("canvas[data-body]"))return;if(APP.bodyRun)appPaint();appRaf=requestAnimationFrame(loop)};appRaf=requestAnimationFrame(loop)}
/* ---------- start ---------- */
function appOpen(){if(CAR.match)return;APP.W=wLoad();if(!APP.W){let old=null;try{old=JSON.parse(localStorage.getItem("kk-career")||"null")}catch(e){}if(old&&old.v===1&&old.stats){APP.W=wFromOld(old,(Date.now()%1e9)|0);wSave(APP.W);APP.note="예전 선수를 새 리그로 옮겼어"}else{let v2=null;try{v2=JSON.parse(localStorage.getItem("mfc-save-1")||"null")}catch(e){}if(v2&&v2.v===2&&v2.me&&v2.players){APP.W=wFromV2(v2,(Date.now()%1e9)|0);try{localStorage.removeItem("mfc-save-1")}catch(e){}wSave(APP.W);APP.note="세계가 넓어졌어 · 내 선수를 고국 리그의 실력에 맞는 클럽으로 옮겼어"}}}
  if(APP.W&&typeof cbInit==="function"&&cbInit(APP.W))wSave(APP.W);
  appShow();if(APP.W){appSetClub(wMyClub(APP.W));appHome()}else appStart()}
function appStart(){appSetClub(null);appRoot.innerHTML=`<div class="page" style="max-width:720px;padding-top:12vh"><h1 style="font-size:40px">말랑 FC</h1>
  <div class="stack"><button class="btn main" data-a="new-player" style="justify-self:start">선수로 시작</button>
  <div class="panel"><b>감독 모드</b><div class="muted">준비 중 · 로드맵 3단계</div></div>
  <div class="row"><label class="btn" style="display:inline-block">세이브 파일 불러오기<input type="file" accept=".json" data-a="import" hidden></label></div></div></div>`}
/* ---------- small visual pieces: flag, feet, position chip, pitch picker ---------- */
/* who is watching: the clubs above mine whose scouts rate me, and how sure they are of what they see */
function appWatchHTML(W,p){const ws=(W.me.watch||[]).filter(x=>W.clubs[x.cid]);const ad=p.adapt!=null&&p.adapt<1?`<div class="row" style="gap:8px;margin-bottom:10px"><span class="muted">적응</span><div class="meter" style="width:140px"><i style="width:${Math.round(p.adapt*100)}%;background:var(--draw)"></i></div><span class="dim">${Math.round(p.adapt*100)}%</span></div>`:"";
  return`<div class="panel"><h2>스카우트</h2>${ad}${ws.length?ws.map(x=>{const c=W.clubs[x.cid],L=wLeague(W,c.league);return`<div class="row" style="gap:10px;margin:6px 0">${appBadge(c,22)}<div style="flex:1;min-width:0"><b>${esc(c.name)}</b> <span class="muted">${NM_NATS[c.nat].f} ${esc(L.name)}</span></div><span class="dim" title="그 클럽 스카우트가 보는 내 능력 · 확신">${x.per} · ${x.conf>.5?"확실":x.conf>.25?"관심":"소문"}</span></div>`}).join(""):`<div class="dim">—</div>`}
  </div>`}
function appMood(p){const c=p.conf||0;return (p.adapt!=null&&p.adapt<1?`<span class="mood" title="새 나라 적응 중 ${Math.round(p.adapt*100)}%">🌐</span>`:"")+(p.sulk?`<span class="mood bad" title="출전 시간 불만으로 태업 중 · 경기에서 덜 뜀">태업</span>`:"")+(c>.35?`<span class="mood up" title="자신감 · 더 과감하고 침착함">🔥</span>`:c<-.35?`<span class="mood down" title="슬럼프 · 더 확실한 기회만 노림">🌧</span>`:"")}
function appConfBar(c){const v=Math.round((c||0)*100);return`<div class="confbar" title="자신감 ${v>0?"+":""}${v}"><i style="left:${v<0?50+v/2:50}%;width:${Math.abs(v)/2}%;background:${v>=0?"var(--win)":"var(--loss)"}"></i><b></b></div>`}
function appFlag(n){const N=typeof NM_NATS!=="undefined"&&NM_NATS[n||"KR"];return N?`<span class="flag" title="${N.n}">${N.f}</span>`:""}
const AP_BOOT="M3 9 C3 5 5 3 9 3 H17 C18 3 19 4 19 5 L20 10 C26 10.5 33 12 36 15 C38 17 37 20 34 20 H5 C3.5 20 3 19 3 17 Z";
function appBoot(on,flip,w,col){col=col||"var(--club)";return`<svg viewBox="0 0 40 26" width="${w}" height="${w*.65}" style="${flip?"transform:scaleX(-1)":""}" aria-hidden="true"><path d="${AP_BOOT}" fill="${on?col:"none"}" stroke="${on?col:"var(--chalk3)"}" stroke-width="1.6" stroke-linejoin="round"/>${[9,16,24,31].map(x=>`<circle cx="${x}" cy="22.6" r="1.5" fill="${on?col:"var(--chalk3)"}"/>`).join("")}</svg>`}
/* both feet side by side: the strong one filled, stars under the weak one */
function appFeet(foot,wf,w){w=w||22;const L=foot==="L";return`<span class="feet" title="${L?"왼발":"오른발"} · 약발 ★${wf}">${appBoot(L,true,w)}${appBoot(!L,false,w)}</span>`}
const AP_POSC={gk:"#f0b429",df:"#4f8df5",cm:"#38c172",wg:"#21b8c4",am:"#9b6cf6",fw:"#ff6b5b"};
function appPosChip(pos){const ab=pos==="gk"?"GK":CPOS[pos].ab;return`<span class="pchip" style="background:${AP_POSC[pos]}">${ab}</span>`}
/* the position picker: a small pitch, attack upwards, one spot per position */
const AP_SPOTS={fw:[50,16],am:[50,36],wg:[17,30],cm:[50,56],df:[50,80]};
function appPitchPick(cur){return`<svg class="ppick" viewBox="0 0 100 100" role="group" aria-label="포지션"><rect x="2" y="2" width="96" height="96" rx="4" fill="var(--turf2)" stroke="var(--line2)"/><line x1="2" y1="50" x2="98" y2="50" stroke="var(--line2)"/><circle cx="50" cy="50" r="10" fill="none" stroke="var(--line2)"/><rect x="30" y="2" width="40" height="13" fill="none" stroke="var(--line2)"/><rect x="30" y="85" width="40" height="13" fill="none" stroke="var(--line2)"/>
  ${Object.entries(AP_SPOTS).map(([k,[x,y]])=>{const on=cur===k,pts=k==="wg"?[[x,y],[100-x,y]]:[[x,y]];return pts.map(([px,py])=>`<g data-pos="${k}" style="cursor:pointer"><circle cx="${px}" cy="${py}" r="${on?8:6.5}" fill="${on?AP_POSC[k]:"rgba(0,0,0,.25)"}" stroke="${AP_POSC[k]}" stroke-width="1.6"/><text x="${px}" y="${py+2.4}" text-anchor="middle" font-size="6.5" font-weight="700" fill="${on?"#0b1a12":AP_POSC[k]}" font-family="Oswald,sans-serif" pointer-events="none">${CPOS[k].ab}</text></g>`).join("")}).join("")}</svg>`}
/* ---------- create a player ---------- */
function appNewDraft(){const r=wRng((Date.now()%1e9)|0);return{name:"",nat:"KR",pos:"cm",var:"metro",foot:"R",wf:2,bonus:{},look:avGen(r),num:8}}
function appCreate(){APP.draft=APP.draft||appNewDraft();APP.bodyRun=true;appRenderCreate();appAnim()}
function appBase(pos,vr){let h=7;for(const ch of pos+vr)h=(h*31+ch.charCodeAt(0))|0;return cGen(pos,vr,W_ROOKIE,cRng(h>>>0))}
function appStats(d){const b=appBase(d.pos,d.var),o={};for(const [k] of CSTATS)o[k]=b[k]+(d.bonus[k]||0);return o}
function appRenderCreate(){const d=APP.draft,base=appBase(d.pos,d.var),st=appStats(d),used=Object.values(d.bonus).reduce((a,b)=>a+b,0)+(d.wf-2)*2,left=CAR_PTS-used,P=CPOS[d.pos];
  appSetClub(null);const L=d.look;
  const sw=(arr,k,lab)=>`<div class="row" style="margin:4px 0"><span class="muted" style="width:64px">${lab}</span><div class="seg sw">${arr.map((c,i)=>`<button aria-label="${lab} ${i+1}" class="${L[k]===i?"on":""}" style="background:${c}" data-lk="${k}" data-lv="${i}"></button>`).join("")}</div></div>`;
  const seg=(names,k,lab)=>`<div class="row" style="margin:4px 0"><span class="muted" style="width:64px">${lab}</span><div class="seg">${names.map((n,i)=>`<button class="${L[k]===i?"on":""}" data-lk="${k}" data-lv="${i}">${n}</button>`).join("")}</div></div>`;
  appRoot.innerHTML=`<div class="top"><div class="club">선수 만들기</div><div class="when"><button class="btn" data-a="back-start">취소</button></div></div>
  <div class="page"><div class="create"><div class="preview panel" style="text-align:center"><canvas data-pv="draft" width="220" height="220" style="border-radius:14px"></canvas>
    <div style="font-size:20px;font-weight:700;margin-top:4px">${esc(d.name||"이름 없음")}</div><div class="muted">${P.n} · ${P.vars.find(v=>v.k===d.var).n} · <span class="num">${cOVR(st,d.pos)}</span></div>
    <div class="look">${[["skin","피부",AV_SKIN.length,i=>`<i class="sw" style="background:${AV_SKIN[i]}"></i>`],["hair","헤어",AV_HAIR_N.length,i=>AV_HAIR_N[i]],["hairC","머리색",AV_HAIRC.length,i=>`<i class="sw" style="background:${AV_HAIRC[i]}"></i>`],["beard","수염",AV_BEARD_N.length,i=>AV_BEARD_N[i]],["build","체형",AV_BUILD_N.length,i=>AV_BUILD_N[i]],["boot","축구화",AV_BOOT.length,i=>`<i class="sw" style="background:${AV_BOOT[i]}"></i>`]].map(([k,n,len,lab])=>`<div class="lk"><span class="muted">${n}</span><button data-lcy="${k}" data-d="-1" data-n="${len}" aria-label="${n} 이전">◀</button><span class="lv">${lab(L[k]||0)}</span><button data-lcy="${k}" data-d="1" data-n="${len}" aria-label="${n} 다음">▶</button></div>`).join("")}
    <div class="lk"><span class="muted">등번호</span><button data-ncy="-1" aria-label="등번호 이전">◀</button><span class="lv num">${d.num}</span><button data-ncy="1" aria-label="등번호 다음">▶</button></div></div>
    <canvas data-body="draft" width="110" height="130" style="margin-top:4px"></canvas></div>
  <div>
  <section><h2>국적 · 이름</h2><div class="natrow">${Object.entries(NM_NATS).filter(([k,N])=>!N.hide).map(([k,N])=>`<button class="nat ${d.nat===k?"on":""}" data-nat="${k}" title="${N.n}" aria-label="${N.n}">${N.f}</button>`).join("")}</div><div class="namerow"><input class="tx" maxlength="14" value="${esc(d.name)}" data-a="name" placeholder="이름"><button class="btn dice" data-a="rname" title="${NM_NATS[d.nat].n} 이름 뽑기" aria-label="이름 뽑기">🎲</button></div></section>
  <section><h2>포지션</h2><div class="posrow">${appPitchPick(d.pos)}<div><div style="font-size:18px;font-weight:700">${appPosChip(d.pos)} ${P.n}</div></div></div>
    <div class="opts" style="grid-template-columns:1fr 1fr;margin-top:8px">${P.vars.map(v=>`<button class="opt" data-var="${v.k}" style="${d.var===v.k?"border-color:var(--club)":""}"><span><span class="t">${v.n}</span><br><span class="q">${v.d}</span></span></button>`).join("")}</div></section>
  <section><h2>주발 · 약발</h2><div class="footpick">${["L","R"].map(f=>{const on=d.foot===f;return`<button class="foot ${on?"on":""}" data-foot="${f}" aria-label="${f==="L"?"왼발":"오른발"}을 주발로">${appBoot(on,f==="L",64)}<span class="fl">${f==="L"?"왼발":"오른발"}</span><span class="fs">${on?"주발":`<span class="stars">${[1,2,3,4,5].map(n=>`<i data-wfset="${n}" class="${n<=d.wf?"on":""}" role="button" aria-label="약발 ${n}">★</i>`).join("")}</span>`}</span></button>`}).join("")}</div>
    </section>

  <section><h2>능력치</h2><div class="row" style="margin-bottom:8px"><span>보너스 <b class="num" style="font-size:18px">${left}</b> / ${CAR_PTS}</span><span class="pts">${Array.from({length:CAR_PTS},(_,i)=>`<i class="${i<left?"":"u"}"></i>`).join("")}</span><button class="btn" data-a="rand" style="padding:5px 10px;margin-left:auto">자동 분배</button></div>
    <div class="stats2">${CSTATS.map(([k,n])=>{const v=st[k],key=(CW[d.pos][k]||0)>=2||(CVAR[d.var][k]||0)>0;return`<div class="stat" style="grid-template-columns:82px 1fr 30px 58px"><span class="${key?"":"muted"}">${n}</span><div class="sbr"><i style="width:${v}%;background:${appStatCol(v)};opacity:${key?1:.6}"></i></div><span class="v" style="color:${appStatCol(v)}">${v}</span><span class="pm"><button data-m="${k}" ${d.bonus[k]?"":"disabled"} aria-label="${n} 빼기">−</button><button data-p="${k}" ${left>0&&(d.bonus[k]||0)<CAR_MAXB?"":"disabled"} aria-label="${n} 올리기">+</button></span></div>`}).join("")}</div>
    </section>

  <div class="row" style="padding-top:16px"><button class="btn main" data-a="debut" ${d.name.trim()?"":"disabled"}>이 선수로 시작</button><span class="dim" data-namehint ${d.name.trim()?"hidden":""}>이름을 정해줘</span></div>
  </div></div></div>`;appPaint();const nm=appRoot.querySelector("[data-a=name]");if(APP.focusName){nm.focus();nm.setSelectionRange(nm.value.length,nm.value.length);APP.focusName=false}}
/* the first contract: the world is made, the player exists, and clubs at his level in his own country make offers - a first-team place at a smaller club, or a big club's academy */
function appDebut(){const d=APP.draft,seed=(Date.now()%1e9)|0,W=wNewWorld(seed),r=wRng(seed^0x5a5a);
  const p=wGenPlayer(r,W,null,d.pos,50,18,d.nat||"KR");Object.assign(p,{arch:null,ppm:[],name:d.name.trim(),nat:d.nat||"KR",var:d.var,foot:d.foot,wf:d.wf,st:appStats(d),look:d.look,num:d.num,morale:.75,pot:Math.max(78,cOVR(appStats(d),d.pos)+20+Math.floor(r()*8)),pers:Object.assign(p.pers,{prof:60,amb:70}),contract:{until:2,wage:6}});
  W.me={pid:p.id,club:null,trust:.45,fame:.1,ups:[]};W.week=1;APP.W=W;APP.offers=sStartOffers(W,p);APP.bodyRun=false;appOffers()}
function appFacStars(f){const n=Math.max(1,Math.round(1+(f||0)*4));return`<span title="훈련 시설 · 어린 선수 성장 속도" style="color:var(--club);letter-spacing:1px">${"★".repeat(n)}<span class="dim">${"★".repeat(5-n)}</span></span>`}
/* the club's shape with my place in it: my slots big and gold, the rest small */
function appOfferPitch(c,pos,role){const S=sShape(c),gold=role==="starter"?"#ffd23f":"#c9b46a";return`<svg viewBox="0 0 100 64" class="opitch" aria-hidden="true"><rect x="1" y="1" width="98" height="62" rx="5"/><line x1="50" y1="1" x2="50" y2="63"/><circle cx="50" cy="32" r="8" fill="none"/><rect x="1" y="20" width="9" height="24" fill="none"/>
  <circle cx="6" cy="32" r="${pos==="gk"?6:3.4}" fill="${pos==="gk"?gold:"#ffffffaa"}"/>${S.map(x=>{const me=x.pos===pos;return`<circle cx="${(4+x.u*92).toFixed(1)}" cy="${(32+x.v*27).toFixed(1)}" r="${me?6:3.4}" fill="${me?gold:"#ffffffaa"}"${me?' stroke="#0b1a12" stroke-width="1.5"':""}/>`}).join("")}</svg>`}
/* me against the club on one track: my face where my level is, the club's crest where its level is */
function appLvTrack(c,ovr,pid){const X=v=>clamp((v-48)/32*100,4,96);return`<div class="lvt"><div class="lvt-bar"></div>
  <div class="lvt-m club" style="left:${X(c.lv)}%">${appBadge(c,22)}<b>${Math.round(c.lv)}</b></div>
  <div class="lvt-m me" style="left:${X(ovr)}%"><canvas data-pv="${pid}" data-nobg="1" width="30" height="30"></canvas><b>${ovr}</b></div></div>`}
function appOffers(){const W=APP.W,p=W.players[W.me.pid],ovr=wOvr(p);appSetClub(null);window.scrollTo(0,0);
  appRoot.innerHTML=`<div class="top"><div class="club">입단 제안</div><div class="when"><button class="btn" data-a="back-create">◀ 다시 만들기</button></div></div>
  <div class="page" style="max-width:900px"><h1>${appFlag(p.nat)} ${esc(p.name)}</h1>
  <div class="stack">${APP.offers.map((o,i)=>{const c=W.clubs[o.cid],L=wLeague(W,c.league),N=NM_NATS[c.nat],ac=o.kind==="academy",role=ac?"academy":o.role;
    const chip=ac?`<span class="rchip ac">유소년</span>`:role==="starter"?`<span class="rchip st">주전</span>`:`<span class="rchip bk">후보</span>`;
    return`<div class="panel offer"><div class="ohead">${appBadge(c,40)}<div style="flex:1;min-width:0"><div class="oname">${esc(c.name)}</div><div class="muted">${N.f} ${esc(L.name)}</div></div>${chip}</div>
      <div class="obody">${appOfferPitch(c,p.pos,role)}<div class="oright">${appLvTrack(c,ovr,p.id)}<div class="ofac">🏋️ ${appFacStars(c.fac)}</div></div>
      <button class="btn main" data-sign="${i}">입단</button></div></div>`}).join("")}</div></div>`;appPaint();window.scrollTo(0,0);if(typeof appRoot!=='undefined'&&appRoot)appRoot.scrollTop=0}
function appSign(i){const W=APP.W,o=APP.offers[i],c=W.clubs[o.cid],p=W.players[W.me.pid];
  c.squad.push(p.id);p.club=c.id;p.academy=o.kind==="academy";const want=p.num;const taken=c.squad.map(id=>W.players[id]).find(q=>q.num===want&&q!==p);if(taken)taken.num=0;wNumbers(W,c);
  W.me.club=c.id;W.me.trust=o.kind==="academy"?.3:.45;W.me.watch=sWatchers(W);APP.draft=null;APP.offers=null;appSetClub(c);
  sNews(W,`${c.short}, 18살 ${o.kind==="academy"?"유소년":"신인"} ${p.name} 영입`,c.id);sChron(W,`${c.name}(${wLeague(W,c.league).name}) ${o.kind==="academy"?"유소년 계약":"입단"}`,"✍️");wSave(W);APP.tab="home";appHome()}
/* ---------- shell ---------- */
function appTop(){const W=APP.W,c=wMyClub(W),T=wTable(W,sMyLeague(W)),pos=T.findIndex(t=>t.id===c.id)+1;
  const tabs=[["home","홈"],["team","팀"],["league","리그"],["me","나"],["rec","기록"]];
  return`<div class="top"><div class="club">${appBadge(c)}<span>${esc(c.name)}</span></div><nav>${tabs.map(([k,n])=>`<button class="${APP.tab===k?"on":""}" data-tab="${k}">${n}</button>`).join("")}</nav><div class="when">시즌 ${W.season} · ${W.seasonOver?"시즌 종료":sRd(W)+"주차"} · <span class="num">${pos}</span>위</div></div>`}
function appRender(){const t=APP.tab;if(t==="home")appHome();else if(t==="team")appTeam();else if(t==="league")appLeague();else if(t==="me")appMe();else appRec()}
/* ---------- home ---------- */
/* training: focus icons + intensity, chosen each week (kept until changed) */
function appTrainHTML(W){const f=W.me.focus||"bal",n=W.me.int??1;return`<div class="panel"><h2>훈련</h2><div class="trow">${Object.entries(S_TRAIN).map(([k,t])=>`<button class="tbtn ${f===k?"on":""}" data-train="${k}"><span>${t.ico}</span><small>${t.n}</small></button>`).join("")}</div>
  <div class="trow" style="margin-top:8px">${S_INT.map((t,i)=>`<button class="tbtn sm ${n===i?"on":""}" data-tint="${i}"><span>${t.ico}</span><small>${t.n}</small></button>`).join("")}</div>${appPpmHTML(W)}</div>`}
/* traits: what he has (tap ✕ to drop), the one he is learning (bar), and the pick list of what he could learn */
function appPpmHTML(W){const me=W.players[W.me.pid];if(!me)return"";const L=W.me.learn,has=me.ppm||[],T=k=>W_PPM[k];
  const chips=has.map(k=>`<span class="ppmc" data-tip="${T(k).n}">${T(k).i} ${T(k).n}<button class="ppmx" data-ppmd="${k}">✕</button></span>`).join("");
  const lrn=L?`<span class="ppmc lrn" data-tip="${T(L.k).n}">${T(L.k).i} ${T(L.k).n}<i class="pbar"><b style="width:${Math.round(L.p*100)}%"></b></i><button class="ppmx" data-ppmc="1">✕</button></span>`:"";
  const can=!L&&has.length<4?Object.keys(W_PPM).filter(k=>{const t=T(k);if(!t.pos.includes(me.pos)||has.includes(k))return false;for(const s in t.req||{})if((me.st[s]||0)<t.req[s])return false;if(t.wfmax&&(me.wf||3)>t.wfmax)return false;return true}):[];
  const add=!L&&has.length<4?`<button class="tbtn sm" data-ppmp="1"><span>🧠</span><small>＋</small></button>`:"";
  const pick=APP.ppmPick&&can.length?`<div class="trow" style="margin-top:6px;flex-wrap:wrap">${can.map(k=>`<button class="ppmc pk" data-ppml="${k}">${T(k).i} ${T(k).n}</button>`).join("")}</div>`:"";
  return`<div class="trow ppmrow" style="margin-top:10px;flex-wrap:wrap;align-items:center">${chips}${lrn}${add}</div>${pick}`}
(function(){const st=document.createElement("style");st.textContent=`.ppmc{display:inline-flex;align-items:center;gap:6px;background:#253049;border-radius:999px;padding:4px 10px;font-size:13px;border:0;color:inherit}.ppmc.pk{cursor:pointer;background:#2b3f5c}.ppmc.lrn{background:#3a3155}.ppmx{background:none;border:0;color:#9aa6c0;cursor:pointer;padding:0 0 0 2px;font-size:12px}.pbar{display:inline-block;width:46px;height:6px;border-radius:3px;background:#1a2236;overflow:hidden}.pbar b{display:block;height:100%;background:#a98bff}`;document.head.appendChild(st)})();
function appHome(){APP.tab="home";const W=APP.W,me=W.players[W.me.pid],c=wMyClub(W);if(W.seasonOver)return appSeasonEnd();if(typeof mlStart==="function")mlStart(W);
  const f=sMyFixture(W),T=wTable(W,sMyLeague(W)),tr=id=>T.find(t=>t.id===id);let board="";const ntf=!f&&typeof cuMyNT==="function"?cuMyNT(W):null;if(ntf)board=cuBoardNT(W,ntf);else if(!f)board=`<div class="board"><div class="foot" style="justify-content:center"><button class="btn main" data-a="next-week">⏭</button></div></div>`;
  if(f){const home=f.h===c.id,opp=W.clubs[home?f.a:f.h],L=sPickXI(W,c.id,{me:W.me}),inXI=L.slots.some(p=>p&&p.id===me.id),onB=L.bench.some(p=>p.id===me.id);
    const sel=me.inj>0?`<span class="pill hurt">부상</span> ${me.inj}주 결장`:inXI?`<span class="pill on">선발</span> ${appSlotName(L,me)}`:`<span class="pill off">${onB?"벤치":"명단 제외"}</span> ${esc(L.why[me.id]||"")}`;
    const side=(cl)=>{const t=tr(cl.id),pos=T.indexOf(t)+1;if(!t){const ol=wLeague(W,cl.league);return`<div class="side">${appBadge(cl,46)}<b>${esc(cl.name)}</b><small>${NM_NATS[cl.nat]?NM_NATS[cl.nat].f:""} ${ol?esc(ol.name):""}</small></div>`}return`<div class="side">${appBadge(cl,46)}<b>${esc(cl.name)}</b><small>${pos}위 · ${t.pts}점</small><span class="form">${t.last.slice(-5).map(x=>`<i class="${x}">${{W:"승",D:"무",L:"패"}[x]}</i>`).join("")}</span></div>`};
    board=`<div class="board"><div class="comp"><span>${esc(cuLabel(W,f))}</span><span>${home?"홈":"원정"}</span></div><div class="vs">${side(home?c:opp)}<div class="mid">VS</div>${side(home?opp:c)}</div>
      <div class="foot"><div class="sel">${sel}</div><button class="btn main" data-a="play">${inXI?"경기 시작":onB?"벤치에서 경기 보기":"결과 보기"}</button></div></div>`}
  const cards=appWeekCards();
  const fitTxt=me.fit>.9?"쌩쌩함":me.fit>.7?"약간 피곤":"지침",morTxt=me.morale>.75?"자신감 넘침":me.morale>.55?"괜찮음":me.morale>.4?"가라앉음":"불만",trust=W.me.trust,trTxt=trust>.7?"핵심 자원으로 봄":trust>.5?"믿고 쓰는 편":trust>.35?"지켜보는 중":"썩 마음에 안 들어함";
  appRoot.innerHTML=appTop()+`<div class="page">${APP.note?`<div class="card" style="margin-bottom:14px">${esc(APP.note)}</div>`:""}<div class="grid"><div class="stack">${board}
    <div class="panel"><div class="row" style="gap:14px;align-items:center"><canvas data-pv="${me.id}" width="64" height="64" style="border-radius:10px"></canvas><div style="flex:1;min-width:0"><b style="font-size:17px">${esc(me.name)}</b> <span class="muted">${me.age}살 · ${CPOS[me.pos].n} · #${me.num}</span><div class="mebars">${[["🔋",me.fit,"컨디션 "+fitTxt],["😊",me.morale,"기분 "+morTxt],["🤝",trust,"감독 신뢰: "+trTxt]].map(([i,v,t])=>`<div class="mbr" data-tip="${t}"><i>${i}</i><span><u style="width:${Math.round(clamp(v,0,1)*100)}%;background:${v>.7?"#5fe08a":v>.45?"#ffd23f":"#ff6b6b"}"></u></span></div>`).join("")}</div></div><div style="text-align:right"><div class="num" style="font-size:30px;line-height:1">${wOvr(me)}</div><small class="dim">능력</small></div></div>
      ${W.me.ups&&W.me.ups.length?`<div style="margin-top:10px;font-size:14px">이번 주 성장: ${appUps(W.me.ups)}</div>`:""}</div>
    <div class="panel"><h2>리그 소식</h2><div class="news">${W.news.slice(0,6).map(n=>`<div><span class="dim">${n.s}시즌 ${n.wk}주</span> ${esc(n.text)}</div>`).join("")||`<div class="dim">아직 소식이 없어</div>`}</div></div></div>
    <div class="stack">${appTrainHTML(W)}${cards?`<h2 style="margin:0">이번 주</h2>${cards}`:""}
    <div class="panel"><h2>순위</h2>${appTable(T,5)}<button class="btn" data-tab="league" style="margin-top:10px;width:100%">전체 순위</button></div></div></div></div>`;APP.note=null;appPaint()}
function appUps(ups){const c={};for(const k of ups)c[k]=(c[k]||0)+1;return Object.entries(c).map(([k,n])=>`<b>${CSTATS.find(s=>s[0]===k)[1]} +${n}</b>`).join(" · ")}
function appSlotName(L,me){const c=wMyClub(APP.W),sh=sShape(c),i=L.slots.findIndex(p=>p&&p.id===me.id);const s=sh[i];return s?(s.ab||CPOS[s.pos].ab)+" 자리":""}
function appTable(T,n,hl){const W=APP.W,c=wMyClub(W),rows=T.slice(0,n||T.length);return`<table><tr><th></th><th>클럽</th><th class="n">경기</th><th class="n w">승</th><th class="n d">무</th><th class="n l">패</th><th class="n hide-s">득</th><th class="n hide-s">실</th><th class="n">득실</th><th class="n">승점</th></tr>${rows.map((t,i)=>`<tr class="${t.id===c.id?"my me":""}"><td class="num">${i+1}</td><td data-pc="${t.id}" class="tcn">${appBadge(W.clubs[t.id],16)}<span>${esc(W.clubs[t.id].name)}</span></td><td class="n">${t.p}</td><td class="n w">${t.w}</td><td class="n d">${t.d}</td><td class="n l">${t.l}</td><td class="n hide-s">${t.gf}</td><td class="n hide-s">${t.ga}</td><td class="n">${t.gf-t.ga>0?"+":""}${t.gf-t.ga}</td><td class="n"><b>${t.pts}</b></td></tr>`).join("")}</table>`}
/* ---------- the week's cards: at most three, none required ---------- */
function appWeekCards(){const W=APP.W;W.cards=W.cards||[];return W.cards.slice(0,3).map((cd,i)=>appCardHTML(cd,i)).join("")}
function appCardHTML(cd,i){if(cd.type==="iv")return`<div class="card"><div class="k">${esc(cd.who)} · ${esc(cd.where)}</div><p>“${esc(cd.q)}”</p><div class="opts">${cd.opts.map((o,j)=>`<button class="opt" data-iv="${i}" data-o="${j}"><span class="t">${esc(o.tone)}</span><span class="q">${esc(o.text)}</span></button>`).join("")}</div></div>`;
  if(cd.type==="info")return`<div class="card"><div class="k">${esc(cd.k)}</div><p style="margin:0">${esc(cd.text)}</p></div>`;return""}
/* ---------- tabs ---------- */
/* the club's situation in three cards: who owns it and what he wants, who picks the team and how, and the money */
function appMiniShape(sh,on){const S=sShape({shape:sh});return`<svg viewBox="0 0 60 40" width="60" height="40" class="mshape${on?" on":""}"><rect x="1" y="1" width="58" height="38" rx="3"/><line x1="30" y1="1" x2="30" y2="39"/><circle cx="4" cy="20" r="2.4" class="gk"/>${S.map(s=>`<circle cx="${(2+s.u*56).toFixed(1)}" cy="${(20+s.v*16).toFixed(1)}" r="2.6"/>`).join("")}</svg>`}
function appClubHTML(W,c){if(!c.own||!c.mgr)return"";const O=CB_OWN[c.own.type],m=c.mgr,T=wTable(W,c.league),rank=T.findIndex(x=>x.id===c.id)+1,played=T[rank-1]&&T[rank-1].p,F=c.finLast,L=wLeague(W,c.league);
  const sec=clamp(c.own.mood,0,1),secC=sec>.5?"var(--win)":sec>.3?"var(--draw)":"var(--loss)",gap=played?rank-c.own.target:0;
  const tv=cbTV(L),gate=cbGate(c),wages=cbWages(W,c),bal=tv+gate-wages,mx=Math.max(tv+gate,wages,1);
  const bar=(v,col)=>`<i style="width:${Math.round(v/mx*100)}%;background:${col}"></i>`;
  return`<div class="cbgrid">
  <div class="panel cb"><div class="cbh"><span class="cbi">${O.ico}</span><div><div class="k">구단주</div><b>${esc(c.own.name)}</b> ${appFlag(NM_NATS[c.own.nat]?c.own.nat:c.nat)}</div></div>
    <div class="chip">${O.n}</div>
    <div class="cbrow"><span>목표</span><b class="big">${c.own.target}위</b><span class="dim">${played?`지금 ${rank}위 ${gap>0?`<span class="l">(${gap}계단 아래)</span>`:gap<0?`<span class="w">(목표 위)</span>`:""}`:"시즌 전"}</span></div>
    <div class="cbrow"><span>인내심</span><div class="meter"><i style="width:${Math.round(c.own.pat*100)}%"></i></div></div></div>
  <div class="panel cb"><div class="cbh">${typeof avPortrait==="function"?"":""}<span class="cbi">🧢</span><div><div class="k">감독</div><b>${esc(m.name)}</b> ${appFlag(m.nat)} <span class="dim">${m.age}살 · ${W.season-m.since+1}시즌째</span></div></div>
    <div class="row" style="gap:8px;align-items:center">${m.shapes.map(sh=>`<div class="mshw">${appMiniShape(sh,sh===c.shape)}<span class="${sh===c.shape?"":"dim"}">${esc(sh)}</span></div>`).join("")}</div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${cbMgrTraits(m).map(t=>`<span class="chip">${esc(t)}</span>`).join("")}</div>
    <div class="cbrow"><span>지도력</span><div class="meter"><i style="width:${Math.round(clamp((m.q-35)/60,0,1)*100)}%"></i></div></div>
    <div class="cbrow"><span>입지</span><div class="meter"><i style="width:${Math.round(sec*100)}%;background:${secC}"></i></div><span class="dim">${sec>.5?"탄탄":sec>.3?"흔들림":"경질 위기"}</span></div></div>
  <div class="panel cb"><div class="cbh"><span class="cbi">🏦</span><div><div class="k">재정</div><b class="${c.cash<0?"l":""}">${c.cash<0?"-":""}${sMoney(Math.abs(c.cash))}</b> <span class="dim">잔고</span></div></div>
    ${c.cash<0?`<div class="chip lchip">적자 · 선수 판매 압박</div>`:`<div class="chip">이적 예산 ${sMoney(c.budget||0)}</div>`}
    <div class="cbrow"><span>수입</span><div class="meter fin">${bar(tv,"#3b82f6")}${bar(gate,"#22c55e")}</div><span class="dim">${sMoney(tv+gate)}</span></div>
    <div class="cbrow"><span>연봉</span><div class="meter fin">${bar(wages,"#ef4444")}</div><span class="dim">${sMoney(wages)}</span></div>
    <div class="cbrow"><span>팬</span><div class="meter"><i style="width:${Math.round((c.fans||0)*100)}%;background:#f59e0b"></i></div></div></div></div>`}
function appTeam(){APP.tab="team";const W=APP.W,c=wMyClub(W),L=sPickXI(W,c.id,{me:W.me}),xi=new Set([L.gk,...L.slots].filter(Boolean).map(p=>p.id)),bn=new Set(L.bench.map(p=>p.id));
  const ord={gk:0,df:1,cm:2,wg:3,am:4,fw:5},ps=c.squad.map(id=>W.players[id]).sort((a,b)=>ord[a.pos]-ord[b.pos]||wOvr(b)-wOvr(a));
  appRoot.innerHTML=appTop()+`<div class="page"><h1>${esc(c.name)}</h1><p class="sub">${esc(c.shape)} · ${CPHIL[c.phil]?CPHIL[c.phil].n||c.phil:c.phil}</p>${appClubHTML(W,c)}<div class="panel" style="overflow:auto"><table><tr><th>#</th><th>이름</th><th>포지션</th><th>발</th><th class="n">나이</th><th class="n">능력</th><th>컨디션</th><th>다음 경기</th><th class="n">경기</th><th class="n">골</th><th class="n">평점</th></tr>
  ${ps.map(p=>`<tr class="${p.id===W.me.pid?"me":""}"><td class="num">${p.num}</td><td data-pp="${p.id}">${appFlag(p.nat)} <b>${esc(p.name)}</b>${p.id===W.me.pid?" <span class='dim'>(나)</span>":""} ${appMood(p)}</td><td>${appPosChip(p.pos)}</td><td>${appFeet(p.foot,p.wf,18)}</td><td class="n">${p.age}</td><td class="n">${wOvr(p)}</td><td><div class="meter" style="width:60px"><i style="width:${Math.round(p.fit*100)}%;background:${p.fit>.8?"var(--win)":p.fit>.6?"var(--draw)":"var(--loss)"}"></i></div></td><td>${p.inj>0?`<span class="l">부상 ${p.inj}주</span>`:xi.has(p.id)?"선발":bn.has(p.id)?"<span class='muted'>벤치</span>":"<span class='dim'>제외</span>"}</td><td class="n">${p.s.apps}</td><td class="n">${p.s.goals}</td><td class="n">${p.s.apps?(p.s.rsum/p.s.apps).toFixed(1):"-"}</td></tr>`).join("")}</table></div></div>`}
function appLeague(){APP.tab="league";const W=APP.W,lid=APP.lgSel&&wLeague(W,APP.lgSel)?APP.lgSel:sMyLeague(W),L=wLeague(W,lid),N=NM_NATS[L.nat],T=wTable(W,lid),inL=new Set(L.clubs);
  const ps=Object.values(W.players).filter(p=>p.club&&inL.has(p.club)&&p.s.goals>0).sort((a,b)=>b.s.goals-a.s.goals||b.s.ast-a.s.ast).slice(0,10);
  const rd=sRd(W),cur=W.fixtures.filter(f=>f.comp===lid&&(f.rd||f.wk)===rd),curDone=cur.length&&cur.every(f=>f.g),wk=W.seasonOver?cuLastRd(W):curDone?rd:Math.max(1,rd-1),res=W.fixtures.filter(f=>f.comp===lid&&(f.rd||f.wk)===wk),nxt=curDone?W.fixtures.filter(f=>f.comp===lid&&(f.rd||f.wk)===rd+1):cur,nrd=curDone?rd+1:rd;
  const fx=(arr)=>arr.map(f=>`<tr><td>${esc(W.clubs[f.h].name)}</td><td class="n" style="text-align:center">${f.g?`<b>${f.g[0]} : ${f.g[1]}</b>`:"vs"}</td><td>${esc(W.clubs[f.a].name)}</td></tr>`).join("");
  const sq=L.clubs.flatMap(id=>W.clubs[id].squad.map(i=>W.players[i])),lv=Math.round(avgArr(L.clubs.map(id=>W.clubs[id].lv))),fr=Math.round(sq.filter(p=>p.nat!==L.nat).length/sq.length*100);
  const nats=Object.entries(NM_NATS).filter(([k,x])=>!x.hide).sort((a,b)=>wLeagueLv(b[0],1)-wLeagueLv(a[0],1));
  appRoot.innerHTML=appTop()+`<div class="page"><div class="lgpick"><select data-a="lg-nat" aria-label="나라">${nats.map(([k,x])=>`<option value="${k}" ${k===L.nat?"selected":""}>${x.f} ${x.n}</option>`).join("")}</select><div class="seg">${Array.from({length:N.tiers},(_,t)=>`<button class="${L.tier===t+1?"on":""}" data-lg="${L.nat+(t+1)}">${t+1}부</button>`).join("")}</div>${lid!==sMyLeague(W)?`<button class="btn" data-lg="${sMyLeague(W)}">내 리그</button>`:""}</div>
  <h1>${N.f} ${esc(L.name)}</h1><p class="sub">시즌 ${W.season} · 클럽 수준 <b class="num">${lv}</b> · 외국인 ${fr}%</p><div class="grid"><div class="panel">${appTable(T)}</div><div class="stack">
  ${res.some(f=>f.g)?`<div class="panel"><h2>${wk}라운드 결과</h2><table>${fx(res)}</table></div>`:""}${W.seasonOver||!nxt.length?"":`<div class="panel"><h2>${nrd}라운드</h2><table>${fx(nxt)}</table></div>`}
  ${lid===sMyLeague(W)&&typeof cuPanelHTML==="function"?cuPanelHTML(W):""}
  ${appStatBoard(W,lid)}</div></div></div>`;appPaint()}
function appMe(){APP.tab="me";const W=APP.W,p=W.players[W.me.pid],c=wMyClub(W),avg=p.s.apps?(p.s.rsum/p.s.apps).toFixed(2):"-";
  appRoot.innerHTML=appTop()+`<div class="page"><div class="grid"><div class="stack"><div class="panel"><div class="row" style="gap:18px;align-items:center"><canvas data-pv="${p.id}" width="110" height="110" style="border-radius:12px"></canvas><div><h1>${appFlag(p.nat)} ${esc(p.name)}</h1><div class="row" style="gap:10px;margin:4px 0">${appPosChip(p.pos)}<span class="muted">${CPOS[p.pos].vars.find(v=>v.k===p.var).n}</span>${appFeet(p.foot,p.wf,24)}<span style="color:var(--club)">${"★".repeat(p.wf)}<span class="dim">${"★".repeat(5-p.wf)}</span></span><span class="num">#${p.num}</span></div><div class="muted">${p.age}살 · 계약 ${p.contract.until}시즌까지</div><div class="row" style="gap:8px;margin-top:6px"><span class="muted">자신감</span>${appConfBar(p.conf)}${appMood(p)}</div></div><div style="margin-left:auto;text-align:right"><div class="num" style="font-size:44px;line-height:1">${wOvr(p)}</div><small class="dim">능력</small></div></div></div>
  <div class="panel"><h2>능력치</h2><div class="stats2">${CSTATS.map(([k,n])=>{const v=p.st[k],key=(CW[p.pos][k]||0)>=2;return`<div class="stat"><span class="${key?"":"muted"}">${n}</span><div class="sbr"><i style="width:${v}%;background:${appStatCol(v)};opacity:${key?1:.6}"></i></div><span class="v" style="color:${appStatCol(v)}">${v}</span></div>`}).join("")}</div></div></div>
  <div class="stack">${appWatchHTML(W,p)}<div class="panel"><h2>이번 시즌</h2><div class="kv"><div><b>${p.s.apps}</b><small>경기</small></div><div><b>${p.s.goals}</b><small>골</small></div><div><b>${p.s.ast}</b><small>도움</small></div><div><b>${avg}</b><small>평균 평점</small></div></div>
   ${p.form.length?`<div style="margin-top:10px" class="muted">최근 평점 ${p.form.map(x=>`<b class="num" style="color:${x>=7?"var(--win)":x<6?"var(--loss)":"var(--chalk)"}">${x.toFixed(1)}</b>`).join(" · ")}</div>`:""}</div>
  <div class="panel"><h2>한 말</h2>${(W.quotes||[]).filter(q=>q.pid===p.id).slice(-5).reverse().map(q=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><span class="dim">${q.s}시즌 ${q.wk}주</span> “${esc(q.text)}”</div>`).join("")||`<div class="dim">아직 인터뷰가 없어</div>`}</div>
  <div class="panel"><h2>세이브</h2><div class="row"><button class="btn" data-a="export">파일로 내보내기</button><button class="btn" data-a="reset">새 커리어</button></div></div></div></div></div>`;appPaint()}
function appRec(){APP.tab="rec";const W=APP.W,p=W.players[W.me.pid],gs=(W.games||[]).slice().reverse();
  appRoot.innerHTML=appTop()+`<div class="page"><h1>기록</h1><div class="grid"><div class="panel"><h2>내 경기</h2><table><tr><th>시즌</th><th>상대</th><th class="n">결과</th><th class="n">평점</th><th class="n">골</th><th class="n">도움</th></tr>${gs.map(g=>`<tr><td>${g.s}·${g.wk}주</td><td>${esc(g.op)}</td><td class="n ${g.res}">${g.score}</td><td class="n">${g.r!=null?g.r.toFixed(1):"-"}</td><td class="n">${g.g||0}</td><td class="n">${g.a||0}</td></tr>`).join("")||"<tr><td class='dim'>아직 경기가 없어</td></tr>"}</table></div>
  <div class="stack"><div class="panel"><h2>연대기${W.me.nick?` <span class="pill on" style="margin-left:6px">‘${esc(W.me.nick)}’</span>`:""}</h2>${(W.me.chron||[]).slice().reverse().slice(0,40).map(x=>`<div class="row" style="gap:10px;margin:6px 0;align-items:flex-start"><span style="width:22px;text-align:center">${x.ico}</span><span class="dim" style="min-width:58px">${x.s}시즌 ${x.wk}주</span><span style="flex:1">${esc(x.text)}</span></div>`).join("")||"<div class='dim'>아직 기록이 없어</div>"}</div><div class="panel"><h2>커리어</h2><table><tr><th>시즌</th><th>클럽</th><th class="n">경기</th><th class="n">골</th><th class="n">도움</th><th class="n">평점</th></tr>${p.car.map(x=>`<tr><td>${x.s}</td><td>${esc(W.clubs[x.club].short)}</td><td class="n">${x.apps}</td><td class="n">${x.goals}</td><td class="n">${x.ast}</td><td class="n">${x.r.toFixed(2)}</td></tr>`).join("")||"<tr><td class='dim'>첫 시즌 진행 중</td></tr>"}</table></div>
  <div class="panel"><h2>역대 우승</h2>${(W.history||[]).map(h=>`<div>${h.season}시즌 · <b>${esc(W.clubs[h.champ].name)}</b> · 득점왕 ${h.top?esc(W.players[h.top.pid].name)+" "+h.top.n+"골":"-"}</div>`).join("")||"<div class='dim'>아직 없음</div>"}</div></div></div></div>`}
/* ---------- the match ---------- */
function appPlay(){const W=APP.W,f=sMyFixture(W);if(!f){if(typeof cuMyNT==="function"&&cuMyNT(W))return cuPlayNT();return}const c=wMyClub(W),me=W.players[W.me.pid],oppId=f.h===c.id?f.a:f.h,opp=W.clubs[oppId];
  const Lm=sPickXI(W,c.id,{me:W.me}),Lo=sPickXI(W,oppId),inXI=Lm.slots.some(p=>p&&p.id===me.id),onB=Lm.bench.some(p=>p.id===me.id);
  if(!inXI&&!onB){/* not in the squad: the result comes in from the stands */const q=sQuick(W,f,wRng(W.week*977+W.season));sApply(W,f,q);appAfter(f,null,q);return}
  sCtx(W,f);const tm=sTeamCfg(W,c.id,Lm,inXI?me.id:null),to=sTeamCfg(W,oppId,Lo);if(f.h===c.id)to.color=sAwayKit(tm.color,to.color);else tm.color=sAwayKit(to.color,tm.color);
  const gr=W.grudge&&W.grudge[oppId];if(gr&&gr.s===W.season){/* they read what I said: harder and dirtier */const b=CPHIL[opp.phil]||{};const pr=(opp.tac&&opp.tac.press!=null?opp.tac.press:b.press!=null?b.press:1);to.tac=Object.assign({},opp.tac||{},{press:Math.min(3,pr+1),foul:2})}
  const meCfg=inXI?{pid:me.id,name:me.name,look:me.look,pos:sShape(c)[tm.slotsP.findIndex(p=>p&&p.id===me.id)].pos,var:me.var,foot:me.foot,wf:me.wf,stats:sStatsToday(me),num:me.num,conf:me.conf||0,injK:sInjK(me),ppm:wPpmFlags(me)}:null;
  APP.live={f,Lm,Lo,home:f.h===c.id,oppId};sRelNorm([tm,to],meCfg);
  cmNew({seed:(Math.random()*1e9)|0,rec:true,me:meCfg,teams:[tm,to]});CAR.op={name:opp.name};
  if(!inXI)CM.meOff=3;/* on the bench: the loop turns on the whole-pitch view and fast-forward */
  fx.length=0;for(const k in CK.hold)CK.hold[k]=0;CK.up=CK.down=CK.left=CK.right=CK.spr=false;CK.jx=CK.jy=CK.jm=0;if(typeof keys!=="undefined")for(const k in keys)keys[k]=false;
  CAR.on=true;CAR.match=true;CAR.paused=false;CAR.acc=1/240;CAR.watching=false;appRoot.hidden=true;carRoot.hidden=true;carHud.hidden=false;CAR.ff=false;carHud.classList.remove("bench");carHud.querySelector("[data-ff]").hidden=true;CAR_TOUCH=document.documentElement.classList.contains("touch");
  if(typeof sfx==="function")sfx("whistle",.7);try{cv.focus()}catch(e){}}
window.careerOnEnd=function(M){if(CAR.watching){CAR.match=false;return}const W=APP.W,L=APP.live;if(!W||!L){CAR.match=false;return}
  try{localStorage.setItem("kk-car-last",JSON.stringify({clock:M.clock,score:M.score,log:M.log,smp:M.smp,ps:M.ps.map(p=>({id:p.id,t:p.t,gk:p.gk,pos:p.pos,var:p.var,bv:p.bv||0,name:p.name,dist:Math.round(p.dist||0),me:p===M.me})),teams:M.teams.map(T=>({name:T.name,color:T.color,phil:T.phil})),pstats:M.pstats||null}))}catch(e){}
  const f=L.f,c=wMyClub(W),g=L.home?[M.score[0],M.score[1]]:[M.score[1],M.score[0]];
  const rt={},played=[new Set(),new Set()],inj=[],D=CFD.DUR;
  for(const p of M.ps){if(!p.pid)continue;const side=L.home?p.t:1-p.t;played[side].add(p.pid);const ps=M.pstats&&M.pstats.find(x=>x.id===p.id);const on=(p.offT??p.redT??D)-(p.subIn||0);
    rt[p.pid]={r:ps?ps.r:6.5,kp:ps?ps.s.key||0:0,sh:ps?ps.s.shot||0:0,tk:ps?ps.s.tkOk||0:0,it:ps?ps.s.int||0:0,sv:ps?ps.s.save||0:0,dr:ps?ps.s.drbOk||0:0,goal:ps?ps.s.goal||0:0,ast:ps?ps.s.ast||0:0,min:Math.round(clamp(on/D,0,1)*90),sta:p.sta,sub:!!p.subIn}}
  for(const e of M.log)if(e.type==="injury"){const q=M.ps.find(p=>p.id===e.p);if(q&&q.pid)inj.push([q.pid,1+Math.floor(Math.random()*3)])}
  const sc=[];for(const e of M.log)if(e.type==="goal"){const q=M.ps.find(p=>p.id===e.p);sc.push({t:L.home?e.tm:1-e.tm,pid:q&&q.pid,min:Math.round(e.t/D*90),name:q?q.name:""})}
  const res={g,lineups:L.home?[L.Lm,L.Lo]:[L.Lo,L.Lm],played,rt,inj,sc:[]};
  sApply(W,f,res);f.sc=sc;setTimeout(()=>{CAR.match=false;carHud.hidden=true;carPause.hidden=true;appAfter(f,M,res)},1600)};
/* after the whistle: the record, my line, the interview */
function appAfter(f,M,res){const W=APP.W,me=W.players[W.me.pid],c=f.nt?cuClub(W,cuNTId(me.nat)):wMyClub(W),home=f.h===c.id,gf=home?f.g[0]:f.g[1],ga=home?f.g[1]:f.g[0],oppId=home?f.a:f.h,opp=cuClub(W,oppId),r=res.rt&&res.rt[me.id];
  const out=gf>ga?"w":gf<ga?"l":"d";W.games=W.games||[];W.games.push({s:W.season,wk:sRd(W),c:f.comp,op:opp.name,score:`${gf}:${ga}`,res:out,r:r?r.r:null,g:r?r.goal:0,a:r?r.ast:0,min:r?r.min:0});if(W.games.length>200)W.games.shift();
  if(r&&r.min>0){const st=W.me.st=W.me.st||{};if(!W.me.debut){W.me.debut=1;sChron(W,`프로 데뷔 · vs ${opp.name}`,"⚽")}if(r.goal>0&&!W.me.fg){W.me.fg=1;sChron(W,`프로 첫 골 · vs ${opp.name}`,"🎯")}if(r.goal>=3)sChron(W,`해트트릭 · vs ${opp.name} (${gf}:${ga})`,"🎩");
    const mine=(f.sc||[]).filter(x=>x.pid===me.id);st.late=(st.late||0)+mine.filter(x=>x.min>=75).length;if(r.sub)st.subGoals=(st.subGoals||0)+mine.length}
  /* promises and taunts come due */const notes=[];for(const q of (W.quotes||[]))if(!q.done&&q.vs===oppId&&q.s===W.season){q.done=true;const ok=out==="w";
    if(q.kind==="promise"){if(ok){W.me.fame=clamp(W.me.fame+.06,0,1);me.morale=clamp(me.morale+.06,0,1);notes.push(`약속 지킴: “${q.text}” · 팬들이 환호`)}else{W.me.fame=clamp(W.me.fame-.03,0,1);W.me.trust=clamp(W.me.trust-.02,0,1);notes.push(`약속 못 지킴: “${q.text}” · 기자들이 다시 꺼낼 거야`);q.callback=true}}
    if(q.kind==="taunt"){if(ok){W.me.fame=clamp(W.me.fame+.05,0,1);notes.push(`도발 후 승리 · ${opp.short} 팬들이 이를 갈아`)}else{notes.push(`도발하고 졌어 · 조롱 기사 예정`);q.callback=true;W.me.fame=clamp(W.me.fame-.02,0,1)}}}
  const iv=appMakeIV(f,M,res,{gf,ga,out,opp,me,r});APP.after={f,M,res,gf,ga,out,opp,notes,iv};wSave(W);appResult()}
/* highlights: one button for the whole reel, a chip for each moment */
function appHLHTML(M){if(!M||typeof rpClips!=="function"||RP.M!==M)return"";const C=rpClips(M);if(!C.length)return"";const ico={goal:"⚽",post:"🥅",save:"🧤"};
  return`<div class="hlrow"><button class="btn main" data-hl="all">▶ 하이라이트</button>${C.map((c,i)=>`<button class="hlchip" data-hl="${i}" style="--tc:${M.teams[c.tm].color}">${ico[c.k]} ${rpMin(c.t)}′ ${esc(c.who||"")}</button>`).join("")}</div>`}
function appHL(which){const M=APP.after&&APP.after.M;if(!M||RP.M!==M)return;const C=rpClips(M),ico={goal:"⚽",post:"🥅",save:"🧤"},sel=which==="all"?C:[C[+which]].filter(Boolean);if(!sel.length)return;
  const clips=sel.map(c=>({a:Math.max(0,c.t-(c.k==="goal"?6:4.5)),b:c.t+(c.k==="goal"?1.4:1),slow:c.t,lab:`${ico[c.k]} ${rpMin(c.t)}′ ${c.who||""}`}));
  CM=M;CAR.match=true;CAR.paused=false;appRoot.hidden=true;carHud.hidden=true;try{carPause.hidden=true}catch(e){}
  rpStart(M,clips,1,()=>{CAR.match=false;appResult()})}
function appResult(){const A=APP.after,W=APP.W,me=W.players[W.me.pid],c=A.f.nt?cuClub(W,cuNTId(me.nat)):wMyClub(W),r=A.res.rt&&A.res.rt[me.id],home=A.f.h===c.id;
  const hc=cuClub(W,A.f.h),ac=cuClub(W,A.f.a),sc=(A.f.sc||[]).map(x=>`<div class="${x.t===(home?0:1)?"":"muted"}">${x.min!=null?x.min+"′ ":"⚽ "}${esc(x.name||(W.players[x.pid]||{}).name||"")} <span class="dim">${esc((x.t===0?hc:ac).short)}</span></div>`).join("");
  const rate=r?r.r:null,rc=rate==null?"":rate>=7.5?"w":rate>=6.5?"":rate>=6?"d":"l";
  appRoot.hidden=false;appRoot.innerHTML=appTop()+`<div class="page" style="max-width:860px"><div class="board"><div class="comp"><span>${esc(cuLabel(W,A.f))} · 경기 종료${A.f.pen?` · 승부차기 ${A.f.pen[0]}:${A.f.pen[1]}`:""}</span>${A.out==="d"&&A.f.pen&&A.f.win?(((A.f.win===A.f.h)===home)?`<span class="w">승부차기 승</span>`:`<span class="l">승부차기 패</span>`):`<span class="${A.out}">${{w:"승리",d:"무승부",l:"패배"}[A.out]}</span>`}</div>
    <div class="vs"><div class="side">${appBadge(hc,46)}<b>${esc(hc.name)}</b></div><div class="mid score">${A.f.g[0]} : ${A.f.g[1]}</div><div class="side">${appBadge(ac,46)}<b>${esc(ac.name)}</b></div></div>
    ${sc?`<div class="foot" style="display:block;font-size:14px">${sc}</div>`:""}</div>${appHLHTML(A.M)}
  <div class="grid" style="margin-top:16px"><div class="stack"><div class="panel"><div class="row" style="justify-content:space-between"><div><h2 style="margin:0">내 경기</h2><div class="muted">${r?[r.min+"분",r.goal?r.goal+"골":"",r.ast?r.ast+"도움":""].filter(Boolean).join(" · "):"출전 안 함"}</div></div><div class="num ${rc}" style="font-size:48px;line-height:1">${rate!=null?rate.toFixed(1):"-"}</div></div>
    ${A.notes.length?`<div style="margin-top:10px">${A.notes.map(n=>`<div>${esc(n)}</div>`).join("")}</div>`:""}</div>
    ${A.M&&A.M.pstats&&typeof cstTable==="function"?`<div class="panel" data-st style="overflow:auto"><h2>선수 평점</h2>${cstTable(A.M.pstats,A.M.teams)}</div>`:""}</div>
  <div class="stack" data-ivbox>${appIVHTML()}</div></div></div>`;if(A.M&&A.M.pstats&&typeof cstEnsureCSS==="function"){cstEnsureCSS()}}
function appIVHTML(){const A=APP.after;if(!A.iv)return`<button class="btn main" data-a="next-week">다음 주로</button>`;
  if(A.ivDone)return`<div class="paper"><div class="mast"><span>말랑 스포츠</span><span>${APP.W.season}시즌 ${A.f.wk}주</span></div><div class="hl">${esc(A.ivDone.hl)}</div><div style="font-size:14px">${esc(A.ivDone.body)}</div></div><div class="muted" style="font-size:14px">${A.ivDone.fx.map(esc).join(" · ")}</div><button class="btn main" data-a="next-week">다음 주로</button>`;
  return`<div class="card"><div class="k">${esc(A.iv.who)} · 믹스트존</div><p style="font-size:17px">“${esc(A.iv.q)}”</p><div class="opts">${A.iv.opts.map((o,j)=>`<button class="opt" data-ans="${j}"><span class="t">${esc(o.tone)}</span><span class="q">${esc(o.text)}</span></button>`).join("")}</div></div><button class="btn" data-a="skip-iv">인터뷰 건너뛰기</button>`}
/* the interview: the question comes from what happened, every answer has a cost or a payoff */
function appMakeIV(f,M,res,x){const W=APP.W,me=x.me,r=x.r,next=wNextFixture(W,wMyClub(W).id);const nf=next&&next.wk>W.week?next:W.fixtures.find(q=>q.wk===W.week+1&&(q.h===me.club||q.a===me.club));const nOpp=nf?W.clubs[nf.h===me.club?nf.a:nf.h]:null;
  const who=["말랑 스포츠 기자","리그 TV 리포터","지역 신문 기자"][(W.week+W.season)%3];const cb=(W.quotes||[]).find(q=>q.callback&&q.pid===me.id);
  let q,ctx;if(cb){cb.callback=false;q=`예전에 “${cb.text}”라고 했잖아요. 지금은 어떻게 생각해요?`;ctx="callback"}
  else if(!r||r.min===0){q=`오늘 벤치에서 끝까지 지켜봤는데, 기분이 어때요?`;ctx="bench"}
  else if(r.goal>=1){q=x.out==="w"?`오늘 ${r.goal>1?r.goal+"골":"결승골 같은 골"}이 터졌네요. 소감 한마디?`:`골은 넣었는데 팀이 ${x.out==="d"?"비겼어요":"졌어요"}. 어떤 기분이에요?`;ctx="goal"}
  else if(x.out==="l"){q=`${x.opp.short}에 졌어요. 뭐가 문제였다고 봐요?`;ctx="loss"}
  else if(x.out==="w"){q=`좋은 승리였어요. 다음 상대${nOpp?" "+nOpp.short:""}전은 어떻게 봐요?`;ctx="win"}
  else if(f.pen&&f.win){const won=f.win===me.club||f.nt&&f.win===cuNTId(me.nat);q=won?`승부차기 끝에 올라갔어요. 그 순간 어땠어요?`:`승부차기에서 떨어졌어요. 어떤 기분이에요?`;ctx=won?"win":"loss"}
  else{q=`무승부예요. 아쉬운 쪽이에요, 만족하는 쪽이에요?`;ctx="draw"}
  const mate=(()=>{const c=wMyClub(W);let best=null,bv=0;for(const id of c.squad){if(id===me.id)continue;const pr=res.rt&&res.rt[id];if(pr&&pr.r>bv){bv=pr.r;best=W.players[id]}}return best})();
  const worst=(()=>{const c=wMyClub(W);let w=null,wv=99;for(const id of c.squad){if(id===me.id)continue;const pr=res.rt&&res.rt[id];if(pr&&pr.min>30&&pr.r<wv){wv=pr.r;w=W.players[id]}}return wv<6.2?w:null})();
  const tgt=nOpp||x.opp,opts=[];
  opts.push({tone:"겸손",text:ctx==="bench"?"감독님 판단을 믿어요. 기회 오면 보여줄게요.":ctx==="loss"?"제가 더 잘했어야 했어요. 다음엔 다를 거예요.":ctx==="draw"?"아쉽지만 배운 게 많은 경기였어요.":"팀이 잘해서 가능했어요. 저는 제 할 일만 했어요.",k:"humble"});
  opts.push({tone:"자신감",text:nOpp?`다음 ${nOpp.short}전은 이깁니다.`:"다음 경기도 이깁니다.",k:"promise",vs:nOpp?nOpp.id:null});
  opts.push(ctx==="bench"?{tone:"불만",text:"솔직히 뛰고 싶어요. 벤치는 제 자리가 아니에요.",k:"complain"}:{tone:"도발",text:`${tgt.short}? 솔직히 우리 상대는 아니죠.`,k:"taunt",vs:tgt.id});
  opts.push(x.out==="l"&&worst?{tone:"동료 감싸기",text:`진 건 다 같이 진 거예요. ${worst.name} 탓 아니에요.`,k:"mate",mate:worst.id}:mate&&x.out!=="l"?{tone:"동료 칭찬",text:`오늘은 ${mate.name} 덕분이에요. 진짜 최고였어요.`,k:"mate",mate:mate.id}:{tone:"농담",text:"배고파서 빨리 끝내고 싶었어요.",k:"joke"});
  return{who,q,ctx,opts}}
function appAnswer(j){const A=APP.after,W=APP.W,o=A.iv.opts[j],me=W.players[W.me.pid],c=wMyClub(W),fx=[];let hl,body;W.quotes=W.quotes||[];
  const say=(kind,vs)=>W.quotes.push({pid:me.id,s:W.season,wk:W.week,text:o.text,kind,vs:vs||null});
  if(o.k==="humble"){W.me.trust=clamp(W.me.trust+.03,0,1);fx.push("감독 신뢰 ↑");hl=`${me.name} “팀이 먼저”`;body=`${c.short}의 ${me.name}는 경기 뒤 공을 동료들에게 돌렸다.`;say("humble")}
  else if(o.k==="promise"){say("promise",o.vs);fx.push("팬 기대 ↑","다음 경기 결과로 평가받음");hl=`${me.name} “다음 경기는 이긴다”`;body=`자신감 넘치는 예고. 지키면 영웅, 못 지키면 놀림감이다.`}
  else if(o.k==="taunt"){say("taunt",o.vs);W.grudge=W.grudge||{};W.grudge[o.vs]={s:W.season,wk:W.week};W.me.fame=clamp(W.me.fame+.03,0,1);fx.push("우리 팬 열광","상대가 다음 맞대결에서 더 거칠게 나옴");hl=`${me.name}, ${W.clubs[o.vs].short} 도발`;body=`“우리 상대는 아니다.” ${W.clubs[o.vs].short} 쪽은 벌써 다음 맞대결을 벼르고 있다.`}
  else if(o.k==="complain"){say("complain");W.me.trust=clamp(W.me.trust-.08,0,1);me.morale=clamp(me.morale+.03,0,1);W.me.fame=clamp(W.me.fame+.02,0,1);fx.push("감독 신뢰 ↓↓","속은 좀 시원함");hl=`${me.name} “벤치는 내 자리 아니다”`;body=`출전 시간에 대한 공개 불만. 감독의 다음 선택이 주목된다.`}
  else if(o.k==="mate"){const m=W.players[o.mate];m.morale=clamp(m.morale+.08,0,1);me.morale=clamp(me.morale+.02,0,1);say("mate");fx.push(`${m.name} 기분 ↑`,"라커룸 분위기 ↑");hl=o.tone==="동료 감싸기"?`${me.name}, 부진한 ${m.name} 감싸`:`${me.name} “오늘은 ${m.name} 덕분”`;body=o.tone==="동료 감싸기"?`패배 뒤 동료를 탓하지 않았다. 라커룸이 단단해졌다는 평.`:`동료를 먼저 챙긴 한마디. ${m.name}도 SNS에 고마움을 남겼다.`}
  else{say("joke");W.me.fame=clamp(W.me.fame+.03,0,1);W.me.trust=clamp(W.me.trust-.01,0,1);fx.push("SNS 반응 ↑","감독은 썩 웃지 않음");hl=`“배고파서 빨리 끝내고 싶었다”`;body=`${me.name}의 엉뚱한 답변이 SNS에서 화제가 됐다.`}
  A.ivDone={hl,body,fx};sNews(W,hl,c.id);wSave(W);const box=appRoot.querySelector("[data-ivbox]");if(box)box.innerHTML=appIVHTML()}
function appNextWeek(){const W=APP.W;W.me.ups=[];sWeekEnd(W);{let g=0;/* a slot with nothing for me (out of the cup, not called up) passes by itself */while(!W.seasonOver&&!sMyFixture(W)&&!(typeof cuMyNT==="function"&&cuMyNT(W))&&g++<15)sWeekEnd(W)}APP.after=null;APP.live=null;appMakeCards(W);wSave(W);appSetClub(wMyClub(W));APP.tab="home";appHome()}
/* the week's cards: what the manager decided and why, a pre-match question when there is a story */
function appMakeCards(W){const me=W.players[W.me.pid],c=wMyClub(W),cards=[];W.cards=cards;if(W.seasonOver)return;const f=sMyFixture(W);
  /* transfer offers from the window: the agent brings them, I decide */
  for(const o2 of (W.pendOffers||[])){const b=W.clubs[o2.cid];if(!b)continue;const L=wLeague(W,b.league),N=NM_NATS[b.nat],ad=sAdaptStart(me,b);cards.push({type:"iv",who:"에이전트",where:"이적 제안",q:`${N.f} ${b.name}(${L.name}, 클럽 수준 ${Math.round(b.lv)})에서 제안이 왔어. 이적료 ${sMoney(o2.fee)}.${ad<1?ad>0?" 말이 통하는 나라라 적응은 금방일 거야.":" 말도 문화도 낯선 곳이라 처음 몇 달은 고생할 거야.":""}`,opts:[{tone:"수락",text:`${b.short}(으)로 간다`,k:"tr_yes",cid:b.id,fee:o2.fee},{tone:"거절",text:"지금 팀에서 더 증명할래",k:"tr_no",cid:b.id}]})}
  W.pendOffers=null;
  for(const x of (W.cbCards||[]))cards.push({type:"info",k:`${x.ico} ${x.k}`,text:x.text});W.cbCards=[];
  if(me.inj>0)cards.push({type:"info",k:"의무팀",text:`부상 회복 중 · ${me.inj}주 더 쉬어야 해`});
  else if(f){const L=sPickXI(W,c.id,{me:W.me}),inXI=L.slots.some(p=>p&&p.id===me.id);if(!inXI)cards.push({type:"info",k:"감독 메모",text:`이번 주 선발 제외 · ${L.why[me.id]||""}`});
    const oppId=f.h===c.id?f.a:f.h,opp=W.clubs[oppId],q=(W.quotes||[]).filter(x=>x.vs===oppId&&x.s===W.season&&!x.done&&(x.kind==="taunt"||x.kind==="promise")).pop();
    if(q)cards.push({type:"iv",who:"리그 TV 리포터",where:"경기 전 인터뷰",q:q.kind==="taunt"?`지난번 ${opp.short} 보고 “우리 상대가 아니다”라고 했죠. 그쪽은 단단히 벼르고 있던데요?`:`이번 ${opp.short}전은 이긴다고 했잖아요. 아직 자신 있어요?`,
      opts:[{tone:"한발 물러서기",text:`${opp.short}도 좋은 팀이에요. 존중합니다.`,k:"back",vs:oppId},{tone:"밀어붙이기",text:"말한 그대로예요. 경기장에서 보여줄게요.",k:"double",vs:oppId},{tone:"회피",text:"경기 얘기는 경기 끝나고 해요.",k:"dodge"}]})}
  }
function appCardAnswer(i,j){const W=APP.W,cd=W.cards[i],o=cd.opts[j],me=W.players[W.me.pid];let msg="";
  if(o.k==="tr_yes"||o.k==="tr_no"){if(o.k==="tr_yes"){const b=W.clubs[o.cid];sMove(W,me,b,o.fee,wRng(W.week*7+W.season));W.me.club=b.id;W.me.trust=.4;W.me.watch=sWatchers(W);W.cards=W.cards.filter(x=>x===cd||!(x.opts&&x.opts[0]&&x.opts[0].k==="tr_yes"));appSetClub(b);W.cards[W.cards.indexOf(cd)]={type:"info",k:"이적",text:`${b.name} 이적 완료 · ${me.adapt<1?"적응 기간 시작":"말이 통하는 곳"}`}}else{me.morale=clamp(me.morale-.02,0,1);W.cards[i]={type:"info",k:"이적 제안",text:"거절했어 · 지금 팀에서 증명하기로"}}wSave(W);appHome();return}
  if(o.k==="back"){if(W.grudge)delete W.grudge[o.vs];for(const q of W.quotes)if(q.vs===o.vs&&!q.done)q.done=true;W.me.fame=clamp(W.me.fame-.01,0,1);W.me.trust=clamp(W.me.trust+.02,0,1);msg="한발 물러섰어 · 상대도 조금 누그러짐 · 감독 신뢰 ↑"}
  else if(o.k==="double"){W.me.fame=clamp(W.me.fame+.02,0,1);me.morale=clamp(me.morale+.03,0,1);W.grudge=W.grudge||{};W.grudge[o.vs]={s:W.season,wk:W.week};msg="밀어붙였어 · 경기가 더 거칠어질 거야 · 결과로 평가받음"}
  else msg="회피 · 기자가 다음에 또 물어볼 거야";
  W.quotes.push({pid:me.id,s:W.season,wk:W.week,text:o.text,kind:o.k});W.cards[i]={type:"info",k:cd.where,text:msg};wSave(W);appHome()}
/* ---------- season end ---------- */
function appSeasonEnd(){const W=APP.W,T=wTable(W,sMyLeague(W)),c=wMyClub(W),me=W.players[W.me.pid],pos=T.findIndex(t=>t.id===c.id)+1,inL=new Set(wLeague(W,sMyLeague(W)).clubs),ps=Object.values(W.players).filter(p=>p.club&&inL.has(p.club));/* the awards of my league, not the world */
  const top=ps.slice().sort((a,b)=>b.s.goals-a.s.goals)[0],mvp=ps.filter(p=>p.s.apps>=8).sort((a,b)=>b.s.rsum/b.s.apps-a.s.rsum/a.s.apps)[0];
  appRoot.innerHTML=appTop()+`<div class="page" style="max-width:860px"><h1>시즌 ${W.season} 종료</h1><p class="sub">${esc(W.clubs[T[0].id].name)} 우승 · ${esc(c.short)} ${pos}위</p>
  <div class="grid"><div class="panel">${appTable(T)}</div><div class="stack"><div class="panel"><h2>시상</h2><div>득점왕 <b>${esc(top.name)}</b> <span class="muted">${esc(W.clubs[top.club].short)} · ${top.s.goals}골</span></div>${mvp?`<div>MVP <b>${esc(mvp.name)}</b> <span class="muted">${esc(W.clubs[mvp.club].short)} · 평점 ${(mvp.s.rsum/mvp.s.apps).toFixed(2)}</span></div>`:""}</div>
  <div class="panel"><h2>내 시즌</h2><div class="kv"><div><b>${me.s.apps}</b><small>경기</small></div><div><b>${me.s.goals}</b><small>골</small></div><div><b>${me.s.ast}</b><small>도움</small></div><div><b>${me.s.apps?(me.s.rsum/me.s.apps).toFixed(2):"-"}</b><small>평점</small></div></div></div>
  <button class="btn main" data-a="new-season">다음 시즌 시작</button></div></div></div>`}
/* ---------- events ---------- */
appRoot.addEventListener("click",e=>{const b=e.target.closest("[data-wfset],[data-pos],button,[data-a]");if(!b)return;const d=APP.draft,a=b.dataset.a;if(b.dataset.hl!=null){appHL(b.dataset.hl);return}if(b.dataset.train){APP.W.me.focus=b.dataset.train;wSave(APP.W);appHome();return}if(b.dataset.tint!=null){APP.W.me.int=+b.dataset.tint;wSave(APP.W);appHome();return}if(b.dataset.ppmp){APP.ppmPick=!APP.ppmPick;appHome();return}if(b.dataset.ppml){APP.W.me.learn={k:b.dataset.ppml,p:0};APP.ppmPick=0;wSave(APP.W);appHome();return}if(b.dataset.ppmc){APP.W.me.learn=null;wSave(APP.W);appHome();return}if(b.dataset.ppmd){const me=APP.W.players[APP.W.me.pid];me.ppm=(me.ppm||[]).filter(k=>k!==b.dataset.ppmd);wSave(APP.W);appHome();return}
  if(b.dataset.tab){APP.tab=b.dataset.tab;appRender();window.scrollTo(0,0);appRoot.scrollTop=0;return}
  if(a==="new-player"){APP.draft=null;appCreate();return}
  if(b.dataset.sign){appSign(+b.dataset.sign);return}
  if(a==="back-create"){APP.W=null;APP.offers=null;appCreate();return}
  if(b.dataset.lg){APP.lgSel=b.dataset.lg;appLeague();return}
  if(a==="back-start"){APP.bodyRun=false;APP.draft=null;APP.W?appHome():appStart();return}
  if(d){
    if(b.dataset.pos){d.pos=b.dataset.pos;d.var=CPOS[d.pos].vars[0].k;d.bonus={};return appRenderCreate()}
    if(b.dataset.var){d.var=b.dataset.var;d.bonus={};return appRenderCreate()}
    if(b.dataset.wfset){const n=+b.dataset.wfset,left=CAR_PTS-Object.values(d.bonus).reduce((x,y)=>x+y,0)-(d.wf-2)*2;if(n<=d.wf||(n-d.wf)*2<=left)d.wf=n;return appRenderCreate()}
    if(b.dataset.nat){d.nat=b.dataset.nat;if(!d.name.trim()||d.autoName){d.name=nmGen(Math.random,d.nat);d.autoName=true}return appRenderCreate()}
    if(a==="rname"){d.name=nmGen(Math.random,d.nat);d.autoName=true;return appRenderCreate()}
    if(b.dataset.foot){d.foot=b.dataset.foot;return appRenderCreate()}
    if(b.dataset.wf){d.wf=clamp(d.wf+ +b.dataset.wf,1,5);return appRenderCreate()}
    if(b.dataset.lk){d.look[b.dataset.lk]=+b.dataset.lv;return appRenderCreate()}
    if(b.dataset.lcy){const k=b.dataset.lcy,n=+b.dataset.n;d.look[k]=((d.look[k]||0)+ +b.dataset.d+n)%n;return appRenderCreate()}
    if(b.dataset.ncy){const N=[7,8,9,10,11,14,17,19,20,21,22,23,27,77,99];const i=N.indexOf(d.num);d.num=N[(Math.max(0,i)+ +b.dataset.ncy+N.length)%N.length];return appRenderCreate()}
    if(b.dataset.num){d.num=+b.dataset.num;return appRenderCreate()}
    if(b.dataset.p){d.bonus[b.dataset.p]=(d.bonus[b.dataset.p]||0)+1;return appRenderCreate()}
    if(b.dataset.m){d.bonus[b.dataset.m]--;if(!d.bonus[b.dataset.m])delete d.bonus[b.dataset.m];return appRenderCreate()}
    if(a==="rand"){d.bonus={};const w=Object.assign({},CW[d.pos]);for(const k in CVAR[d.var])w[k]=(w[k]||0)+CVAR[d.var][k];const ks=Object.keys(w);let n=CAR_PTS-(d.wf-2)*2,g=0;while(n>0&&g++<500){let x=Math.random()*ks.reduce((s,k)=>s+w[k],0);for(const k of ks){x-=w[k];if(x<=0){if((d.bonus[k]||0)<CAR_MAXB){d.bonus[k]=(d.bonus[k]||0)+1;n--}break}}}return appRenderCreate()}
    if(a==="debut"&&d.name.trim()){appDebut();return}}
  if(a==="play"){appPlay();return}
  if(b.dataset.ans!=null){appAnswer(+b.dataset.ans);return}
  if(b.dataset.iv!=null){appCardAnswer(+b.dataset.iv,+b.dataset.o);return}
  if(a==="skip-iv"){APP.after.iv=null;const box=appRoot.querySelector("[data-ivbox]");if(box)box.innerHTML=appIVHTML();return}
  if(a==="next-week"){mlWait(appNextWeek);return}
  if(a==="new-season"){sSeasonEnd(APP.W);wSave(APP.W);appHome();return}
  if(a==="export"){const blob=new Blob([wExport(APP.W)],{type:"application/json"}),u=URL.createObjectURL(blob),l=document.createElement("a");l.href=u;l.download=`mallang-fc-s${APP.W.season}w${APP.W.week}.json`;l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
  if(a==="reset"){if(confirm("지금 커리어를 지우고 새로 시작할까? (먼저 파일로 내보내 두면 나중에 불러올 수 있어)")){wReset();APP.W=null;appStart()}return}});
appRoot.addEventListener("input",e=>{if(e.target.dataset.a==="name"&&APP.draft){/* no redraw while typing: redrawing the box breaks Korean composition (ㄹㅏㅁ instead of 람) */APP.draft.name=e.target.value.slice(0,14);APP.draft.autoName=false;const ok=!!APP.draft.name.trim(),bt=appRoot.querySelector("[data-a=debut]"),h=appRoot.querySelector("[data-namehint]");if(bt)bt.disabled=!ok;if(h)h.hidden=ok}});
appRoot.addEventListener("change",e=>{if(e.target.dataset.a==="lg-nat"){APP.lgSel=e.target.value+"1";appLeague();return}if(e.target.dataset.a==="import"){const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const W=JSON.parse(t);if(W&&W.v===2&&W.players&&W.clubs){APP.W=W;wSave(W);appSetClub(wMyClub(W));appHome()}else alert("말랑 FC 세이브 파일이 아니야")}catch(err){alert("파일을 읽지 못했어")}})}});
appRoot.addEventListener("keydown",e=>e.stopPropagation());
/* the old career screens step aside: the app is the career now */
window.carOpen=appOpen;window.carClose=function(){CAR.match=false;CM=null;carHud.hidden=true;carPause.hidden=true;appOpen()};

/* ===== v94: stat colours, record tables ===== */
function appStatCol(v){return v<45?"#e5534b":v<55?"#f08a3c":v<65?"#f2c94c":v<75?"#a3d65c":v<85?"#3fcf6e":"#3ad1c4"}
const SB_CATS=[["goals","⚽","득점",p=>p.s.goals],["ast","🅰️","도움",p=>p.s.ast],["pts","⚡","공격P",p=>p.s.goals+p.s.ast],["kp","🎯","기회 창출",p=>p.s.kp||0],["rt","⭐","평점",p=>p.s.apps?p.s.rsum/p.s.apps:0],["pom","🏅","MOM",p=>p.s.pom||0],["sh","🔫","슈팅",p=>p.s.sh||0],["dr","💨","드리블",p=>p.s.dr||0],["tk","🛡️","태클",p=>p.s.tk||0],["it","✋","가로채기",p=>p.s.it||0],["sv","🧤","선방",p=>p.s.sv||0],["cs","🧱","클린시트",p=>p.s.cs||0]];
const SB_PG={gk:["gk"],df:["df"],mf:["cm","dm","am"],at:["wg","fw"]};
function appStatBoard(W,lid){const L=wLeague(W,lid),inL=new Set(L.clubs),my=wMyClub(W),scope=APP.sbS==="team"&&my?"team":"lg",k=APP.sbK||"goals",cat=SB_CATS.find(c=>c[0]===k)||SB_CATS[0],f=cat[3];
  const games=Math.max(1,...W.fixtures.filter(x=>x.comp===lid&&x.g).map(x=>x.wk)),minApps=Math.max(1,Math.ceil(games*.4));
  let ps=scope==="team"?my.squad.map(id=>W.players[id]).filter(Boolean):Object.values(W.players).filter(p=>p.club&&inL.has(p.club));
  if(k==="rt")ps=ps.filter(p=>p.s.apps>=(scope==="team"?1:minApps));if(k==="sv")ps=ps.filter(p=>p.pos==="gk");if(k==="cs")ps=ps.filter(p=>p.pos==="gk"||p.pos==="df");const pg=APP.sbP&&SB_PG[APP.sbP];if(pg)ps=ps.filter(p=>pg.includes(p.pos));
  ps=ps.filter(p=>f(p)>0).sort((a,b)=>f(b)-f(a)||b.s.apps-a.s.apps).slice(0,scope==="team"?16:10);const top=ps.length?f(ps[0]):1,meId=W.me&&W.me.pid;
  const val=p=>k==="rt"?f(p).toFixed(2):f(p),wd=p=>Math.max(6,Math.min(100,(k==="rt"?(f(p)-5)/Math.max(.01,top-5):f(p)/top)*100));
  const rows=ps.map((p,i)=>`<div class="sbrow ${p.id===meId?"me":""} ${i===0?"t1":""}" data-pp="${p.id}"><span class="rk">${i<3?["🥇","🥈","🥉"][i]:i+1}</span><canvas data-pv="${p.id}" width="34" height="34"></canvas><div class="nm"><b>${appFlag(p.nat)} ${esc(p.name)}</b><small>${appPosChip(p.pos)} <span class="dim">${scope==="team"?p.s.apps+"경기":esc(W.clubs[p.club].short)}</span></small></div><div class="sbbar"><i style="width:${wd(p)}%"></i></div><span class="num sv">${val(p)}</span></div>`).join("");
  return`<div class="panel sboard"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">📊</h2><div class="seg sbpos">${[["","전체","∗"],["gk","GK","🧤"],["df","DF","🛡️"],["mf","MF","⚙️"],["at","FW","⚡"]].map(([v,t,i])=>`<button class="${(APP.sbP||"")===v?"on":""}" data-sbp="${v}" data-tip="${t}">${i}</button>`).join("")}</div>${my?`<div class="seg sbscope"><button class="${scope==="lg"?"on":""}" data-sbs="lg" data-tip="리그">🌍</button><button class="${scope==="team"?"on":""}" data-sbs="team" data-tip="우리 팀">🏠</button></div>`:""}</div>
   <div class="sbcats">${SB_CATS.map(c=>`<button class="${c[0]===k?"on":""}" data-sbk="${c[0]}"><i>${c[1]}</i>${c[2]}</button>`).join("")}</div>
   <div class="sblist">${rows||`<div class="dim" style="text-align:center;padding:18px;font-size:28px">—</div>`}</div></div>`}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-sbk],[data-sbs],[data-sbp]");if(!t||!APP.W)return;e.stopPropagation();if(t.dataset.sbk)APP.sbK=t.dataset.sbk;if(t.dataset.sbs)APP.sbS=t.dataset.sbs;if(t.dataset.sbp!=null)APP.sbP=t.dataset.sbp;const y=scrollY,sx=(document.querySelector("#mfc .sbcats")||{}).scrollLeft||0;appLeague();const sc=document.querySelector("#mfc .sbcats");if(sc)sc.scrollLeft=sx;scrollTo(0,y)},true);
{const st=document.createElement("style");st.textContent=`
#mfc th{white-space:nowrap}#mfc td.tcn{max-width:150px}#mfc td.tcn span{display:inline-block;max-width:calc(100% - 22px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;margin-left:4px}#mfc th.w,#mfc td.w{color:#5fe08a}#mfc th.d,#mfc td.d{color:#c9c9c9}#mfc th.l,#mfc td.l{color:#ff7b7b}@media(max-width:640px){#mfc .hide-s{display:none}#mfc .sbrow{grid-template-columns:26px 34px minmax(0,1fr) 44px 42px;gap:6px}}
#mfc .grid>*,#mfc .stack>*{min-width:0}#mfc .sboard{max-width:100%;overflow:hidden}#mfc .sbcats{display:flex;gap:6px;overflow-x:auto;padding:10px 0 8px;scrollbar-width:none}#mfc .sbcats::-webkit-scrollbar{display:none}
#mfc .sbcats button{flex:none;display:flex;align-items:center;gap:5px;font:inherit;font-size:13px;border:0;border-radius:20px;padding:7px 12px;background:#0004;color:#fff;cursor:pointer;transition:background .2s,transform .15s}#mfc .sbcats button i{font-style:normal}#mfc .sbcats button.on{background:#ffd23f;color:#1a1a1a;transform:translateY(-1px)}
#mfc .sbscope button,#mfc .sbpos button{font-size:15px}#mfc .sbpos{margin-left:auto}
#mfc .sblist{display:flex;flex-direction:column;gap:5px}#mfc .sbrow{display:grid;grid-template-columns:30px 34px minmax(0,1fr) 70px 46px;gap:8px;align-items:center;padding:5px 8px;border-radius:10px;background:#0002;cursor:pointer;animation:sbin .3s ease-out backwards}
#mfc .sbrow:nth-child(2){animation-delay:.03s}#mfc .sbrow:nth-child(3){animation-delay:.06s}#mfc .sbrow:nth-child(4){animation-delay:.09s}#mfc .sbrow:nth-child(5){animation-delay:.12s}#mfc .sbrow:nth-child(n+6){animation-delay:.15s}
@keyframes sbin{from{opacity:0;transform:translateX(-10px)}}
#mfc .sbrow.me{outline:2px solid #ffd23f}#mfc .sbrow.t1{background:#ffd23f1f}#mfc .sbrow .rk{text-align:center;font-weight:700}#mfc .sbrow canvas{border-radius:8px}
#mfc .sbrow .nm{display:flex;flex-direction:column;min-width:0}#mfc .sbrow .nm b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px}#mfc .sbrow .nm small{display:flex;gap:6px;align-items:center;font-size:11px}
#mfc .sbbar{height:8px;background:#0005;border-radius:4px;overflow:hidden}#mfc .sbbar i{display:block;height:100%;background:linear-gradient(90deg,#3fcf6e,#ffd23f);border-radius:4px;animation:sbgrow .5s ease-out}@keyframes sbgrow{from{width:0}}
#mfc .sbrow .sv{text-align:right;font-size:17px}`;document.head.appendChild(st)}

{const st=document.createElement("style");st.textContent=`#mfc .mebars{display:flex;flex-direction:column;gap:5px;margin-top:6px;max-width:260px}#mfc .mebars .mbr{display:flex;align-items:center;gap:8px}#mfc .mebars i{font-style:normal;font-size:14px;width:18px}#mfc .mebars span{flex:1;height:8px;border-radius:4px;background:#0005;overflow:hidden}#mfc .mebars u{display:block;height:100%;text-decoration:none;transition:width .5s}`;document.head.appendChild(st)}
