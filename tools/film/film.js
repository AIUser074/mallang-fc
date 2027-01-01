/* 경기 하나를 처음부터 끝까지 영상으로: node tools/film/film.js 전술A 전술B 시드 out.mp4 (로컬 서버 8767 필요) */
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const [,,A,B,seed,out,maxs]=process.argv,FPS=20;
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.clock.install({time:new Date('2026-12-26T12:00:00Z')});await pg.goto('http://localhost:8767/');await pg.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));await pg.clock.runFor(1500);
await pg.addScriptTag({content:fs.readFileSync(__dirname+'/styles.js','utf8')+`;window.wC=function(a,b,seed){const ST=lvST(),mk=(s,c)=>({name:s,color:c,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75});return {seed,me:null,rec:true,teams:[mk(a,"#e8423f"),mk(b,"#3f7be8")]}}`});
await pg.evaluate(([a,b,s])=>{carWatch(wC(a,b,s));const r=document.getElementById('mfc');if(r)r.style.display='none'},[A,B,+seed]);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
let n=0;const t0=Date.now();for(;;){await pg.clock.runFor(1000/FPS);const r=await pg.evaluate(()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];return [c.toDataURL('image/jpeg',.85),CM.phase,CM.clock,CM.score+'',c.width]});
 if(!ff.stdin.write(Buffer.from(r[0].split(',')[1],'base64')))await new Promise(z=>ff.stdin.once('drain',z));n++;if(n%600===0)console.log(n,r[2].toFixed(1),r[3],((Date.now()-t0)/1000).toFixed(0)+'s');if(r[1]==='end'||maxs&&r[2]>+maxs||n>12000){console.log('end',r[2],r[3],n,r[4],((Date.now()-t0)/1000).toFixed(0)+'s');break}}
ff.stdin.end();await new Promise(z=>ff.on('close',z));await b.close()})();
