// Rendu d'un rayon vu de face. Unité : 1 cellule = 2,5 cm. Sert à l'aperçu, à la 3D et au PDF.
const Rayon=(()=>{
const HEAD=4,BAND=1,SIGN=16,TOP=HEAD+SIGN+BAND; // au-dessus du rayon, en cellules : vide où dépassent les tubes, panneau (40 cm), joint
// Tubes et barres, à leurs dimensions réelles : longueur et diamètre extérieur en mm, tous posés sur le socle.
// Trois profondeurs en escalier : jusqu'à 600 mm devant, jusqu'à 1000 mm au milieu, les plus longs au fond.
// Les barres de 2,5 m dépassent du rayon : elles passent devant le panneau, qui est contre le mur.
const DE={'3/8':17.2,'1/2':21.3,'3/4':26.9,'1':33.7,'1 1/4':42.4,'1 1/2':48.3},ZT=[.045,.16,.275];
function tubes(m,A){if(m.tb)return m.tb;const o=m.tb=new Map();if(!/^RS/.test(m.c[0]))return o;for(const i of m.i){const a=A[m.p[i[0]-1]],d=a?.d||'';let q,L,D,c;
  if(q=/Rohrdoppelnippel.*?, ([\d\/ ]+)" x (\d+) mm/.exec(d)){D=DE[q[1].trim()];L=+q[2];c='#bfc5c7'}else if(q=/Kupferrohr Stange 2,5 m.*?, (\d+) mm/.exec(d)){D=+q[1];L=2500;c='#b9683d'}else if(q=/Stange 2,5 m, (\d+) x/.exec(d)){D=+q[1];L=2500;c='#f0f0ed'}
  if(!D)continue;const z=L<=600?2:L<=1000?1:0,n=Math.max(1,Math.min(5,Math.floor(75/(D+2)))),h=L/25;o.set(i,{L,D,c,z,cap:c=='#bfc5c7',r:[i[0],i[1],80-h,3,h],x:Array.from({length:n},(_,j)=>i[1]+3*(j+.5)/n)})}return o}
const rect=(m,i,A)=>tubes(m,A).get(i)?.r||i;
function drawTube(c,b){const w=b.D/25,y=b.r[2],h=b.r[4];for(const x of b.x){const g=c.createLinearGradient(x-w/2,0,x+w/2,0),[l,k]=b.c=='#b9683d'?['#eab08c','#7d4020']:b.c=='#f0f0ed'?['#ffffff','#b9bab7']:['#f4f6f6','#7f878a'];g.addColorStop(0,k);g.addColorStop(.35,l);g.addColorStop(.6,b.c);g.addColorStop(1,k);c.fillStyle='rgba(20,25,28,.22)';c.fillRect(x-w/2+.25,y+.2,w,h-.2);c.fillStyle=g;c.fillRect(x-w/2,y,w,h);if(b.cap){c.fillStyle='rgba(122,38,30,.92)';c.fillRect(x-w/2-.04,y,w+.08,.9)}}}
// panneau de 1 m x 40 cm, un par mètre : logo Kirchhoff et nom de la famille
let logo;function sign(c,x,title){logo??=(()=>{const[,w,h]=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(LOGO);return{w:+w,h:+h,p:[...LOGO.matchAll(/<path[^>]*>/g)].map(m=>[/fill="([^"]+)"/.exec(m[0])[1],new Path2D(/ d="([^"]+)"/.exec(m[0])[1])])}})();
 c.save();c.translate(0,HEAD);c.fillStyle='#b9bdbd';c.fillRect(x+.1,.1,39.8,SIGN-.1);c.fillStyle='#fff';c.fillRect(x+.28,.28,39.44,SIGN-.46);c.fillStyle='#c40018';c.fillRect(x+.28,SIGN-1.28,39.44,1.1);
 const w=29,s=w/logo.w;c.save();c.translate(x+(40-w)/2,4);c.scale(s,s);for(const[f,p]of logo.p){c.fillStyle=f;c.fill(p,'evenodd')}c.restore();
 // nom discret, même corps partout
 const F=z=>'400 '+z+'px "Fira Sans",Arial,sans-serif';c.font=F(10);const z=Math.min(2.7,350/c.measureText(title).width);c.font=F(z);c.fillStyle='#5c6062';c.textAlign='center';c.textBaseline='alphabetic';c.fillText(title,x+20,11.6);c.textAlign='left';c.restore()}
const isShelf=f=>f[2]>=18&&f[3]<=4&&/^(D9|DB|BF|A6|F2)/.test(f[4]);
// tablettes découpées en segments dans le plan : on les réunit par mètre
// pas de code couleur pour les flexibles : les bandes du plan Installation sont ignorées
const flex=m=>/^IN\d/.test(m.c[0]),teinte=c=>!/^(D9|DB|F2|F8|BF|A6|59|7F|80|GR)/.test(c);
function norm(m){if(m.ok)return;m.ok=1;if(flex(m))m.f=m.f.filter(f=>!teinte(f[4]));const by={};for(const f of m.f)if(f[3]==2&&f[4]=='D9D9D9'&&f[2]<18){const q=f[1]+'|'+Math.floor(f[0]/40);(by[q]=by[q]||[]).push(f)}
 for(const q in by)if(by[q].reduce((a,f)=>a+f[2],0)>=28){const[y,u]=q.split('|').map(Number);m.f=m.f.filter(f=>!by[q].includes(f));m.f.push([u*40,y,40,2,'D9D9D9'])}}
function onShelf(m,i){if(i[5])return true;const b=i[2]+i[4];return m.f.some(f=>isShelf(f)&&f[1]>=b-1&&f[1]<=b+2&&f[0]<i[1]+i[3]&&f[0]+f[2]>i[1])}
// « lie » : produit couché sur toute sa longueur ; « pipe » : long tube debout
function type(m,i,a){const s=Produits.kind(a.d,a.g).s;if(i[5]==1)return'tray';if(i[3]>=12&&i[3]>=3*i[4]&&/^(rods|rod|spring)$/.test(s))return'lie';if(i[4]>=20&&/Rohrdoppelnippel/.test(a.d))return'pipe';if(s=='rods'||s=='roll'||s=='cistern'||i[5]==2)return'bare';return'bag'}
const cache=new Map();
function front(k,m,A,p,o){ // o:{title,color,lab}
 const key=k+'|'+p+o.title+(o.v||'')+(o.nu?'nu':'');if(cache.has(key))return cache.get(key);norm(m);
 const W=40*m.n,H=TOP+m.h+3,cv=document.createElement('canvas');cv.width=W*p;cv.height=(H+1)*p;const c=cv.getContext('2d');c.fillStyle='#e9e9e7';c.fillRect(0,HEAD*p,cv.width,cv.height);
 c.save();c.scale(p,p);
 // fond perforé
 c.fillStyle='#dfe0de';c.fillRect(0,TOP,W,m.h+1);c.fillStyle='#c9cbc9';for(let y=TOP+1;y<TOP+m.h;y+=2)for(let x=1;x<W;x+=2)c.fillRect(x-.12,y-.12,.24,.24);
 for(let u=0;u<m.n;u++)sign(c,u*40,o.title);
 const TB=tubes(m,A);if(!o.nu){c.save();c.translate(0,TOP);for(const b of TB.values())if(b.L>2000)drawTube(c,b);c.restore()}
 c.textBaseline='middle';
 c.save();c.translate(0,TOP);
 const shelf=(f,h)=>{const g=c.createLinearGradient(0,f[1],0,f[1]+h);g.addColorStop(0,'#fbfbfa');g.addColorStop(.2,'#eceded');g.addColorStop(.8,'#d3d5d5');g.addColorStop(1,'#a9adae');c.fillStyle=g;c.fillRect(f[0],f[1],f[2],h);c.fillStyle='rgba(20,25,28,.28)';c.fillRect(f[0],f[1]+h,f[2],.35)};
 const grid=[],named=f=>m.t.some(t=>t[3]&&t[2]<4&&t[1]>=f[0]-.1&&t[1]<f[0]+f[2]&&t[2]>=f[1]&&t[2]<f[1]+f[3]);
 for(const f of m.f){if(f[1]>=m.h+1||f[1]<0)continue;const h=Math.min(f[3],m.h+1-f[1]);
  if(f[4]=='GRID'){grid.push(f);continue}
  if(isShelf(f)){shelf(f,h);continue}
  if(/^(D9|DB|F2|F8|BF)/.test(f[4])){if(f[2]<=4&&f[3]>4){const g=c.createLinearGradient(f[0],0,f[0]+f[2],0);g.addColorStop(0,'#c3c6c6');g.addColorStop(.5,'#e6e7e7');g.addColorStop(1,'#b7bbbb');c.fillStyle=g;c.fillRect(f[0],f[1],f[2],h)}}
  else if(/^(7F|80|A6|59)/.test(f[4])){if(named(f)){c.fillStyle='#7f8587';c.fillRect(f[0],f[1]+.1,f[2],h-.2)}else if(h<=3){c.fillStyle='#8f9698';c.fillRect(f[0],f[1]+h*.35,f[2],h*.28);c.fillStyle='#d9dcdc';c.fillRect(f[0],f[1]+h*.35,f[2],h*.1)}else if(f[4]!='595959'){c.fillStyle='#a3a9ab';c.fillRect(f[0],f[1],f[2],h)}}
  else{c.fillStyle='#'+f[4];c.fillRect(f[0],f[1]+.1,f[2],h-.2)}}
 // ombres portées
 c.save();c.shadowColor='rgba(20,25,28,.45)';c.shadowBlur=.9*p;c.shadowOffsetY=.45*p;c.shadowOffsetX=.25*p;c.fillStyle='#ccc';for(const i of m.i)if(!TB.has(i))c.fillRect(i[1]+.12,i[2]+.1,i[3]-.24,i[4]-.2);c.restore();
 for(const i of m.i){const nr=m.p[i[0]-1],a=A[nr];if(!a||TB.has(i))continue;const s=10;c.save();c.scale(1/s,1/s);Produits.pack(c,type(m,i,a),a,nr,(i[1]+.1)*s,(i[2]+.08)*s,(i[3]-.2)*s,(i[4]-.16)*s);c.restore()}
 // tubes : du fond vers l'avant, chaque support devant la couche qu'il tient
 if(TB.size&&!o.nu){c.save();c.beginPath();c.rect(0,0,W,m.h);c.clip();const S=m.f.filter(f=>isShelf(f)&&f[1]<m.h).sort((a,b)=>a[1]-b[1]);for(const z of[0,1,2]){for(const b of TB.values())if(b.z==z)drawTube(c,b);if(S[z])shelf(S[z],S[z][3])}c.restore()}
 // paniers grillagés, devant les rouleaux
 for(const f of grid){c.fillStyle='rgba(233,235,234,.75)';c.fillRect(f[0],f[1],f[2],f[3]);c.fillStyle='#7d8486';for(let x=0;x<=f[2];x+=1)c.fillRect(f[0]+x-.07,f[1],.14,f[3]);for(let y=0;y<=f[3];y+=1)c.fillRect(f[0],f[1]+y-.07-(y==f[3]?.1:0),f[2],.16)}
 // porte-étiquettes
 for(const f of m.f)if(isShelf(f)&&f[3]<=4&&!m.t.some(t=>t[2]==f[1]&&t[1]>=f[0]&&t[1]<f[0]+f[2]))for(const i of m.i){const b=i[2]+i[4];if(f[1]>=b-1&&f[1]<=b+1&&f[0]<=i[1]&&f[0]+f[2]>i[1]){const w=Math.min(3,i[3]*.7),x=i[1]+(i[3]-w)/2;c.fillStyle='#fff';c.fillRect(x,f[1]+.35,w,1.25);c.fillStyle='#1d1d1b';c.fillRect(x+.2,f[1]+.6,w*.5,.22);c.fillRect(x+.2,f[1]+1,w*.3,.18);c.fillStyle='#c40018';c.fillRect(x+w*.66,f[1]+.55,w*.26,.8)}}
 for(const t of m.t){if(t[0].startsWith('Farbleit')||!t[3]||t[2]>=m.h-1||t[3]<3)continue;const l=o.lab(t[0]),bg=m.f.find(f=>t[1]>=f[0]&&t[1]<f[0]+f[2]&&t[2]>=f[1]&&t[2]<f[1]+f[3])?.[4];c.fillStyle=bg&&/^(2F|54|C5|FF0000|7F|59)/.test(bg)?'#fff':'#1d1d1b';const z=Math.min(1.35,t[3]*1.7/l.length);c.font='600 '+z+'px "Fira Sans",Arial,sans-serif';c.textAlign='center';c.fillText(l,t[1]+t[3]/2,t[2]+t[4]/2+.05)}
 c.textAlign='left';
 // montants et socle
 c.fillStyle='#4a4f52';c.fillRect(0,0,.6,m.h);c.fillRect(W-.6,0,.6,m.h);for(let u=1;u<m.n;u++){c.fillStyle='rgba(74,79,82,.55)';c.fillRect(u*40-.12,0,.24,m.h)}
 c.fillStyle='#2e3234';c.fillRect(0,m.h+1,W,2);c.restore();c.restore();c.fillStyle='#fff';c.fillRect(0,H*p,cv.width,p);
 const r={cv,W,H,p};cache.set(key,r);if(cache.size>70)cache.delete(cache.keys().next().value);return r}
return{front,onShelf,isShelf,type,tubes,rect,ZT,TOP,BAND,SIGN,HEAD,clear:()=>cache.clear()}})();
