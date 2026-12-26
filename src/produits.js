// Illustrations des produits, déduites de la désignation (forme) et de la matière.
const Produits=(()=>{
const MAT={chrome:['#5e666b','#a9b1b5','#eef1f2','#ffffff'],nickel:['#6f7069','#b5b5ab','#ebeae2','#ffffff'],galv:['#5d6468','#92999c','#c6cbcc','#e9ecec'],copper:['#7c3c20','#bd6a41','#e6a07a','#fbd9c3'],brass:['#7d5f1c','#c19a3f','#e9cd80','#fbf0c9'],bronze:['#76451f','#b27a45','#dcab78','#f5dcbc'],white:['#b3b6b5','#dfe1df','#f8f8f6','#ffffff'],grey:['#5c5f61','#8d9193','#b9bcbd','#dcdede'],black:['#0f1011','#2c2e30','#55585a','#8f9294'],steel:['#747b7f','#b3b9bc','#e2e6e7','#ffffff'],red:['#7c0b17','#b9162a','#dd5160','#f3a6ae'],blue:['#143a5c','#23618f','#5b97c1','#b3d2e6'],wood:['#8a6233','#bd925a','#deba86','#f0d9b4'],hemp:['#8c7440','#c2a86c','#dfcb97','#efe2bd']};
function mat(d,g){
 if(/Kupfer-(Löt|Steck)/.test(g)&&/^MS/.test(d))return'brass';
 if(/verzinkt/i.test(d)||/^TG/.test(d))return'galv';if(/^CU|Kupferrohr/.test(d))return'copper';if(/^RG|Rotguss/.test(d))return'bronze';
 if(/Edelstahl|INOX/i.test(d))return'steel';if(/Chrom/i.test(d))return'chrome';if(/vernickelt|Nickel/i.test(d))return'nickel';if(/Schwarz/i.test(d))return'black';if(/Weiß/i.test(d))return'white';
 if(/HDPE-Rohr|HDPE-Kunst/.test(g))return'black';if(/Gummi|EPDM|NBR/.test(d)||/Kleindicht|Ablaufverbinder/.test(g))return'black';
 if(/^(MS|DZR)\b|Messing|blank/.test(d)||/Durchgang|MessingSchraub|Ventile|Quetsch|HeizungZ|Auslauf|MSVR-(Schraub|Press)/.test(g))return/Auslauf/.test(g)?'chrome':'brass';
 if(/Rohrbefest|Schlauchklemm|Verzink|4020/.test(g))return'galv';if(/Eckvent|Mischd|Griffe|S-/.test(g))return'chrome';if(/Grau/.test(d))return'grey';return'white'}
const R=[ // [expression, forme]
[/Dichtfaden|Reparaturband|Isoplast/,'tape'],[/Dichtschnur/,'oring'],[/Papierhalter/,'plate'],[/Schnellentlüfter|Entlüftungs-System/,'valve'],[/Exzentergest|Exzentergelenk/,'popup'],[/Kippventil|Überlaufventil|Wannenablauf/,'waste'],[/Ablaufbogen/,'arc'],[/Reinigungswerkzeug/,'plier'],[/egenmutter/,'nutring'],
[/Flaschensiphon/,'bottle'],[/Bidet-Siphon|siphon(?!-)|Geruchsverschluss/i,'trap'],[/Magic Pipeflex|Flexibler HT/,'corr'],[/Tauchrohr|Standrohr|Verlängerungsrohr|WC-Anschlussrohr|Spülrohrverl|Exzenteranschl|Universalanschluss/,'dip'],
[/Abgangsbogen|Spülrohrbogen|Anschlussbogen/,'arc'],[/Exzentergarnitur|Überlaufgarnitur|Anschlussgarnitur/,'popup'],[/Ablaufventil|Ventilkelch|Universalventilkelch|Korbventil/,'waste'],[/Haarsieb|Ersatz-Sieb|Filzsieb/,'sieve'],
[/Ventilkette/,'chain'],[/Exzenterstopfen|Ablaufstopfen|Ventilstopfen/,'stopper'],[/-Set\b|Lötset|Reduziersatz|Befestigungssatz|Waschtischbefest|Wassersparset|Universalbefest|Heizkörperbef|Heizkörper-Bef|Spiegelkl/i,'kit'],
[/Sortiment|box/,'assort'],[/O-Ring|Quetschring|Klemmring/,'oring'],[/Dichtungshanf|Reinigungsvlies|Stahlwolle/,'wool'],[/Gewindedichtband|Abdichtband|Wannenfugen|Montageband|Klemmenband|Isolierfilz|Weichlot\b/,'tape'],[/Lackstift|FERMIT|Emaille|paste|Hahnfett|flussmittel|Silikon|Neo-/i,'tubepaste'],
[/dichtung|Dichtungs|Lippend|Membran/i,'seal'],[/rosette|Rosette|Abdeckkappe|Reduzierring|Verkleidung/,'rosette'],[/Schlauchklemme/,'hclamp'],
[/Schelle|schelle/,'clamp'],[/Rohrclip doppelt/,'clip2'],[/Rohrclip/,'clip'],[/Stockschraube|Dübel|dübel|Simplex-Schraube|Rohrhaken|Ersatzschraube|Hohlschraube/,'screws'],[/Gewindestab/,'rod'],
[/Thermostat-?[Kk]opf|Thermostatkopf|Heimeier DS|HEIMEIER Thermischer/,'thermo'],[/Manometer Anschluss|RF-Manometer|thermometer|Thermometer/,'gauge'],[/Entlüftungsschlüssel|Hausmeisterschl|Schlüssel|schlüssel|Rastbuchsen/,'key'],
[/Eckventil|GA-|Wandventil|Zusatzventil|Thermostatventil|Radiator Versch|Ventileinsatz/,'angle'],[/Auslaufventil|Auslaufhahn/,'tap'],[/Druckspüler|Rücklauf|Sicherheitsventil|UP-Ventil|Schrägsitz|Durchgangsventil|Muffenschieber|Rückschlag|Entleerungsventil|KFR|KFE|Entlüfter|Entlüftungsventil|Absperrventil/,'valve'],[/Kugelhahn|Hahnblock|Wassersteckdose/,'ball'],[/Verteiler\b|verteiler/,'mani'],
[/Oberteil/,'stem'],[/griff\b|Handrad/,'knob'],[/Rohrauslauf/,'spout'],[/Mischdüse|Strahlregler|Einsatz/,'aer'],[/brausekopf|Geschirrbrause$|Geschirrbrause,/,'spray'],
[/Zulauf|Ablaufschlauch|Geschirrbrauseschlauch|Isolierschlauch/,'coil'],[/HDPE-Rohr.*Rolle|Mehrschicht.*Rolle/,'roll'],[/Stange/,'rods'],[/Anschlussschlauch|Metall-Schlauch|Anschlussrohr/,'flex'],
[/Rohrdoppelnippel|Verlängerung/,'pnip'],[/Wandscheibe|Montageeinheit|Grundplatte/,'wall'],[/Überspringbogen/,'hump'],[/T-Stück|Y-Vert|Doppel-Geräte/,'tee'],[/45°/,'e45'],[/Winkel|Bogen|S-Anschluss/,'e90'],[/Endkappe|Kappe|Stopfen|stopfen|Endstück/,'cap'],[/Verschraubung|verschraubung/,'union'],
[/nippel|Vaterteil|Hahnverl/,'nip'],[/verbinder|Verbinder|Muffe|muffe|stück|Stützh|Geräteanschluss|Mutter|mutter/,'coup'],
[/Presszange|schere|schneider|messer|Fugenwerkzeug|Lösewerk/,'plier'],[/biegefeder|spirale/,'spring'],[/bürste|Kalibrier|Kanüle/,'brush'],[/Ausgussreiniger/,'plunger'],[/Spülkasten/,'cistern'],[/platte|profil|Dreieck|fuß/,'plate'],[/Füllventil|Schwimmer|Ölfilter/,'fill']];
const memo={};
function shape(d,g){if(/Rohr, .*Rolle|verbundrohr.*Rolle/.test(d))return'roll';if(/Stange \d|Stange$|Stange,/.test(d)||/Kupfer-Stangen/.test(g))return'rods';
 const head=d.split(/,| \d/)[0],f=t=>(R.find(r=>r[0].test(t))||[])[1];let s=f(head)||f(d)||'coup';if(s=='e90'&&/45°/.test(d))s='e45';if(s=='coup'&&/Geräteanschluss/.test(d))s=/45°/.test(d)?'e45':/90°/.test(d)?'e90':s;return s}
function kind(d,g){const k=d+g;return memo[k]||(memo[k]={s:shape(d,g),m:mat(d,g)})}
/* --- primitives : cylindres ombrés dans un repère 100 x 100 --- */
let c;
function tube(m,w,path,cap='butt'){const[a,b,l,h]=MAT[m];c.lineCap=cap;c.lineJoin='round';
 for(const[col,f,dx]of[[a,1,0],[b,.84,-.03],[l,.5,-.1],[h,.17,-.16]]){c.save();c.translate(dx*w,dx*w);c.strokeStyle=col;c.lineWidth=w*f;c.beginPath();path(c);c.stroke();c.restore()}}
const L=(...p)=>x=>{x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1])};
function vgrad(m,x,w){const g=c.createLinearGradient(x,0,x+w,0),[a,b,l,h]=MAT[m];g.addColorStop(0,a);g.addColorStop(.12,b);g.addColorStop(.32,l);g.addColorStop(.42,h);g.addColorStop(.55,l);g.addColorStop(.85,b);g.addColorStop(1,a);return g}
function hgrad(m,y,h0){const g=c.createLinearGradient(0,y,0,y+h0),[a,b,l,h]=MAT[m];g.addColorStop(0,b);g.addColorStop(.25,h);g.addColorStop(.5,l);g.addColorStop(.85,b);g.addColorStop(1,a);return g}
function vcyl(m,x,y,w,h){c.fillStyle=vgrad(m,x,w);c.fillRect(x,y,w,h);c.strokeStyle=MAT[m][0];c.lineWidth=.8;c.strokeRect(x,y,w,h)}
function hcyl(m,x,y,w,h){c.fillStyle=hgrad(m,y,h);c.fillRect(x,y,w,h);c.strokeStyle=MAT[m][0];c.lineWidth=.8;c.strokeRect(x,y,w,h)}
function thr(m,x,y,w,h,v){(v?vcyl:hcyl)(m,x,y,w,h);c.strokeStyle=MAT[m][0];c.lineWidth=1.1;c.globalAlpha=.55;c.beginPath();if(v)for(let i=y+3;i<y+h;i+=3.4){c.moveTo(x,i);c.lineTo(x+w,i-1.3)}else for(let i=x+3;i<x+w;i+=3.4){c.moveTo(i,y);c.lineTo(i-1.3,y+h)}c.stroke();c.globalAlpha=1}
function hex(m,x,y,w,h,v){(v?vcyl:hcyl)(m,x,y,w,h);c.strokeStyle=MAT[m][0];c.lineWidth=1;c.beginPath();if(v){c.moveTo(x+w*.28,y);c.lineTo(x+w*.28,y+h);c.moveTo(x+w*.74,y);c.lineTo(x+w*.74,y+h)}else{c.moveTo(x,y+h*.28);c.lineTo(x+w,y+h*.28);c.moveTo(x,y+h*.74);c.lineTo(x+w,y+h*.74)}c.stroke()}
function ring(m,x,y,r,w){tube(m,w,q=>q.arc(x,y,r,0,7))}
function disc(m,x,y,r){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r),[a,b,l,h]=MAT[m];g.addColorStop(0,h);g.addColorStop(.45,l);g.addColorStop(.88,b);g.addColorStop(1,a);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const plast=m=>m=='black';
const nut=(m,x,y,w,h,v)=>plast(m)?hex('blue',x,y,w,h,v):hex(m,x,y,w,h,v);
const F={
trap(m){tube(m,15,q=>{q.moveTo(26,4);q.lineTo(26,58);q.arc(43,58,17,Math.PI,0,true);q.lineTo(60,44);q.arc(74,44,14,Math.PI,Math.PI*1.5);q.lineTo(98,30)});hex(m,15,8,22,11,1);hex(m,15,48,22,10,1);hex(m,49,48,22,10,1);hex(m,80,19,9,22)},
bottle(m){vcyl(m,41,2,14,40);hex(m,37,10,22,8,1);tube(m,12,L(60,50,98,50));hex(m,67,40,8,20);vcyl(m,30,38,36,46);hcyl(m,27,36,42,8);hcyl(m,27,80,42,14)},
corr(m){tube(m,20,q=>{q.moveTo(30,14);q.lineTo(30,62);q.quadraticCurveTo(30,84,52,84);q.lineTo(86,84)});c.save();c.strokeStyle=MAT[m][0];c.globalAlpha=.6;c.lineWidth=19;c.setLineDash([1.6,3.4]);c.beginPath();c.moveTo(30,18);c.lineTo(30,62);c.quadraticCurveTo(30,84,52,84);c.lineTo(84,84);c.stroke();c.restore();hex(m,16,4,28,14,1);hcyl(m,82,75,14,18)},
dip(m){vcyl(m,40,12,20,84);hex(m,34,4,32,14,1)},
arc(m){tube(m,20,q=>{q.moveTo(28,94);q.lineTo(28,46);q.arc(54,46,26,Math.PI,Math.PI*1.5);q.lineTo(94,20)});hcyl(m,14,84,28,11)},
popup(m){tube(m,9,L(28,10,28,90));disc(m,28,10,14);vcyl(m,20,30,16,28);tube(m,4,L(30,60,80,60,80,14));disc(m,80,12,7);tube(m,6,L(56,92,92,92))},
waste(m){hcyl(m,14,10,72,10);disc(m,50,12,16);thr(m,33,20,34,50,1);hcyl(plast(m)?m:'white',24,46,52,9);vcyl(m,38,70,24,24)},
sieve(m){disc(m,50,50,42);ring(m,50,50,38,7);c.fillStyle='#4b5154';for(let r=0;r<5;r++)for(let a=0;a<r*6||a<1;a++){const t=a/(r*6||1)*6.283;c.beginPath();c.arc(50+r*6.6*Math.cos(t),50+r*6.6*Math.sin(t),1.7,0,7);c.fill()}},
chain(m){for(let i=0;i<46;i++)disc(m,50+24*Math.sin(i*.2),6+i*1.75,3);ring(m,58,92,6,2)},
stopper(m){c.fillStyle=vgrad(m,20,60);c.beginPath();c.moveTo(18,36);c.lineTo(82,36);c.lineTo(72,76);c.lineTo(28,76);c.fill();hcyl(m,14,28,72,11);ring('steel',50,19,8,2.6)},
kit(m){tube('galv',7,L(24,10,24,90));tube('galv',7,L(44,10,44,90));hex('galv',17,18,14,8,1);hex('galv',37,18,14,8,1);ring('white',74,30,12,8);ring('white',74,66,12,8);c.strokeStyle='#5d6468';c.lineWidth=.9;for(const x of[24,44]){c.beginPath();for(let y=34;y<90;y+=3.4){c.moveTo(x-3.5,y);c.lineTo(x+3.5,y-1.4)}c.stroke()}},
assort(m){c.fillStyle='#e9ecec';c.fillRect(8,12,84,76);c.strokeStyle='#9da4a7';c.lineWidth=1.5;c.strokeRect(8,12,84,76);const q=['black','red','black','white','black','blue'];for(let i=0;i<6;i++){const x=22+i%3*28,y=32+(i>2?37:0);ring(q[i],x,y,8+i%2*2,3.5);c.strokeStyle='#c2c8ca';c.strokeRect(x-14,y-19,28,37)}},
oring(m){ring(m,38,40,24,5);ring(m,63,62,24,5)},
seal(m){for(const[x,y,r]of[[36,38,22],[64,64,22]]){disc(m,x,y,r);c.fillStyle='#e8ebeb';c.beginPath();c.arc(x,y,r*.5,0,7);c.fill();c.strokeStyle=MAT[m][0];c.lineWidth=1;c.stroke()}},
nutring(m){hex(m,16,20,68,60);disc(m,50,50,29);c.fillStyle='#4b5154';c.beginPath();c.arc(50,50,20,0,7);c.fill();ring(m,50,50,21,3)},
wool(){c.lineWidth=2.2;for(let i=0;i<26;i++){c.strokeStyle=MAT.hemp[i%4];c.beginPath();const a=i*.9;c.ellipse(50+Math.sin(a)*8,50+Math.cos(a*1.7)*10,30-i*.5,20-i*.3,a*.25,0,7);c.stroke()}},
tape(m){const k=m=='black'?'grey':m;disc(k,50,50,40);ring(k,50,50,32,12);c.fillStyle='#d8dcdc';c.beginPath();c.arc(50,50,18,0,7);c.fill();ring('blue',50,50,17,4)},
tubepaste(){c.fillStyle=vgrad('white',30,40);c.beginPath();c.moveTo(28,10);c.lineTo(72,10);c.lineTo(64,78);c.lineTo(36,78);c.fill();hcyl('grey',28,5,44,6);vcyl('red',40,78,20,16);c.fillStyle='#b9162a';c.fillRect(32,28,36,14);c.fillStyle='#8d9193';c.fillRect(35,48,30,2.5);c.fillRect(36,54,24,2.5)},
rosette(m){disc(m,50,50,42);ring(m,50,50,38,6);c.fillStyle='#777d80';c.beginPath();c.arc(50,50,16,0,7);c.fill();ring(m,50,50,17,3)},
hclamp(){ring('steel',50,56,32,8);hcyl('steel',36,14,34,12);hex('steel',68,11,10,18)},
clamp(m){ring('black',50,52,26,8);ring('galv',50,52,32,5);hcyl('galv',4,46,18,11);hcyl('galv',78,46,18,11);hex('galv',41,6,18,14,1);disc('grey',12,51,4);disc('grey',88,51,4)},
clip(){tube('white',9,q=>q.arc(50,48,25,-.9,Math.PI+.9));hcyl('white',36,74,28,13)},
clip2(){for(const x of[29,71])tube('white',8,q=>q.arc(x,46,17,-.9,Math.PI+.9));hcyl('white',22,64,56,14)},
screws(){for(const x of[26,50,74]){thr('galv',x-5,8,10,42,1);hcyl('galv',x-6,48,12,8);c.fillStyle=vgrad('galv',x-5,10);c.beginPath();c.moveTo(x-5,56);c.lineTo(x+5,56);c.lineTo(x,94);c.fill();c.strokeStyle='#5d6468';c.lineWidth=1.2;for(let y=60;y<88;y+=5){c.beginPath();c.moveTo(x-5+(y-56)*.13,y);c.lineTo(x+5-(y-56)*.13,y-2);c.stroke()}}},
rod(){hcyl('galv',2,30,96,14);hcyl('galv',2,56,96,14)},
thermo(){vcyl('white',30,14,40,50);c.strokeStyle='#aeb2b1';c.lineWidth=2;for(let x=35;x<68;x+=6){c.beginPath();c.moveTo(x,18);c.lineTo(x,58);c.stroke()}hcyl('white',28,8,44,9);hex('nickel',34,64,32,18,1);c.fillStyle='#b9162a';c.fillRect(48,60,4,5)},
gauge(){vcyl('brass',43,72,14,22);disc('steel',50,42,38);c.fillStyle='#fff';c.beginPath();c.arc(50,42,31,0,7);c.fill();c.strokeStyle='#333';c.lineWidth=1.8;for(let i=0;i<11;i++){const a=2.4+i*.45;c.beginPath();c.moveTo(50+24*Math.cos(a),42+24*Math.sin(a));c.lineTo(50+29*Math.cos(a),42+29*Math.sin(a));c.stroke()}c.strokeStyle='#b9162a';c.lineWidth=2.6;c.beginPath();c.moveTo(50,42);c.lineTo(66,26);c.stroke();disc('black',50,42,4)},
key(m){const k=m=='white'?'galv':m;vcyl(k,43,30,14,62);hcyl(k,16,16,68,16);hcyl(k,38,84,24,10)},
angle(m){vcyl(m,38,40,20,52);tube(m,16,L(50,54,94,54));thr(m,78,45,18,18);hex(m,34,72,28,12,1);disc(m,48,24,19);hcyl(m,36,36,24,8)},
tap(m){thr(m,2,34,18,18);hex(m,18,29,10,28);tube(m,17,q=>{q.moveTo(26,43);q.lineTo(62,43);q.quadraticCurveTo(78,43,78,62);q.lineTo(78,82)});thr(m,69,74,18,20,1);vcyl(m,42,18,12,20);hcyl(m=='chrome'?m:'red',24,8,48,11)},
valve(m){hcyl(m,14,52,72,24);hex(m,6,46,18,36);hex(m,76,46,18,36);vcyl(m,40,28,20,28);hex(m,36,36,28,10,1);vcyl(m,47,14,6,16);hcyl('red',28,5,44,11)},
ball(m){hcyl(m,16,46,68,28);hex(m,6,42,18,36);hex(m,76,42,18,36);disc(m,50,60,20);vcyl(m,45,30,10,14);c.fillStyle=hgrad('red',20,12);c.beginPath();c.roundRect(40,20,56,12,5);c.fill()},
mani(m){hcyl(m,4,40,92,22);for(const x of[22,50,78]){thr(m,x-7,60,14,22,1);disc('blue',x,28,9);vcyl(m,x-3,32,6,10)}},
stem(m){vcyl(m,44,4,12,26);hex(m,32,28,36,16,1);thr(m,36,44,28,30,1);vcyl('black',41,74,18,14)},
knob(m){for(let i=0;i<4;i++){const a=i*1.571+.78;disc(m,50+24*Math.cos(a),50+24*Math.sin(a),17)}disc(m,50,50,27);disc('red',44,50,4);disc('blue',56,50,4)},
spout(m){tube(m,12,q=>{q.moveTo(8,30);q.lineTo(56,30);q.quadraticCurveTo(88,30,88,58);q.lineTo(88,74)});hex(m,4,20,12,20);vcyl(m,78,72,20,18)},
aer(m){hcyl(m,18,24,64,14);vcyl(m,20,38,60,34);c.strokeStyle=MAT[m][0];c.lineWidth=.9;c.globalAlpha=.5;for(let x=26;x<80;x+=6){c.beginPath();c.moveTo(x,40);c.lineTo(x,70);c.stroke()}c.globalAlpha=1;hcyl('grey',26,72,48,7)},
spray(m){disc(m,50,34,28);ring('grey',50,34,20,3);vcyl(m,42,58,16,36)},
coil(m){const k=m=='white'||m=='brass'?'grey':m;for(const r of[38,31,24])ring(k,50,50,r,7);hex('white',78,64,14,14);hex('white',62,80,14,12);c.fillStyle='#fff';c.fillRect(44,4,12,24)},
roll(m){vcyl(m,14,4,72,92);c.strokeStyle=m=='black'?'#2b6b9c':'#b8bbba';c.lineWidth=m=='black'?1.6:2;for(let x=22;x<84;x+=9){c.beginPath();c.moveTo(x,6);c.lineTo(x,94);c.stroke()}c.fillStyle='#f4f4f2';c.fillRect(14,40,72,14);c.fillStyle='#8d9193';c.fillRect(26,44,44,2.5);c.fillRect(26,48.5,30,2)},
rods(m){for(let i=0;i<5;i++)vcyl(m,6+i*18,0,16,100)},
flex(m){tube('steel',9,q=>{q.moveTo(24,14);q.bezierCurveTo(24,72,34,92,50,92);q.bezierCurveTo(66,92,76,72,76,14)});c.save();c.strokeStyle='#6f777b';c.lineWidth=8;c.globalAlpha=.45;c.setLineDash([1.2,2.4]);c.beginPath();c.moveTo(24,16);c.bezierCurveTo(24,72,34,92,50,92);c.bezierCurveTo(66,92,76,72,76,16);c.stroke();c.restore();hex('nickel',15,4,18,14,1);thr('nickel',68,3,16,14,1)},
pnip(m){hcyl(m,12,38,76,24);thr(m,4,39,20,22);thr(m,76,39,20,22)},
wall(m){disc(m,42,56,34);for(const a of[.8,2.9,5]){disc('grey',42+25*Math.cos(a),56+25*Math.sin(a),4.5)}tube(m,22,L(42,56,42,18));nut(m,29,8,26,14,1);ring(m,42,56,13,6)},
hump(m){tube(m,15,q=>{q.moveTo(4,68);q.lineTo(20,68);q.bezierCurveTo(34,68,34,34,50,34);q.bezierCurveTo(66,34,66,68,80,68);q.lineTo(96,68)})},
tee(m){tube(m,24,L(8,36,92,36));tube(m,24,L(50,38,50,90));nut(m,4,20,15,32);nut(m,81,20,15,32);nut(m,34,78,32,14,1)},
e45(m){tube(m,25,q=>{q.moveTo(30,94);q.lineTo(30,56);q.quadraticCurveTo(30,44,40,35);q.lineTo(66,9)});nut(m,14,80,32,15,1);c.save();c.translate(66,10);c.rotate(.785);nut(m,-16,0,32,15,1);c.restore()},
e90(m){tube(m,25,q=>{q.moveTo(28,94);q.lineTo(28,48);q.arc(48,48,20,Math.PI,Math.PI*1.5);q.lineTo(94,28)});nut(m,12,80,32,15,1);nut(m,80,12,15,32)},
cap(m){vcyl(m,26,36,48,44);hcyl(m,22,26,56,14);if(m!='copper')hex(m,34,12,32,16,1);else{c.fillStyle=MAT[m][1];c.beginPath();c.ellipse(50,27,28,9,0,Math.PI,0);c.fill()}},
union(m){thr(m,8,38,26,24);hex(m,30,24,34,52);hcyl(m,64,34,28,32);thr(m,78,36,16,28)},
nip(m){thr(m,8,34,34,32);hex(m,38,26,24,48);thr(m,62,34,30,32)},
coup(m){hcyl(m,14,30,72,40);nut(m,6,25,20,50);nut(m,74,25,20,50);hcyl(m,46,28,8,44)},
plier(){tube('red',9,q=>{q.moveTo(30,94);q.quadraticCurveTo(34,60,50,44)},'round');tube('red',9,q=>{q.moveTo(70,94);q.quadraticCurveTo(66,60,50,44)},'round');tube('steel',13,L(50,44,40,10),'round');tube('steel',13,L(50,44,61,10),'round');disc('grey',50,43,8)},
spring(){for(let y=6;y<94;y+=5)hcyl('steel',38,y,24,4.4)},
brush(){vcyl('steel',46,4,8,56);c.strokeStyle='#8f9294';c.lineWidth=1.4;for(let y=58;y<94;y+=2){c.beginPath();c.moveTo(30,y);c.lineTo(70,y+1);c.stroke()}},
plunger(){vcyl('wood',45,2,10,60);c.fillStyle=vgrad('red',18,64);c.beginPath();c.moveTo(38,58);c.lineTo(62,58);c.quadraticCurveTo(84,70,84,92);c.lineTo(16,92);c.quadraticCurveTo(16,70,38,58);c.fill()},
cistern(){c.fillStyle='#b3b6b5';c.beginPath();c.roundRect(6,14,88,76,8);c.fill();const g=c.createLinearGradient(0,14,0,90);g.addColorStop(0,'#fff');g.addColorStop(1,'#e4e6e4');c.fillStyle=g;c.beginPath();c.roundRect(7,15,86,73,8);c.fill();c.fillStyle='#d3d6d4';c.fillRect(7,27,86,1.4);c.beginPath();c.roundRect(36,34,28,18,3);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(37.5,35.5,16,15,2);c.fill()},
plate(m){hcyl('galv',6,38,88,24);c.fillStyle='#e9ecec';for(let x=16;x<90;x+=14){c.beginPath();c.arc(x,50,4,0,7);c.fill()}},
fill(){vcyl('white',40,10,20,82);hcyl('white',30,22,56,16);hex('blue',34,78,32,12,1);vcyl('white',72,30,14,26)}};
function photo(ctx,nr,x,y,w,h){const i=nr&&Photos.get(nr);if(!i)return false;const s=Math.min(w/i.width,h/i.height);ctx.save();ctx.imageSmoothingQuality='high';ctx.drawImage(i,x+(w-i.width*s)/2,y+(h-i.height*s)/2,i.width*s,i.height*s);ctx.restore();return true}
function icon(ctx,d,g,x,y,w,h,nr){if(photo(ctx,nr,x,y,w,h))return;const k=kind(d,g),s=Math.min(w,h)/100;c=ctx;c.save();
 if(k.s=='rods'||k.s=='roll'){c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/100,h/100)}
 else{c.translate(x+w/2-50*s,y+h/2-50*s);c.scale(s,s)}
 F[k.s](k.m);c.restore();c.lineCap='butt';c.setLineDash([])}
function bars(x,y,w,h,seed){let s=+String(seed).slice(-6)||7;c.fillStyle='#1d1d1b';for(let i=0;i<w;){s=(s*7+3)%997;const b=.5+s%3*.5;c.fillRect(x+i,y,b,h);i+=b+.6+s%2}}
// emballages : sachet sur broche, carton ouvert, pièce posée
function pack(ctx,type,a,nr,x,y,w,h){c=ctx;const k=kind(a.d,a.g);
 if(type=='pipe'){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(w/100,h/100);F.rods(k.m);c.restore();return}
 if(type=='lie'){const L=h*4.5,t=Math.min(w*.2,h*7);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();if(k.s=='spring'){for(let q=x;q<x+w;q+=h*.42){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8f9698');g.addColorStop(.35,'#f4f6f6');g.addColorStop(1,'#6f777b');c.fillStyle=g;c.fillRect(q,y+h*.12,h*.32,h*.76)}}else{const n=h>w*.09?3:1;for(let j=0;j<n;j++){c.save();c.translate(x,y+h*(j+1)/n-h*.05);c.rotate(-Math.PI/2);vcyl(k.s=='rod'?'galv':k.m,0,0,h/n*.9,w);c.restore()}}
  c.fillStyle='#fdfdfb';c.fillRect(x+L*.3,y+h*.14,t,h*.72);bars(x+L*.3+t*.45,y+h*.26,t*.48,h*.48,nr);c.fillStyle='#c40018';c.fillRect(x+L*.3,y+h*.14,t*.12,h*.72);c.restore();return}
 if(type=='bare'){icon(ctx,a.d,a.g,x,y,w,h);return}
 if(type=='tray'){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8a6a48');g.addColorStop(.5,'#6f5337');c.fillStyle=g;c.fillRect(x,y,w,h);
  c.save();c.beginPath();c.rect(x+1,y+1,w-2,h-2);c.clip();const z=Math.min(h*.62,w*.72),n=Math.max(2,Math.ceil(w/z)+1);for(let r=0;r<2;r++)for(let i=0;i<n;i++)icon(ctx,a.d,a.g,x-z*.3+i*(w/(n-1))*.98-(r?z*.35:0),y+h*(r?.12:.0),z,z,nr);c.restore();
  const f=y+h*.52,q=ctx.createLinearGradient(0,f,0,y+h);q.addColorStop(0,'#dcb98c');q.addColorStop(1,'#c79f6e');c.fillStyle=q;c.fillRect(x,f,w,h*.48);c.fillStyle='#b98f5e';c.fillRect(x,f,w,1.2);
  const lw=Math.min(w*.84,h*1.1),lx=x+(w-lw)/2;c.fillStyle='#fdfdfb';c.fillRect(lx,f+h*.07,lw,h*.33);icon(ctx,a.d,a.g,lx+1,f+h*.09,h*.29,h*.29,nr);c.fillStyle='#1d1d1b';const tx=lx+h*.33;c.fillRect(tx,f+h*.12,Math.max(2,lw-h*.4),h*.035);c.fillStyle='#8d9193';c.fillRect(tx,f+h*.19,Math.max(2,(lw-h*.4)*.7),h*.025);if(lw-h*.4>5)bars(tx,f+h*.26,lw-h*.4,h*.09,nr);
  c.fillStyle='rgba(60,40,20,.5)';c.fillRect(x+w-1,y,1,h);return}
 // sachet
 const hd=Math.min(h*.2,w*.42);c.fillStyle='#fbfbfa';c.fillRect(x+.5,y,w-1,h-.5);const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#bcc4c7');g.addColorStop(.2,'#d6dbdd');g.addColorStop(.75,'#cdd3d5');g.addColorStop(1,'#b3bbbf');c.fillStyle=g;c.fillRect(x+.5,y+hd,w-1,h-hd-.5);
 c.fillStyle='#c40018';c.fillRect(x+.5,y+hd*.74,w-1,hd*.26);c.fillStyle='#2b2d2e';c.beginPath();c.roundRect(x+w/2-w*.13,y+hd*.22,w*.26,hd*.2,hd*.1);c.fill();
 const lb=Math.min(h*.17,w*.3),ih=h-hd-lb-3,tall=/rods|roll|flex|spring|dip|corr|trap/.test(k.s)&&ih>w*1.5;
 const ph=Photos.get(nr);if(ph){const iw=w*.88,r=ph.height/ph.width,hh=Math.min(ih,iw*r);photo(ctx,nr,x+w*.06,y+hd+Math.min((ih-hh)*.4,ih*.3)+1,iw,hh)}else if(tall&&k.s!='trap'){c=ctx;c.save();c.translate(x+w*.12,y+hd+2);c.scale(w*.76/100,ih/100);F[k.s](k.m);c.restore();c.setLineDash([]);c.lineCap='butt'}else icon(ctx,a.d,a.g,x+w*.09,y+hd+(ih>w?Math.min(ih-w,ih*.12):0)+1,w*.82,Math.min(ih,w*1.05));
 c=ctx;c.fillStyle='#fff';c.fillRect(x+w*.1,y+h-lb-1.5,w*.8,lb);bars(x+w*.16,y+h-lb,w*.62,lb*.62,nr);
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x+w*.12,y+hd);c.lineTo(x+w*.24,y+hd);c.lineTo(x+w*.16,y+h-2);c.lineTo(x+w*.08,y+h-2);c.fill();
 c.strokeStyle='#b4bbbe';c.lineWidth=.7;c.strokeRect(x+.5,y+.3,w-1,h-.8)}
return{icon,photo,pack,kind,F}})();
