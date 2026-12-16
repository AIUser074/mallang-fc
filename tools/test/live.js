/* 실시간 진행·입력·일시정지·소리·터치 (PC·모바일 가로) */
const {chromium}=require('playwright');const URL=process.env.FB||'http://localhost:8767/';
(async()=>{const b=await chromium.launch();let errs=0;
for(const [mode,o] of [["pc",{viewport:{width:1440,height:900}}],["mob",{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}]]){
const pg=await (await b.newContext(o)).newPage();pg.on('pageerror',e=>{errs++;console.log("ERR",mode,e.message,(e.stack||"").split("\n")[1])});pg.on('console',m=>{if(m.type()==="error"){errs++;console.log("CERR",mode,m.text())}});
await pg.addInitScript(()=>{localStorage.clear()});await pg.goto(URL);await pg.waitForTimeout(1500);
await pg.click('[data-a=new-player]');await pg.waitForTimeout(300);await pg.fill('[data-a=name]','번개발');await pg.click('[data-pos=wg]');await pg.click('[data-a=debut]');await pg.waitForSelector('[data-sign]');await pg.click('[data-sign] >> nth=-1');await pg.waitForTimeout(500);
/* 선발로 고정해 실시간 조종 확인 */
await pg.evaluate(()=>{APP.W.me.trust=1;wSave(APP.W)});
await pg.click('[data-a=play]');await pg.waitForTimeout(800);
const st=await pg.evaluate(()=>({match:!!CAR.match,human:!!(CM&&CM.me&&CM.me.human),off:CM&&CM.meOff||0}));
const c0=await pg.evaluate(()=>CM.clock),x0=await pg.evaluate(()=>CM.me?CM.me.x:0);
if(mode==="pc"){await pg.keyboard.down('ArrowRight');await pg.waitForTimeout(1500);await pg.keyboard.up('ArrowRight');await pg.keyboard.press('KeyS')}else await pg.waitForTimeout(1500);
await pg.waitForTimeout(1500);const c1=await pg.evaluate(()=>CM.clock);await pg.screenshot({path:`/tmp/fbl_${mode}_match.png`});
console.log(mode,JSON.stringify(st),"실시간 3초 동안 경기 시계",(c1-c0).toFixed(2),"초 | sfx",await pg.evaluate(()=>typeof sfx),"| 터치",await pg.evaluate(()=>document.documentElement.classList.contains("touch")),"| 내 위치 변화",await pg.evaluate(x=>CM.me?Math.round(CM.me.x-x):"벤치",x0));
await pg.keyboard.press('Escape');await pg.waitForTimeout(300);console.log(mode,"일시정지",await pg.evaluate(()=>CAR.paused));}
console.log("errors",errs);await b.close()})();
