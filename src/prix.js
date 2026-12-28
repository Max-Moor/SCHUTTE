// Prix : listes intégrées au site (src/prix.json), qu'une liste Excel chargée sur l'appareil peut remplacer.
const Prix=(()=>{const KEY='kr2-px',G=['gen','meno','pro'];
let db;const all=()=>{if(!db)try{db=JSON.parse(localStorage.getItem(KEY))||{}}catch{db={}}return db};
const get=g=>all()[g]||(typeof PRIX=='undefined'?null:PRIX[g]);
const same=(a,b)=>{const k=Object.keys(a);return k.filter(n=>b[n]&&Math.abs(a[n][0]-b[n][0])<.02).length>k.length*.95};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(all()));return true}catch{return false}};
const u16=(b,i)=>b[i]|b[i+1]<<8,u32=(b,i)=>(u16(b,i)|u16(b,i+2)<<16)>>>0,bytes=async b=>new Uint8Array(await b.arrayBuffer());
// lit seulement les parties utiles du fichier : les « Offer Sheets » avec photos pèsent 180 Mo
async function unzip(f,want){const q=await bytes(f.slice(Math.max(0,f.size-65557)));let e=q.length-22;while(e>=0&&u32(q,e)!=0x06054b50)e--;if(e<0)throw 0;
 const d=await bytes(f.slice(u32(q,e+16),u32(q,e+16)+u32(q,e+12))),o={};for(let i=0;i+46<=d.length&&u32(d,i)==0x02014b50;){const n=u16(d,i+28),nm=new TextDecoder().decode(d.subarray(i+46,i+46+n));if(want.includes(nm)){const at=u32(d,i+42),h=await bytes(f.slice(at,at+30)),s=at+30+u16(h,26)+u16(h,28),z=f.slice(s,s+u32(d,i+20));o[nm]=await(u16(d,i+10)?new Response(z.stream().pipeThrough(new DecompressionStream('deflate-raw'))):new Response(z)).text()}i+=46+n+u16(d,i+30)+u16(d,i+32)}return o}
async function read(f){const S='xl/sharedStrings.xml',W='xl/worksheets/sheet1.xml',z=await unzip(f,[S,W]);if(!z[W])throw 0;
 const X=s=>new DOMParser().parseFromString(s,'application/xml'),T=z[S]?[...X(z[S]).getElementsByTagName('si')].map(s=>[...s.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
 const rows=[...X(z[W]).getElementsByTagName('row')].map(r=>{const o=[];for(const c of r.getElementsByTagName('c')){const v=c.getElementsByTagName('v')[0],k=(c.getAttribute('r')||'').replace(/\d/g,'');let n=0;for(const x of k)n=n*26+x.charCodeAt(0)-64;if(v&&n)o[n-1]=c.getAttribute('t')=='s'?T[+v.textContent]:v.textContent}return o});
 const h=rows.findIndex(r=>r.some(c=>/\bEAN\b/i.test(c||'')));if(h<0)throw 0;const e=rows[h].findIndex(c=>/\bEAN\b/i.test(c||''));
 let date='';for(const r of rows.slice(0,h))for(const c of r)date=/\d\d\.\d\d\.\d{4}/.exec(c||'')?.[0]||date;
 const p={},num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return n>0?Math.round(n*100)/100:null};for(const r of rows.slice(h+1)){const k=String(r[e]||'').replace(/\D/g,''),a=num(r[e+4]);if(k&&a)p[k]=[a,num(r[e+5]),num(r[e+2])||1]}
 if(Object.keys(p).length<50)throw 0;return{date,p}}
const tag=n=>/hagebau|meno/i.test(n)?'meno':/pro.?coop/i.test(n)?'pro':'';
// erreurs : 'bad' illisible, sinon le tarif auquel le fichier appartient vraiment
async function load(g,f,arts){const w=tag(f.name);if(w&&w!=g)throw w;if(g=='meno'&&!w)throw 'gen';let r;try{r=await read(f)}catch{throw 'bad'}
 const p={};for(const nr in arts){const v=arts[nr].e&&r.p[arts[nr].e.replace(/\D/g,'')];if(v)p[nr]=v}if(!Object.keys(p).length)throw 'bad';
 for(const o of G)if(o!=g&&get(o)&&same(p,get(o).p))throw o;
 all()[g]={n:f.name,d:r.date,p};if(!save())throw 'full';return Object.keys(p).length}
return{G,load,get,own:g=>!!all()[g],of:(g,nr)=>get(g)?.p[nr],del(g){delete all()[g];save()}}})();
