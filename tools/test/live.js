const {chromium}=require('playwright');const URL=process.env.FB||'http://localhost:8767/';
(async()=>{const b=await chromium.launch();let errs=0;
for(const [mode,o] of [["pc",{viewport:{width:1440,height:900}}],["mob",{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}]]){
const pg=await (await b.newContext(o)).newPage();pg.on('pageerror',e=>{errs++;console.log("ERR",mode,e.message,(e.stack||"").split("\n")[1])});pg.on('console',m=>{if(m.type()==="error"){errs++;console.log("CERR",mode,m.text())}});
await pg.addInitScript(()=>{localStorage.removeItem('kk-career')});await pg.goto(URL);await pg.waitForTimeout(1500);
await pg.click('[data-pp="wg"]');await pg.fill('.cname','번개발');await pg.click('[data-go]');await pg.waitForTimeout(500);await pg.screenshot({path:`/tmp/fbl_${mode}_hub.png`});
await pg.click('[data-play]');await pg.waitForTimeout(500);const c0=await pg.evaluate(()=>CM.clock);
if(mode==="pc"){await pg.keyboard.down('ArrowRight');await pg.waitForTimeout(1500);await pg.keyboard.up('ArrowRight');await pg.keyboard.press('KeyS')}else await pg.waitForTimeout(1500);
await pg.waitForTimeout(1500);const c1=await pg.evaluate(()=>CM.clock);await pg.screenshot({path:`/tmp/fbl_${mode}_match.png`});
console.log(mode,"실시간 3초 동안 경기 시계",(c1-c0).toFixed(2),"초 | sfx",await pg.evaluate(()=>typeof sfx),"| 터치",await pg.evaluate(()=>document.documentElement.classList.contains("touch")),"| 내 위치 변화",await pg.evaluate(()=>Math.round(CM.me.x)));
await pg.keyboard.press('Escape');await pg.waitForTimeout(300);console.log(mode,"일시정지",await pg.evaluate(()=>CAR.paused));}
console.log("errors",errs);await b.close()})();
