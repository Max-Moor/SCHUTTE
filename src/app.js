{
const A=DATA.a,M=DATA.m,$=s=>document.querySelector(s),MAX=23;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const IDS=CATS.map(c=>c.id),CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const fresh=()=>({k:'d'+Date.now(),client:'',city:'',contact:'',date:today(),total:0,sel:{},order:[...IDS],q:0});
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const nl=(navigator.language||'fr').slice(0,2);
// Liens : #c=… questionnaire envoyé à un client, #r=… sélection renvoyée
const SITE='https://max-moor.github.io/SCHUTTE/',base=()=>location.protocol.startsWith('http')&&!window.HOTE?location.origin+location.pathname:SITE;
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=x=>{try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));return o&&typeof o=='object'?o:null}catch{return null}};
const readHash=()=>{const m=/^#([cr])=([\w-]+)$/.exec(location.hash),o=m&&dec(m[2]);return o?{t:m[1],o}:null};
const txt=(v,n=80)=>typeof v=='string'?v.slice(0,n):'',isMail=v=>/^[^\s@?&,;]+@[^\s@?&,;]+\.[^\s@?&,;]+$/.test(v||'');
const link0=readHash(),INV=link0?.t=='c'?link0.o:null,K=INV?'kr2c-':'kr2-';
const packSel=(sel,order)=>[CATS.map(c=>c.id in sel?(sel[c.id]?c.o.findIndex(o=>o[0]==sel[c.id])+1:0):'x').join(''),order.map(i=>IDS.indexOf(i).toString(36)).join('')];
function unpack(o){const sel={};[...txt(o.s,12)].forEach((v,i)=>{if(v=='x'||!CATS[i])return;const k=CATS[i].o[+v-1];sel[CATS[i].id]=k?k[0]:''});return{sel,order:permut(o.o)}}
const permut=v=>{const a=[...txt(v,12)].map(x=>IDS[parseInt(x,36)]).filter(Boolean);return a.length==IDS.length&&new Set(a).size==IDS.length?a:[...IDS]};
let cfg={lang:T[nl]?nl:'fr',prio:[...IDS],hz:'n',...store.get(K+'cfg',{})};
let st={...fresh(),...store.get(K+'now',{})};
if(!(st.q>=0&&st.q<=CATS.length+1))st.q=0;
if(INV){if(st.inv!=location.hash){st={...fresh(),client:txt(INV.n),city:txt(INV.y),total:Math.min(MAX,Math.max(0,INV.t|0)),inv:location.hash};if(T[INV.l])cfg.lang=INV.l}cfg.prio=permut(INV.p);cfg.hz=INV.h=='o'?'o':'n'}
function receive(o){ // sélection reçue : devient le projet courant, le précédent est conservé
 if(Object.values(st.sel).some(Boolean)){const l=store.get(K+'files',[]).filter(f=>f.k!=st.k);l.unshift(st);store.set(K+'files',l)}
 st={...fresh(),client:txt(o.n),city:txt(o.y),contact:txt(o.k),date:/^\d{4}-\d\d-\d\d$/.test(o.d)?o.d:today(),total:Math.min(MAX,Math.max(0,o.t|0)),...unpack(o),len:1,q:CATS.length+1};cfg.hz=o.h=='o'?'o':'n';history.replaceState(null,'',location.pathname+location.search)}
let got=false;if(link0?.t=='r'){receive(link0.o);got=true}
const t=(k,v={})=>(T[cfg.lang][k]??k).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'');
const tr=o=>o[cfg.lang],li=['fr','nl','de'];
const lab=s=>{s=s.replace('Plastitrenner','Plastiktrenner').replace('Tego - ','Tego ').replace(/(\d)mm/,'$1 mm');return cfg.lang=='de'||!LAB[s]?s:LAB[s][li.indexOf(cfg.lang)]};
const grp=g=>GRP[g]?GRP[g][li.indexOf(cfg.lang)]:g;
const mod=k=>M[k=='HZ1'&&cfg.hz=='n'?'HZ1n':k];
const met=k=>k?M[k].n:0;
const sum=(s=st.sel)=>IDS.reduce((a,i)=>a+met(s[i]),0);
const optName=k=>{for(const c of CATS)for(const o of c.o)if(o[0]==k)return tr(o[1])};
const codes=k=>M[k].c.join(' + ');
const nart=k=>new Set(mod(k).p.filter(Boolean)).size;
const persist=()=>{store.set(K+'now',st);store.set(K+'cfg',cfg)};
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
 const r=best.get(total)?.s;return r?(cur?.RS?r:fitRS(r)):null}
function advise(){
 const d=st.total?st.total-sum():0,out=[],push=(txt,ch)=>out.push({txt,ch});
 const by=[...CATS].sort((a,b)=>rank(a.id)-rank(b.id));
 if(d>0){
  for(const c of by){const cm=met(st.sel[c.id]);const up=c.o.filter(o=>met(o[0])>cm&&met(o[0])-cm<=d).sort((a,b)=>met(b[0])-met(a[0]));
   if(!up.length)continue;let o=up.find(o=>met(o[0])-cm==1)||up[up.length-1];
   if(c.id=='RS')o=[fitRS({...st.sel,RS:o[0]}).RS];
   push(t(cm?'add':'addnew',{n:met(o[0])-cm,c:tr(c.n),o:optName(o[0])}),{[c.id]:o[0]})}
  if(!out.length)for(const a of by)for(const b of by){if(a==b||out.length>3)continue;const am=met(st.sel[a.id]),bm=met(st.sel[b.id]);
   for(const o of b.o)for(const lo of[['',],...a.o])if(met(lo[0])<am&&met(o[0])-bm-(am-met(lo[0]))==d&&out.length<4)push(t('swaps',{a:tr(a.n)+' '+am+' m',b:tr(b.n)+' '+met(o[0])+' m'}),{[a.id]:lo[0],[b.id]:o[0]})}
 }else if(d<0){
  const rev=[...by].reverse();
  for(const c of rev){const cm=met(st.sel[c.id]);if(!cm)continue;
   const lo=c.o.filter(o=>met(o[0])<cm).sort((a,b)=>met(b[0])-met(a[0]))[0],m=lo?met(lo[0]):0;
   push(t(m?'cut':'cut0',{n:cm-m,c:tr(c.n),o:m?optName(lo[0]):''}),{[c.id]:m?lo[0]:''})}
  const hi=by.find(c=>!met(st.sel[c.id])&&c.o.some(o=>met(o[0])==1));
  if(hi){const need=-d+1,lo=rev.find(c=>rank(c.id)>rank(hi.id)&&met(st.sel[c.id])>=need&&(met(st.sel[c.id])==need||c.o.some(o=>met(o[0])==met(st.sel[c.id])-need)));
   if(lo){const m=met(st.sel[lo.id])-need,k=m?lo.o.find(o=>met(o[0])==m)[0]:'',h=hi.o.find(o=>met(o[0])==1)[0];
    out.splice(1,0,{txt:t('swap',{a:tr(lo.n)+' ('+need+' m)',b:tr(hi.n)+' (1 m)'}),ch:{[lo.id]:k,[hi.id]:h}})}}
 }
 return out.slice(0,4)}
function tips(){const s=st.sel,r=[],cu=s.KU||s.KP,ms=s.MSV,alt=k=>({txt:'',ch:{RS:k},b:t('use',{o:met(k)+' m, '+optName(k)})});
 if(s.HZ=='HZ2'&&s.RB)r.push({txt:t('t1'),ch:{HZ:'HZ1'},b:t('use',{o:optName('HZ1')})});
 if(s.KU=='KU3'&&s.RB)r.push({txt:t('t4'),ch:{KU:'KU1'},b:t('use',{o:optName('KU1')})});
 if(s.RS){const hasCu=/RS2|RS4/.test(s.RS),hasMs=/RS3|RS4/.test(s.RS),mi=[cu&&!hasCu&&t('tcu'),ms&&!hasMs&&t('tms')].filter(Boolean);
  if(mi.length)r.push({...alt(cu&&ms?'RS4_RS5':cu?'RS2':'RS3'),txt:t('t2',{x:mi.join(' + ')})})}
 else if((cu||ms)&&'RS'in s)r.push({txt:t('t3',{x:[cu&&tr(CAT[s.KU?'KU':'KP'].n),ms&&tr(CAT.MSV.n)].filter(Boolean).join(', ')})});
 return r}
/* ---------- dessin à l'échelle : 1 unité = 2,5 cm ---------- */
const tint=(h,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*f+255*(1-f)).toString(16).padStart(2,'0')).join('');
function prims(k,col,det){const m=mod(k),P=[],W=40*m.n;
 P.push(['r',0,-1,W,m.h+2,'#f3f6f7']);
 for(const f of m.f)if(f[1]<m.h+1)P.push(['r',f[0],f[1],f[2],Math.min(f[3],m.h+1-f[1]),'#'+(f[4]=='F8CBAD'?'F6DCC9':f[4]=='7F7F7F'?'8B979E':f[4])]);
 for(let u=1;u<m.n;u++)P.push(['r',u*40-.2,-1,.4,m.h+2,col]);
 const ti=tint(col,.13);for(const i of m.i)P.push(['i',i[1],i[2],i[3],i[4],i[5]==1?'#fbe3d3':i[5]==2?'#5a666d':ti,i[0],i[5]==2?'#ffffff':'#12191d']);
 if(det)for(const x of m.t){if(x[0].startsWith('Farbleit')||x[2]>=m.h-1)continue;const bg=m.f.find(f=>x[1]>=f[0]&&x[1]<f[0]+f[2]&&x[2]>=f[1]&&x[2]<f[1]+f[3])?.[4],dk=bg&&/^(2F5597|548235|C55A11|FF0000|595959|7F7F7F)/.test(bg);
  P.push(['t',x[1]+(x[3]?x[3]/2:.3),x[2]+x[4]/2,x[3]||0,lab(x[0]),dk?'#ffffff':'#12191d'])}
 for(const u of[0,m.n])P.push(['r',u*40-(u?.5:0),-1,.5,m.h+2,col]);
 P.push(['r',0,-1.2,W,.7,col],['r',0,m.h+.9,W,.9,col]);
 for(let u=0;u<m.n;u++)P.push(['r',u*40+1,m.h+1.8,2,2.2,col],['r',u*40+37,m.h+1.8,2,2.2,col]);
 return P}
function svg(k,col,det,hit){const m=mod(k),W=40*m.n;let h='';
 for(const p of prims(k,col,det)){
  if(p[0]=='r')h+=`<rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" fill="${p[5]}"/>`;
  else if(p[0]=='i'){const nr=m.p[p[6]-1]||'',on=hit===p[6];
   h+=`<g ${det?`data-i="${p[6]}"`:''}><rect x="${p[1]}" y="${p[2]}" width="${p[3]}" height="${p[4]}" fill="${on?'#c40018':p[5]}" stroke="#7b8a92" stroke-width="${det?.1:.25}"/>`;
   if(det){const c=on?'#fff':p[7],cx=p[1]+p[3]/2;h+=`<text x="${cx}" y="${p[2]+Math.min(1.35,p[4]*.72)}" font-size="1.25" font-weight="700" text-anchor="middle" fill="${c}">${p[6]}</text>`;
    if(p[4]>=3){const fs=Math.min(.82,p[3]*1.72/Math.max(nr.length,6));h+=`<text x="${cx}" y="${p[2]+2.35}" font-size="${fs.toFixed(2)}" text-anchor="middle" fill="${c}">${esc(nr)}</text>`;
     if(p[4]>=4.5&&p[3]>=4){const mx=Math.floor(p[3]/.36),ln=wrap(A[nr]?.d||'',mx,Math.min(9,Math.floor((p[4]-2.7)/.82)));ln.forEach((l,j)=>h+=`<text x="${cx}" y="${(p[2]+3.35+j*.8).toFixed(2)}" font-size=".68" text-anchor="middle" fill="${c}">${esc(l)}</text>`)}}}
   h+='</g>'}
  else{const fs=p[3]?Math.min(1.5,p[3]*1.75/p[4].length):.85;h+=`<text x="${p[1]}" y="${p[2]+fs*.36}" font-size="${fs.toFixed(2)}" font-weight="700" ${p[3]?'text-anchor="middle"':''} fill="${p[5]}">${esc(p[4])}</text>`}}
 return `<svg viewBox="0 -1.4 ${W} ${m.h+5.6}" ${det?'':'aria-hidden="true"'} font-family="Barlow Semi Condensed,Arial Narrow,sans-serif">${h}</svg>`}
function wrap(s,mx,n){const o=[];let l='';for(let w of s.split(' ')){while(w.length>mx){if(l){o.push(l);l=''}o.push(w.slice(0,mx-1)+'-');w=w.slice(mx-1)}if((l+' '+w).trim().length>mx){o.push(l);l=w}else l=(l+' '+w).trim()}if(l)o.push(l);if(o.length>n){o.length=Math.max(n,0);if(n)o[n-1]=o[n-1].slice(0,mx-1)+'…'}return o}
/* ---------- interface ---------- */
const LINE='#3b4043',dlg=$('dialog');let mode='3d',v3=null,vk,vz=1,vh=null,vt='real';
const colOf=()=>LINE,catOf=k=>CATS.find(c=>c.o.some(o=>o[0]==k)),chosen=()=>st.order.filter(i=>met(st.sel[i]));
const optsOf=k=>({title:tr(catOf(k).n),lab,v:cfg.lang+(k=='HZ1'?cfg.hz:'')});
const frontOf=(k,p)=>Rayon.front(k,mod(k),A,p,optsOf(k));
const pname=()=>[st.client,st.city].filter(Boolean).join(', ')||t('newp');
const ready=()=>sum()>0&&(!st.total||sum()==st.total);
async function paint(cv,k,p,hc){await Photos.of(mod(k));if(cv.isConnected)paint0(cv,k,p,hc)}
function paint0(cv,k,p,hc){const f=frontOf(k,p);let src=f.cv,w=f.cv.width,h=f.H*f.p;if(hc){hc*=Math.min(2,devicePixelRatio||1);while(h/2>hc){const n=document.createElement('canvas');n.width=Math.ceil(w/2);n.height=Math.ceil(h/2);const x=n.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h,0,0,n.width,n.height);src=n;w=n.width;h=n.height}const s=hc/h;cv.width=Math.round(w*s);cv.height=Math.round(h*s)}else{cv.width=w;cv.height=h}
 const x=cv.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(src,0,0,w,h,0,0,cv.width,cv.height)}
const PRES='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
let home=!sum()&&!Object.keys(st.sel).length,demo;
function render(){persist();$('#app').classList.toggle('home',home);document.documentElement.lang=cfg.lang;document.title='Kirchhoff | '+t('sub');head();if(home)return homeView();$('#hm').innerHTML='';stage();strip();quiz();side()}
function head(){$('#hd').innerHTML=`<button class="lo" id="lo" data-a="home" aria-label="${t('home')}">${LOGO}</button>`+`<span class="ap">${t('sub')}</span><button id="pj" data-a="proj">${esc(pname())}</button>${INV?'':`<button class="t" id="bf" data-a="files">${t('files')}</button><button class="t" id="bs" data-a="set">${t('set')}</button>`}<div class="lg" role="group" aria-label="Langue, taal, Sprache">${li.map(l=>`<button id="l-${l}" data-a="lang" data-v="${l}" aria-pressed="${l==cfg.lang}">${l.toUpperCase()}</button>`).join('')}</div>`}
const items=ch=>ch.map(k=>({k:k+(k=='HZ1'?cfg.hz:''),m:mod(k),o:optsOf(k)}));
function homeView(){mode=v3?'3d':'f';$('#v3').hidden=!v3;$('#vf').hidden=true;for(const x of['#tl','#tr','#ind','#co','#sp','#zb'])$(x).innerHTML='';const has=sum()>0;
 $('#hm').innerHTML=`<div class="sh"><div class="lg" role="group" aria-label="Langue, taal, Sprache">${li.map(l=>`<button id="h-${l}" data-a="lang" data-v="${l}" aria-pressed="${l==cfg.lang}">${{fr:'Français',nl:'Nederlands',de:'Deutsch'}[l]}</button>`).join('')}</div>${LOGO}<h1>${t('htitle')}</h1>${['client','city'].map(k=>`<label for="i-${k}">${t(k)}<input id="i-${k}" data-k="${k}" value="${esc(st[k])}" autocomplete="off"></label>`).join('')}<button class="bt go" id="go" data-a="go">${t(has?'resume':'start')}</button>${INV?'':`<button class="lk" id="hf" data-a="files">${t('files')}</button>`}</div>`;
 if(v3){const w=innerWidth,wide=w>800&&w>innerHeight;v3.setPad(wide?Math.max(380,Math.min(460,w*.42)):0);v3.size();v3.room=0;demo=demo||['IN1_IN2','MS1','HZ1','MSV1','KU1','VZ1'];v3.set(items(has?chosen().map(i=>st.sel[i]):demo),A);v3.touched=false;v3.fit(true);if(wide){v3.g.yaw=-.58;v3.g.d*=.8;v3.g.y=1.12}v3.v={...v3.g};v3.base={...v3.g};v3.drift=true;v3.draw()}}
function stage(){const ch=chosen();if(v3){v3.drift=false;v3.setPad(0,-46);v3.room=st.total}
 $('#tl').innerHTML=`<b>${sum()}<small>m</small></b>${st.total?`<span>/ ${st.total} m</span>`:''}`;
 $('#tr').innerHTML=`${mode=='3d'&&ch.length?`<button class="ar" id="pv" data-a="foc" data-v="-1" aria-label="${t('prev')}">‹</button><button class="ar" id="nx" data-a="foc" data-v="1" aria-label="${t('nxt')}">›</button><button id="al" data-a="all3">${t('all')}</button>`:''}${v3?`<button id="m3" data-a="mode" data-v="3d" aria-pressed="${mode=='3d'}">${t('v3')}</button>`:''}<button id="mf" data-a="mode" data-v="f" aria-pressed="${mode=='f'}">${t('vf')}</button>${v3&&ch.length?`<button id="pr" class="pr" data-a="pres">${PRES}${t('pres')}</button>`:''}`;
 $('#ind').textContent=ch.length&&mode=='3d'?t(Photos.any?'ind':'ind0'):'';$('#co').innerHTML='';
 $('#v3').hidden=mode!='3d';$('#vf').hidden=mode=='3d';zoomBtn();
 if(mode=='3d'&&v3)v3.set(items(ch.map(i=>st.sel[i])),A);
 else if(1){$('#vf').innerHTML=`<div>${ch.map(i=>`<button data-a="view" data-v="${st.sel[i]}" aria-label="${esc(tr(CAT[i].n))}"><canvas></canvas><i>${codes(st.sel[i])}</i></button>`).join('')}</div>`;document.querySelectorAll('#vf button').forEach(b=>paint(b.firstChild,b.dataset.v,14,b.clientHeight||300))}}
// linéaire à l'échelle : un segment par famille
function strip(){const ch=chosen(),n=Math.max(sum(),st.total,1),q=so?catOf(so.k).id:CATS[st.q-1]?.id;$('#sp').innerHTML=ch.length||st.total?ch.map(i=>`<button data-a="seg" data-v="${i}" style="flex:${met(st.sel[i])} 1 0" ${i==q?'aria-current="true"':''} title="${esc(tr(CAT[i].n))}, ${met(st.sel[i])} m"><span>${tr(CAT[i].n)}</span><b>${met(st.sel[i])} m</b></button>`).join('')+(n>sum()?`<i style="flex:${n-sum()} 1 0">${t('left',{n:n-sum()})}</i>`:''):''}
// fiche de l'article touché dans la vue 3D
function touch3(h){const e=$('#co');if(home)return;if(v3.solo){if(h?.i)item(h.i[0]);return}if(!h||!h.i){v3.hi(null);e.innerHTML='';return}v3.hi(h);const k=h.k.startsWith('HZ1')?'HZ1':h.k,nr=h.me.userData.m.p[h.i[0]-1],a=A[nr];foc=k;zoomBtn();
 e.innerHTML=`<div class="cc"><canvas width="208" height="208"></canvas><div><strong>${esc(a.d)}</strong><small>${esc(nr)}</small><button class="bt p" data-a="solo" data-v="${k}" data-i="${h.i[0]}">${t('closer')}</button></div><button class="x" data-a="noco" aria-label="${t('close')}">×</button></div>`;Produits.icon(e.querySelector('canvas').getContext('2d'),a.d,a.g,8,8,192,192,nr)}
// --- un rayon seul
let foc=null,so=null,razp=null;
function zoomBtn(){const e=$('#zb');if(!e)return;const ch=chosen();if(ch.length)razp=null;const rz=razp?`<button class="rz" id="zu" data-a="unraz">${t('unraz')}</button>`:ch.length?`<button class="rz" id="zr" data-a="raz">${t('raz')}</button>`:'';if(home||so){e.innerHTML='';return}if(!v3||mode!='3d'||!ch.length){e.innerHTML=rz;return}const k=foc&&ch.some(i=>st.sel[i]==foc)?foc:st.sel[CATS[st.q-1]?.id]||st.sel[ch[0]];e.innerHTML=`<button data-a="solo" data-v="${k}"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M8.5 2.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12M13 13l5 5M8.5 6v5M6 8.5h5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>${t('soloof',{c:tr(catOf(k).n)})}</button>${rz}`}
async function solo(k,nb){scrollTo(0,0);$('#app').classList.remove('prod');so={k,i:0,u:-1};$('#co').innerHTML='';$('#zb').innerHTML='';$('#app').classList.add('solo');v3.size();strip();soloUI();await v3.openSolo(k,mod(k),A,optsOf(k));if(so?.k!=k)return;v3.setPad(0,-40);v3.fitSolo(-1);if(nb)setTimeout(()=>so?.k==k&&item(nb),350)}
function soloUI(){const{k,i,u}=so,m=mod(k),nr=i&&m.p[i-1],a=nr&&A[nr],z=i&&m.i.find(q=>q[0]==i),n=z?m.i.filter(q=>q[0]==i).length:0;
 $('#so').innerHTML=`<div class="sb"><button class="bk" data-a="unsolo" id="sx"><span aria-hidden="true">‹</span>${t('backw')}</button><h2>${tr(catOf(k).n)}<small>${met(k)} m, ${optName(k)}</small></h2>${M[k].n>1?`<div class="sg2" role="group"><button data-a="sm" data-v="-1" aria-pressed="${u<0&&!i}">${t('whole')}</button>${M[k].c.map((c,j)=>`<button data-a="sm" data-v="${j}" aria-pressed="${u==j&&!i}">${c}</button>`).join('')}</div>`:i?`<div class="sg2"><button data-a="sm" data-v="-1">${t('whole')}</button></div>`:''}<button class="pl" data-a="splan">${t('plist')}</button></div>
 ${a?`<aside class="pc"><button class="x" data-a="sm" data-v="${u}" aria-label="${t('close')}">×</button><canvas width="640" height="520"></canvas>${Photos.has(nr)?'':`<p class="il">${t('illu')}</p>`}<h3>${esc(a.d)}</h3><dl><div><dt>${t('nr')}</dt><dd>${esc(nr)}</dd></div><div><dt>${t('ean')}</dt><dd>${a.e||t('noean')}</dd></div><div><dt>${t('grp')}</dt><dd>${esc(grp(a.g))}</dd></div><div><dt>${t('code')}</dt><dd>${M[k].c[Math.min(M[k].n-1,Math.floor(z[1]/40))]}, ${t('pos').toLowerCase()} ${i}</dd></div><div><dt>${t('facing')}</dt><dd>${(z[3]*2.5).toLocaleString(cfg.lang)} cm${n>1?' × '+n:''}</dd></div></dl><div class="pn"><button class="bt" id="pp" data-a="sp" data-v="-1">‹<span>${t('prevp')}</span></button><button class="bt" id="pn" data-a="sp" data-v="1"><span>${t('nextp')}</span>›</button></div></aside>`:`<p class="hn">${t('hint')}</p>`}`;
 if(a)Produits.icon($('#so canvas').getContext('2d'),a.d,a.g,40,24,560,472,nr)}
function item(nb){so.i=nb;const m=mod(so.k),z=m.i.find(q=>q[0]==nb);if(M[so.k].n>1&&so.u>=0)so.u=Math.min(M[so.k].n-1,Math.floor(z[1]/40));const id=document.activeElement?.id;soloUI();$('#app').classList.add('prod');v3.size();v3.setPad(0,innerWidth>innerHeight&&innerWidth>800?-40:-84);v3.near(nb);if(/^p[pn]$/.test(id))$('#'+id)?.focus()}
function unsolo(){if(!so)return;so=null;$('#so').innerHTML='';$('#app').classList.remove('solo','prod');v3.setPad(0,-46);v3.closeSolo();v3.size();v3.fit(true);strip();zoomBtn()}
// vignettes en perspective
const thumbs=new Map();let tq=[],tt;function shoot(){clearTimeout(tt);const c=tq.shift();if(!c)return;if(c.isConnected&&!thumbs.has(c.dataset.k+cfg.lang+cfg.hz)&&!c.rd){Photos.of(mod(c.dataset.k)).then(()=>{c.rd=1;tq.unshift(c);clearTimeout(tt);tt=setTimeout(shoot,0)});return}if(c.isConnected){const k=c.dataset.k,q=k+cfg.lang+cfg.hz;let im=thumbs.get(q);if(!im){const H=260,W=Math.round(H*(.74+.42*(M[k].n-1)));im=v3.thumb(k,mod(k),A,optsOf(k),W,H);thumbs.set(q,im)}c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.classList.add('in')}tt=setTimeout(shoot,20)}
const low=x=>cfg.lang!='fr'?x:x.replace(/^(Cuisine|À |De |Raccords|Complet|Assortiment|Galvanisé|Chauffage|Laiton|Fixation|Réservoirs|Diamètres|Cuivre)/,s=>s.toLowerCase());
function quiz(){const N=CATS.length+1,q=st.q,c=CATS[q-1],lo=!!(st.len||st.total),e=$('#li'),nav=`<div class="ix" role="group" aria-label="${t('fams')}">${[null,...CATS].map((x,i)=>`<button id="q-${i}" data-a="q" data-v="${i}" class="${(x?x.id in st.sel:lo)?'ok':''}" ${i==q?'aria-current="step"':''} aria-label="${i+1}. ${esc(x?tr(x.n):t('avail'))}">${i+1}</button>`).join('')}<button id="q-${N}" data-a="q" data-v="${N}" class="fin" ${q==N?'aria-current="step"':''}>${t('recap')}</button></div>`;
 if(q==N){e.innerHTML=`<div class="qz g"><h1>${t('recap')}</h1></div><div class="hd g"><span>${t('fam')}</span><span>${t('opt')}</span><span>${t('code')}</span><span>${t('mt')}</span></div>`+CATS.map((c,i)=>{const k=st.sel[c.id];return`<button class="rw g" id="r-${c.id}" data-a="q" data-v="${i+1}"><b>${tr(c.n)}</b><span class="o ${k?'':'z'}">${k?optName(k):c.id in st.sel?t('none'):t('todo')}</span><span class="c">${k?(M[k].n>1?M[k].c[0]+' – '+M[k].c.at(-1):M[k].c[0]):''}</span><span class="n ${k?'':'z'}">${met(k)}</span></button>`}).join('')+`<div class="ft g"><button class="bt" id="bk" data-a="q" data-v="${N-1}">${t('back')}</button>${nav}</div>`;return}
 if(!q){e.innerHTML=`<div class="qz g"><h1 id="qt">${t('qlen')}</h1><p>${t('qlenp')}</p><div class="ms" role="radiogroup" aria-labelledby="qt">${[5,8,10,12,15,17,20,MAX].map(n=>`<button id="n-${n}" role="radio" aria-checked="${st.total==n}" data-a="len" data-v="${n}">${n}<small>m</small></button>`).join('')}</div><div class="mo"><div class="sp big"><button id="lm" data-a="len" data-d="-1" aria-label="${t('less')}" ${st.total>1?'':'disabled'}>−</button><output>${st.total?st.total+' m':'–'}</output><button id="lp" data-a="len" data-d="1" aria-label="${t('more')}" ${st.total<MAX?'':'disabled'}>+</button></div><button class="un" id="n-0" role="radio" aria-checked="${!!st.len&&!st.total}" data-a="len" data-v="0"><i></i>${t('undef')}</button></div>${st.total>=MAX?`<p class="mx">${t('max')}</p>`:''}</div>
 <div class="ft g"><button class="bt" id="bk" data-a="home">${t('home')}</button>${nav}<button class="bt p" id="fw" data-a="q" data-v="1" ${lo?'':'disabled'}>${t('next')}</button></div>`;return}
 const k=st.sel[c.id],done=c.id in st.sel;
 e.innerHTML=`<div class="qz g"><h1 id="qt">${tr(QS[c.id])}</h1><p>${tr(c.h)}</p><div class="op" role="radiogroup" aria-labelledby="qt"><div><button class="pk" id="p-0" role="radio" aria-checked="${k===''}" data-a="pick" data-v=""><span class="im"><span class="nn">0 m</span></span><strong><i></i>${t('none')}</strong></button></div>${c.o.map(x=>`<div><button class="pk" id="p-${x[0]}" role="radio" aria-checked="${k==x[0]}" data-a="pick" data-v="${x[0]}"><span class="im"><canvas data-k="${x[0]}"></canvas></span><strong><i></i>${met(x[0])} m, ${low(tr(x[1]))}</strong></button><div class="rf"><small>${M[x[0]].c.length>1?M[x[0]].c[0]+' à '.replace('à',cfg.lang=='fr'?'à':cfg.lang=='nl'?'tot':'bis')+M[x[0]].c.at(-1):M[x[0]].c[0]}<br>${t('refs',{n:nart(x[0])})}</small><button class="dt" id="t-${x[0]}" data-a="${v3?'solo':'view'}" data-v="${x[0]}">${t('see')}</button></div></div>`).join('')}</div></div>
 <div class="ft g"><button class="bt" id="bk" data-a="q" data-v="${q-1}" ${q?'':'disabled'}>${t('back')}</button>${nav}<button class="bt p" id="fw" data-a="q" data-v="${q+1}" ${done?'':'disabled'}>${t(q==N-1?'recap':'next')}</button></div>`;
 const cv=[...e.querySelectorAll('canvas')];if(v3){tq=cv;for(const x of cv){const n=M[x.dataset.k].n;x.width=260*(.74+.42*(n-1));x.height=260}tt=setTimeout(shoot,thumbs.has(cv[0].dataset.k+cfg.lang+cfg.hz)?0:60)}else cv.forEach(x=>{paint(x,x.dataset.k,14,116);x.classList.add('in')})}
let acts=[];const act=x=>acts.push(x)-1;
function side(){acts=[];const n=sum(),d=st.total?st.total-n:0,end=st.q>CATS.length||d<0,ch=chosen(),a=end?advise():[],tp=tips(),ok=ready();
 const row=(id,a,v,l,f)=>`<button class="dr" id="${id}" data-a="${a}" ${v!=null?`data-v="${v}"`:''} ${ok?'':'disabled'}><span>${t(l)}</span><i>${f}</i></button>`;
 $('#sd').innerHTML=`<div class="tt"><h2>${t('avail')}</h2><div class="sp"><button id="am" data-a="av" data-v="-1" aria-label="${t('less')}" ${st.total?'':'disabled'}>−</button><output class="${st.total?'':'u'}">${st.total?st.total+' m':t('undef')}</output><button id="ap" data-a="av" data-v="1" aria-label="${t('more')}" ${st.total<MAX?'':'disabled'}>+</button></div></div>${st.total?`<div class="pg ${d<0?'al':''}"><i style="width:${Math.min(100,n/st.total*100)}%"></i></div>`:''}
 <p class="fa">${d?`<b class="${end?'':'q'}">${t(d>0?'left':'over',{n:Math.abs(d)})}</b>`:''}<span>${ch.reduce((s,i)=>s+M[st.sel[i]].c.length,0)} ${t('mods').toLowerCase()}</span><span>${new Set(ch.flatMap(i=>mod(st.sel[i]).p.filter(Boolean))).size.toLocaleString(cfg.lang=='de'?'de-DE':cfg.lang=='nl'?'nl-BE':'fr-BE')} ${t('artn').toLowerCase()}</span></p>
 ${d&&end?`<button class="bt" id="fx" data-a="fix">${t(d>0?'fix':'adj')}</button>${a.map(x=>`<div class="sg"><span>${esc(x.txt)}</span><button data-a="act" data-v="${act(x.ch)}">${t('apply')}</button></div>`).join('')}`:''}
 ${tp.map(x=>`<div class="sg v"><span>${esc(x.txt)}</span>${x.ch?`<button data-a="act" data-v="${act(x.ch)}">${esc(x.b)}</button>`:''}</div>`).join('')}
 ${INV?`<button class="bt go" id="x0" data-a="send" ${ok?'':'disabled'}>${t('send')}</button>`:''}<h2>${t('exports')}</h2>${n&&!ok&&end?`<p class="mu">${t('lock')}</p>`:''}${row('x1','pdf',0,'pdf','PDF')}${row('x2','pdf',1,'pdff','PDF')}${INV?'':row('x3','csv',null,'csv','CSV')+row('x4','mail',null,'mail','')+`<h2>${t('client')}</h2><button class="bt p" id="x7" data-a="inv">${t('invite')}</button>`}
 <div class="ll">${ch.length>1?`<button class="lk" id="x5" data-a="ord">${t('reord')}</button>`:''}${INV?'':`<button class="lk" id="x6" data-a="save">${t('save')}</button>`}</div>`}
/* ---------- fenêtres ---------- */
const dhead=(h,x='')=>`<div class="dh"><h3>${h}</h3>${x}<button class="x cl" data-a="close" aria-label="${t('close')}">×</button></div>`;
function show(){if(!dlg.open)dlg.showModal()}
const small=(h,b)=>{dlg.className='sm';dlg.innerHTML=dhead(h)+`<div class="db">${b}</div>`;show()};
function view(k){vk=k;vh=null;vz=1;dlg.className='';dlg.innerHTML=dhead(`${optName(k).startsWith(tr(catOf(k).n))?'':tr(catOf(k).n)+', '}${optName(k)}<span>${codes(k)}</span>`,`<div class="tb"><button data-a="vt" data-v="real" aria-pressed="${vt=='real'}">${t('real')}</button><button data-a="vt" data-v="tech" aria-pressed="${vt=='tech'}">${t('tech')}</button></div><button class="x" data-a="z" data-v="-1" aria-label="${t('minus')}">−</button><button class="x" data-a="z" data-v="1" aria-label="${t('plus')}">+</button>`)+`<div class="dv"><div class="dp" id="dp"><div></div></div><div class="dl"><input id="vs" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off"><div id="vl"></div></div></div>`;show();draw();list('')}
function draw(){const p=$('#dp'),b=p.firstChild,n=M[vk].n,base=n==1?Math.min(760,p.clientWidth-40):n*560;b.style.width=Math.round(base*vz)+'px';
 if(vt=='tech')b.innerHTML=svg(vk,LINE,true,vh);else{let c=b.querySelector('canvas');if(!c){b.innerHTML='<canvas></canvas><div class="hl" hidden></div>';c=b.firstChild;const q=n==1?34:n==2?26:n==3?22:18;paint(c,vk,q);Rayon.clear()}mark()}}
function mark(){const h=$('#dp .hl');if(!h)return;const m=mod(vk),i=m.i.find(i=>i[0]==vh);h.hidden=!i;if(!i)return;const W=40*m.n,H=Rayon.TOP+m.h+3;h.style.cssText=`left:${i[1]/W*100}%;top:${(i[2]+Rayon.TOP)/H*100}%;width:${i[3]/W*100}%;height:${i[4]/H*100}%`}
let io;function list(q){const m=mod(vk),w=q.toLowerCase().trim().split(/\s+/);
 const r=m.p.map((nr,i)=>[i+1,nr,A[nr]]).filter(x=>x[2]&&w.every(y=>(x[0]+' '+x[1]+' '+x[2].d+' '+x[2].e+' '+grp(x[2].g)).toLowerCase().includes(y)));
 $('#vl').innerHTML=r.map(([i,nr,a])=>`<button class="it ${vh==i?'on':''}" data-a="hit" data-v="${i}"><b>${i}</b><canvas width="108" height="108" data-n="${esc(nr)}"></canvas><span>${esc(a.d)}<small>${esc(nr)}<br>${a.e?esc(a.e):t('noean')}</small></span></button>`).join('')||`<p style="padding:14px 16px">${t('nohit')}</p>`;
 io?.disconnect();io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const c=e.target.querySelector('canvas'),a=A[c.dataset.n];Photos.load([c.dataset.n]).then(()=>Produits.icon(c.getContext('2d'),a.d,a.g,4,4,100,100,c.dataset.n))}),{root:$('#vl'),rootMargin:'300px'});document.querySelectorAll('.it').forEach(e=>io.observe(e))}
function hit(i,from){vh=i;if(vt=='tech'){const p=$('#dp'),x=p.scrollLeft,y=p.scrollTop;draw();p.scrollLeft=x;p.scrollTop=y}else mark();
 if(from=='plan'&&!$(`.it[data-v="${i}"]`)){$('#vs').value='';list('')}document.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',e.dataset.v==i));
 const el=from=='plan'?$(`.it[data-v="${i}"]`):vt=='tech'?$(`#dp [data-i="${i}"]`):$('#dp .hl');el?.scrollIntoView({block:'center',inline:'center'})}
const projDlg=()=>small(t('proj'),['client','city','contact','date'].map(k=>`<label for="i-${k}">${t(k)}<input id="i-${k}" data-k="${k}" type="${k=='date'?'date':'text'}" value="${esc(st[k])}" autocomplete="off"></label>`).join('')+`<button class="bt p" data-a="close">${t('ok')}</button>`);
function filesDlg(){const l=store.get(K+'files',[]);small(t('files'),l.map(f=>`<div class="ln"><span>${esc([f.client,f.city].filter(Boolean).join(', ')||t('noname'))}<small>${sum(f.sel)} m, ${dfmt(f.date)}</small></span><button data-a="open" data-v="${esc(f.k)}">${t('open')}</button><button data-a="del" data-v="${esc(f.k)}">${t('del')}</button></div>`).join('')+`<p class="mu" style="margin-top:12px">${l.length?t('local'):t('nof')}</p><button class="bt" data-a="save">${t('save')}</button><button class="bt" data-a="new">${t('newp')}</button>`)}
/* ---------- échanges avec le client ---------- */
const fld=(id,k,v,type='text',x='')=>`<label for="${id}">${t(k)}<input id="${id}" type="${type}" value="${esc(v)}" autocomplete="off" ${x}></label>`;
const mailto=(to,sub,body)=>'mailto:'+encodeURIComponent(to).replace('%40','@')+'?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'));
const outBox=`<div id="ob"></div>`;
let inv={};
function invDlg(){inv={n:'',e:'',l:cfg.lang,t:0,m:cfg.mail||''};small(t('invite'),`<p class="mu">${t('invp')}</p>${fld('v-m','mymail',inv.m,'email')}${fld('v-n','client','')}${fld('v-e','climail','','email')}<label for="v-l">${t('lang')}<select id="v-l"><option value="fr">Français</option><option value="nl">Nederlands</option><option value="de">Deutsch</option></select></label>${outBox}`);$('#v-l').value=inv.l;invOut()}
function invOut(){const g=(k)=>T[inv.l][k],ok=isMail(inv.m);if(!ok){$('#ob').innerHTML=`<p class="mu">${t('needmail')}</p>`;return}
 const o={l:inv.l,m:inv.m,h:cfg.hz};if(inv.n)o.n=inv.n;const p=cfg.prio.map(i=>IDS.indexOf(i).toString(36)).join('');if(p!='0123456789ab')o.p=p;
 msg({to:isMail(inv.e)?inv.e:'',sub:g('invsub'),body:`${g('mhello')}\n\n${g('invbody')}\n\n${base()}#c=${enc(o)}\n\n${g('mbye')}`,ln:`${base()}#c=${enc(o)}`})}
let cur;function msg(m){cur=m;$('#ob').innerHTML=`<a class="bt p" id="ml" href="${esc(mailto(m.to,m.sub,m.body))}" target="_top">${t('openmail')}</a><button class="bt" data-a="cpy" data-v="ln">${t('copylink')}</button><button class="bt" data-a="cpy" data-v="body">${t('copymsg')}</button>`}
function sendDlg(){small(t('send'),`<p class="mu">${t('sendp',{m:esc(INV.m)})}</p>${['client','city','contact'].map(k=>`<label for="i-${k}">${t(k)}<input id="i-${k}" data-k="${k}" value="${esc(st[k])}" autocomplete="off"></label>`).join('')}${outBox}<p class="mu" style="margin-top:14px">${t('sendn')}</p>`);sendOut()}
function sendOut(){const[a,b]=packSel(st.sel,st.order),o={n:st.client,y:st.city,k:st.contact,d:today(),t:st.total,s:a,o:b,h:cfg.hz},ln=`${base()}#r=${enc(o)}`;
 msg({to:isMail(INV.m)?INV.m:'',sub:t('sendsub')+(st.client?', '+st.client:''),body:`${t('mhello')}\n\n${t('sendbody',{n:sum()})}\n\n${chosen().map(i=>`- ${tr(CAT[i].n)}, ${met(st.sel[i])} m, ${optName(st.sel[i])} (${codes(st.sel[i])})`).join('\n')}\n\n${t('sendlink')}\n${ln}\n\n${t('mbye')}\n${[st.contact,st.client,st.city].filter(Boolean).join('\n')}`,ln})}
const mvs=(a,i,j,n)=>`<button data-a="${a}" data-v="${i}" data-d="-1" aria-label="${t('less')}" ${j?'':'disabled'}>↑</button><button data-a="${a}" data-v="${i}" data-d="1" aria-label="${t('more')}" ${j<n-1?'':'disabled'}>↓</button>`;
const setDlg=()=>small(t('set'),`<h2>${t('hz')}</h2><select id="hz" aria-label="${t('hz')}"><option value="n" ${cfg.hz=='n'?'selected':''}>${t('hzn')}</option><option value="o" ${cfg.hz=='o'?'selected':''}>${t('hzo')}</option></select><h2 style="margin-top:24px">${t('prio')}</h2><p class="mu">${t('priop')}</p>${cfg.prio.map((i,j)=>`<div class="ln"><b>${j+1}. ${tr(CAT[i].n)}</b>${mvs('pr',i,j,IDS.length)}</div>`).join('')}<button class="bt" data-a="prr">${t('reset')}</button>`);
const ordDlg=()=>{const ch=chosen();small(t('reord'),ch.map((i,j)=>`<div class="ln"><b>${tr(CAT[i].n)}<small>${codes(st.sel[i])}</small></b>${mvs('mv',i,j,ch.length)}</div>`).join(''))};
const dfmt=d=>{const p=String(d||'').split('-');return p.length==3?p[2]+'/'+p[1]+'/'+p[0]:''};
let tm;function toast(s){const e=$('#toast');(dlg.open?dlg:document.body).append(e);e.textContent=s;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,3000)}
/* ---------- exports ---------- */
const fname=x=>(`Kirchhoff rayon ${st.client||''} ${sum()} m ${st.date}`).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w .-]/g,'').replace(/ +/g,' ').trim()+x;
async function saveFile(name,blob){
 if(window.HOTE){const r=await HOTE.save(name,blob);return toast(t(r))}
 const f=new File([blob],name,{type:blob.type}),can=matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]});
 if(!can)return dl(f);ready2=f;try{await navigator.share({files:[f]})}catch(e){if(e.name!='AbortError')small(t('done'),`<p class="mu">${esc(name)}</p><button class="bt p" data-a="shr">${t('share')}</button><button class="bt" data-a="dlf">${t('download')}</button>`)}}
let ready2;function dl(f){const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast(t('done'))}
function csvText(){const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',r=[[t('unit'),t('code'),t('fam'),t('pos'),t('nr'),t('ean'),t('desc'),t('grp')]];let u=1;
 for(const i of chosen()){const k=st.sel[i],m=mod(k);m.p.forEach((nr,j)=>{if(!nr)return;const z=m.i.find(z=>z[0]==j+1),e=z?Math.floor(z[1]/40):0;r.push([u+e,m.c[e],tr(CAT[i].n),j+1,nr,A[nr].e,A[nr].d,grp(A[nr].g)])});u+=m.n}
 return '\ufeff'+r.map((x,ri)=>x.map((v,c)=>ri&&(c==4||c==5)&&v?`"=""${v}"""`:q(v)).join(';')).join('\r\n')}
function mailText(){return `${t('mhello')}\n\n${t(st.client?'mint':'mintx',{c:[st.client,st.city].filter(Boolean).join(', '),n:sum()})}\n\n${chosen().map(i=>`- ${tr(CAT[i].n)} : ${met(st.sel[i])} m, ${optName(st.sel[i])} (${codes(st.sel[i])})`).join('\n')}\n\n${t('mend')}\n\n${t('mbye')}`.replace(/ : /g,cfg.lang=='fr'?' : ':': ')}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const pt=s=>String(s).replace(/[’‘]/g,"'").replace(/[“”„]/g,'"').replace(/…/g,'...').replace(/−/g,'-');
function pdfShelf(D,k,x,y,s,det){const col=colOf(k),m=mod(k);D.setLineWidth(det?.1:.04);D.setDrawColor(120,135,143);
 for(const p of prims(k,col,det)){if(p[0]=='r'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'F')}
  else if(p[0]=='i'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'FD');if(!det)continue;D.setTextColor(...hx(p[7]));const cx=x+(p[1]+p[3]/2)*s,nr=pt(m.p[p[6]-1]||''),K=s*2.835;
   D.setFont('helvetica','bold');D.setFontSize(1.2*K);D.text(''+p[6],cx,y+(p[2]+1.2+Math.min(1.3,p[4]*.7))*s,{align:'center'});
   if(p[4]>=3){D.setFont('helvetica','normal');D.setFontSize(Math.min(.8,p[3]*1.62/Math.max(nr.length,6))*K);D.text(nr,cx,y+(p[2]+1.2+2.3)*s,{align:'center'});
    if(p[4]>=4.5&&p[3]>=4){D.setFontSize(.58*K);wrap(pt(A[m.p[p[6]-1]]?.d||''),Math.floor(p[3]/.345),Math.min(8,Math.floor((p[4]-2.7)/.75))).forEach((l,j)=>D.text(l,cx,y+(p[2]+1.2+3.15+j*.73)*s,{align:'center'}))}}}
  else{D.setTextColor(...hx(p[5]));D.setFont('helvetica','bold');D.setFontSize((p[3]?Math.min(1.4,p[3]*1.55/p[4].length):.8)*s*2.835);D.text(pt(p[4]),x+p[1]*s,y+(p[2]+1.2)*s+.4*s,p[3]?{align:'center'}:{})}}}
let logoPng;const m0=k=>mod(k).h;function cropJpg(im){const c=document.createElement('canvas');c.width=im.cv.width;c.height=im.H*im.p;c.getContext('2d').drawImage(im.cv,0,0);return c.toDataURL('image/jpeg',.86)}
const tj={};function thumbJpg(nr){if(!Photos.get(nr))return null;if(tj[nr])return tj[nr];const c=document.createElement('canvas');c.width=c.height=110;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,110,110);Produits.photo(x,nr,2,2,106,106);return tj[nr]=c.toDataURL('image/jpeg',.82)}
function makePDF(full){const D=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape',compress:true});
 const W=297,H=210,g=14,ch=chosen(),ink=()=>D.setTextColor(18,25,29),f=(b,z)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(z)};
 D.setProperties({title:pt(t('plan')+' '+st.client)});
 if(logoPng)D.addImage(logoPng,'PNG',g,11,49.9,5.5);ink();f(0,10);D.text(pt(t('sub')+' - '+t('kit')),W-g,15.5,{align:'right'});D.setDrawColor(29,29,27);D.setLineWidth(.3);D.line(g,20,W-g,20);f(1,17);D.text(pt((st.client||t('noname'))+(st.city?', '+st.city:'')),g,30);f(0,10);D.text(pt([dfmt(st.date),st.contact].filter(Boolean).join('   ')),g,36);f(1,17);D.text(sum()+' m',W-g,30,{align:'right'});
 const s=Math.min((W-2*g)/(40*sum()),66/(Rayon.TOP+83));let x=g;const y=41,ph=(Rayon.TOP+83)*s;
 for(const i of ch){const k=st.sel[i],w=40*met(k)*s;const im=frontOf(k,10);D.addImage(cropJpg(im),'JPEG',x,y+(80-m0(k))*s,w,im.H*s);x+=w}
 D.setLineWidth(.2);D.setDrawColor(92,96,98);f(0,7);D.setTextColor(92,96,98);const ry=y+ph+3;D.line(g,ry,x,ry);for(let i=0;i<=sum();i++){D.line(g+i*40*s,ry-1,g+i*40*s,ry+1);D.text(''+i,g+i*40*s,ry+4,{align:'center'})}
 let yy=y+ph+16;const c=[g,g+62,g+168,g+222,g+246];ink();f(1,10);[t('fam'),t('opt'),t('code'),t('mt'),t('art')].forEach((h,j)=>D.text(pt(h),c[j],yy));D.setDrawColor(18,25,29);D.setLineWidth(.5);D.line(g,yy+2,W-g,yy+2);
 const rh=Math.min(7.6,(H-14-yy-12)/(ch.length+1));yy+=rh;D.setLineWidth(.1);D.setDrawColor(190,200,205);
 for(const i of ch){const k=st.sel[i];f(1,10);D.text(pt(tr(CAT[i].n)),c[0],yy);f(0,10);D.text(pt(optName(k)+(k=='HZ1'&&cfg.hz=='n'?' ('+t('newa')+')':'')),c[1],yy);D.text(codes(k),c[2],yy);D.text(''+met(k),c[3],yy);D.text(''+nart(k),c[4],yy);D.line(g,yy+2,W-g,yy+2);yy+=rh}
 f(1,10);D.text(t('tot'),c[0],yy);D.text(''+sum(),c[3],yy);D.text(''+new Set(ch.flatMap(i=>mod(st.sel[i]).p.filter(Boolean))).size,c[4],yy);
 if(full){let u=1;for(const i of ch){const k=st.sel[i],m=mod(k);
  D.addPage('a4',m.n>1?'landscape':'portrait');const pw=m.n>1?297:210,ph=m.n>1?210:297;ink();f(1,14);D.text(pt(`${tr(CAT[i].n)} - ${optName(k)}`),g,13);f(0,10);D.text(pt(`${codes(k)}   ${t('unit')} ${m.n>1?u+'-'+(u+m.n-1):u}   ${m.n} x 100 x 200 cm`),pw-g,13,{align:'right'});
  const z=Math.min((pw-2*g)/(40*m.n),(ph-28)/(m.h+5));pdfShelf(D,k,(pw-40*m.n*z)/2,18,z,true);
  // liste
  D.addPage('a4','portrait');let ly=0,cc=[g,g+11,g+42,g+80];const hd=()=>{ink();f(1,12);D.text(pt(`${tr(CAT[i].n)} - ${codes(k)}`),g,14);f(1,8);['Pos.',t('nr'),t('ean'),t('desc')].forEach((h,j)=>D.text(pt(h),cc[j],21));D.setLineWidth(.4);D.setDrawColor(18,25,29);D.line(g,22.5,196,22.5);D.setLineWidth(.1);D.setDrawColor(205,213,217);ly=27;f(0,7.5)};hd();
  m.p.forEach((nr,j)=>{if(!nr)return;const a=A[nr],ls=D.splitTextToSize(pt(a.d),196-cc[3]),im=thumbJpg(nr),rh=Math.max(ls.length*3.1,im?8:0);if(ly+rh>284){D.addPage('a4','portrait');hd()}D.text(''+(j+1),cc[0],ly);D.text(pt(nr),cc[1],ly);D.text(a.e||'-',cc[2],ly);D.text(ls,cc[3],ly);if(im)D.addImage(im,'JPEG',cc[3]-11,ly-3.1,8,8,nr);ly+=rh+1.5;D.line(g,ly-3.3,196,ly-3.3)});u+=m.n}}
 const N=D.getNumberOfPages();for(let p=1;p<=N;p++){D.setPage(p);const q=D.internal.pageSize;D.setTextColor(90,105,113);f(0,8);D.text(pt(`Kirchhoff - ${t('sub')}${st.client?' - '+st.client:''}`),g,q.getHeight()-6);D.text(`${t('page')} ${p}/${N}`,q.getWidth()-g,q.getHeight()-6,{align:'right'})}
 return D}
/* ---------- actions ---------- */
const keep=(b,f)=>{const id=b.id;f();if(id)$('#'+id)?.focus({preventScroll:true})};
const swapIn=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]]};
const X={
 len(b){const d=+b.dataset.d;st.total=d?Math.min(MAX,Math.max(1,(st.total||(d>0?0:1))+d)):+b.dataset.v;st.len=1;const id=b.id;persist();stage();strip();quiz();side();const n=$('#'+id);n&&!n.disabled&&n.focus({preventScroll:true})},
 home(){unsolo();home=true;render()},go(){home=false;v3&&(v3.len=0);render()},solo(b){solo(b.dataset.v,+b.dataset.i||0)},unsolo(){unsolo()},sm(b){$('#app').classList.remove('prod');v3.size();so.i=0;so.u=+b.dataset.v;soloUI();v3.clearPatch();v3.hi(null);v3.setPad(0,-40);v3.fitSolo(so.u)},sp(b){const m=mod(so.k),L=m.i.filter(q=>m.p[q[0]-1]).map(q=>q[0]).filter((x,i,a)=>a.indexOf(x)==i).sort((a,b)=>a-b);item(L[(L.indexOf(so.i)+ +b.dataset.v+L.length)%L.length])},splan(){const k=so.k,i=so.i;view(k);if(i){hit(i,'plan');hit(i,'list')}},
 seg(b){const i=b.dataset.v;if(so)return solo(st.sel[i]);foc=st.sel[i];st.q=IDS.indexOf(i)+1;persist();quiz();strip();side();zoomBtn();if(v3&&mode=='3d'){v3.touched=true;const m=[...v3.map.values()].find(m=>m.userData.k.replace(/^HZ1[no]$/,'HZ1')==st.sel[i]);if(m)v3.focus([...v3.map.values()].sort((a,b)=>a.userData.x-b.userData.x).indexOf(m))}},
 raz(){const p=JSON.parse(JSON.stringify({sel:st.sel,order:st.order,q:st.q}));Object.assign(st,{sel:fresh().sel,order:fresh().order,q:1});foc=null;if(v3)v3.touched=false;$('#co').innerHTML='';render();razp=p;zoomBtn();$('#zu')?.focus({preventScroll:true});toast(t('razd'))},
 unraz(){if(!razp)return;Object.assign(st,razp);razp=null;render();$('#zr')?.focus({preventScroll:true})},
 noco(){foc=null;touch3(null);zoomBtn()},seem(b){view(b.dataset.v);hit(+b.dataset.d,'plan');hit(+b.dataset.d,'list')},
 pres(){$('#zb').innerHTML='';const a=$('#app');a.classList.add('pres');$('#co').innerHTML='';v3.hi(null);$('#pq').innerHTML=`<div>${LOGO}<p><b>${esc(pname()==t('newp')?t('htitle'):pname())}</b>${sum()} m</p></div><button class="x" id="qp" data-a="quit" aria-label="${t('quit')}">×</button>`;document.documentElement.requestFullscreen?.().catch(()=>{});setTimeout(()=>{v3.setPad(0);v3.size();v3.present();v3.draw()},350);$('#qp').focus()},
 quit(){const a=$('#app');if(!a.classList.contains('pres'))return;a.classList.remove('pres');$('#pq').innerHTML='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});v3.tour=null;v3.touched=false;requestAnimationFrame(()=>{v3.setPad(0,-46);v3.size();v3.fit();zoomBtn()})},
 inv(){invDlg()},send(){sendDlg()},shr(){navigator.share({files:[ready2]}).then(()=>dlg.close()).catch(()=>{})},dlf(){dl(ready2)},
 async cpy(b){const v=cur[b.dataset.v];try{await navigator.clipboard.writeText(v)}catch{const x=document.createElement('textarea');x.value=v;dlg.append(x);x.select();document.execCommand('copy');x.remove()}toast(t('copied'))},
 lang(b){cfg.lang=b.dataset.v;Rayon.clear();keep(b,render)},proj(){projDlg()},files(){filesDlg()},set(){setDlg()},ord(){ordDlg()},close(){dlg.close()},
 mode(b){mode=b.dataset.v;keep(b,stage)},all3(){foc=null;zoomBtn();v3.touched=false;v3.fit()},foc(b){v3.onfocus=k=>{foc=k.replace(/^HZ1[no]$/,'HZ1');zoomBtn()};v3.focus((v3.i??(b.dataset.v>0?-1:0))+ +b.dataset.v)},
 q(b){st.q=+b.dataset.v;const id=b.id;persist();quiz();strip();side();foc=null;zoomBtn();$('#li').scrollTop=0;$('.ix [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});const n=$('#'+id);(n&&!n.disabled?n:$('.ix [aria-current]'))?.focus({preventScroll:true})},
 pick(b){const o=$('.op').scrollLeft,y=$('#li').scrollTop;st.sel[CATS[st.q-1].id]=b.dataset.v;keep(b,render);if(b.dataset.v&&v3&&mode=='3d')v3.arrive(b.dataset.v+(b.dataset.v=='HZ1'?cfg.hz:''));$('.op').scrollLeft=o;$('#li').scrollTop=y},
 av(b){const d=+b.dataset.v;st.total=!st.total&&d>0?Math.max(1,sum()):Math.min(MAX,Math.max(0,st.total+d));st.len=1;persist();keep(b,()=>{stage();strip();if(!st.q)quiz();side()})},
 act(b){Object.assign(st.sel,acts[b.dataset.v]);render()},fix(){const s=solve(st.total,st.sel);if(s)st.sel=s;render()},
 view(b){view(b.dataset.v)},vt(b){vt=b.dataset.v;const h=vh;view(vk);if(h)hit(h,'plan')},z(b){vz=Math.min(3.5,Math.max(.35,vz*(b.dataset.v>0?1.3:1/1.3)));draw()},hit(b){hit(+b.dataset.v,'list')},
 mv(b){const ch=chosen(),i=ch.indexOf(b.dataset.v);swapIn(st.order,st.order.indexOf(b.dataset.v),st.order.indexOf(ch[i+ +b.dataset.d]));ordDlg();render()},
 pr(b){const i=cfg.prio.indexOf(b.dataset.v),y=dlg.scrollTop;swapIn(cfg.prio,i,i+ +b.dataset.d);setDlg();dlg.scrollTop=y;render()},prr(){cfg.prio=[...IDS];setDlg();render()},
 save(){const l=store.get(K+'files',[]).filter(f=>f.k!=st.k);l.unshift(JSON.parse(JSON.stringify(st)));const ok=store.set(K+'files',l);if(dlg.open)filesDlg();toast(t(ok?'saved':'nosave'))},
 new(){st=fresh();home=true;dlg.close();render();$('#li').scrollTop=0},open(b){const f=store.get(K+'files',[]).find(f=>f.k==b.dataset.v);if(f){st={...fresh(),...f};home=false;dlg.close();render()}},
 del(b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=t('del2');return}store.set(K+'files',store.get(K+'files',[]).filter(f=>f.k!=b.dataset.v));filesDlg()},
 csv(){saveFile(fname('.csv'),new Blob([csvText()],{type:'text/csv'}))},async pdf(b){for(const i of chosen())await Photos.of(mod(st.sel[i]));Rayon.clear();saveFile(fname(b.dataset.v=='1'?' dossier.pdf':'.pdf'),makePDF(b.dataset.v=='1').output('blob'))},
 mail(){small(t('mail'),`<textarea id="mx" rows="17" aria-label="${t('mail')}"></textarea><button class="bt p" data-a="copy">${t('copy')}</button>`);$('#mx').value=mailText()},
 async copy(){const x=$('#mx');try{await navigator.clipboard.writeText(x.value)}catch{x.select();document.execCommand('copy')}toast(t('copied'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)return X[b.dataset.a](b);if(e.target==dlg)return dlg.close();const i=e.target.closest('#dp [data-i]');if(i)return hit(+i.dataset.i,'plan');
 if(e.target.matches('#dp canvas')){const r=e.target.getBoundingClientRect(),m=mod(vk),x=(e.clientX-r.left)/r.width*40*m.n,y=(e.clientY-r.top)/r.height*(Rayon.TOP+m.h+3)-Rayon.TOP,q=m.i.find(i=>x>=i[1]&&x<i[1]+i[3]&&y>=i[2]&&y<i[2]+i[4]);if(q)hit(q[0],'plan')}});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){st[k]=e.target.value;persist();if(!home)head()}if(e.target.id=='vs')list(e.target.value);const v=/^v-([mnel])$/.exec(e.target.id);if(v){inv[v[1]]=e.target.value.trim();if(v[1]=='m'&&isMail(inv.m)){cfg.mail=inv.m;persist()}invOut()}if(k&&$('#ob')&&INV)sendOut()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){X.quit();if(!dlg.open)unsolo()}});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)X.quit()});
addEventListener('hashchange',()=>{const h=readHash();if(h&&!(INV&&h.t=='c'&&location.hash==st.inv))location.reload()});
document.addEventListener('change',e=>{if(e.target.id=='hz'){cfg.hz=e.target.value;render()}});
{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=1816;c.height=200;c.getContext('2d').drawImage(i,0,0,1816,200);logoPng=c.toDataURL('image/png')};i.src='data:image/svg+xml;base64,'+btoa(LOGO.replace('<svg ','<svg width="1816" height="200" '))}
window.KR={solve,advise,sum,met,CATS,get st(){return st},set st(v){st=v},cfg,render,makePDF,csvText,mailText,tips,get v3(){return v3}};
const start=()=>{try{v3=new Vue3D($('#v3'),touch3)}catch(e){mode='f'}render();if(got)toast(t('got'))};
Promise.race([Promise.all(['400','500','600'].map(w=>document.fonts.load(w+' 16px "Fira Sans"'))),new Promise(r=>setTimeout(r,1500))]).then(start,start);
}
