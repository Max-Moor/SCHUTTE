{
const A=DATA.a,M=DATA.m,$=s=>document.querySelector(s),MAX=23;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const IDS=CATS.map(c=>c.id),CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
const fresh=()=>({k:'d'+Date.now(),client:'',city:'',contact:'',date:today(),total:10,sel:{},order:[...IDS],step:1,qi:0});
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const nl=(navigator.language||'fr').slice(0,2);
let cfg={lang:T[nl]?nl:'fr',prio:[...IDS],hz:'n',...store.get('kr-cfg',{})};
let st={...fresh(),...store.get('kr-now',{})};
if(window.claude?.hot?.data?.st)st=window.claude.hot.data.st;
window.claude?.hot?.snapshot?.(()=>({st}));
let sent=null,downloads,inHost=!!window.claude?.use;
if(inHost)window.claude.use('downloads').then(d=>{downloads=d||null}).catch(()=>{downloads=null});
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
const persist=()=>{store.set('kr-now',st);store.set('kr-cfg',cfg)};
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
 const d=st.total-sum(),out=[],push=(txt,ch)=>out.push({txt,ch});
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
 return out.slice(0,5)}
function tips(){const s=st.sel,r=[],cu=s.KU||s.KP,ms=s.MSV,alt=k=>({txt:'',ch:{RS:k},b:t('use',{o:met(k)+' m · '+optName(k)})});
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
/* ---------- écrans ---------- */
const answered=()=>IDS.filter(i=>i in st.sel).length;
function render(top){persist();document.documentElement.lang=cfg.lang;const n=sum(),ok=n==st.total&&n>0;
 $('#hd').innerHTML=`<strong>${t('title')}</strong><button class="b s" data-a="files" id="bf">${t('files')}</button><button class="b s" data-a="set" id="bs">${t('set')}</button><div class="lang" role="group" aria-label="Langue / Taal / Sprache">${li.map(l=>`<button id="l-${l}" data-a="lang" data-v="${l}" aria-pressed="${l==cfg.lang}">${l.toUpperCase()}</button>`).join('')}</div>`;
 $('#nv').innerHTML=[1,2,3,4].map(i=>`<button data-a="step" data-v="${i}" ${st.step==i?'aria-current="step"':''} ${(i==3&&!n)||(i==4&&!ok)?'disabled':''}>${t('s'+i)}</button>`).join('');
 $('main').innerHTML=[,s1,s2,s3,s4][st.step>3&&!ok?(st.step=3):st.step]();
 meter();if(st.step==2)$('.chips [aria-current]')?.scrollIntoView({inline:'center',block:'nearest'});if(top)scrollTo(0,0)}
function meter(){const n=sum(),d=st.total-n;let h='';
 $('#mt').hidden=st.step==1&&!n;document.body.style.paddingBottom=$('#mt').hidden?'24px':'';
 for(const i of st.order){const m=met(st.sel[i]);if(m)h+=`<span style="flex:${m} 1 0;background:${CAT[i].c}" title="${esc(tr(CAT[i].n))} · ${m} m"><u${m<2?' class="one"':''}>${i=='KP'?'KU':i}</u></span>`}
 if(d>0)h+=`<span class="free" style="flex-grow:${d}">${d<4?d+' m':t('left',{n:d})}</span>`;if(d<0)h+=`<span class="ov" style="flex:0 0 14px"></span>`;
 $('#mt').innerHTML=`<div class="in"><div class="n" ${d<0?'style="color:var(--red)"':d==0?'style="color:var(--ok)"':''}>${n} / ${st.total} m${d<0?` <small style="color:inherit">${t('over',{n:-d})}</small>`:''}</div><div class="bar" role="img" aria-label="${n} / ${st.total} m">${h}</div></div>`}
function s1(){return `<div class="in start"><section><h1>${t('h1')}</h1><div class="met"><button data-a="m" data-v="-1" id="mm" aria-label="-1 m">−</button><output id="mo">${st.total}</output><button data-a="m" data-v="1" id="mp" aria-label="+1 m">+</button><span>${t('m')}</span></div><div class="quick">${[5,8,10,12,15,17,20].map(x=>`<button class="b s" data-a="mset" data-v="${x}">${x} m</button>`).join('')}</div>
 <p class="tip" ${st.total<MAX?'hidden':''}>${t('max')}</p>
 <div class="f">${['client','city','contact','date'].map(k=>`<label for="i-${k}">${t(k)}<input id="i-${k}" data-k="${k}" type="${k=='date'?'date':'text'}" value="${esc(st[k])}" autocomplete="off"></label>`).join('')}</div>
 <div class="row" style="margin-top:24px"><button class="b p" data-a="go">${t('step')}</button><button class="b" data-a="auto">${t('auto')}</button></div></section>
 <section class="wallbox"><div class="shop">${Array.from({length:24},(_,i)=>`<i class="${i<st.total?'':'off'}"></i>`).slice(0,24).join('')}</div><p class="mute" style="margin-top:16px">${t('h1p')}</p></section></div>`}
function s2(){const c=CATS[st.qi],v=st.sel[c.id];
 return `<div class="in"><div class="chips">${CATS.map((x,i)=>`<button data-a="qi" data-v="${i}" ${i==st.qi?'aria-current="true"':''}>${tr(x.n)}${x.id in st.sel?` <b>${met(st.sel[x.id])} m</b>`:''}</button>`).join('')}</div>
 <p class="mute">${t('q',{n:st.qi+1,t:CATS.length})}</p><h1 style="font-size:clamp(28px,3.6vw,42px)">${tr(c.q)}</h1><p style="margin-top:8px">${tr(c.h)}</p>
 <div class="opts"><div class="o ${v===''?'on':''}"><button class="pick" data-a="pick" data-v="" aria-pressed="${v===''}"><span class="pic no">0 m</span><strong>${t('none')}</strong><small>${t('nonep')}</small></button></div>
 ${c.o.map(o=>`<div class="o ${v==o[0]?'on':''}"><button class="pick" data-a="pick" data-v="${o[0]}" aria-pressed="${v==o[0]}"><span class="pic">${svg(o[0],c.c)}</span><strong>${met(o[0])} m · ${tr(o[1])}</strong><small>${t('refs',{n:nart(o[0])})}</small></button><button class="see" data-a="view" data-v="${o[0]}">${t('see')}</button></div>`).join('')}</div>
 <div class="foot"><button class="b" data-a="prev">${t('back')}</button>${st.qi<CATS.length-1?`<div class="row">${answered()==CATS.length?`<button class="b" data-a="step" data-v="3">${t('toBal')}</button>`:''}<button class="b p" data-a="nextq">${t('next')}</button></div>`:`<button class="b p" data-a="step" data-v="3" ${sum()?'':'disabled'}>${t('toBal')}</button>`}</div></div>`}
let acts=[];
const act=x=>acts.push(x)-1;
function s3(){acts=[];const d=st.total-sum(),a=advise(),tp=tips();
 return `<div class="in"><div class="state ${d<0?'over':d?'under':''}" role="status"><div><h1>${d>0?t('left',{n:d}):d<0?t('over',{n:-d}):t('eq',{n:st.total})}</h1><p style="margin-top:6px">${t(d>0?'leftp':d<0?'overp':'eqp')}</p></div>${d?`<button class="b" data-a="fix" style="color:var(--ink)">${t('fix')}</button>`:`<button class="b p" data-a="step" data-v="4">${t('toPlan')}</button>`}</div>
 <div class="bal"><section>${d?`<h2>${t('sug')}</h2>${a.map(x=>`<div class="sug"><p>${esc(x.txt)}</p><button class="b s" data-a="act" data-v="${act(x.ch)}">${t('apply')}</button></div>`).join('')}`:tp.length?'':`<h2>${t('tips')}</h2><p style="margin-top:10px">${t('nosug')}</p>`}
 ${tp.length?`<h2 style="margin-top:${d?28:0}px">${t('tips')}</h2>${tp.map(x=>`<div class="tip"><p>${esc(x.txt)}</p>${x.ch?`<button class="b s" style="margin-top:10px" data-a="act" data-v="${act(x.ch)}">${esc(x.b)}</button>`:''}</div>`).join('')}`:''}</section>
 <section><h2>${t('all')}</h2>${CATS.map(c=>`<div class="line"><b><i class="dot" style="background:${c.c}"></i>${tr(c.n)}</b><select id="s-${c.id}" data-c="${c.id}" aria-label="${esc(tr(c.n))}"><option value="">0 m</option>${c.o.map(o=>`<option value="${o[0]}" ${st.sel[c.id]==o[0]?'selected':''}>${met(o[0])} m · ${esc(tr(o[1]))}</option>`).join('')}</select></div>`).join('')}</section></div></div>`}
const chosen=()=>st.order.filter(i=>met(st.sel[i]));
function s4(){const ch=chosen();return `<div class="in"><h1>${esc(st.client)||t('plan')}${st.city?', '+esc(st.city):''} · ${st.total} m</h1><p style="margin-top:8px">${t('planp')}</p></div>
 <div class="wall" tabindex="0" aria-label="${t('plan')}"><div>${ch.map(i=>`<button data-a="view" data-v="${st.sel[i]}">${svg(st.sel[i],CAT[i].c)}<em>${tr(CAT[i].n)}<small>${codes(st.sel[i])}</small></em></button>`).join('')}</div></div>
 <div class="in"><div class="tools"><button class="b p" data-a="pdf" data-v="0">${t('pdf')}</button><button class="b" data-a="pdf" data-v="1">${t('pdff')}</button><button class="b" data-a="csv">${t('csv')}</button><button class="b" data-a="mail">${t('mail')}</button><button class="b" data-a="save">${t('save')}</button></div>
 <h2 style="margin-top:34px">${t('comp')}</h2><div class="scroll"><table><thead><tr><th>${t('fam')}</th><th>${t('code')}</th><th>${t('mt')}</th><th>${t('art')}</th><th>${t('move')}</th></tr></thead><tbody>${ch.map((i,j)=>`<tr><td><b>${tr(CAT[i].n)}</b><br><span class="mute">${optName(st.sel[i])}</span></td><td class="num">${M[st.sel[i]].c.join('<br>')}</td><td class="num">${met(st.sel[i])}</td><td class="num">${nart(st.sel[i])}</td><td><div class="mv"><button id="u-${i}" data-a="mv" data-v="${i}" data-d="-1" aria-label="←" ${j?'':'disabled'}>←</button><button id="d-${i}" data-a="mv" data-v="${i}" data-d="1" aria-label="→" ${j<ch.length-1?'':'disabled'}>→</button></div></td></tr>`).join('')}<tr><td><b>${t('tot')}</b></td><td></td><td class="num"><b>${sum()}</b></td><td class="num"><b>${new Set(ch.flatMap(i=>mod(st.sel[i]).p.filter(Boolean))).size}</b></td><td></td></tr></tbody></table></div>
 <div class="foot"><button class="b" data-a="step" data-v="3">${t('edit')}</button></div></div>`}
/* ---------- fenêtres ---------- */
const dlg=$('dialog');let vk,vz=1,vh=null;
const colOf=k=>CATS.find(c=>c.o.some(o=>o[0]==k)).c;
function dlgHead(h,x=''){return `<div class="dh"><h3>${h}</h3><div class="row">${x}<button class="x" data-a="close" aria-label="${t('close')}">✕</button></div></div>`}
function show(){if(!dlg.open)dlg.showModal()}
function view(k){vk=k;vh=null;const n=M[k].n;vz=1;dlg.className='';const c=CATS.find(c=>c.o.some(o=>o[0]==k));
 dlg.innerHTML=dlgHead(`${tr(c.n)} · ${optName(k)} <span class="mute">${codes(k)}, ${n} m</span>`,`<button class="x" data-a="z" data-v="-1" aria-label="${t('minus')}">−</button><button class="x" data-a="z" data-v="1" aria-label="${t('plus')}">+</button>`)+`<div class="dv"><div class="dp" id="dp"></div><div class="dl"><input id="vs" type="search" placeholder="${t('search')}" aria-label="${t('search')}" autocomplete="off"><div id="vl"></div></div></div>`;
 show();draw();list('')}
function draw(){const p=$('#dp'),n=M[vk].n;p.innerHTML=svg(vk,colOf(vk),true,vh);p.firstChild.style.width=Math.round((n==1?Math.max(620,p.clientWidth-28):n*620)*vz)+'px';p.firstChild.style.maxWidth='none'}
function list(q){const m=mod(vk);q=q.toLowerCase().trim();const w=q.split(/\s+/);
 const r=m.p.map((nr,i)=>[i+1,nr,A[nr]]).filter(x=>x[2]&&w.every(y=>(x[0]+' '+x[1]+' '+x[2].d+' '+x[2].e+' '+grp(x[2].g)).toLowerCase().includes(y)));
 $('#vl').innerHTML=r.map(([i,nr,a])=>{const f=m.i.filter(z=>z[0]==i),z=f[0];return `<button class="it ${vh==i?'on':''}" data-a="hit" data-v="${i}"><b>${i}</b><span>${esc(a.d)}</span><small>${esc(nr)} · ${a.e?esc(a.e):t('noean')}<br>${esc(grp(a.g))}${z?` · ${(z[3]*2.5)} × ${Math.round(z[4]*200/m.h*10)/10} cm${f.length>1?' × '+f.length:''}`:''}</small></button>`}).join('')||`<p style="padding:14px 0">${t('nohit')}</p>`}
function hit(i,from){vh=i;const p=$('#dp'),sx=p.scrollLeft,sy=p.scrollTop;draw();p.scrollLeft=sx;p.scrollTop=sy;
 if(from=='plan'&&!$(`.it[data-v="${i}"]`)){$('#vs').value='';list('')}
 document.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',e.dataset.v==i));
 const el=from=='plan'?$(`.it[data-v="${i}"]`):p.querySelector(`[data-i="${i}"]`);el?.scrollIntoView({block:'center',inline:'center'})}
function filesDlg(){dlg.className='sm';const l=store.get('kr-files',[]);
 dlg.innerHTML=dlgHead(t('files'))+`<div class="db"><div class="row"><button class="b p" data-a="save">${t('save')}</button><button class="b" data-a="new">${t('newf')}</button></div><div>${l.map(f=>`<div class="sug"><p><b>${esc(f.client||t('noname'))}</b>${f.city?', '+esc(f.city):''}<br><span class="mute">${f.total} m · ${dfmt(f.date)}</span></p><div class="row"><button class="b s" data-a="open" data-v="${esc(f.k)}">${t('open')}</button><button class="b s" data-a="del" data-v="${esc(f.k)}">${t('del')}</button></div></div>`).join('')||`<p>${t('nof')}</p>`}</div><p class="mute">${t('local')}</p></div>`;show()}
function setDlg(){dlg.className='sm';dlg.innerHTML=dlgHead(t('set'))+`<div class="db"><h3>${t('prio')}</h3><p class="mute">${t('priop')}</p><div>${cfg.prio.map((i,j)=>`<div class="sug" style="padding:6px 0"><b>${j+1}. ${tr(CAT[i].n)}</b><div class="mv"><button data-a="pr" data-v="${i}" data-d="-1" aria-label="↑" ${j?'':'disabled'}>↑</button><button data-a="pr" data-v="${i}" data-d="1" aria-label="↓" ${j<IDS.length-1?'':'disabled'}>↓</button></div></div>`).join('')}</div><div><button class="b s" data-a="prr">${t('reset')}</button></div><h3>${t('hz')}</h3><select id="hz"><option value="n" ${cfg.hz=='n'?'selected':''}>${t('hzn')}</option><option value="o" ${cfg.hz=='o'?'selected':''}>${t('hzo')}</option></select></div>`;show()}
const dfmt=d=>{const p=String(d||'').split('-');return p.length==3?p[2]+'/'+p[1]+'/'+p[0]:''};
let tm;function toast(s){const e=$('#toast');(dlg.open?dlg:document.body).append(e);e.textContent=s;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,3200)}
/* ---------- exports ---------- */
const fname=x=>(`Plan rayon ${st.client||''} ${st.total} m ${st.date}`).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w .-]/g,'').replace(/ +/g,' ').trim()+x;
async function saveFile(name,blob){
 if(inHost){if(downloads===undefined)downloads=await window.claude.use('downloads').catch(()=>null);if(!downloads)return toast(t('nodl'));
  try{await downloads.save({filename:name,data:blob});toast(t('done'))}catch(e){toast(e?.code=='declined'?t('decl'):t('nodl'))}return}
 const f=new File([blob],name,{type:blob.type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e.name=='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast(t('done'))}
function csvText(){const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',r=[[t('unit'),t('code'),t('fam'),t('pos'),t('nr'),t('ean'),t('desc'),t('grp')]];let u=1;
 for(const i of chosen()){const k=st.sel[i],m=mod(k);m.p.forEach((nr,j)=>{if(!nr)return;const z=m.i.find(z=>z[0]==j+1),e=z?Math.floor(z[1]/40):0;r.push([u+e,m.c[e],tr(CAT[i].n),j+1,nr,A[nr].e,A[nr].d,grp(A[nr].g)])});u+=m.n}
 return '\ufeff'+r.map((x,ri)=>x.map((v,c)=>ri&&(c==4||c==5)&&v?`"=""${v}"""`:q(v)).join(';')).join('\r\n')}
function mailText(){return `${t('mhello')}\n\n${t('mint',{c:[st.client,st.city].filter(Boolean).join(', ')||t('noname'),n:st.total})}\n\n${chosen().map(i=>`- ${tr(CAT[i].n)} : ${met(st.sel[i])} m, ${optName(st.sel[i])} (${codes(st.sel[i])})`).join('\n')}\n\n${t('mend')}\n\n${t('mbye')}`.replace(/ : /g,cfg.lang=='fr'?' : ':': ')}
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const pt=s=>String(s).replace(/[’‘]/g,"'").replace(/[“”„]/g,'"').replace(/…/g,'...').replace(/−/g,'-');
function pdfShelf(D,k,x,y,s,det){const col=colOf(k),m=mod(k);D.setLineWidth(det?.1:.04);D.setDrawColor(120,135,143);
 for(const p of prims(k,col,det)){if(p[0]=='r'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'F')}
  else if(p[0]=='i'){D.setFillColor(...hx(p[5]));D.rect(x+p[1]*s,y+(p[2]+1.2)*s,p[3]*s,p[4]*s,'FD');if(!det)continue;D.setTextColor(...hx(p[7]));const cx=x+(p[1]+p[3]/2)*s,nr=pt(m.p[p[6]-1]||''),K=s*2.835;
   D.setFont('helvetica','bold');D.setFontSize(1.2*K);D.text(''+p[6],cx,y+(p[2]+1.2+Math.min(1.3,p[4]*.7))*s,{align:'center'});
   if(p[4]>=3){D.setFont('helvetica','normal');D.setFontSize(Math.min(.8,p[3]*1.62/Math.max(nr.length,6))*K);D.text(nr,cx,y+(p[2]+1.2+2.3)*s,{align:'center'});
    if(p[4]>=4.5&&p[3]>=4){D.setFontSize(.58*K);wrap(pt(A[m.p[p[6]-1]]?.d||''),Math.floor(p[3]/.345),Math.min(8,Math.floor((p[4]-2.7)/.75))).forEach((l,j)=>D.text(l,cx,y+(p[2]+1.2+3.15+j*.73)*s,{align:'center'}))}}}
  else{D.setTextColor(...hx(p[5]));D.setFont('helvetica','bold');D.setFontSize((p[3]?Math.min(1.4,p[3]*1.55/p[4].length):.8)*s*2.835);D.text(pt(p[4]),x+p[1]*s,y+(p[2]+1.2)*s+.4*s,p[3]?{align:'center'}:{})}}}
function makePDF(full){const D=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape',compress:true});
 const W=297,H=210,g=14,ch=chosen(),ink=()=>D.setTextColor(18,25,29),f=(b,z)=>{D.setFont('helvetica',b?'bold':'normal');D.setFontSize(z)};
 D.setProperties({title:pt(t('plan')+' '+st.client)});
 D.setFillColor(196,0,24);D.rect(0,0,W,4,'F');ink();f(1,24);D.text(pt((st.client||t('plan'))+(st.city?', '+st.city:'')),g,20);
 f(0,12);D.text(pt([t('sub'),dfmt(st.date),st.contact].filter(Boolean).join('  ·  ')),g,28);f(1,24);D.text(st.total+' '+pt(t('m')),W-g,20,{align:'right'});
 const s=Math.min((W-2*g)/(40*st.total),62/86);let x=g;const y=36;
 for(const i of ch){const k=st.sel[i],w=40*met(k)*s;pdfShelf(D,k,x,y,s,false);ink();f(1,8);D.text(M[k].c[0].replace(/\d/,'')+'',x+w/2,y+89.5*s+2,{align:'center'});x+=w}
 let yy=y+89*s+13;const c=[g,g+62,g+168,g+222,g+246];ink();f(1,10);[t('fam'),t('opt'),t('code'),t('mt'),t('art')].forEach((h,j)=>D.text(pt(h),c[j],yy));D.setDrawColor(18,25,29);D.setLineWidth(.5);D.line(g,yy+2,W-g,yy+2);
 const rh=Math.min(7.6,(H-14-yy-12)/(ch.length+1));yy+=rh;D.setLineWidth(.1);D.setDrawColor(190,200,205);
 for(const i of ch){const k=st.sel[i];D.setFillColor(...hx(CAT[i].c));D.rect(c[0],yy-3,3,3,'F');f(1,10);D.text(pt(tr(CAT[i].n)),c[0]+5,yy);f(0,10);D.text(pt(optName(k)+(k=='HZ1'&&cfg.hz=='n'?' ('+t('newa')+')':'')),c[1],yy);D.text(codes(k),c[2],yy);D.text(''+met(k),c[3],yy);D.text(''+nart(k),c[4],yy);D.line(g,yy+2,W-g,yy+2);yy+=rh}
 f(1,10);D.text(t('tot'),c[0],yy);D.text(''+sum(),c[3],yy);
 if(full){let u=1;for(const i of ch){const k=st.sel[i],m=mod(k);
  D.addPage('a4',m.n>1?'landscape':'portrait');const pw=m.n>1?297:210,ph=m.n>1?210:297;D.setFillColor(...hx(CAT[i].c));D.rect(0,0,pw,4,'F');ink();f(1,15);D.text(pt(`${tr(CAT[i].n)} · ${optName(k)}`),g,13);f(0,10);D.text(pt(`${codes(k)}  ·  ${t('unit')} ${m.n>1?u+'-'+(u+m.n-1):u}  ·  ${m.n} x 100 x 200 cm`),pw-g,13,{align:'right'});
  const z=Math.min((pw-2*g)/(40*m.n),(ph-28)/(m.h+5));pdfShelf(D,k,(pw-40*m.n*z)/2,18,z,true);
  // liste
  D.addPage('a4','portrait');let ly=0,cc=[g,g+11,g+44,g+74];const hd=()=>{ink();f(1,12);D.text(pt(`${tr(CAT[i].n)} · ${codes(k)}`),g,14);f(1,8);['Pos.',t('nr'),t('ean'),t('desc')].forEach((h,j)=>D.text(pt(h),cc[j],21));D.setLineWidth(.4);D.setDrawColor(18,25,29);D.line(g,22.5,196,22.5);D.setLineWidth(.1);D.setDrawColor(205,213,217);ly=27;f(0,7.5)};hd();
  m.p.forEach((nr,j)=>{if(!nr)return;const a=A[nr],ls=D.splitTextToSize(pt(a.d),196-cc[3]);if(ly+ls.length*3.1>284){D.addPage('a4','portrait');hd()}D.text(''+(j+1),cc[0],ly);D.text(pt(nr),cc[1],ly);D.text(a.e||'-',cc[2],ly);D.text(ls,cc[3],ly);ly+=ls.length*3.1+1.5;D.line(g,ly-3.3,196,ly-3.3)});u+=m.n}}
 const N=D.getNumberOfPages();for(let p=1;p<=N;p++){D.setPage(p);const q=D.internal.pageSize;D.setTextColor(90,105,113);f(0,8);D.text(pt(`${st.client||t('title')} · ${st.total} m`),g,q.getHeight()-6);D.text(`${t('page')} ${p}/${N}`,q.getWidth()-g,q.getHeight()-6,{align:'right'})}
 return D}
/* ---------- actions ---------- */
const X={
 lang(b){cfg.lang=b.dataset.v;render()},
 files(){filesDlg()},set(){setDlg()},close(){dlg.close()},
 step(b){st.step=+b.dataset.v;render(1)},
 m(b){st.total=Math.min(MAX,Math.max(1,st.total+ +b.dataset.v));render();$('#'+b.id)?.focus()},
 mset(b){st.total=+b.dataset.v;render()},
 go(){st.step=2;st.qi=0;render(1)},
 auto(){st.sel=solve(st.total);st.step=3;render(1)},
 qi(b){st.qi=+b.dataset.v;render()},
 pick(b){const c=CATS[st.qi];st.sel[c.id]=b.dataset.v;const at=st.qi;render();clearTimeout(X.tt);if(at<CATS.length-1)X.tt=setTimeout(()=>{if(st.step==2&&st.qi==at&&!dlg.open){st.qi++;render(1)}},420)},
 nextq(){if(!(CATS[st.qi].id in st.sel))st.sel[CATS[st.qi].id]='';st.qi++;render(1)},
 prev(){if(st.qi)st.qi--;else st.step=1;render(1)},
 view(b){view(b.dataset.v)},
 act(b){Object.assign(st.sel,acts[b.dataset.v]);render()},
 fix(){const s=solve(st.total,st.sel);if(s)st.sel=s;render(1)},
 mv(b){const ch=chosen(),i=ch.indexOf(b.dataset.v),o=ch[i+ +b.dataset.d],a=st.order.indexOf(b.dataset.v),c=st.order.indexOf(o);const wl=$('.wall').scrollLeft;[st.order[a],st.order[c]]=[st.order[c],st.order[a]];render();$('.wall').scrollLeft=wl;const e=$('#'+b.id);(e?.disabled?e.parentNode.querySelector(':not([disabled])'):e)?.focus()},
 pr(b){const i=cfg.prio.indexOf(b.dataset.v),j=i+ +b.dataset.d;[cfg.prio[i],cfg.prio[j]]=[cfg.prio[j],cfg.prio[i]];const y=dlg.scrollTop;setDlg();dlg.scrollTop=y;render()},
 prr(){cfg.prio=[...IDS];setDlg();render()},
 z(b){vz=Math.min(3,Math.max(.4,vz*(b.dataset.v>0?1.3:1/1.3)));draw()},
 hit(b){hit(+b.dataset.v,'list')},
 save(){const l=store.get('kr-files',[]).filter(f=>f.k!=st.k);l.unshift(JSON.parse(JSON.stringify(st)));toast(store.set('kr-files',l)?t('saved'):t('nosave'));if(dlg.open)filesDlg()},
 new(){st=fresh();dlg.close();render(1)},
 open(b){const f=store.get('kr-files',[]).find(f=>f.k==b.dataset.v);if(f){st={...fresh(),...f};dlg.close();render(1)}},
 del(b){if(!b.dataset.ok){b.dataset.ok=1;b.textContent=t('del2');return}store.set('kr-files',store.get('kr-files',[]).filter(f=>f.k!=b.dataset.v));filesDlg()},
 csv(){saveFile(fname('.csv'),new Blob([csvText()],{type:'text/csv'}))},
 pdf(b){const D=makePDF(b.dataset.v=='1');saveFile(fname(b.dataset.v=='1'?' complet.pdf':'.pdf'),D.output('blob'))},
 mail(){dlg.className='sm';dlg.innerHTML=dlgHead(t('mailh'))+`<div class="db"><textarea id="mx" rows="16" style="width:100%;font:inherit;border:1px solid var(--line);border-radius:8px;padding:12px;background:var(--card);color:inherit"></textarea><p class="mute">${t('mailp')}</p><button class="b p" data-a="copy">${t('copy')}</button></div>`;$('#mx').value=mailText();show()},
 async copy(){const x=$('#mx');try{await navigator.clipboard.writeText(x.value)}catch{x.select();document.execCommand('copy')}toast(t('copied'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)return X[b.dataset.a](b);const i=e.target.closest('#dp [data-i]');if(i)hit(+i.dataset.i,'plan');else if(e.target==dlg)dlg.close()});
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){st[k]=e.target.value;persist()}if(e.target.id=='vs')list(e.target.value)});
document.addEventListener('change',e=>{const c=e.target.dataset.c;if(c){st.sel[c]=e.target.value;render();$('#s-'+c)?.focus()}if(e.target.id=='hz'){cfg.hz=e.target.value;render()}});
window.KR={solve,advise,sum,met,CATS,get st(){return st},set st(v){st=v},cfg,render,makePDF,csvText,mailText,tips};
render();
}
