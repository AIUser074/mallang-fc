/* 커리어 스모크: 선수 만들기 → 홈 탭 → 경기 끝 → 결과 → 다음 주 (PC·모바일, 에러 0) */
const {chromium}=require('playwright');const URL=process.env.FB||'http://localhost:8767/';
(async()=>{const b=await chromium.launch();let errs=0;
for(const mode of (process.env.MODES||"pc,mob").split(",")){
const ctx=mode==="pc"?await b.newContext({viewport:{width:1440,height:900}}):await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const pg=await ctx.newPage();pg.on('pageerror',e=>{errs++;console.log("ERR",mode,e.message,(e.stack||"").split("\n")[1])});
await pg.addInitScript(()=>{localStorage.clear()});
await pg.goto(URL);await pg.waitForTimeout(1500);await pg.screenshot({path:`/tmp/fb_${mode}_1start.png`});
await pg.click('[data-a=new-player]');await pg.waitForTimeout(300);await pg.fill('[data-a=name]','번개발');await pg.click('[data-pos=wg]');
await pg.screenshot({path:`/tmp/fb_${mode}_2create.png`,fullPage:true});
await pg.click('[data-a=debut]');await pg.waitForSelector('[data-sign]');await pg.click('[data-sign] >> nth=-1');await pg.waitForTimeout(500);await pg.screenshot({path:`/tmp/fb_${mode}_3home.png`,fullPage:true});
for(const t of ["team","league","me","rec","home"]){await pg.click(`nav [data-tab=${t}]`);await pg.waitForTimeout(150)}
await pg.click('[data-a=play]');await pg.waitForTimeout(2500);await pg.screenshot({path:`/tmp/fb_${mode}_4match.png`});
console.log(mode,await pg.evaluate(()=>{if(!CAR.match)return "빠른 시뮬(명단 제외)";let i=0;try{for(;i<30000&&CM&&CM.phase!=="end";i++)cmStep(1/60)}catch(e){return e.stack}return i+" "+(CM&&CM.phase)}));await pg.waitForTimeout(2800);
await pg.screenshot({path:`/tmp/fb_${mode}_5result.png`,fullPage:true});
const a=await pg.$('[data-talk=iv]');if(a){await a.click();await pg.waitForTimeout(300);await pg.click('#scene [data-sco="0"]');await pg.waitForTimeout(200);await pg.screenshot({path:'/tmp/iv_'+mode+'.png'}).catch(()=>{});await pg.click('#scene [data-sco]');await pg.waitForTimeout(200)}
await pg.click('[data-a=next-week]');await pg.waitForTimeout(400);
console.log(mode,await pg.evaluate(()=>{const W=wLoad();return JSON.stringify({week:W.week,games:(W.games||[]).length})}));
await ctx.close()}
console.log("errors",errs);await b.close()})();
