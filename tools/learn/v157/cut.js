const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
const [,,A,B,seed,out,maxs]=process.argv,FPS=20;
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.clock.install({time:new Date('2026-12-26T12:00:00Z')});await pg.goto('http://localhost:8767/');await pg.clock.pauseAt(new Date('2026-12-26T12:01:00Z'));await pg.clock.runFor(1500);
await pg.addScriptTag({content:fs.readFileSync('/home/claude/work/wonder/lv.js','utf8')+`;window.wC=function(a,b,seed){const ST=lvST(),mk=(s,c)=>({name:s,color:c,phil:"pulse",tac:ST[s].tac,shape:CSHAPES[ST[s].shape],pi:ST[s].pi,lv:75});return {seed,me:null,rec:true,teams:[mk(a,"#e8423f"),mk(b,"#3f7be8")]}}`});
await pg.evaluate(([a,b,s])=>{carWatch(wC(a,b,s));const r=document.getElementById('mfc');if(r)r.style.display='none'},[A,B,+seed]);
let seen={},cutAt=null,n=0,prev=0;for(let i=0;i<6000&&n<30;i++){await pg.clock.runFor(50);const s=await pg.evaluate(()=>[CM.cut||0,CM.rs&&CM.rs.type,CM.clock,cmMT(CM),CM.phase]);if(s[0]!==prev){prev=s[0];if(s[1]!=='ko'&&!(seen[s[1]]>0)){seen[s[1]]=1;cutAt=i;console.log(s.join(' '))}}
 if(cutAt!=null){const d=i-cutAt;if([0,4,6,8,14].includes(d)){await pg.screenshot({path:`/home/claude/work/sp/c${String(n).padStart(2,'0')}.jpg`,type:'jpeg',quality:80});n++}if(d>14)cutAt=null}}
await b.close()})();
