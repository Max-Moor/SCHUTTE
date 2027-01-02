{
const A=DATA.a,M=DATA.m,$=s=>document.querySelector(s),MAX=23;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const IDS=CATS.map(c=>c.id),CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const fresh=()=>({k:'d'+Date.now(),client:'',city:'',contact:'',mail:'',date:today(),total:0,sel:{},order:[...IDS],man:{},f:'',s:1,g:Prix.mine()||'gen'});
// importance des familles quand la place manque, et ordre dans les liens (figé). L'ordre d'implantation, lui, est celui de CATS.
const PK=['AB','IN','MS','HZ','MSV','KU','KP','VZ','KW','WC','RB','RS'];
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const nl=(navigator.language||'fr').slice(0,2);
// Liens : #c=… questionnaire envoyé à un client, #r=… sélection renvoyée
const SITE='https://max-moor.github.io/SCHUTTE/',base=()=>location.protocol.startsWith('http')&&!window.HOTE?location.origin+location.pathname:SITE;
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=x=>{try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return o&&typeof o=='object'?o:null}catch{return null}};
const readHash=()=>{const m=/^#([cr])=([\w-]+)$/.exec(location.hash),o=m&&dec(m[2]);return o?{t:m[1],o}:null};
const txt=(v,n=80)=>typeof v=='string'?v.slice(0,n):'',isMail=v=>/^[^\s@?&,;]+@[^\s@?&,;]+\.[^\s@?&,;]+$/.test(v||'');
const tarOk=g=>Prix.G.includes(g)?g:'gen',EF=typeof ENS=='undefined'?null:ENS,link0=EF?{t:'c',o:EF}:readHash(),INV=link0?.t=='c'?link0.o:null,IID=EF?'f':location.hash,K=INV?'kr2c-':'kr2-';
const packSel=sel=>PK.map(i=>i in sel?(sel[i]?CAT[i].o.findIndex(o=>o[0]==sel[i])+1:0):'x').join('');
function unpack(o){const sel={};[...txt(o.s,12)].forEach((v,i)=>{if(v=='x'||!PK[i])return;const k=CAT[PK[i]].o[+v-1];sel[PK[i]]=k?k[0]:''});return{sel:dedup(sel)}}
// fixations déjà présentes dans le rayon « Fixation de tubes » : les modules combinés passent en version simple
function dedup(s){if(s&&s.RB){if(s.HZ=='HZ2')s.HZ='HZ1';if(s.KU=='KU3')s.KU='KU1'}return s}

let cfg={lang:T[nl]?nl:'fr',prio:[...PK],hz:'n',...store.get(K+'cfg',{}),prio:[...PK],hz:'n'};
const sum0=s=>IDS.some(i=>s&&s[i]);
let st={...fresh(),...store.get(K+'now',{})};
if(![1,2,3,4,5].includes(st.s)||!store.get(K+'now',{}).s)st.s=sum0(st.sel)?4:1;st.man=st.man||{};dedup(st.sel);
if(INV){if(st.inv!=IID){st={...fresh(),client:txt(INV.n),city:txt(INV.y),total:Math.min(MAX,Math.max(0,INV.t|0)),g:tarOk(INV.g),inv:IID};if(T[INV.l])cfg.lang=INV.l}st.client=st.client||txt(INV.n);st.city=st.city||txt(INV.y)}
function receive(o){ // sélection reçue : devient le projet courant, le précédent est conservé
 if(Object.values(st.sel).some(Boolean)){const l=store.get(K+'files',[]).filter(f=>f.k!=st.k);l.unshift(st);store.set(K+'files',l)}
 st={...fresh(),client:txt(o.n),city:txt(o.y),contact:txt(o.k),date:/^\d{4}-\d\d-\d\d$/.test(o.d)?o.d:today(),total:Math.min(MAX,Math.max(0,o.t|0)),...unpack(o),g:tarOk(o.g),len:1,s:4};history.replaceState(null,'',location.pathname+location.search)}
let got=false;if(link0?.t=='r'){receive(link0.o);got=true}
// à la souris, on clique ; au doigt, on touche
const MOUSE=matchMedia('(hover:hover) and (pointer:fine)').matches,say=s=>MOUSE?s.replace(/^Touchez /,'Cliquez sur ').replace(/^Tik op/,'Klik op').replace(/^Tippen Sie auf/,'Klicken Sie auf').replace('antippen','anklicken').replace(/^Tap /,'Click '):s;
const t=(k,v={})=>say(T[cfg.lang][k]??k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');
const tr=o=>o[cfg.lang],li=['fr','nl','de','en'];
const TAR=()=>[['gen',t('gen')],['meno','Meno'],['pro','ProCoop']],tarLogo=g=>LOGOS[g]?`<img src="${LOGOS[g]}" alt="${g=='meno'?'Meno':'ProCoop'}">`:'';
const euro=v=>v==null?'–':v.toLocaleString({fr:'fr-BE',nl:'nl-BE',de:'de-DE',en:'en-GB'}[cfg.lang],{style:'currency',currency:'EUR'}).replace(/[\u202f\u00a0]/g,'\u00a0');
const px=nr=>Prix.of(st.g,nr);
// quantité de première commande : colonne U.E. des listes, identique pour tous les types de client
const qty=nr=>QTE[nr]||0,pcs=n=>t(n>1?'pcs':'pc',{n:n.toLocaleString({fr:'fr-BE',nl:'nl-BE',de:'de-DE',en:'en-GB'}[cfg.lang])});
const nm=a=>a.n?.[li.indexOf(cfg.lang)]||a.d;
const lab=s=>{s=s.replace('Plastitrenner','Plastiktrenner').replace('Tego - ','Tego ').replace(/(\d)mm/,'$1 mm');return cfg.lang=='de'||!LAB[s]?s:LAB[s][li.indexOf(cfg.lang)]};
const grp=g=>GRP[g]?GRP[g][li.indexOf(cfg.lang)]:g;
const mod=k=>M[k=='HZ1'&&cfg.hz=='n'?'HZ1n':k];
const met=k=>k?M[k].n:0;
const sum=(s=st.sel)=>IDS.reduce((a,i)=>a+met(s[i]),0);
const optName=k=>{for(const c of CATS)for(const o of c.o)if(o[0]==k)return tr(o[1])};
const codes=k=>M[k].c.join(' + ');
const nart=k=>new Set(mod(k).p.filter(Boolean)).size;
const persist=()=>{store.set(K+'now',INV?{...st,client:'',city:'',contact:'',mail:''}:st);store.set(K+'cfg',cfg);if(!INV&&sum())store.set(K+'files',[JSON.parse(JSON.stringify(st)),...store.get(K+'files',[]).filter(f=>f.k!=st.k)].slice(0,100))}; // enregistrement automatique
/* ---------- moteur ---------- */
const rank=id=>cfg.prio.indexOf(id);
function fitRS(sel){ // accorde les tubes aux raccords choisis
 const cu=sel.KU||sel.KP,ms=sel.MSV;if(!sel.RS)return sel;
 if(met(sel.RS)==1)sel.RS=cu&&!ms?'RS2':ms&&!cu?'RS3':cu&&ms?(sel.RS=='RS1'?'RS2':sel.RS):sel.RS;return sel}
function solve(total,cur){
 let best=new Map([[0,{v:0,s:{}}]]);
 for(const c of CATS){const nx=new Map(),w=IDS.length+1-rank(c.id),had=cur&&c.id in cur,cm=had?met(cur[c.id]):0;
  const list=[['',0],...c.o.map(o=>[o[0],met(o[0])])];
  for(const[m0,b]of best)for(const[k,m]of list){const s=m0+m;if(s>total)continue;
   let v=b.v+w*Math.sqrt(m);
   if(had){if(m<cm)v-=60*(cm-m);if(!cm&&m)v-=30;if(k!=cur[c.id]&&m==cm)v-=10}
   const e=nx.get(s);if(!e||v>e.v+1e-9)nx.set(s,{v,s:{...b.s,[c.id]:k}})}
  best=nx}
 const r=best.get(total)?.s;return r?dedup(cur?.RS?r:fitRS(r)):null}
const opt=(c,s=st.sel)=>s.RB?c.o.filter(o=>o[0]!='HZ2'&&o[0]!='KU3'):c.o; // assortiments sans doublon de fixations
function advise(){
 const d=st.total?st.total-sum():0,out=[],push=(txt,ch)=>out.push({txt,ch});
 const by=[...CATS].sort((a,b)=>rank(a.id)-rank(b.id));
 if(d>0){
  for(const c of by){const cm=met(st.sel[c.id]);const up=opt(c).filter(o=>met(o[0])>cm&&met(o[0])-cm<=d).sort((a,b)=>met(b[0])-met(a[0]));
   if(!up.length)continue;let o=up.find(o=>met(o[0])-cm==1)||up[up.length-1];
   if(c.id=='RS')o=[fitRS({...st.sel,RS:o[0]}).RS];
   push(t(cm?'add':'addnew',{n:met(o[0])-cm,c:tr(c.n),o:optName(o[0])}),{[c.id]:o[0]})}
  if(!out.length)for(const a of by)for(const b of by){if(a==b||out.length>3)continue;const am=met(st.sel[a.id]),bm=met(st.sel[b.id]);
   for(const o of opt(b))for(const lo of[['',],...opt(a)])if(met(lo[0])<am&&met(o[0])-bm-(am-met(lo[0]))==d&&out.length<4)push(t('swaps',{a:tr(a.n)+' '+am+' m',b:tr(b.n)+' '+met(o[0])+' m'}),{[a.id]:lo[0],[b.id]:o[0]})}
 }else if(d<0){
  const rev=[...by].reverse();
  for(const c of rev){const cm=met(st.sel[c.id]);if(!cm)continue;
   const lo=opt(c).filter(o=>met(o[0])<cm).sort((a,b)=>met(b[0])-met(a[0]))[0],m=lo?met(lo[0]):0;
   push(t(m?'cut':'cut0',{n:cm-m,c:tr(c.n),o:m?optName(lo[0]):''}),{[c.id]:m?lo[0]:''})}
  const hi=by.find(c=>!met(st.sel[c.id])&&opt(c).some(o=>met(o[0])==1));
  if(hi){const need=-d+1,lo=rev.find(c=>rank(c.id)>rank(hi.id)&&met(st.sel[c.id])>=need&&(met(st.sel[c.id])==need||opt(c).some(o=>met(o[0])==met(st.sel[c.id])-need)));
   if(lo){const m=met(st.sel[lo.id])-need,k=m?opt(lo).find(o=>met(o[0])==m)[0]:'',h=opt(hi).find(o=>met(o[0])==1)[0];
    out.splice(1,0,{txt:t('swap',{a:tr(lo.n)+' ('+need+' m)',b:tr(hi.n)+' (1 m)'}),ch:{[lo.id]:k,[hi.id]:h}})}}
 }
 return out.slice(0,4)}
function tips(){const s=st.sel,r=[],cu=s.KU||s.KP,ms=s.MSV,alt=k=>({txt:'',ch:{RS:k},b:t('use',{o:met(k)+' m, '+optName(k)})});
 if(s.RS){const hasCu=/RS2|RS4/.test(s.RS),hasMs=/RS3|RS4/.test(s.RS),mi=[cu&&!hasCu&&t('tcu'),ms&&!hasMs&&t('tms')].filter(Boolean);
  if(mi.length)r.push({...alt(cu&&ms?'RS4_RS5':cu?'RS2':'RS3'),txt:t('t2',{x:mi.join(' + ')})})}
 else if((cu||ms)&&left())r.push({txt:t('t3',{x:[cu&&tr(CAT[s.KU?'KU':'KP'].n),ms&&tr(CAT.MSV.n)].filter(Boolean).join(', ')}),ch:{RS:cu?'RS2':'RS3'},b:t('addrs')});
 return r}
/* ---------- dessin à l'échelle : 1 unité = 2,5 cm ---------- */
const tint=(h,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*f+255*(1-f)).toString(16).padStart(2,'0')).join('');
function prims(k,col,det){const m=mod(k),P=[],W=40*m.n;
 P.push(['r',0,-1,W,m.h+2,'#f3f6f7']);
 for(const f of m.f)if(f[1]<m.h+1)P.push(['r',f[0],f[1],f[2],Math.min(f[3],m.h+1-f[1]),'#'+(f[4]=='F8CBAD'?'F6DCC9':f[4]=='7F7F7F'?'8B979E':f[4]=='GRID'?'C5CCD0':f[4])]);
 for(let u=1;u<m.n;u++)P.push(['r',u*40-.2,-1,.4,m.h+2,col]);
 const ti=tint(col,.13);for(const i of m.i)P.push(['i',i[1],i[2],i[3],i[4],i[5]==1?'#fbe3d3':i[5]==2?'#5a666d':ti,i[0],i[5]==2?'#ffffff':'#12191d']);
 if(det)for(const x of m.t){if(x[0].startsWith('Farbleit')||x[2]>=m.h-1)continue;const bg=m.f.find(f=>x[1]>=f[0]&&x[1]<f[0]+f[2]&&x[2]>=f[1]&&x[2]<f[1]+f[3])?.[4],dk=bg&&/^(2F5597|548235|C55A11|FF0000|595959|7F7F7F)/.test(bg);
  P.push(['t',x[1]+(x[3]?x[3]/2:.3),x[2]+x[4]/2,x[3]||0,lab(x[0]),dk?'#ffffff':'#12191d'])}
 for(const u of[0,m.n])P.push(['r',u*40-(u?0:.5),-1,.5,m.h+2,col]);
 P.push(['r',-.5,-1.2,W+1,.7,col],['r',-.5,m.h+.9,W+1,.9,col]);
 for(let u=0;u<m.n;u++)P.push(['r',u*40+1,m.h+1.8,2,2.2,col],['r',u*40+37,m.h+1.8,2,2.2,col]);
 return P}
function svg(k,col,det,hit){const m=mod(k),W=40*m.n;let h='';
 for(const p of prims(k,col,det)){
  if(p[0]=='r')h+=`<rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" fill="${p[5]}"/>`;
  else if(p[0]=='i'){const nr=m.p[p[6]-1]||'',on=hit===p[6];
   h+=`<g ${det?`data-i="${p[6]}"`:''}><rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" fill="${on?'#c40018':p[5]}" stroke="#7b8a92" stroke-width="${det?.1:.25}"/>`;
   if(det&&p[4]<2){h+=`<text x="${p[1]+.6}" y="${p[2]+.78}" font-size=".8" font-weight="600" fill="${on?'#fff':p[7]}">${p[6]}   ${esc(nr)}   ${esc(A[nr]?nm(A[nr]):'').slice(0,Math.floor(p[3]/.42)-16)}</text>`}
   else if(det){const c=on?'#fff':p[7],cx=p[1]+p[3]/2;h+=`<text x="${cx}" y="${p[2]+Math.min(1.35,p[4]*.72)}" font-size="1.25" font-weight="700" text-anchor="middle" fill="${c}">${p[6]}</text>`;
    if(p[4]>=3){const fs=Math.min(.82,p[3]*1.72/Math.max(nr.length,6));h+=`<text x="${cx}" y="${p[2]+2.35}" font-size="${fs.toFixed(2)}" text-anchor="middle" fill="${c}">${esc(nr)}</text>`;
     if(p[4]>=4.5&&p[3]>=4){const mx=Math.floor(p[3]/.36),ln=wrap(A[nr]?nm(A[nr]):'',mx,Math.min(9,Math.floor((p[4]-2.7)/.82)));ln.forEach((l,j)=>h+=`<text x="${cx}" y="${(p[2]+3.35+j*.8).toFixed(2)}" font-size=".68" text-anchor="middle" fill="${c}">${esc(l)}</text>`)}}}
   h+='</g>'}
  else{const fs=p[3]?Math.min(1.5,p[3]*1.75/p[4].length):.85;h+=`<text x="${p[1]}" y="${p[2]+fs*.36}" font-size="${fs.toFixed(2)}" font-weight="700" ${p[3]?'text-anchor="middle"':''} fill="${p[5]}">${esc(p[4])}</text>`}}
 return `<svg viewBox="-.5 -1.4 ${W+1} ${m.h+5.6}" ${det?'':'aria-hidden="true"'} font-family="Barlow Semi Condensed,Arial Narrow,sans-serif">${h}</svg>`}
function wrap(s,mx,n){const o=[];let l='';for(let w of s.split(' ')){while(w.length>mx){if(l){o.push(l);l=''}o.push(w.slice(0,mx-1)+'-');w=w.slice(mx-1)}if((l+' '+w).trim().length>mx){o.push(l);l=w}else l=(l+' '+w).trim()}if(l)o.push(l);if(o.length>n){o.length=Math.max(n,0);if(n)o[n-1]=o[n-1].slice(0,mx-1)+'…'}return o}
/* ---------- composition automatique ---------- */
const picked=()=>IDS.filter(i=>st.sel[i]);
// Répartit la longueur entre les familles cochées ; « lock » = assortiments choisis à la main, laissés tels quels si possible.
function compose(total,ids,lock={}){
 const L=CATS.filter(c=>ids.includes(c.id)).map(c=>({c,w:IDS.length+1-rank(c.id),o:lock[c.id]?[dedup({RB:ids.includes('RB'),[c.id]:lock[c.id]})[c.id]]:opt(c,{RB:ids.includes('RB')}).map(o=>o[0])})),min=L.reduce((a,x)=>a+Math.min(...x.o.map(met)),0);
 let best=null;
 if(total&&min<=total){let B=new Map([[0,{v:0,s:{}}]]);
  for(const x of L){const N=new Map();for(const[m0,b]of B)for(const k of x.o){const s=m0+met(k);if(s>total)continue;let v=b.v+x.w*Math.sqrt(met(k));const e=N.get(s);if(!e||v>e.v+1e-9)N.set(s,{v,s:{...b.s,[x.c.id]:k}})}B=N}
  best=B.get(Math.max(...B.keys())).s}
 else if(total&&Object.keys(lock).length)return compose(total,ids);
 else best=Object.fromEntries(L.map(x=>[x.c.id,x.o.reduce((a,k)=>met(k)<met(a)?k:a)]));
 return lock.RS?best:fitRS(best)}
const locks=()=>Object.fromEntries(Object.keys(st.man||{}).filter(i=>st.sel[i]).map(i=>[i,st.sel[i]]));
const setSel=(ids,lock=locks())=>{const r=compose(st.total,ids,lock);st.sel=Object.fromEntries(IDS.map(i=>[i,r[i]||'']));for(const i in st.man||{})if(lock[i]!=st.sel[i])delete st.man[i]};
const over=()=>st.total?Math.max(0,sum()-st.total):0,left=()=>st.total?Math.max(0,st.total-sum()):0;
// annulation
let hist=[];const snap=()=>{hist.push(JSON.stringify({total:st.total,len:st.len,sel:st.sel,order:st.order,man:st.man,f:st.f,s:st.s}));if(hist.length>40)hist.shift()};
/* ---------- interface ---------- */
const LINE='#3b4043',dlg=$('dialog');let mode='3d',v3=null,vk,vz=1,vh=null,vt='real',foc=null,so=null;
const colOf=()=>LINE,catOf=k=>CATS.find(c=>c.o.some(o=>o[0]==k)),chosen=()=>IDS.filter(i=>met(st.sel[i]));
const optsOf=k=>({title:tr(catOf(k).n),lab,v:cfg.lang+(k=='HZ1'?cfg.hz:'')});
const frontOf=(k,p)=>Rayon.front(k,mod(k),A,p,optsOf(k));
const pname=()=>[st.client,st.city].filter(Boolean).join(', ');
const ready=()=>sum()>0&&!over();
async function paint(cv,k,p,hc){await Photos.of(mod(k));if(cv.isConnected)paint0(cv,k,p,hc)}
function paint0(cv,k,p,hc){const f=frontOf(k,p);let src=f.cv,w=f.cv.width,h=f.H*f.p;if(hc){hc*=Math.min(2,devicePixelRatio||1);while(h/2>hc){const n=document.createElement('canvas');n.width=Math.ceil(w/2);n.height=Math.ceil(h/2);const x=n.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h,0,0,n.width,n.height);src=n;w=n.width;h=n.height}const s=hc/h;cv.width=Math.round(w*s);cv.height=Math.round(h*s)}else{cv.width=w;cv.height=h}
 const x=cv.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h,0,0,cv.width,cv.height)}
const ic=(d,s=20)=>`<svg viewBox="0 0 20 20" width="${s}" height="${s}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`;
const IC={pres:'M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5',zoom:'M8.5 2.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12M13 13l5 5M8.5 6v5M6 8.5h5',find:'M8.5 2.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12M13 13l5 5',undo:'M7 3 3 7l4 4M3 7h9a5 5 0 0 1 0 10H7',menu:'M2 5h16M2 10h16M2 15h16',back:'M12 4l-6 6 6 6',next:'M8 4l6 6-6 6',ok:'M4 10.5l4 4 8-9'};
// lien SCHÜTTE envoyé à un client : #s=<mètres>[s|b]-<langue>
const LS=/^#s=([1-6])([sb]?)-(fr|nl|de|en)$/.exec(location.hash);if(LS)cfg.lang=LS[3];
let home=true,demo,gate=!INV&&!got&&!LS;
const SK=Schutte({t,lang:()=>cfg.lang,toast:m=>toast(m),langs:(a,b)=>langs(a,b),ic,IC,esc,euro,SITE,logo:SCHLOGO,lien:!!LS,prix:()=>Prix.schutte(),ouvre:c=>Prix.unlock(c),complet:()=>Prix.full,codes:()=>codesDlg('ek'),saveFile:(a,b)=>saveFile(a,b),eml:m=>eml(m),gate:()=>X.gate()});
// entrée : choix de la marque. Les liens et fichiers envoyés aux clients ouvrent directement Kirchhoff
function gateView(){const e=$('#gt');e.hidden=!gate;$('#app').inert=gate||SK.ouvert;if(!gate){e.innerHTML='';return}document.documentElement.lang=cfg.lang;document.title='SCHÜTTE | KIRCHHOFF';
 e.innerHTML=`<header>${langs('g',1)}</header><h1>${t('gtitle')}</h1><div><button id="g-s" data-a="brand" data-v="s"><img src="${SCHUTTE}" alt="SCHÜTTE"><span>${t('gs')}${ic(IC.next,22)}</span></button><button id="g-k" data-a="brand" data-v="k">${LOGO}<span>${t('gk')}${ic(IC.next,22)}</span></button></div>`}
const app=$('#app');
function render(){gateView();if(gate)return;if(SK.ouvert){store.set(K+'cfg',cfg);return SK.langue()}dedup(st.sel);persist();if(!sum()&&st.s>2)st.s=st.len?2:1;app.classList.toggle('home',home);app.dataset.s=st.s;document.documentElement.lang=cfg.lang;document.title='Kirchhoff | '+t('sub');head();if(home)return homeView();$('#hm').innerHTML='';stage();strip();panel();foot()}
const langs=(p,l)=>`<div class="lg" role="group" aria-label="Langue, taal, Sprache, language">${li.map(x=>`<button id="${p}-${x}" data-a="lang" data-v="${x}" aria-pressed="${x==cfg.lang}">${l?{fr:'Français',nl:'Nederlands',de:'Deutsch',en:'English'}[x]:x.toUpperCase()}</button>`).join('')}</div>`;
const can=s=>s==1||(s==2?!!(st.len||st.total):sum()>0);
function head(){$('#hd').innerHTML=`<button class="lo" id="lo" data-a="home" aria-label="${t('home')}">${LOGO}</button><nav class="ix" aria-label="${t('steps')}">${[1,2,3,4,5].map(s=>`<button id="s-${s}" data-a="go" data-v="${s}" ${s==st.s?'aria-current="step"':''} class="${s<st.s&&can(s)?'ok':''}" ${can(s)?'':'disabled'}><i>${s<st.s&&can(s)?ic(IC.ok,14):s}</i><span>${t('st'+s)}</span></button>`).join('')}</nav>${langs('l')}${INV?'':`<button class="mn" id="bm" data-a="menu">${ic(IC.menu)}<span>${t('menu')}</span></button>`}`}
const items=ch=>ch.map(k=>({k:k+(k=='HZ1'?cfg.hz:''),m:mod(k),o:optsOf(k)}));
function homeView(){mode=v3?'3d':'f';$('#v3').hidden=!v3;$('#vf').hidden=true;for(const x of['#tl','#tr','#ind','#sp','#zb','#pa','#ft'])$(x).innerHTML='';const has=sum()>0;
 $('#hm').innerHTML=`<div class="sh">${langs('h',1)}${LOGO}<h1>${t('htitle')}</h1><p>${t('hsub')}</p>${has?`<button class="bt go" id="go" data-a="resume">${t('resume')}<small>${esc([pname(),sum()+' m'].filter(Boolean).join(', '))}</small></button>${INV?'':`<button class="bt" id="gn" data-a="new">${t('newr')}</button>`}`:`<button class="bt go" id="go" data-a="resume">${t('start')}</button>`}${INV?'':`<div class="hl2">${Prix.full?`<button class="lk" id="hf" data-a="menu">${t('files')}</button>`:''}<button class="lk" id="hi" data-a="esp">${t('esp')}</button><button class="lk" id="hg" data-a="gate">${t('gswap')}</button></div>`}</div>`;
 if(v3){const w=innerWidth,low=innerHeight<=520,wide=w>innerHeight&&(w>800||low);v3.setPad(wide?$('.sh').offsetWidth:0);v3.size();v3.room=0;demo=demo||['IN1_IN2','AB1','HZ1','MS1','KU1','VZ1'];v3.set(items(has?chosen().map(i=>st.sel[i]):demo),A);v3.touched=false;v3.fit(true);if(wide){v3.g.yaw=-.58;v3.g.d*=.8;v3.g.y=1.22}v3.v={...v3.g};v3.base={...v3.g};v3.drift=true;v3.draw()}}
function stage(){const ch=chosen();if(v3){v3.drift=false;v3.setPad(0,st.s==1?0:innerHeight<=520?-30:innerWidth<=700?10:-52);v3.room=st.total}
 $('#tl').innerHTML=st.s==1?'':`<b>${sum()}<small>m</small></b>${st.total?`<span>/ ${st.total} m</span>`:''}${INV||!Prix.full?'':tarLogo(st.g)}`;
 $('#v3').hidden=mode!='3d';$('#vf').hidden=mode=='3d';tools();
 if(mode=='3d'&&v3)v3.set(items(ch.map(i=>st.sel[i])),A);
 else{$('#vf').innerHTML=`<div>${ch.map(i=>`<button data-a="view" data-v="${st.sel[i]}" aria-label="${esc(tr(CAT[i].n))}"><canvas></canvas></button>`).join('')}</div>`;document.querySelectorAll('#vf button').forEach(b=>paint(b.firstChild,b.dataset.v,14,b.clientHeight||300))}}
// boutons posés sur la vue 3D
function tools(){const z=$('#zb'),n=sum();if(home||so){z.innerHTML='';return}
 const k=st.sel[st.f]||st.sel[chosen()[0]];
 const small7=innerWidth<=700||innerHeight<=520,ur=`${hist.length&&(st.s>1||n)?`<button id="un" data-a="undo">${ic(IC.undo,18)}<span>${t('undo')}</span></button>`:''}${n&&st.s>1?`<button id="zr" data-a="raz" aria-label="${t('raz')}">${t(small7?'razs':'raz')}</button>`:''}`;$('#tr').innerHTML=`${small7?'':ur}${foc?`<button id="al" data-a="all3">${t('all')}</button>`:''}${st.s>1?`<button id="fi" data-a="find">${ic(IC.find,18)}<span>${t('find')}</span></button>`:''}${v3&&n?`<button id="pr" class="pr" data-a="pres">${ic(IC.pres,18)}<span>${t('pres')}</span></button>`:''}`;
 $('#ind').textContent=!n||mode!='3d'?'':t(Photos.any?'ind':'ind0');
 z.innerHTML=`${v3&&n&&st.s>1?`<button class="zo" id="zo" data-a="solo" data-v="${k}">${ic(IC.zoom,19)}<span>${innerHeight<=520?tr(catOf(k).n):t('soloof',{c:tr(catOf(k).n)})}</span></button>`:''}${small7?ur:''}`}
// linéaire à l'échelle : un segment par famille
function strip(){const ch=st.s==1&&!so?[]:chosen(),n=Math.max(sum(),st.total,1),q=so?catOf(so.k).id:st.s==4||st.s==3?st.f:'';$('#sp').innerHTML=ch.length||(st.total&&st.s>1)?ch.map(i=>`<button data-a="seg" id="g-${i}" data-v="${i}" style="flex:${met(st.sel[i])} 1 0" ${i==q?'aria-current="true"':''} aria-label="${esc(tr(CAT[i].n))}, ${met(st.sel[i])} m"><span>${tr(CAT[i].n)}</span><b>${met(st.sel[i])} m</b></button>`).join('')+(n>sum()?`<i style="flex:${n-sum()} 1 0"><span>${t('free',{n:n-sum()})}</span></i>`:''):''}
function touch3(h){if(home)return;if(app.classList.contains('pres'))return h&&presIn(h.x);if(v3.solo){if(h?.i)item(h.i[0]);return}if(!h)return;const k=h.k.replace(/^HZ1[no]$/,'HZ1');st.f=catOf(k).id;if(st.s==4)panel();solo(k)}
// présentation : toucher un mètre l'ouvre de près, puis ses produits ; le retour ramène au même endroit
let pz=false,pzt;const mets=()=>chosen().flatMap(i=>Array.from({length:met(st.sel[i])},(_,u)=>({k:st.sel[i],u}))),mAt=()=>mets().findIndex(q=>q.k==so.k&&q.u==Math.max(0,so.u));
function presIn(x){if(pzt||!v3.slide)return;const L=mets(),j=Math.min(L.length-1,Math.max(0,Math.floor(x))),q=L[j];v3.go({x:j+.5,d:1.46/Math.tan(14*Math.PI/180)*.8});
 pzt=setTimeout(()=>{pzt=0;if(!app.classList.contains('pres'))return;$('#pq').innerHTML='';app.classList.remove('pres');v3.slide=false;v3.onpan=null;pz=true;solo(q.k,0,q.u);$('#sx')?.focus()},v3.calm?0:340)}
function presOut(){const x=mAt()+.5;unsolo();X.pres(null,x)}
// présentation : flèches sur les bords et glissière en bas
function presNav(){const a=v3.half,z=v3.len-v3.half;if(!$('#pn2'))return;if(z-a<.2){$('#pn2').innerHTML='';return}
 $('#pn2').innerHTML=`<button class="pa l" id="pal" data-a="pgo" data-v="-1" aria-label="${t('goL')}">${ic(IC.back,34)}</button><button class="pa r" id="par" data-a="pgo" data-v="1" aria-label="${t('goR')}">${ic(IC.next,34)}</button><input id="prg" type="range" min="0" max="1000" step="1" value="0" aria-label="${t('slide')}">`;
 const g=$('#prg'),sy=()=>{const q=(v3.g.x-a)/(z-a);if(document.activeElement!=g||!g.matches(':active'))g.value=q*1000;g.style.setProperty('--q',q*100+'%');$('#pal').disabled=q<.005;$('#par').disabled=q>.995};v3.onpan=sy;g.oninput=()=>v3.pan(a+(z-a)*g.value/1000);sy()}
// --- un rayon seul
async function solo(k,nb,u=pz?0:-1){if(!v3){view(k);if(nb)hit(nb,'plan');return}app.classList.remove('prod');so={k,i:0,u};v3.flat=pz;app.classList.add('solo');tools();v3.size();strip();soloUI();await v3.openSolo(k,mod(k),A,optsOf(k));if(so?.k!=k)return;soloPad();v3.fitSolo(u);if(pz)v3.v={...v3.g,d:v3.g.d*1.12};if(nb)setTimeout(()=>so?.k==k&&item(nb),350)}
// autres tailles de la même famille, à comparer sans quitter le zoom
const wideS=()=>innerWidth>innerHeight&&(innerWidth>800||innerHeight<=520);
const soloPad=()=>{const n=!pz&&opt(catOf(so.k)).length>1;v3.setPad(n&&wideS()?innerHeight<=520?200:250:0,n&&!wideS()?80:-40)};
function variants(k){const c=catOf(k),cur=st.sel[c.id],o=opt(c);if(o.length<2)return'';return`<div class="vs" role="group" aria-label="${t('sizes')}"><h3>${t('sizes')}</h3><div>${o.map(x=>{const d=cur?met(x[0])-met(cur):0;return`<button id="vz-${x[0]}" data-a="solo" data-v="${x[0]}" aria-pressed="${x[0]==k}"><canvas data-k="${x[0]}"></canvas><span><b>${met(x[0])} m${d?`<em>${d>0?'+':'−'}${Math.abs(d)} m</em>`:''}</b><small>${x[0]==cur?t('incur'):tr(x[1])}</small></span></button>`}).join('')}</div></div>`}
function soloUI(){const{k,i,u}=so,m=mod(k),nr=i&&m.p[i-1],a=nr&&A[nr],z=i&&m.i.find(q=>q[0]==i),n=z?m.i.filter(q=>q[0]==i).length:0,id=catOf(k).id;
 $('#so').innerHTML=`<div class="zz"><button data-a="zz" data-v="1" id="zp" aria-label="${t('plus')}">+</button><button data-a="zz" data-v="-1" id="zm" aria-label="${t('minus')}">−</button></div><div class="sb"><button class="bk" data-a="${i?'sm':'unsolo'}" data-v="${u}" id="sx" aria-label="${t(pz?i?'backm':'backp':i?'backs':'backw')}">${ic(IC.back,22)}<span>${t(pz?i?'backm':'backp':i?'backs':'backw')}</span></button><h2>${tr(catOf(k).n)}<small>${pz?t('metof',{n:mAt()+1,t:sum()}):`${met(k)} m, ${optName(k)}`}</small></h2>${M[k].n>1&&!i&&!pz?`<div class="sg2" role="group"><button data-a="sm" data-v="-1" aria-pressed="${u<0}">${t('whole')}</button>${M[k].c.map((c,j)=>`<button data-a="sm" data-v="${j}" aria-pressed="${u==j}">${t('metre',{n:j+1})}</button>`).join('')}</div>`:''}<button class="pl" data-a="splan">${t('plist')}</button>${st.sel[id]!=k?`<button class="pl p" id="so-ok" data-a="take" data-v="${k}">${t('take')}</button>`:''}</div>
 ${a?`<aside class="pc"><canvas width="640" height="520"></canvas><div class="pt">${Photos.has(nr)?'':`<p class="il">${t('illu')}</p>`}<h3>${esc(nm(a))}</h3><dl><div><dt>${t('nr')}</dt><dd>${esc(nr)}</dd></div><div><dt>${t('ean')}</dt><dd>${a.e||t('noean')}</dd></div><div><dt>${t('grp')}</dt><dd>${esc(grp(a.g))}</dd></div><div><dt>${t('pos')}</dt><dd>${i}</dd></div><div><dt>${t('facing')}</dt><dd>${(Math.round(z[3]*(m.w||40*m.n)/(40*m.n))*2.5).toLocaleString(cfg.lang)} cm${n>1?' × '+n:''}</dd></div>${px(nr)?`<div class="eu"><dt>${t('ek')}</dt><dd>${euro(px(nr)[0])}</dd></div><div><dt>${t('uvp')}</dt><dd>${euro(px(nr)[1])}</dd></div>`:''}${!qty(nr)?`<div><dt>${t('first')}</dt><dd>${t('tbc')}</dd></div>`:`<div><dt>${t('first')}</dt><dd>${pcs(qty(nr))}${px(nr)?`<br><small>${euro(px(nr)[0]*qty(nr))}</small>`:''}</dd></div>`}</dl></div><div class="pn"><button class="bt" id="pp" data-a="sp" data-v="-1" aria-label="${t('prevp')}">${ic(IC.back,18)}<span>${t('prevs')}</span></button><button class="bt" id="pn" data-a="sp" data-v="1" aria-label="${t('nextp')}"><span>${t('nexts')}</span>${ic(IC.next,18)}</button></div></aside>`:pz?`<button class="pa l" id="pml" data-a="pmo" data-v="-1" aria-label="${t('goL')}" ${mAt()?'':'disabled'}>${ic(IC.back,34)}</button><button class="pa r" id="pmr" data-a="pmo" data-v="1" aria-label="${t('goR')}" ${mAt()<sum()-1?'':'disabled'}>${ic(IC.next,34)}</button><p class="hn">${t('hint')}</p>`:`${variants(k)}<p class="hn">${t('hint')}</p>`}`;if(!a){const e=$('#so .vs');if(e){shots(e);const q=e.querySelector('[aria-pressed=true]'),z=q.parentNode;z.scrollLeft=q.offsetLeft-z.offsetLeft-40}}
 if(a)Produits.icon($('#so canvas').getContext('2d'),a.d,a.g,40,24,560,472,nr)}
function item(nb){so.i=nb;const m=mod(so.k),z=m.i.find(q=>q[0]==nb);if(M[so.k].n>1&&so.u>=0)so.u=Math.min(M[so.k].n-1,Math.floor(z[1]/40));const id=document.activeElement?.id;soloUI();app.classList.add('prod');v3.size();v3.setPad(0,wideS()?-40:-60);v3.near(nb);if(/^p[pn]$/.test(id))$('#'+id)?.focus()}
function unsolo(){if(!so)return;so=null;pz=v3.flat=false;$('#so').innerHTML='';app.classList.remove('solo','prod');foc=null;v3.setPad(0,st.s==1?0:innerHeight<=520?-30:innerWidth<=700?10:-52);v3.closeSolo();v3.size();v3.fit(true);strip();tools()}
// vignettes en perspective
const thumbs=new Map();let tq=[],tt;function shoot(){clearTimeout(tt);const c=tq.shift();if(!c)return;if(c.isConnected&&!thumbs.has(c.dataset.k+cfg.lang+cfg.hz)&&!c.rd){Photos.of(mod(c.dataset.k)).then(()=>{c.rd=1;tq.unshift(c);clearTimeout(tt);tt=setTimeout(shoot,0)});return}if(c.isConnected){const k=c.dataset.k,q=k+cfg.lang+cfg.hz;let im=thumbs.get(q);if(!im){const H=260,W=Math.round(H*(.74+.42*(M[k].n-1)));im=v3.thumb(k,mod(k),A,optsOf(k),W,H);thumbs.set(q,im)}c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.classList.add('in')}tt=setTimeout(shoot,20)}
const low=x=>cfg.lang=='en'?x[0].toLowerCase()+x.slice(1):cfg.lang!='fr'?x:x.replace(/^(Cuisine|À |De |Raccords|Têtes|Tubes|Complet|Assortiment|Galvanisé|Chauffage|Laiton|Fixation|Réservoirs|Diamètres|Cuivre)/,s=>s.toLowerCase());
function shots(e){const cv=[...e.querySelectorAll('canvas')];if(!v3)return cv.forEach(x=>{paint(x,x.dataset.k,14,116);x.classList.add('in')});tq=cv;for(const x of cv){const n=M[x.dataset.k].n;x.width=260*(.74+.42*(n-1));x.height=260}tt=setTimeout(shoot,thumbs.has(cv[0].dataset.k+cfg.lang+cfg.hz)?0:60)}
/* ---------- les quatre étapes ---------- */
// trois produits photographiés par famille
const FP={AB:['98837348','988051148','98807330'],IN:['98628335','98614740','986252148'],MS:['989310155','989382155','989342355'],HZ:['988591655','984623155','988598155'],MSV:['988904155','988911155','98890020'],KU:['989012017','989042017','989092017'],KP:['988610154','988617154','988622354'],VZ:['989712055','989731055','989774055'],KW:['984841117','984844117','984820855'],WC:['98869441','02.172.01..0000','58.202.01..0000'],RB:['973550117','989181117','98930700'],RS:['9859120012','98890010','989819455']};
function famArt(cv,id){const L=FP[id].filter(n=>A[n]);Photos.load(L).then(()=>{const x=cv.getContext('2d');L.forEach((n,i)=>Produits.icon(x,A[n].d,A[n].g,14+i*156,18,140,140,n));cv.classList.add('in')})}
let ps=0;
function panel(){const e=$('#pa'),y=ps==st.s?e.scrollTop:0;const f=[,len1,fam2,met3,ray3,end4][st.s];if(!(st.s==2&&ps==2&&e.dataset.l==cfg.lang)){e.innerHTML=f();e.dataset.l=cfg.lang}ps=st.s;if(st.s==2)fam2s(e);if(st.s==4)shots(e);if(st.s==3)met3s(e);e.scrollTop=y}
// 1. longueur
function len1(){return`<div class="q1"><h1 id="qt">${t('qlen')}</h1><p>${t('qlenp')}</p><div class="ru" role="radiogroup" aria-labelledby="qt">${Array.from({length:MAX},(_,i)=>i+1).map(n=>`<button id="n-${n}" role="radio" aria-checked="${st.total==n}" class="${n<=st.total?'in':''}" data-a="len" data-v="${n}" aria-label="${n} m">${n}</button>`).join('')}</div>
 <div class="mo"><div class="sp"><button id="lm" data-a="len" data-d="-1" aria-label="${t('less')}" ${st.total>1?'':'disabled'}>−</button><output>${st.total?st.total+' m':'–'}</output><button id="lp" data-a="len" data-d="1" aria-label="${t('more')}" ${st.total<MAX?'':'disabled'}>+</button></div><button class="un" id="n-0" role="checkbox" aria-checked="${!!st.len&&!st.total}" data-a="len" data-v="0"><i>${ic(IC.ok,14)}</i>${t('undef')}</button></div></div>`}
// 2. familles
function fam2(){return`<div class="qh"><div><h1>${t('qfam')}</h1><p id="fp"></p></div><div class="qa" id="fa"></div></div><div id="fm"></div><div class="fg" role="group">${CATS.map(c=>`<button class="fc" id="f-${c.id}" role="checkbox" data-a="fam" data-v="${c.id}"><canvas width="480" height="176"></canvas><i>${ic(IC.ok,16)}</i><b>${tr(c.n)}<em></em></b><small>${tr(c.h).split('. ')[0].replace(/\.$/,'')}</small></button>`).join('')}</div>`}
function fam2s(e){const n=picked().length,o=over();$('#fp').textContent=st.total?t(n&&left()?'qfaml':'qfamp',{n:n&&left()?left():st.total}):t('qfamu');$('#fa').innerHTML=`${st.total?`<button class="bt" id="fpr" data-a="prop">${t('prop',{n:st.total})}</button>`:''}<button class="bt" id="fal" data-a="fall">${t(n==IDS.length?'fnone':'fall')}</button>`;
 $('#fm').innerHTML=o?`<div class="ms al"><span>${t('toomany',{n:sum(),t:st.total})}</span>${sum()<=MAX?`<button class="bt" data-a="tot" data-v="${sum()}">${t('goto',{n:sum()})}</button>`:''}</div>`:'';
 for(const c of CATS){const b=$('#f-'+c.id),k=st.sel[c.id];b.setAttribute('aria-checked',!!k);b.querySelector('em').textContent=k?met(k)+' m':'';const cv=b.querySelector('canvas');if(!cv.dn){cv.dn=1;famArt(cv,c.id)}}}

// 3. mètres : une ligne par famille cochée, chacune avec ses longueurs possibles
const sizes=c=>[...new Set(opt(c).map(o=>met(o[0])))];
function met3(){return`<div class="qh"><div><h1>${t('qmet')}</h1><p>${t('qmetp')}</p></div></div><div class="mb" id="mb"></div><div class="mg">${chosen().map(i=>{const c=CAT[i];return`<div class="mr" id="m-${i}" role="group" aria-label="${esc(tr(c.n))}"><button class="mf" data-a="fo" data-v="${i}"><canvas width="140" height="140"></canvas><b>${tr(c.n)}</b></button><div class="sz">${sizes(c).map(n=>`<button id="z-${i}-${n}" data-a="size" data-f="${i}" data-v="${n}">${n} m</button>`).join('')}</div><div class="vr"></div></div>`}).join('')}</div>`}
function met3s(e){const o=over(),l=left(),n=sum();$('#mb').innerHTML=`<div><b class="${o?'al':''}">${n} m${st.total?`<span> / ${st.total} m</span>`:''}</b>${st.total?`<div class="pg ${o?'al':''}"><i style="width:${Math.min(100,n/st.total*100)}%"></i></div>`:''}</div><p>${o?t('over',{n:o}):l?t('left',{n:l}):st.total?t('full'):''}</p>${o||l?`<button class="bt" id="fx" data-a="even">${t('even')}</button>${n<=MAX?`<button class="bt" id="kp" data-a="tot" data-v="${n}">${t(o?'goto':'keepm',{n})}</button>`:''}`:''}`;
 for(const i of chosen()){const c=CAT[i],k=st.sel[i],m=met(k),row=$('#m-'+i),V=opt(c).filter(x=>met(x[0])==m);if(!row)continue;row.classList.toggle('on',st.f==i);for(const b of row.querySelectorAll('.sz button'))b.setAttribute('aria-pressed',+b.dataset.v==m);
  row.querySelector('.vr').innerHTML=V.length>1?`<select id="v-${i}-k" data-f="${i}" aria-label="${esc(tr(c.n))}">${V.map(x=>`<option value="${x[0]}" ${x[0]==k?'selected':''}>${tr(x[1])}</option>`).join('')}</select>`:`<small>${optName(k)}</small>`;
  const cv=row.querySelector('canvas');if(!cv.dn){cv.dn=1;const nr=FP[i][0],a=A[nr];Photos.load([nr]).then(()=>Produits.icon(cv.getContext('2d'),a.d,a.g,6,6,128,128,nr))}}}
// 4. rayon
let ed=''; // famille en cours de modification ; vide = vue d'ensemble
function ray3(){if(ed&&st.sel[ed]){st.f=ed;return ray3m()}ed='';const ch=chosen();
 return`<div class="r3"><section><div class="qh"><div><h1>${t('qray')}</h1><p>${t('qrayp')}</p></div></div><div class="ov4">${ch.map((i,j)=>{const k=st.sel[i];return`<div class="oc ${st.f==i?'on':''}" id="o-${i}"><button class="om" data-a="solo" data-v="${k}" aria-label="${t('look')}, ${esc(tr(CAT[i].n))}"><span class="im"><canvas data-k="${k}"></canvas></span><strong><span>${tr(CAT[i].n)}</span><em>${met(k)} m</em></strong><small>${optName(k)}</small></button><div class="oa"><button class="lk" id="oe-${i}" data-a="edit" data-v="${i}">${t('edit')}</button></div></div>`}).join('')}</div></section><aside>${status()}</aside></div>`}
function ray3m(){const c=CAT[st.f],k=st.sel[c.id],ch=chosen(),j=ch.indexOf(c.id);
 return`<div class="r3"><section><div class="qh"><div><button class="lk bkr" id="eb" data-a="edit" data-v="">${ic(IC.back,16)}${t('backr')}</button><h1 id="qt">${tr(c.n)}</h1><p>${tr(c.h)}</p></div><div class="qa"><button class="bt" id="rm" data-a="rem">${t('remove')}</button></div></div>
 <div class="op n${opt(c).length}" role="radiogroup" aria-labelledby="qt">${opt(c).map(x=>`<div class="${k==x[0]?'on':''}"><button class="pk" id="p-${x[0]}" role="radio" aria-checked="${k==x[0]}" data-a="pick" data-v="${x[0]}"><span class="im"><canvas data-k="${x[0]}"></canvas></span><strong><i></i><span>${met(x[0])} m, ${low(tr(x[1]))}</span></strong></button><div class="rf"><small>${t('refs',{n:nart(x[0])})}</small><button class="lk" id="t-${x[0]}" data-a="solo" data-v="${x[0]}">${t('look')}</button></div></div>`).join('')}</div></section><aside>${status()}</aside></div>`}
let acts=[];const act=x=>acts.push(x)-1;
function status(){acts=[];const o=over(),l=left(),n=sum(),tp=tips(),ad=o||l?advise().slice(0,3):[],refs=new Set(chosen().flatMap(i=>mod(st.sel[i]).p.filter(Boolean))).size.toLocaleString({fr:'fr-BE',nl:'nl-BE',de:'de-DE',en:'en-GB'}[cfg.lang]);
 return`<h2 class="${o?'al':''}">${o?t('over',{n:o}):l?t('left',{n:l}):st.total?t('full'):t('totm',{n})}</h2>${st.total?`<div class="pg ${o?'al':''}"><i style="width:${Math.min(100,n/st.total*100)}%"></i></div>`:''}<p>${t('stat',{m:n,r:refs})}</p>
 ${o||l?`<button class="bt p" id="fx" data-a="fix">${t(o?'adj':'fix')}</button>${n<=MAX?`<button class="bt" id="kp" data-a="tot" data-v="${n}">${t('keepm',{n})}</button>`:''}`:''}
 ${ad.length?`<h3>${t('orr')}</h3>`:''}${ad.map(x=>`<button class="ad" data-a="act" data-v="${act(x.ch)}">${esc(x.txt)}${ic(IC.next,16)}</button>`).join('')}
 ${tp.map(x=>`<div class="tp"><p>${esc(x.txt)}</p><button class="lk" data-a="act" data-v="${act(x.ch)}">${esc(x.b)}</button></div>`).join('')}
 <button class="bt" id="ed" data-a="go" data-v="2">${t('editf')}</button>`}
// 5. terminer
function end4(){const o=over(),l=left(),row=(id,a,v,h,p,f)=>`<button class="dr" id="${id}" data-a="${a}" ${v!=null?`data-v="${v}"`:''} ${ready()?'':'disabled'}><span>${t(h)}<small>${t(p)}</small></span><i>${f}</i>${ic(IC.next,18)}</button>`;
 return`<div class="e4"><section><h2>${t('e1')}</h2>${chosen().map(i=>`<button class="rw" id="r-${i}" data-a="seg" data-v="${i}"><span>${tr(CAT[i].n)}<small>${optName(st.sel[i])}</small></span><b>${met(st.sel[i])} m</b></button>`).join('')}<div class="rw to"><span>${t('tot')}</span><b>${sum()} m</b></div></section>
 <section><h2>${t(INV?'e2c':'e2')}</h2>${['client','city','contact',...(INV?[]:['mail','date'])].map(k=>`<label for="i-${k}">${t(k=='mail'?'climail':k)}<input id="i-${k}" data-k="${k}" type="${k=='date'?'date':k=='mail'?'email':'text'}" value="${esc(st[k])}" autocomplete="off"></label>`).join('')}<p class="mu">${t(INV?'rgpdc':'rgpd')}</p></section>
 <section><h2>${t('exports')}</h2>${o?`<div class="ms al"><span>${t('over',{n:o})}</span><button class="bt" data-a="fix">${t('adj')}</button></div>`:l?`<div class="ms"><span>${t('left',{n:l})}</span><button class="bt" data-a="fix">${t('fix')}</button></div>`:''}${row('x1','pdf',0,'pdf','pdfp','PDF')}${row('x2','pdf',1,'pdff','pdffp','PDF')}${(INV?'':row('x3','csv',null,'csv','csvp','CSV')+row('x4','mail',null,'mail','mailp',''))+price4()}</section></div>`}
// première commande : la quantité U.E. de l'article à chaque position du rayon
const arts=()=>[...new Set(chosen().flatMap(i=>mod(st.sel[i]).p.filter(Boolean)))];
function price4(){const P=Prix.get(st.g),L=arts(),q=L.filter(n=>px(n)),G=Object.values(subs()).reduce((a,x)=>({q:a.q+x.q,e:a.e+x.e,z:a.z+x.z}),{q:0,e:0,z:0}),nog=tarN(st.g);
 return`<div class="p4"><h2>${t('first')}${INV||!Prix.full?'':tarLogo(st.g)||`<small>${nog}</small>`}</h2><div class="rw"><span>${t('qtot')}<small>${t('qtotp')}</small></span><b>${pcs(G.q)}</b></div>${P?`<div class="rw"><span>${t('amt')}<small>${t('amtp')}</small></span><b>${euro(G.e)}</b></div><p class="mu">${t('pinfo',{d:P.d,n:q.length,t:L.length})}${G.z?' '+t(G.z>1?'nopr':'nopr1',{n:G.z}):''}</p>`:INV?'':Prix.full?`<p class="mu">${t('nopxl',{c:nog})}</p><button class="bt" id="pxb" data-a="pxd">${t('pload')}</button>`:`<p class="mu">${t('nopx')}</p><button class="bt" id="pxb" data-a="esp">${t('esp')}</button>`}</div>`}
const tarN=g=>TAR().find(x=>x[0]==g)?.[1]||'';
// --- espace commercial : type de client, envoi, listes et contrôle des prix
let prep=null;
function espDlg(){if(!Prix.full){small(t('esp'),`<form id="cf"><p class="mu">${t('espp')}</p><label for="cd">${t('codel')}<input id="cd" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXXX-XXXXX"></label><p class="al" id="cx" role="alert"></p><button class="bt p">${t('codeb')}</button></form>`);$('#cd').focus();return}
 prep=prep||{g:st.g,client:st.client,city:st.city};
 small(t('esp'),`<h2 class="f">${t('rdv')}</h2><p class="mu">${t('rdvp')}</p><div class="ta" role="radiogroup" aria-label="${t('tar')}">${TAR().map(([g,n])=>`<button id="ta-${g}" role="radio" aria-checked="${prep.g==g}" data-a="tar" data-v="${g}" aria-label="${n}">${tarLogo(g)||n}</button>`).join('')}</div>${fld('p-client','client',prep.client)}${fld('p-city','city',prep.city)}
 ${sum()?`<button class="bt" data-a="rdv" data-v="a">${t('rdva')}</button>`:''}<button class="bt p" data-a="rdv" data-v="n">${t('rdvb')}</button><button class="bt" data-a="rdv" data-v="l">${t('lockb')}</button><p class="mu">${t('lockp',{c:tarN(prep.g)})}</p>
 <h2>${t('exports')}</h2><div class="me"><button class="bt" data-a="inv">${t('invite')}</button><button class="bt" data-a="aud">${t('aud')}<small>${t('audp',{n:anom().reduce((a,x)=>a+x.r.length-1,0)})}</small></button><button class="bt" data-a="pxd">${t('plists')}</button><button class="bt" data-a="cod" data-v="gen">${t('codc')}</button></div>`)}
// codes clients : un code par magasin, chacun n'ouvre que sa liste
let cg='gen',cs;async function codesDlg(g){cg=g;cs=cs||await Prix.serie();if(!cs)return toast(t('codex'));const N=store.get(K+'codes',{}),L=[...TAR(),['ek','EK Retail']];small(t('codc'),`<p class="mu">${t('codcp')}</p><div class="kt cg" role="radiogroup" aria-label="${t('tar')}">${L.map(([v,n])=>`<button id="cg-${v}" role="radio" aria-checked="${v==g}" data-a="cod" data-v="${v}">${v=='ek'?'SCHÜTTE<small>EK Retail</small>':`KIRCHHOFF<small>${n}</small>`}</button>`).join('')}</div>${g!='ek'&&!Prix.get(g)?`<p class="al">${t('codno')}</p>`:''}${cs[g].map((c,i)=>`<div class="cc"><code>${c}</code><input data-cc="${c}" value="${esc(N[c]||'')}" maxlength="60" placeholder="${t('codn')}" aria-label="${t('codn')}" autocomplete="off"><button class="bt" data-a="ccp" data-v="${c}">${t('codcop')}</button></div>`).join('')}`);dlg.classList.add('fd')}
// contrôle des prix : ventes à perte, marges, écarts avec le tarif standard, prix manquants
function anom(){const A0=Prix.audit||[],n=(k,g,v)=>Prix.own(g)&&k?Prix.of(g,k)?.[0]:v,fr=(x,y)=>x>y?1:x<y?-1:0,A1=[],A2=[],oui=k=>k?'oui':'non';
 for(const[nr,d,k,uvp,E]of A0){const e={gen:n(k,'gen',E.gen),meno:n(k,'meno',E.meno),pro:n(k,'pro',E.pro)};
  for(const g of Prix.G){const v=e[g];if(!v)continue;if(uvp){const q=v/uvp,c=q>=1?1:q>=1/1.21?2:q>.6?3:q<.15?4:0;if(c)A1.push([['','1 Vente à perte','2 Perte si PVC TVA comprise','3 Marge faible','4 Achat très bas'][c],nr,d,tarN2(g),v,uvp,q,g=='gen'?e.meno:e.gen,uvp/1.21-v,oui(k),c])}
   if(g!='gen'&&e.gen&&v/e.gen>1.6)A2.push([nr,d,tarN2(g),v,e.gen,v/e.gen,uvp,oui(k)])}}
 A1.sort((a,b)=>fr(a[10],b[10])||(a[10]<4?fr(b[6],a[6]):fr(a[6],b[6])));A2.sort((a,b)=>fr(b[5],a[5]));
 const S=new Set(CATS.flatMap(c=>c.o.flatMap(o=>mod(o[0]).p)).filter(Boolean)),A3=[...S].filter(k=>!Prix.of('gen',k)).map(k=>[k,A[k].n?.[0]||A[k].d,A[k].e,CATS.filter(c=>c.o.some(o=>mod(o[0]).p.includes(k))).map(c=>c.n.fr).join(', ')]);
 return[{n:'Anomalies',w:[27,16,52,11,14,11,12,16,16,18],f:{4:2,5:2,6:3,7:2,8:2},r:[['Anomalie','N° article','Désignation','Liste','Prix achat net','PVC','Achat / PVC','Achat autre liste','Marge hors TVA','Dans les rayons'],...A1.map(x=>x.slice(0,10))]},
 {n:'Plus de 1,6 fois le Standard',w:[16,52,11,14,16,14,11,18],f:{3:2,4:2,5:0,6:2},r:[['N° article','Désignation','Liste','Prix achat net','Achat Standard','Rapport','PVC','Dans les rayons'],...A2.map(x=>x.map((v,i)=>i==5?Math.round(v*100)/100:v))]},
 {n:'Sans prix',w:[16,60,16,34],r:[['N° article','Désignation','Code EAN','Rayons'],...A3]}]}
const tarN2=g=>({gen:'Standard',meno:'Meno',pro:'ProCoop'}[g]);
function pxDlg(){small(t('plists'),`<p class="mu">${t('plistp')}</p>${TAR().map(([g,n])=>{const P=Prix.get(g);return`<div class="ln pl3"><span class="gl">${tarLogo(g)||`<b>${n}</b>`}</span><small>${P?t('plok',{d:P.d,n:Object.keys(P.p).length}):t('plno')}</small><label class="bt">${t(P?'prep':'pload')}<input type="file" id="xf-${g}" data-px="${g}" accept=".xlsx"></label>${Prix.own(g)?`<button class="lk" data-a="pxx" data-v="${g}">${t('del')}</button>`:''}</div>`}).join('')}<p class="al" id="pxe" role="alert"></p>`)}
async function pxLoad(g,f){const e=$('#pxe');e.textContent=t('pread');try{const n=await Prix.load(g,f,A);pxDlg();toast(t('pdone',{n}));if(!home)panel()}catch(x){const N=Object.fromEntries(TAR());if($('#pxe'))$('#pxe').textContent=N[x]?t('pwrong',{c:N[x],g:N[g]}):t(x=='full'?'pfull':'pbad')}}
function foot(){const s=st.s;$('#ft').innerHTML=`<button class="bt" id="bk" data-a="${s==1?'home':'go'}" data-v="${s-1}">${ic(IC.back,18)}<span>${t(s==1?'home':'back')}</span></button><p>${s==1?(st.len&&!st.total?t('f1u'):''):s==2?(picked().length?t('f2',{f:picked().length,n:sum()}):t('f20')):s==3?t('f3m'):s==4&&!ed?t('f3'):''}</p>${s<5?`<button class="bt go" id="fw" data-a="go" data-v="${s+1}" ${can(s+1)?'':'disabled'}><span>${t('n'+s)}</span>${ic(IC.next,18)}</button>`:INV?`<button class="bt go" id="x0" data-a="send" ${ready()?'':'disabled'}><span>${t('send')}</span>${ic(IC.next,18)}</button>`:`<button class="bt" id="nw" data-a="new"><span>${t('newr')}</span></button>`}`}
/* ---------- fenêtres ---------- */
const dhead=(h,x='')=>`<div class="dh"><h3>${h}</h3>${x}<button class="x cl" data-a="close" aria-label="${t('close')}">×</button></div>`;
function show(){if(!dlg.open)dlg.showModal()}
const small=(h,b)=>{dlg.className='sm';dlg.innerHTML=dhead(h)+`<div class="db">${b}</div>`;show()};
function view(k){vk=k;vh=null;vz=1;dlg.className='';dlg.innerHTML=dhead(`${optName(k).startsWith(tr(catOf(k).n))?'':tr(catOf(k).n)+', '}${optName(k)}`,`<div class="tb"><button data-a="vt" data-v="real" aria-pressed="${vt=='real'}">${t('real')}</button><button data-a="vt" data-v="tech" aria-pressed="${vt=='tech'}">${t('tech')}</button></div><button class="x" data-a="z" data-v="-1" aria-label="${t('minus')}">−</button><button class="x" data-a="z" data-v="1" aria-label="${t('plus')}">+</button>`)+`<div class="dv"><div class="dp" id="dp"><div></div></div><div class="dl"><input id="vs" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off"><div id="vl"></div></div></div>`;show();draw();list('')}
function draw(){const p=$('#dp'),b=p.firstChild,n=M[vk].n,base=n==1?Math.min(760,p.clientWidth-40):n*560;b.style.width=Math.round(base*vz)+'px';
 if(vt=='tech')b.innerHTML=svg(vk,LINE,true,vh);else{let c=b.querySelector('canvas');if(!c){b.innerHTML='<canvas></canvas><div class="hl" hidden></div>';c=b.firstChild;const q=n==1?34:n==2?26:n==3?22:18;paint(c,vk,q);Rayon.clear()}mark()}}
function mark(){const h=$('#dp .hl');if(!h)return;const m=mod(vk),i0=m.i.find(i=>i[0]==vh),i=i0&&Rayon.rect(m,i0,A);h.hidden=!i;if(!i)return;const W=40*m.n,H=Rayon.TOP+m.h+3;h.style.cssText=`left:${i[1]/W*100}%;top:${(i[2]+Rayon.TOP)/H*100}%;width:${i[3]/W*100}%;height:${i[4]/H*100}%`}
let io;function list(q){const m=mod(vk),w=q.toLowerCase().trim().split(/\s+/);
 const r=m.p.map((nr,i)=>[i+1,nr,A[nr]]).filter(x=>x[2]&&w.every(y=>(x[0]+' '+x[1]+' '+x[2].d+' '+nm(x[2])+' '+x[2].e+' '+grp(x[2].g)).toLowerCase().includes(y)));
 $('#vl').innerHTML=r.map(([i,nr,a])=>`<button class="it ${vh==i?'on':''}" data-a="hit" data-v="${i}"><b>${i}</b><canvas width="108" height="108" data-n="${esc(nr)}"></canvas><span>${esc(nm(a))}<small>${esc(nr)}<br>${a.e?esc(a.e):t('noean')}</small></span></button>`).join('')||`<p style="padding:14px 16px">${t('nohit')}</p>`;
 icons('#vl')}
function icons(q){const r=$(q);io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const c=e.target.querySelector('canvas'),a=A[c.dataset.n],z=c.width-8;Photos.load([c.dataset.n]).then(()=>Produits.icon(c.getContext('2d'),a.d,a.g,4,4,z,z,c.dataset.n))}),{rootMargin:'300px'});r.querySelectorAll('.it').forEach(e=>io.observe(e))}
function hit(i,from){vh=i;if(vt=='tech'){const p=$('#dp'),x=p.scrollLeft,y=p.scrollTop;draw();p.scrollLeft=x;p.scrollTop=y}else mark();
 if(from=='plan'&&!$(`.it[data-v="${i}"]`)){$('#vs').value='';list('')}document.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',e.dataset.v==i));
 const el=from=='plan'?$(`.it[data-v="${i}"]`):vt=='tech'?$(`#dp [data-i="${i}"]`):$('#dp .hl');el?.scrollIntoView({block:'center',inline:'center'})}
function menuDlg(){if(!Prix.full)return small(t('menu'),`<div class="me"><button class="bt p" data-a="new">${t('newr')}</button><button class="bt" data-a="esp">${t('esp')}</button></div>`);const l=store.get(K+'files',[]);small(t('menu'),`<div class="me"><button class="bt p" data-a="new">${t('newr')}</button><button class="bt" data-a="esp">${t('esp')}</button></div><h2>${t('files')}</h2><p class="mu">${t(l.length?'local':'nof')}</p>${l.map(f=>`<div class="ln"><button class="op1" data-a="open" data-v="${esc(f.k)}"><b>${esc([f.client,f.city].filter(Boolean).join(', ')||t('noname'))}</b><small>${sum(f.sel)} m, ${dfmt(f.date)}${f.g&&f.g!='gen'?', '+TAR().find(x=>x[0]==f.g)?.[1]:''}${f.k==st.k?', '+t('cur'):''}</small></button><button class="lk" data-a="del" data-v="${esc(f.k)}">${t('del')}</button></div>`).join('')}`)}
// recherche dans tout le catalogue, d'abord dans le rayon composé
let IX;function index(){IX={};for(const c of CATS)for(const o of c.o){const m=mod(o[0]);m.p.forEach((n,i)=>{if(n&&A[n])(IX[n]=IX[n]||[]).push([o[0],i+1])})}}
function findDlg(){index();small(t('find'),`<input id="fs" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off"><div id="fl"></div>`);dlg.classList.add('fd');findList('');$('#fs').focus()}
function findList(q){const w=q.toLowerCase().trim().split(/\s+/).filter(Boolean),sel=new Set(Object.values(st.sel).filter(Boolean)),R=[];
 if(w.join('').length>1)for(const n in IX){const a=A[n],h=(n+' '+a.d+' '+(a.n||[]).join(' ')+' '+a.e+' '+grp(a.g)).toLowerCase();if(!w.every(y=>h.includes(y)))continue;const m=IX[n].find(x=>sel.has(x[0]));R.push({n,a,m:m||IX[n][0],i:!!m})}
 R.sort((x,y)=>y.i-x.i);$('#fl').innerHTML=(w.join('').length<2?`<p class="mu">${t('findp')}</p>`:R.length?`<p class="mu">${t('found',{n:R.length,i:R.filter(x=>x.i).length})}</p>`:`<p class="mu">${t('nohit')}</p>`)+R.slice(0,60).map(x=>`<button class="it" data-a="solo" data-v="${x.m[0]}" data-i="${x.m[1]}"><canvas width="128" height="128" data-n="${esc(x.n)}"></canvas><span>${esc(nm(x.a))}<small>${esc(x.n)}</small><small class="${x.i?'y':''}">${x.i?tr(catOf(x.m[0]).n)+', '+t('pos').toLowerCase()+' '+x.m[1]:t('notin',{c:tr(catOf(x.m[0]).n)})}</small></span></button>`).join('');icons('#fl')}
/* ---------- échanges avec le client ---------- */
const fld=(id,k,v,type='text',x='')=>`<label for="${id}">${t(k)}<input id="${id}" type="${type}" value="${esc(v)}" autocomplete="off" ${x}></label>`;
const mailto=(to,sub,body)=>'mailto:'+encodeURIComponent(to).replace('%40','@')+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'));
const outBox=`<div id="ob"></div>`;
let inv={};
function invDlg(){inv={n:'',e:'',y:'',g:prep?.g||st.g,l:cfg.lang,t:0,m:cfg.mail||''};small(t('invite'),`<p class="mu">${t('invp')}</p>${fld('v-m','mymail',inv.m,'email')}${fld('v-n','client','')}${fld('v-y','city','')}${fld('v-e','climail','','email')}<label for="v-l">${t('lang')}<select id="v-l"><option value="fr">Français</option><option value="nl">Nederlands</option><option value="de">Deutsch</option><option value="en">English</option></select></label><label for="v-g">${t('tar')}<select id="v-g">${TAR().map(([g,n])=>`<option value="${g}">${n}</option>`).join('')}</select></label><p class="mu" id="vgp"></p>${outBox}`);$('#v-l').value=inv.l;$('#v-g').value=inv.g;invOut()}
function invOut(){$('#vgp').textContent=t(Prix.get(inv.g)?'invpx':'invno',{c:TAR().find(x=>x[0]==inv.g)[1]});const g=(k)=>T[inv.l][k],ok=isMail(inv.m);if(!ok){$('#ob').innerHTML=`<p class="mu">${t('needmail')}</p>`;return}
 const o={l:inv.l,m:inv.m};if(inv.n)o.n=inv.n;if(inv.y)o.y=inv.y;if(inv.g!='gen')o.g=inv.g;if(Prix.get(inv.g)&&Prix.key(inv.g))o.q=Prix.key(inv.g);inv.o=o;
 msg({to:isMail(inv.e)?inv.e:'',sub:g('invsub'),body:`${g('mhello')}\n\n${g('invbody')}\n\n${base()}#c=${enc(o)}\n\n${g('mbye')}`,ln:`${base()}#c=${enc(o)}`});$('#ob').insertAdjacentHTML('beforeend',`<h2>${t('file')}</h2><p class="mu">${t('filep')}</p><button class="bt" id="cfl" data-a="cfile">${t('file')}</button>`)}
let cur;function msg(m){cur=m;$('#ob').innerHTML=`<a class="bt p" id="ml" href="${esc(mailto(m.to,m.sub,m.body))}" target="_top">${t('openmail')}</a>${MOUSE?`<p class="mu">${t('webmail')}</p><div class="wm"><a class="bt" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(m.to)}&su=${encodeURIComponent(m.sub)}&body=${encodeURIComponent(m.body)}">Gmail</a><a class="bt" target="_blank" rel="noopener" href="https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(m.to)}&subject=${encodeURIComponent(m.sub)}&body=${encodeURIComponent(m.body)}">Outlook</a></div>`:''}<button class="bt" data-a="cpy" data-v="ln">${t('copylink')}</button><button class="bt" data-a="cpy" data-v="body">${t('copymsg')}</button>`}
const subject=()=>['KIRCHHOFF',st.client,st.city,sum()+'m',t('msel')].filter(Boolean).join(' - ');
const lines=()=>chosen().map(i=>`- ${tr(CAT[i].n)}, ${met(st.sel[i])} m`).join('\n');
function sendBody(){const o={n:st.client,y:st.city,k:st.contact,d:today(),t:st.total,s:packSel(st.sel),...(st.g!='gen'?{g:st.g}:{})};return`${t('mhello')}\n\n${t('sendbody',{n:sum()})}\n\n${lines()}\n\n${t('sendlink')}\n${base()}#r=${enc(o)}\n\n${t('mbye')}\n${[st.contact,st.client,st.city].filter(Boolean).join('\n')}`}
function mailText(){return`${t('mhello')}\n\n${t('mthx')}\n\n${t('mint',{n:sum()})}\n\n${lines()}\n\n${t('mend')}\n\n${t('mbye')}`}
// l'e-mail part de la messagerie de l'utilisateur, dossier complet joint : partage sur tablette, brouillon .eml sur ordinateur
let mm;async function mailDlg(cl){if(!st.client||!st.city){toast(t('mneed'));$(st.client?'#i-city':'#i-client')?.focus();return}
 mm={to:cl?(isMail(INV.m)?INV.m:''):isMail(st.mail)?st.mail:'',sub:subject(),body:cl?sendBody():mailText(),f:null};const me=mm;
 small(t(cl?'send':'mail'),`<p class="mj"><b>${esc(mm.sub)}</b></p><textarea id="mx" rows="13" aria-label="${t('mail')}"></textarea><button class="bt p" id="mg" data-a="mgo" disabled>${t('mprep')}</button><p class="mu" id="mi"></p><p class="mu">${t('mor')}</p><a class="bt" id="ml" target="_top">${t('openmail')}</a><button class="bt" data-a="copy">${t('copymsg')}</button><p class="mu">${t(cl?'rgpdc':'rgpd')}</p>`);
 $('#mx').value=mm.body;mlk();await new Promise(r=>setTimeout(r,60));
 const b=await pdfBlob(true);if(mm!=me||!$('#mg'))return;mm.f=new File([b],fname(' dossier.pdf'),{type:'application/pdf'});mm.sh=matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[mm.f]});$('#mg').disabled=false;$('#mg').textContent=t(mm.sh?'mshare':'meml');$('#mi').textContent=mm.sh?'':t('memln')}
const mlk=()=>{const a=$('#ml');if(a&&mm)a.href=mailto(mm.to,mm.sub,mm.body)};
async function eml(m){const T8=new TextEncoder(),b=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},w=s=>s.replace(/.{76}/g,'$&\r\n'),h=s=>{const o=[];let c='';for(const x of s){if(T8.encode(c+x).length>42){o.push(c);c=''}c+=x}o.push(c);return o.map(x=>`=?UTF-8?B?${b(T8.encode(x))}?=`).join('\r\n ')},B='=_kirchhoff_'+Date.now();
 return new Blob([`X-Unsent: 1\r\n${m.to?`To: ${m.to}\r\n`:''}Subject: ${h(m.sub)}\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${B}"\r\n\r\n--${B}\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${w(b(T8.encode(m.body.replace(/\r?\n/g,'\r\n'))))}\r\n--${B}\r\nContent-Type: application/pdf; name="${m.f.name}"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="${m.f.name}"\r\n\r\n${w(b(new Uint8Array(await m.f.arrayBuffer())))}\r\n--${B}--\r\n`],{type:'message/rfc822'})}
async function pdfBlob(full){for(const i of chosen())await Photos.of(mod(st.sel[i]));Rayon.clear();return makePDF(full).output('blob')}
// fichier client autonome : même outil, sans les listes des autres types
async function clientFile(){let h='';try{h=await(await fetch(location.href.split('#')[0])).text()}catch{}const R=/<script>const PRIXC=[^<]*<\/script>/;if(!R.test(h))return toast(t('filex'));
 const P=Prix.get(inv.g),{q,...o}=inv.o,E={...o,g:inv.g,p:P?{d:P.d,p:Object.fromEntries(Object.entries(P.p).map(([k,v])=>[k,v.slice(0,2)]))}:null};
 h=h.replace(R,()=>'<script>const PRIXC=null,ENS='+JSON.stringify(E).replace(/</g,'\\u003c')+';<\/script>');
 saveFile(`Kirchhoff rayon sanitaire ${inv.n||tarN(inv.g)}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w .-]/g,'').trim()+'.html',new Blob([h],{type:'text/html'}))}
const dfmt=d=>{const p=String(d||'').split('-');return p.length==3?p[2]+'/'+p[1]+'/'+p[0]:''};
const TO=$('#toast');let tm;function toast(s){const e=TO;(document.querySelector('dialog[open]')||document.body).append(e);e.textContent=s;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,3000)}
/* ---------- exports ---------- */
const fname=x=>(`Kirchhoff rayon ${st.client||''} ${sum()} m ${st.date}`).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w .-]/g,'').replace(/ +/g,' ').trim()+x;
async function saveFile(name,blob){
 if(window.HOTE){const r=await HOTE.save(name,blob);return toast(t(r))}
 const f=new File([blob],name,{type:blob.type}),can=matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]});
 if(!can)return dl(f);ready2=f;try{await navigator.share({files:[f]})}catch(e){if(e.name!='AbortError')small(t('done'),`<p class="mu">${esc(name)}</p><button class="bt p" data-a="shr">${t('share')}</button><button class="bt" data-a="dlf">${t('download')}</button>`)}}
let ready2;function dl(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast(t('done'))}
const wp=()=>!!Prix.get(st.g);
function csvText(){const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',r=[[t('unit'),t('code'),t('fam'),t('pos'),t('nr'),t('ean'),t('desc'),t('grp'),t('firstq'),...(wp()?[t('ek'),t('ltot'),t('uvp')]:[])]];let u=1;
 for(const i of chosen()){const k=st.sel[i],m=mod(k);m.p.forEach((nr,j)=>{if(!nr)return;const z=m.i.find(z=>z[0]==j+1),e=z?Math.floor(z[1]/40):0;r.push([u+e,m.c[e],tr(CAT[i].n),j+1,nr,A[nr].e,nm(A[nr]),grp(A[nr].g),qty(nr)||'',...(wp()?[px(nr)?.[0],px(nr)&&qty(nr)?qty(nr)*px(nr)[0]:null,px(nr)?.[1]].map(v=>v?.toFixed(2).replace('.',cfg.lang=='en'?'.':',')):[])])});u+=m.n}
 return '\ufeff'+r.map((x,ri)=>x.map((v,c)=>ri&&(c==4||c==5)&&v?`"=""${v}"""`:q(v)).join(';')).join('\r\n')}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const pt=s=>String(s).replace(/[\u202f\u00a0]/g,' ').replace(/^€|(\s)€(?=\d)/g,'$1EUR ').replace(/ ?€/g,' EUR').replace(/[’‘]/g,"'").replace(/[“”„]/g,'"').replace(/…/g,'...').replace(/−/g,'-');
// dernière page : les sous-totaux et l'investissement complet, sans le détail
function synth(D,SB,GT){D.addPage('a4','portrait');const f=(b,z)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(z)},g=20,R=190,ra={align:'right'};D.setTextColor(18,25,29);
 if(logoPng)D.addImage(logoPng,'PNG',g,16,49.9,5.5);if(!INV&&Prix.full&&tarPng[st.g]){const q=tarPng[st.g],h=9,w=h*q.w/q.h;D.addImage(q.d,'JPEG',R-w,13.5,w,h)}
 f(1,22);D.text(pt(t('syn')),g,42);f(0,11);D.text(pt([st.client,st.city,sum()+' m',dfmt(st.date)].filter(Boolean).join('   ')),g,50);
 const c=[g+5,102,128,R-5];let y=66;f(1,10);[t('fam'),t('mt'),t('qtc'),t('sub1')].forEach((h,j)=>D.text(pt(h),c[j],y,j?ra:{}));D.setDrawColor(18,25,29);D.setLineWidth(.5);D.line(g,y+2.5,R,y+2.5);D.setLineWidth(.1);D.setDrawColor(190,200,205);
 for(const i of chosen()){y+=10.5;f(1,12);D.text(pt(tr(CAT[i].n)),c[0],y);f(0,12);D.text(''+met(st.sel[i]),c[1],y,ra);D.text(num(SB[i].q),c[2],y,ra);D.text(pt(euro(SB[i].e)),c[3],y,ra);D.line(g,y+3.6,R,y+3.6)}
 y+=17;D.setFillColor(29,29,27);D.rect(g,y-9,R-g,15,'F');D.setTextColor(255,255,255);f(1,14);D.text(pt(t('gtot')),c[0],y+.6);D.text(''+sum(),c[1],y+.6,ra);D.text(num(GT.q),c[2],y+.6,ra);D.text(pt(euro(GT.e)),c[3],y+.6,ra);
 D.setTextColor(92,96,98);f(0,9);y+=14;D.text(pt(t('synp',{d:Prix.get(st.g).d})),g,y);if(GT.z)D.text(pt(t(GT.z>1?'nopr':'nopr1',{n:GT.z})),g,y+5)}
function pdfShelf(D,k,x,y,s,det){const col=colOf(k),m=mod(k);D.setLineWidth(det?.1:.04);D.setDrawColor(120,135,143);
 for(const p of prims(k,col,det)){if(p[0]=='r'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'F')}
  else if(p[0]=='i'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'FD');if(!det)continue;D.setTextColor(...hx(p[7]));const cx=x+(p[1]+p[3]/2)*s,nr=pt(m.p[p[6]-1]||''),K=s*2.835;
   if(p[4]<2){D.setFont('helvetica','bold');D.setFontSize(.72*K);D.text(pt(`${p[6]}   ${nr}   ${(A[m.p[p[6]-1]]?nm(A[m.p[p[6]-1]]):'').slice(0,Math.floor(p[3]/.42)-16)}`),x+(p[1]+.5)*s,y+(p[2]+1.2+.72)*s);continue}
   D.setFont('helvetica','bold');D.setFontSize(1.2*K);D.text(''+p[6],cx,y+(p[2]+1.2+Math.min(1.3,p[4]*.7))*s,{align:'center'});
   if(p[4]>=3){D.setFont('helvetica','normal');D.setFontSize(Math.min(.8,p[3]*1.62/Math.max(nr.length,6))*K);D.text(nr,cx,y+(p[2]+1.2+2.3)*s,{align:'center'});
    if(p[4]>=4.5&&p[3]>=4){D.setFontSize(.58*K);wrap(pt(A[m.p[p[6]-1]]?nm(A[m.p[p[6]-1]]):''),Math.floor(p[3]/.345),Math.min(8,Math.floor((p[4]-2.7)/.75))).forEach((l,j)=>D.text(l,cx,y+(p[2]+1.2+3.15+j*.73)*s,{align:'center'}))}}}
  else{D.setTextColor(...hx(p[5]));D.setFont('helvetica','bold');D.setFontSize((p[3]?Math.min(1.4,p[3]*1.55/p[4].length):.8)*s*2.835);D.text(pt(p[4]),x+p[1]*s,y+(p[2]+1.2)*s+.4*s,p[3]?{align:'center'}:{})}}}
let logoPng;const tarPng={};function cropJpg(im){const c=document.createElement('canvas');c.width=im.cv.width;c.height=im.H*im.p;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im.cv,0,0);return c.toDataURL('image/jpeg',.86)}
const tj={};function thumbJpg(nr){if(!Photos.get(nr))return null;if(tj[nr])return tj[nr];const c=document.createElement('canvas');c.width=c.height=110;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,110,110);Produits.photo(x,nr,2,2,106,106);return tj[nr]=c.toDataURL('image/jpeg',.82)}
const num=n=>n.toLocaleString({fr:'fr-BE',nl:'nl-BE',de:'de-DE',en:'en-GB'}[cfg.lang]).replace(/[\u202f\u00a0]/g,' ');
// sous-totaux par famille : chaque position du plan compte, même si l'article revient ailleurs
function subs(){const o={};for(const i of chosen()){const x=o[i]={q:0,e:0,z:0};for(const n of mod(st.sel[i]).p)if(n){const q=qty(n),p=px(n);x.q+=q;if(p&&q)x.e=Math.round((x.e+q*p[0])*100)/100;else x.z++}}return o}
function makePDF(full){const D=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape',compress:true});
 const SB=subs(),GT=Object.values(SB).reduce((a,x)=>({q:a.q+x.q,e:a.e+x.e,z:a.z+x.z}),{q:0,e:0,z:0}),W=297,H=210,g=14,ch=chosen(),ink=()=>D.setTextColor(18,25,29),f=(b,z)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(z)};
 D.setProperties({title:pt(t('sub')+' '+st.client)});
 if(logoPng)D.addImage(logoPng,'PNG',g,11,49.9,5.5);if(!INV&&Prix.full&&tarPng[st.g]){const q=tarPng[st.g],h=9,w=h*q.w/q.h;D.addImage(q.d,'JPEG',W-g-w,8.5,w,h)}ink();f(0,10);if(INV||!Prix.full||!tarPng[st.g])D.text(pt(t('sub')+' - '+t('kit')),W-g,15.5,{align:'right'});D.setDrawColor(29,29,27);D.setLineWidth(.3);D.line(g,20,W-g,20);f(1,17);D.text(pt((st.client||t('noname'))+(st.city?', '+st.city:'')),g,30);f(0,10);D.text(pt([dfmt(st.date),st.contact].filter(Boolean).join('   ')),g,36);f(1,17);D.text(sum()+' m',W-g,30,{align:'right'});
 const s=Math.min((W-2*g)/(40*sum()),74/(Rayon.TOP+83));let x=g;const y=41,ph=(Rayon.TOP+83)*s;
 for(const i of ch){const k=st.sel[i],w=40*met(k)*s;const im=frontOf(k,10);D.addImage(cropJpg(im),'JPEG',x,y,w,ph);x+=w}
 D.setLineWidth(.2);D.setDrawColor(92,96,98);f(0,7);D.setTextColor(92,96,98);const ry=y+ph+3;D.line(g,ry,x,ry);for(let i=0;i<=sum();i++){D.line(g+i*40*s,ry-1,g+i*40*s,ry+1);D.text(''+i,g+i*40*s,ry+4,{align:'center'})}
 let yy=y+ph+16;const c=[g,g+62,g+174,g+200,g+224,W-g],al=j=>j>1?{align:'right'}:{};ink();f(1,10);[t('fam'),t('opt'),t('mt'),t('art'),t('qtc'),wp()?t('sub1'):''].forEach((h,j)=>D.text(pt(h),c[j],yy,al(j)));D.setDrawColor(18,25,29);D.setLineWidth(.5);D.line(g,yy+2,W-g,yy+2);
 const rh=Math.min(7.6,(H-14-yy-12)/(ch.length+1));yy+=rh;D.setLineWidth(.1);D.setDrawColor(190,200,205);
 for(const i of ch){const k=st.sel[i];f(1,10);D.text(pt(tr(CAT[i].n)),c[0],yy);f(0,10);D.text(pt(optName(k)),c[1],yy);const u=SB[i];D.text(''+met(k),c[2],yy,al(2));D.text(''+nart(k),c[3],yy,al(3));D.text(num(u.q),c[4],yy,al(4));if(wp())D.text(pt(euro(u.e)),c[5],yy,al(5));D.line(g,yy+2,W-g,yy+2);yy+=rh}
 f(1,10);D.text(t('tot'),c[0],yy);D.text(''+sum(),c[2],yy,al(2));D.text(''+arts().length,c[3],yy,al(3));D.text(num(GT.q),c[4],yy,al(4));if(wp())D.text(pt(euro(GT.e)),c[5],yy,al(5));
 if(full){let u=1;for(const i of ch){const k=st.sel[i],m=mod(k);
  D.addPage('a4',m.n>1?'landscape':'portrait');const pw=m.n>1?297:210,ph=m.n>1?210:297;ink();f(1,14);D.text(pt(`${tr(CAT[i].n)} - ${optName(k)}`),g,13);f(0,10);D.text(pt(`${t('unit')} ${m.n>1?u+'-'+(u+m.n-1):u}   ${m.n} x 100 x 200 cm`),pw-g,13,{align:'right'});
  const z=Math.min((pw-2*g)/(40*m.n),(ph-28)/(m.h+5));pdfShelf(D,k,(pw-40*m.n*z)/2,18,z,true);
  // liste
  D.addPage('a4','portrait');let ly=0;const wpr=wp(),R=wpr?131:182,cc=[g,g+9,g+36,g+70];const hd=()=>{ink();f(1,12);D.text(pt(`${tr(CAT[i].n)} - ${optName(k)}`),g,14);f(1,8);['Pos.',t('nr'),t('ean'),t('desc')].forEach((h,j)=>D.text(pt(h),cc[j],21));(wpr?[['qs',140],['eks',159],['ltot',178],['uvps',196]]:[['qs',196]]).forEach(([k,x])=>D.text(pt(t(k)),x,21,{align:'right'}));D.setLineWidth(.4);D.setDrawColor(18,25,29);D.line(g,22.5,196,22.5);D.setLineWidth(.1);D.setDrawColor(205,213,217);ly=27;f(0,7.5)};hd();
  m.p.forEach((nr,j)=>{if(!nr)return;const a=A[nr],ls=D.splitTextToSize(pt(nm(a)),R-cc[3]-(qty(nr)?0:10)),im=thumbJpg(nr),rh=Math.max(ls.length*3.1,im?8:0);if(ly+rh>284){D.addPage('a4','portrait');hd()}D.text(''+(j+1),cc[0],ly);D.text(pt(nr),cc[1],ly);D.text(a.e||'-',cc[2],ly);D.text(ls,cc[3],ly);D.text(qty(nr)?''+qty(nr):pt(t('tbc')),wpr?140:196,ly,{align:'right'});if(wpr&&px(nr)){const q=px(nr);D.text(pt(euro(q[0])),159,ly,{align:'right'});if(qty(nr))D.text(pt(euro(q[0]*qty(nr))),178,ly,{align:'right'});D.text(pt(euro(q[1])),196,ly,{align:'right'})}if(im)D.addImage(im,'JPEG',cc[3]-11,ly-3.1,8,8,nr);ly+=rh+1.5;D.line(g,ly-3.3,196,ly-3.3)});
  if(ly+8>284){D.addPage('a4','portrait');hd()}f(1,10);D.setDrawColor(18,25,29);D.setLineWidth(.4);D.line(g,ly-3.3,196,ly-3.3);ly+=1.8;D.text(pt(`${t('sub1')} ${tr(CAT[i].n)}`),g,ly);D.text(num(SB[i].q),wpr?140:196,ly,{align:'right'});if(wpr)D.text(pt(euro(SB[i].e)),178,ly,{align:'right'});u+=m.n}
  if(wp())synth(D,SB,GT)}
 const N=D.getNumberOfPages();for(let p=1;p<=N;p++){D.setPage(p);const q=D.internal.pageSize;D.setTextColor(90,105,113);f(0,8);D.text(pt(`Kirchhoff - ${t('sub')}${st.client?' - '+st.client:''}`),g,q.getHeight()-6);D.text(`${t('page')} ${p}/${N}`,q.getWidth()-g,q.getHeight()-6,{align:'right'})}
 return D}
/* ---------- actions ---------- */
const keep=(b,f)=>{const id=b.id;f();if(id){const n=$('#'+id);if(n&&!n.disabled)n.focus({preventScroll:true})}};
const swapIn=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]};
const focusFam=i=>{if(!v3||mode!='3d'||v3.len<4)return;const l=[...v3.map.values()].sort((a,b)=>a.userData.x-b.userData.x),j=l.findIndex(m=>m.userData.k.replace(/^HZ1[no]$/,'HZ1')==st.sel[i]);if(j>=0){v3.focus(j);foc=i}};
const recalc=(ids,lock)=>{const b={...st.sel};setSel(ids,lock);return IDS.filter(i=>b[i]&&st.sel[i]&&met(b[i])!=met(st.sel[i]))};
function choose(id,k){snap();st.man[id]=1;st.sel[id]=k;dedup(st.sel);st.f=id} // choix à la main : les autres familles ne bougent pas
const X={
 gate(){unsolo();gate=true;home=true;render();$('#g-k').focus()},brand(b){gate=false;if(b.dataset.v=='s'){gateView();return SK.ouvrir()}home=true;render();$('#go')?.focus()},
 home(){unsolo();home=true;render()},resume(){home=false;foc=null;v3&&(v3.len=0);render()},
 go(b){const s=+b.dataset.v;if(!can(s))return;const id=b.id;if(st.s==2||st.s==3)st.f='';ed='';st.s=s;foc=null;if(v3)v3.touched=false;render();$('#pa').scrollTop=0;if(v3&&mode=='3d'){v3.size();v3.fit()}const n=$('#'+(id=='fw'&&$('#fw')?'fw':id=='bk'?'bk':'s-'+s));n&&!n.disabled&&n.focus({preventScroll:true})},
 len(b){snap();const d=+b.dataset.d;st.total=d?Math.min(MAX,Math.max(1,(st.total||(d>0?0:1))+d)):+b.dataset.v;if(!d&&!st.total)st.man={};st.len=1;if(sum())recalc(picked());keep(b,render)},
 esp(){prep=null;espDlg()},tar(b){prep.g=b.dataset.v;keep(b,espDlg)},cfile(){clientFile()},aud(){saveFile(`Kirchhoff controle des prix ${today()}.xlsx`,Xlsx(anom()))},
 rdv(b){const v=b.dataset.v,p=prep,a=v=='a';if(!a){unsolo();persist();st=fresh();hist=[];foc=null;ed='';home=false;if(v3)v3.len=0}Object.assign(st,{g:p.g,client:p.client.trim(),city:p.city.trim()});if(v=='l'){persist();Prix.lock(p.g)}prep=null;dlg.close();render();if(v=='l')toast(t('lockd'))},
 pxd(){pxDlg()},pxx(b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=t('del2');return}Prix.del(b.dataset.v);pxDlg();if(!home)panel()},
 tot(b){snap();st.total=+b.dataset.v;st.len=1;if(st.s==2)recalc(picked());render()},
 fam(b){snap();const i=b.dataset.v,L=picked(),on=L.includes(i);if(on)delete st.man[i];const w=[st.sel.HZ,st.sel.KU];recalc(on?L.filter(x=>x!=i):[...L,i]);st.f=on?'':i;keep(b,render);if(i=='RB'&&!on&&(w[0]=='HZ2'||w[1]=='KU3'))toast(t('dedup'))},
 prop(b){const s=solve(st.total);if(!s)return;snap();st.man={};st.sel=Object.fromEntries(IDS.map(i=>[i,s[i]||'']));recalc(picked());keep(b,render)},
 fall(b){snap();const all=picked().length==IDS.length;st.man={};recalc(all?[]:IDS);keep(b,render)},
 fo(b){st.f=b.dataset.v;foc=null;strip();met3s();focusFam(st.f);tools()},
 size(b){const i=b.dataset.f,n=+b.dataset.v;if(met(st.sel[i])==n)return;let k=opt(CAT[i]).find(o=>met(o[0])==n)[0];if(i=='RS')k=fitRS({...st.sel,RS:k}).RS;choose(i,k);foc=null;keep(b,render);if(v3&&mode=='3d')v3.arrive(k+(k=='HZ1'?cfg.hz:''))},
 even(b){snap();const c=compose(st.total,picked());st.man={};st.sel=Object.fromEntries(IDS.map(i=>[i,c[i]||'']));foc=null;keep(b,render)},
 pick(b){const id=st.f,k=b.dataset.v;if(st.sel[id]==k)return;choose(id,k);foc=null;keep(b,render);if(v3&&mode=='3d')v3.arrive(k+(k=='HZ1'?cfg.hz:''))},
 take(b){const k=b.dataset.v;choose(catOf(k).id,k);unsolo();ed='';st.s=4;st.len=st.len||1;render()},
 rem(){snap();const i=st.f;delete st.man[i];st.sel[i]='';st.f='';ed='';foc=null;if(!sum())st.s=2;render()},
 edit(b){const i=b.dataset.v;ed=i;foc=null;if(i)st.f=i;render();$('#pa').scrollTop=0;if(i)focusFam(i);else if(v3){v3.touched=false;v3.fit()}tools();$(i?'#eb':'#oe-'+st.f)?.focus({preventScroll:true})},
 seg(b){const i=b.dataset.v;st.f=i;if(so)return solo(st.sel[i]);const id='g-'+i;if(ed||st.s==5)ed=i;st.s=4;foc=null;render();focusFam(i);tools();$('#'+id)?.focus({preventScroll:true})},
 act(b){snap();const c=acts[b.dataset.v];Object.assign(st.sel,c);dedup(st.sel);for(const i in c)if(c[i])st.f=i;foc=null;render()},
 fix(){snap();const id=st.f,c=compose(st.total,picked(),st.man[id]?{[id]:st.sel[id]}:{});let s=sum(c)==st.total?c:solve(st.total,st.sel);if(s){st.man={};st.sel=Object.fromEntries(IDS.map(i=>[i,s[i]||'']))}foc=null;render()},
 raz(){snap();Object.assign(st,{sel:{},order:[...IDS],man:{},f:'',s:st.len?2:1});ed='';foc=null;if(v3)v3.touched=false;render();toast(t('razd'));$('#un')?.focus({preventScroll:true})},
 undo(b){const h=hist.pop();if(!h)return;const s=st.s,z=!sum();Object.assign(st,JSON.parse(h));if(!z)st.s=s;foc=null;keep(b,render)},
 solo(b){if(dlg.open)dlg.close();st.f=st.sel[catOf(b.dataset.v).id]?catOf(b.dataset.v).id:st.f;const id=b.id;solo(b.dataset.v,+b.dataset.i||0);if(/^vz-/.test(id))$('#'+id)?.focus({preventScroll:true})},unsolo(){if(pz)return presOut();unsolo();if(st.s==4)panel()},
 zz(b){v3.zoom(b.dataset.v>0?1/1.35:1.35)},pin(){presIn(v3.g.x)},pmo(b){const L=mets(),q=L[mAt()+ +b.dataset.v],id=b.id;if(!q)return;if(q.k==so.k)X.sm({dataset:{v:q.u}});else solo(q.k,0,q.u);if(id){const e=$('#'+id);(e.disabled?$('#sx'):e).focus()}},
 sm(b){app.classList.remove('prod');v3.size();so.i=0;so.u=+b.dataset.v;soloUI();v3.clearPatch();v3.hi(null);soloPad();v3.fitSolo(so.u)},
 sp(b){const m=mod(so.k),L=m.i.filter(q=>m.p[q[0]-1]).map(q=>q[0]).filter((x,i,a)=>a.indexOf(x)==i).sort((a,b)=>a-b);item(L[(L.indexOf(so.i)+ +b.dataset.v+L.length)%L.length])},
 splan(){const k=so.k,i=so.i;view(k);if(i){hit(i,'plan');hit(i,'list')}},
 all3(){foc=null;tools();v3.touched=false;v3.fit()},find(){findDlg()},menu(){menuDlg()},
 pres(_,x){const a=app,back=x!=null;$('#zb').innerHTML='';a.classList.add('pres');v3.hi(null);$('#pq').innerHTML=`<div>${LOGO}<p><b>${esc(pname()||t('sub'))}</b>${sum()} m</p></div><button class="x" id="qp" data-a="quit" aria-label="${t('quit')}">×</button><button class="x z" id="qz" data-a="pin" aria-label="${t('pzoom')}">${ic(IC.zoom,24)}</button><nav id="pn2"></nav>${back?'':`<p class="hn ph">${t('phint')}</p>`}`;v3.onin=presIn;const go=()=>{if(!a.classList.contains('pres'))return;v3.setPad(0);v3.size();v3.present();if(back)v3.pan(x);v3.v={...v3.g};if(back&&!v3.calm)v3.v.d*=.8;v3.draw();presNav()};if(back)go();else{document.documentElement.requestFullscreen?.().catch(()=>{});setTimeout(go,350)}$('#qp').focus()},
pgo(b){v3.pan(v3.g.x+ +b.dataset.v*Math.max(1,Math.floor(v3.half*2*.6)))},
 quit(){if(!app.classList.contains('pres'))return;app.classList.remove('pres');$('#pq').innerHTML='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});v3.tour=null;v3.slide=false;v3.onpan=null;v3.touched=false;foc=null;requestAnimationFrame(()=>{v3.setPad(0,st.s==1?0:innerHeight<=520?-30:innerWidth<=700?10:-52);v3.size();v3.fit();tools()})},
 inv(){invDlg()},cod(b){codesDlg(b.dataset.v).then(()=>$('#cg-'+b.dataset.v)?.focus())},async ccp(b){const m=`${base()}\n${t('codm')} ${b.dataset.v}`;try{await navigator.clipboard.writeText(m);toast(t('copied'))}catch{prompt('',m)}},send(){mailDlg(1)},shr(){navigator.share({files:[ready2]}).then(()=>dlg.close()).catch(()=>{})},dlf(){dl(ready2)},
 async cpy(b){const v=cur[b.dataset.v];try{await navigator.clipboard.writeText(v)}catch{const x=document.createElement('textarea');x.value=v;dlg.append(x);x.select();document.execCommand('copy');x.remove()}toast(t('copied'))},
 lang(b){cfg.lang=b.dataset.v;Rayon.clear();keep(b,render)},close(){dlg.close()},
 view(b){view(b.dataset.v)},vt(b){vt=b.dataset.v;const h=vh;view(vk);if(h)hit(h,'plan')},z(b){vz=Math.min(3.5,Math.max(.35,vz*(b.dataset.v>0?1.3:1/1.3)));draw()},hit(b){hit(+b.dataset.v,'list')},
 new(){st=fresh();hist=[];foc=null;home=false;if(dlg.open)dlg.close();if(v3)v3.len=0;render()},open(b){const f=store.get(K+'files',[]).find(f=>f.k==b.dataset.v);if(f){unsolo();st={...fresh(),...f,s:4};hist=[];foc=null;home=false;dlg.close();render()}},
 del(b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=t('del2');return}const k=b.dataset.v;if(k==st.k){st=fresh();hist=[];home=true;render()}store.set(K+'files',store.get(K+'files',[]).filter(f=>f.k!=k));menuDlg()},
 csv(){saveFile(fname('.csv'),new Blob([csvText()],{type:'text/csv'}))},async pdf(b){const v=b.dataset.v=='1';saveFile(fname(v?' dossier.pdf':'.pdf'),await pdfBlob(v))},
 mail(){mailDlg()},async mgo(){if(!mm?.f)return;mm.body=$('#mx').value;if(mm.sh){try{await navigator.share({files:[mm.f],title:mm.sub,text:mm.body});dlg.close()}catch{}}else saveFile(mm.f.name.replace(/pdf$/,'eml'),await eml(mm))},
 async copy(){const x=$('#mx');try{await navigator.clipboard.writeText(x.value)}catch{x.select();document.execCommand('copy')}toast(t('copied'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)return X[b.dataset.a](b);if(e.target==dlg)return dlg.close();const i=e.target.closest('#dp [data-i]');if(i)return hit(+i.dataset.i,'plan');
 if(e.target.matches('#dp canvas')){const r=e.target.getBoundingClientRect(),m=mod(vk),x=(e.clientX-r.left)/r.width*40*m.n,y=(e.clientY-r.top)/r.height*(Rayon.TOP+m.h+3)-Rayon.TOP,q=[...m.i].sort((a,b)=>Rayon.rect(m,a,A)[4]-Rayon.rect(m,b,A)[4]).find(j=>{const i=Rayon.rect(m,j,A);return x>=i[1]&&x<i[1]+i[3]&&y>=i[2]&&y<i[2]+i[4]});if(q)hit(q[0],'plan')}});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){st[k]=e.target.value;persist()}const pp=/^p-(client|city)$/.exec(e.target.id);if(pp&&prep)prep[pp[1]]=e.target.value;if(e.target.id=='mx'&&mm){mm.body=e.target.value;mlk()}if(e.target.id=='vs')list(e.target.value);if(e.target.id=='fs')findList(e.target.value);const v=/^v-([mnelgy])$/.exec(e.target.id);if(v){inv[v[1]]=e.target.value.trim();if(v[1]=='m'&&isMail(inv.m)){cfg.mail=inv.m;persist()}if($('#ob'))invOut()}});
document.addEventListener('input',e=>{const c=e.target.dataset?.cc;if(c){const N=store.get(K+'codes',{});N[c]=e.target.value;store.set(K+'codes',N)}});
document.addEventListener('submit',async e=>{if(e.target.id!='cf')return;e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;const ok=await Prix.unlock($('#cd').value);b.disabled=false;if(!ok){$('#cx').textContent=t('codex');return}if(ok=='ek'){$('#cx').textContent=t('codau',{m:'SCHÜTTE'});return}if(ok!==true){st.g=ok;persist();dlg.close();if(home)render();else{stage();panel()}return toast(t('codok'))}if(home)render();else{stage();panel()}espDlg()});
document.addEventListener('keydown',e=>{if(app.classList.contains('pres')&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();return X.pgo({dataset:{v:e.key=='ArrowLeft'?-1:1}})}if(pz&&so&&!dlg.open&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();return X[so.i?'sp':'pmo']({dataset:{v:e.key=='ArrowLeft'?-1:1}})}if(so&&v3?.solo&&!dlg.open&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();return v3.move(0,e.key=='ArrowUp'?1:-1)}if(e.key=='Escape'){X.quit();if(!dlg.open&&so)so.i?X.sm({dataset:{v:so.u}}):X.unsolo()}});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)X.quit()});
let rs,rw=innerWidth,rh=innerHeight;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const w=innerWidth,h=innerHeight,big=Math.abs(w-rw)>40||(Math.abs(h-rh)>40&&w!=rw);if(!big||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName))return;rw=w;rh=h;if(app.classList.contains('pres')){const x=v3.g.x,on=v3.slide;v3.present();if(on)v3.pan(x);return presNav()}if(so){if(so.i)item(so.i);else{soloPad();v3.size();v3.fitSolo(so.u,true)}}else{if(v3)v3.touched=false;render();v3&&!home&&v3.fit(true)}},180)});
addEventListener('hashchange',()=>{const h=readHash();if(h&&!(INV&&h.t=='c'&&IID==st.inv))location.reload()});
document.addEventListener('change',e=>{if(e.target.dataset.px&&e.target.files[0])return pxLoad(e.target.dataset.px,e.target.files[0]);const f=e.target.dataset.f;if(f){choose(f,e.target.value);foc=null;keep(e.target,render)}});
{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=1816;c.height=200;c.getContext('2d').drawImage(i,0,0,1816,200);logoPng=c.toDataURL('image/png')};i.src='data:image/svg+xml;base64,'+btoa(LOGO.replace('<svg ','<svg width="1816" height="200" '))}
for(const g in LOGOS){const i=new Image;i.onload=()=>tarPng[g]={d:LOGOS[g],w:i.width,h:i.height};i.src=LOGOS[g]}
window.KR={SK,solve,compose,advise,sum,met,CATS,get st(){return st},set st(v){st=v},cfg,render,makePDF,csvText,mailText,tips,get v3(){return v3}};
const start=async()=>{try{await Prix.init(INV)}catch{}try{v3=new Vue3D($('#v3'),touch3)}catch(e){mode='f'}if(got)home=false;if(LS){gateView();return SK.ouvrir({n:+LS[1],h:LS[2]!='s',b:LS[2]=='b'})}render();if(got)toast(t('got'))};
Promise.race([Promise.all(['400','500','600'].map(w=>document.fonts.load(w+' 16px "Fira Sans"'))),new Promise(r=>setTimeout(r,1500))]).then(start,start);
}
