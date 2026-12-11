const {chromium,devices}=require('playwright');const URL=process.env.FB||'http://localhost:8767/';
(async()=>{const b=await chromium.launch();let errs=0;
for(const mode of (process.env.MODES||"pc,mob").split(",")){
const ctx=mode==="pc"?await b.newContext({viewport:{width:1440,height:900}}):await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const pg=await ctx.newPage();pg.on('pageerror',e=>{errs++;console.log("ERR",mode,e.message,(e.stack||"").split("\n")[1])});
await pg.addInitScript(()=>{localStorage.setItem('kk-tut','1');localStorage.removeItem('kk-career')});
await pg.goto(URL);await pg.waitForTimeout(1500);
await pg.screenshot({path:`/tmp/fb_${mode}_1create.png`});
await pg.click('[data-pp="wg"]');await pg.click('[data-vv="cut"]');for(let i=0;i<4;i++)await pg.click('[data-p="pac"]');
await pg.fill('.cname','번개발');await pg.click('[data-go]');await pg.waitForTimeout(400);await pg.screenshot({path:`/tmp/fb_${mode}_3hub.png`});
await pg.click('[data-play]');await pg.waitForTimeout(2500);await pg.screenshot({path:`/tmp/fb_${mode}_4match.png`});
console.log(await pg.evaluate(()=>{let i=0;try{for(;i<30000&&CM&&CM.phase!=="end";i++)cmStep(1/60)}catch(e){return e.stack}return i+" "+(CM&&CM.phase)}));await pg.waitForTimeout(2500);
await pg.screenshot({path:`/tmp/fb_${mode}_6result.png`});
console.log(mode,await pg.evaluate(()=>JSON.stringify({scr:CAR.scr,games:CAR.save.games.length,test:CAR.testRun})));
await ctx.close()}
console.log("errors",errs);await b.close()})();
