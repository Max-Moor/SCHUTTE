// npm i playwright, puis : node tests/moteur.js
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage();let ko=0;p.on('pageerror',e=>{ko++;console.log(e.message)});
await p.goto('file://'+path.join(__dirname,'..','index.html'));
ko+=await p.evaluate(()=>{let k=0;for(let i=0;i<4000;i++){const s={};for(const c of KR.CATS){const r=['',...c.o.map(x=>x[0])];s[c.id]=r[Math.floor(Math.random()*r.length)]}const t=1+Math.floor(Math.random()*23),f=KR.solve(t,s);if(!f||KR.sum(f)!=t)k++}return k});
console.log(ko?'ÉCHEC : '+ko:'OK : 4000 compositions ajustées au mètre près');await b.close();process.exit(ko?1:0)})()
