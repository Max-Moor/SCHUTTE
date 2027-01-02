// Prix : listes chiffrées dans le site, une clé par type de client. Le code commercial ouvre toutes les clés ;
// un lien client ne porte que la sienne ; un fichier client ne contient que sa liste. Une liste Excel chargée sur l'appareil passe devant.
const Prix=(()=>{const KEY='kr2-px',G=['gen','meno','pro'];
let db;const all=()=>{if(!db)try{db=JSON.parse(localStorage.getItem(KEY))||{}}catch{db={}}return db};
const X=typeof PRIXC=='undefined'?null:PRIXC,E=typeof ENS=='undefined'?null:ENS,KK='kr2-k',open={};let audit=null,full=false;
const b2=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b1=u=>btoa(String.fromCharCode(...u)),url=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unurl=s=>s.replace(/-/g,'+').replace(/_/g,'/');
const keys=()=>{try{return JSON.parse(localStorage.getItem(KK))||{}}catch{return{}}};
async function dec(blob,k){const d=b2(blob),q=await crypto.subtle.importKey('raw',b2(k),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},q,d.slice(12))))}
const tryOpen=async(g,k)=>{if(!X?.l[g]||!k)return;try{open[g]=await dec(X.l[g],k)}catch{}};
// au démarrage : clés déjà connues de l'appareil, ou clé du lien client
async function init(link){if(E){if(E.p)open[E.g]=E.p;return}if(link){if(link.q)await tryOpen(link.g||'gen',unurl(String(link.q)));return}
 const k=keys();full=!!k.f;await Promise.all(G.map(g=>tryOpen(g,k[g])));if(full&&k.audit)try{audit=await dec(X.a,k.audit)}catch{}}
async function unlock(code){const c=code.toUpperCase().replace(/[^A-Z0-9]/g,''),T=new TextEncoder();if(!X||c.length<10)return false;const m=await crypto.subtle.importKey('raw',T.encode(c),'PBKDF2',false,['deriveBits']),M=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b2(X.s),iterations:X.n},m,256));
 const K={f:1};for(const t of[...G,'audit']){const h=T.encode(t),u=new Uint8Array(32+h.length);u.set(M);u.set(h,32);K[t]=b1(new Uint8Array(await crypto.subtle.digest('SHA-256',u)).slice(0,16))}
 let A0;try{A0=await dec(X.a,K.audit)}catch{return client(M)}audit=A0;
 try{localStorage.setItem(KK,JSON.stringify(K))}catch{}full=true;await Promise.all(G.map(g=>tryOpen(g,K[g])));return true}
// prix SCHÜTTE : même clé que le contrôle des prix, réservée à l'espace commercial
async function serie(){const k=keys();if(!full||!k.audit||!X?.q)return null;try{return await dec(X.q,k.audit)}catch{return null}}
async function schutte(){if(!X?.c)return null;const k=full?(await serie())?.ek:keys().ek;if(!k)return null;try{return await dec(X.c,k)}catch{return null}}
// code client : il n'ouvre qu'une liste, et l'appareil oublie les autres
async function client(M){const q=await crypto.subtle.importKey('raw',M,'AES-GCM',false,['decrypt']);for(const v of X.d||[]){let o;try{const d=b2(v);o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},q,d.slice(12))))}catch{continue}
 const k=keys(),n={};if(!k.f){if(o.g=='ek')for(const g of G)if(k[g])n[g]=k[g];if(o.g!='ek'&&k.ek)n.ek=k.ek}n[o.g]=o.k;try{localStorage.setItem(KK,JSON.stringify(n))}catch{}full=false;audit=null;for(const g of G)delete open[g];await Promise.all(G.map(g=>tryOpen(g,n[g])));return o.g}return false}
const mine=()=>{if(full)return'';const k=keys();return G.find(g=>k[g])||''};
// avant de confier l'écran au client : l'appareil oublie les prix des autres types
function lock(g){const k=keys(),n={};if(k[g])n[g]=k[g];try{localStorage.setItem(KK,JSON.stringify(n))}catch{}full=false;audit=null;for(const x of G)if(x!=g)delete open[x]}
const get=g=>(full||E||all()[g]&&keys()[g]||!X?all()[g]:null)||open[g];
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
return{mine,serie:async()=>(await serie())?.codes||null,schutte,G,load,get,init,unlock,lock,get full(){return full},get audit(){return audit},key:g=>keys()[g]?url(keys()[g]):'',own:g=>!!all()[g],of:(g,nr)=>get(g)?.p[nr],del(g){delete all()[g];save()}}})();

// Classeur Excel (.xlsx) minimal : une feuille par tableau, sans dépendance
const Xlsx=(()=>{const T=new TextEncoder(),tab=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),crc=u=>{let c=-1;for(const b of u)c=tab[(c^b)&255]^c>>>8;return~c>>>0},e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'');
const col=i=>i>25?col((i/26|0)-1)+col(i%26):String.fromCharCode(65+i);
// style : 1 en-tête, 2 euro, 3 pourcentage
function sheet(S){const st=(r,c)=>r?S.f?.[c]||0:1;return`<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${S.w.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${S.r.map((r,i)=>`<row r="${i+1}">${r.map((v,c)=>v==null||v===''?'':typeof v=='number'?`<c r="${col(c)}${i+1}" s="${st(i,c)}"><v>${v}</v></c>`:`<c r="${col(c)}${i+1}" s="${st(i,c)}" t="inlineStr"><is><t>${e(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData>${S.r.length>1?`<autoFilter ref="A1:${col(S.w.length-1)}${S.r.length}"/>`:''}</worksheet>`}
return S=>{const X='<?xml version="1.0" encoding="UTF-8"?>',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/',M='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const F={'[Content_Types].xml':`${X}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/>${S.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="${M}worksheet+xml"/>`).join('')}</Types>`,
 '_rels/.rels':`${X}<Relationships xmlns="${P}relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':`${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${S.map((s,i)=>`<sheet name="${e(s.n)}" sheetId="${i+1}" r:id="r${i+1}"/>`).join('')}</sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':`${X}<Relationships xmlns="${P}relationships">${S.map((_,i)=>`<Relationship Id="r${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rs" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
 'xl/styles.xml':`${X}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00 &quot;€&quot;"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9E9E7"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`};
 S.forEach((s,i)=>F[`xl/worksheets/sheet${i+1}.xml`]=sheet(s));
 const out=[],dir=[];let at=0;const h=(sig,n,d,c,x)=>{const v=new DataView(new ArrayBuffer(sig==0x04034b50?30:46));let o=0;const w=(b,x)=>{b==4?v.setUint32(o,x,true):v.setUint16(o,x,true);o+=b};w(4,sig);if(sig!=0x04034b50)w(2,20);w(2,20);w(2,0x800);w(2,0);w(2,0);w(2,0x5c21);w(4,c);w(4,d.length);w(4,d.length);w(2,n.length);w(2,0);if(sig!=0x04034b50){w(2,0);w(2,0);w(2,0);w(4,0);w(4,x)}return new Uint8Array(v.buffer)};
 for(const k in F){const n=T.encode(k),d=T.encode(F[k]),c=crc(d);out.push(h(0x04034b50,n,d,c),n,d);dir.push(h(0x02014b50,n,d,c,at),n);at+=30+n.length+d.length}
 const L=dir.reduce((a,x)=>a+x.length,0),z=new DataView(new ArrayBuffer(22)),N=dir.length/2;z.setUint32(0,0x06054b50,true);z.setUint16(8,N,true);z.setUint16(10,N,true);z.setUint32(12,L,true);z.setUint32(16,at,true);
 return new Blob([...out,...dir,z.buffer],{type:M+'sheet'})}})();
