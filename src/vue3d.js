// Vue 3D du rayonnage : volumes réels (profondeurs indicatives), texture de face issue de rayon.js.
class Vue3D{
constructor(el,on){const r=this.r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;this.el=el;this.on=on;el.prepend(r.domElement);
 const s=this.s=new THREE.Scene(),lin=h=>new THREE.Color(h).convertSRGBToLinear();s.background=lin(0xdcdcd9);this.cam=new THREE.PerspectiveCamera(28,1,.1,160);
 s.add(new THREE.HemisphereLight(0xffffff,lin(0xd6d2cb),.7));const d=this.sun=new THREE.DirectionalLight(lin(0xfffaf2),.52);d.castShadow=true;d.shadow.bias=-.0006;d.shadow.normalBias=.012;d.shadow.radius=3;s.add(d,d.target);
 // mur du fond, éclairé par des appliques
 const c=document.createElement('canvas');c.width=512;c.height=512;const q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,512);g.addColorStop(0,'#dcdcd9');g.addColorStop(.55,'#d9d9d6');g.addColorStop(1,'#d2d2ce');q.fillStyle=g;q.fillRect(0,0,512,512);const l=q.createRadialGradient(256,300,8,256,350,190);l.addColorStop(0,'rgba(255,253,247,.9)');l.addColorStop(.45,'rgba(255,253,247,.42)');l.addColorStop(1,'rgba(255,253,247,0)');q.fillStyle=l;q.fillRect(0,0,512,512);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.repeat.set(70,1);const wall=new THREE.Mesh(new THREE.PlaneGeometry(120,9),new THREE.MeshBasicMaterial({map:t}));wall.position.set(0,4.5,-.07);s.add(wall);
 const wm=wall.clone();wm.scale.y=-1;wm.position.y=-4.5;s.add(wm);
 // sol satiné : reflet du rayonnage sous une surface translucide
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(120,40),new THREE.MeshBasicMaterial({color:lin(0xc6c5c1),transparent:true,opacity:.9,depthWrite:false}));fl.rotation.x=-Math.PI/2;fl.position.z=19.93;fl.renderOrder=1;s.add(fl);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(120,8),new THREE.ShadowMaterial({opacity:.24,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(0,.002,3.93);sh.receiveShadow=true;sh.renderOrder=2;s.add(sh);
 const ws=new THREE.Mesh(new THREE.PlaneGeometry(120,3.7),new THREE.ShadowMaterial({opacity:.2,transparent:true,depthWrite:false}));ws.position.set(0,1.85,-.065);ws.receiveShadow=true;s.add(ws);
 this.wall=new THREE.Group();this.mir=new THREE.Group();this.mir.scale.y=-1;this.deco=new THREE.Group();s.add(this.wall,this.mir,this.deco);this.map=new Map();this.pad=0;this.len=0;this.v={x:0,y:1.05,yaw:-.42,pit:.09,d:7};this.g={...this.v};
 this.hl=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({color:lin(0xc40018)}));this.hl.visible=false;s.add(this.hl);this.inputs();
 new ResizeObserver(()=>this.size()).observe(el);this.size()}
size(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.r.setSize(w,h);this.w=w;this.h=h;this.cam.aspect=w/h;this.view();if(!this.touched)this.fit(true);this.draw()}
view(){const p=this.pad||0,q=this.padB||0;if(p||q)this.cam.setViewOffset(this.w,this.h,-p/2,q/2,this.w,this.h);else this.cam.clearViewOffset();this.cam.updateProjectionMatrix()}
setPad(p,q=0){if(p==this.pad&&q==this.padB)return;this.pad=p;this.padB=q;if(this.w)this.view()}
get vh(){return Math.max(.2,1-Math.abs(this.padB||0)/this.h)}
get asp(){return Math.max(.3,(this.w-(this.pad||0))/this.h)}
box(P,x,y,w,h,z0,z1,uv,col){const n=P.pos.length/3,V=[[x,y,z1],[x+w,y,z1],[x+w,y+h,z1],[x,y+h,z1],[x,y,z0],[x+w,y,z0],[x+w,y+h,z0],[x,y+h,z0]];
 const c=[1,3,5].map(i=>Math.pow(parseInt(col.slice(i,i+2),16)/255,2.2)),W=[.5,P.wv];
 const face=(ids,nr,uvs,cc)=>{const b=P.pos.length/3;ids.forEach((q,j)=>{P.pos.push(...V[q]);P.nor.push(...nr);P.uv.push(...(uvs?uvs[j]:W));P.col.push(...cc)});P.idx.push(b,b+1,b+2,b,b+2,b+3)};
 face([0,1,2,3],[0,0,1],uv&&[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]],uv?[1,1,1]:c);face([1,5,6,2],[1,0,0],null,c);face([4,0,3,7],[-1,0,0],null,c);face([3,2,6,7],[0,1,0],null,c);face([4,5,1,0],[0,-1,0],null,c.map(v=>v*.55))}
module(k,m,A,o){const f=Rayon.front(k,m,A,14,o),T=Rayon.TOP,H=f.H+1,cy=.025*80/m.h,cx=.025,B=.1,P={pos:[],nor:[],uv:[],col:[],idx:[],wv:.4/H};
 const U=(x,y,w,h)=>[x/f.W,1-(y+h+T)/H,(x+w)/f.W,1-(y+T)/H],Y=(y,h)=>B+(m.h-y-h)*cy,put=(x,y,w,h,z0,z1,c)=>this.box(P,x*cx,Y(y,h),w*cx,h*cy,z0,z1,U(x,y,w,h),c),W=f.W;
 put(0,0,W,m.h,-.03,0,'#c9cbc9');
 this.box(P,0,B+2+.02,W*cx,.15,-.03,.05,U(0,-T+1,W,T-1.9),'#1d1d1b');
 for(let u=0;u<=m.n;u++)this.box(P,u*1-(u==m.n?.03:u?.015:0),0,.03,2.13,-.05,.02,null,'#4a4f52');
 this.box(P,0,0,W*cx,B,-.03,.4,null,'#33373a');this.box(P,0,B-.004,W*cx,.008,-.03,.41,null,'#d5d7d7');
 for(const q of m.f){if(q[1]<0||q[1]>=m.h)continue;const h=Math.min(q[3],m.h-q[1]);if(Rayon.isShelf(q)&&q[1]>1)put(q[0],q[1],q[2],h,0,.385,'#dcdede');else if(/^(7F|80)/.test(q[4])&&h<=3)put(q[0],q[1]+h*.35,q[2],h*.28,0,.12,'#a3a9ab');else if(!/^(D9|DB|F2|F8|BF|A6|59|7F|80)/.test(q[4]))put(q[0],q[1],q[2],h,0,q[1]<6?.03:.39,'#'+q[4]);else if(q[2]<=4&&q[3]>4&&q[4]!='595959')put(q[0],q[1],q[2],h,0,.05,'#c9cccc')}
 for(const i of m.i){const a=A[m.p[i[0]-1]];if(!a)continue;const t=Rayon.type(m,i,a),s=Produits.kind(a.d,a.g).s,col=t=='tray'?'#c9a272':t=='bare'?(Produits.kind(a.d,a.g).m=='copper'?'#a65c35':Produits.kind(a.d,a.g).m=='black'?'#2c2e30':'#c6cbcc'):'#e3e6e7';
  put(i[1]+.1,i[2]+.06,i[3]-.2,i[4]-.12,.004,this.depth(m,i,a),col)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(P.col,3));g.setIndex(P.idx);
 const t=new THREE.CanvasTexture(f.cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,this.r.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
 const me=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,vertexColors:true}));me.castShadow=me.receiveShadow=true;me.userData={k,n:m.n,m,A,cy};return me}
set(list,A){ // construit un module à la fois pour garder l'interface fluide
 const id=l=>l.k+'|'+l.o.title+(l.o.v||''),keep=new Set(list.map(id));for(const[q,me]of this.map)if(!keep.has(q))this.drop(q,me);
 const first=!this.len;let x=0;this.todo=[];for(const l of list){const q=id(l),me=this.map.get(q);if(me)me.userData.x=x;else this.todo.push({q,l,x,A});x+=l.m.n}
 this.hi(null);const ch=this.len!=x||this.rm!=this.room;this.rm=this.room;this.len=x;this.floor();this.light();if(ch||first){this.touched=false;this.fit(first)}this.next()}
drop(q,me){this.wall.remove(me);this.mir.remove(me.userData.r);me.geometry.dispose();me.material.map.dispose();me.material.dispose();this.map.delete(q)}
next(){clearTimeout(this.tn);const j=this.todo?.shift();if(!j){this.done?.();return this.draw()}const me=this.module(j.l.k,j.l.m,j.A,j.l.o),r=new THREE.Mesh(me.geometry,me.material);me.userData.x=j.x;me.userData.r=r;me.position.set(j.x,0,this.calm?0:.9);this.map.set(j.q,me);this.wall.add(me);this.mir.add(r);this.draw();this.tn=setTimeout(()=>this.next(),30)}
get calm(){return matchMedia('(prefers-reduced-motion:reduce)').matches}
light(){const L=Math.max(this.len,1),d=this.sun,c=d.shadow.camera,big=L>5;d.target.position.set(L/2,.9,0);d.position.set(L/2-2.4,4.1,7.2);c.left=-L/2-1.6;c.right=L/2+1.6;c.top=2.6;c.bottom=-2.6;c.near=.5;c.far=16;c.updateProjectionMatrix();const w=Math.min(this.r.capabilities.maxTextureSize,big?4096:2048);if(d.shadow.mapSize.x!=w){d.shadow.mapSize.set(w,big?1536:2048);d.shadow.map?.dispose();d.shadow.map=null}this.r.shadowMap.needsUpdate=true}
floor(){this.deco.clear();const L=Math.max(this.len,this.room||0,1),S=64,c=document.createElement('canvas');c.width=Math.min(4096,L*160+320);const u=c.width/(L+2);c.height=256;const q=c.getContext('2d');
 
 q.strokeStyle=q.fillStyle='#4a4f52';q.lineWidth=u/70;q.beginPath();q.moveTo(u,170);q.lineTo(u*(L+1),170);for(let i=0;i<=L;i++){q.moveTo(u*(i+1),158);q.lineTo(u*(i+1),182)}q.stroke();q.font=`500 ${u*.17}px "Fira Sans",Arial`;q.textAlign='center';for(let i=0;i<=L;i++)q.fillText(i+' m',u*(i+1),182+u*.17);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const D=256/u,me=new THREE.Mesh(new THREE.PlaneGeometry(L+2,D),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));me.renderOrder=3;me.rotation.x=-Math.PI/2;me.position.set(L/2,.003,D/2-.02);this.deco.add(me);
 for(let i=this.len;i<L;i++){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,2.27,.4)),new THREE.LineBasicMaterial({color:0x6d7273,transparent:true,opacity:.55}));e.position.set(i+.5,1.135,.2);e.renderOrder=4;this.deco.add(e)}}
present(){const L=Math.max(this.len,1),t=Math.tan(14*Math.PI/180),d=1.36/t;this.touched=true;this.g={...this.g,yaw:-.5,pit:.05,y:1.2,d,x:0};this.tour={t0:0,L,d}}
arrive(k){const m=[...this.map.values()].find(m=>m.userData.k==k);clearTimeout(this.ta);if(this.len<4)return;const j=this.todo?.find(t=>t.l.k==k),x=m?m.userData.x:j?.x,n=m?m.userData.n:j?.l.m.n;if(x==null)return;const t=Math.tan(14*Math.PI/180);this.go({x:x+n/2,y:1.24,yaw:-.3,pit:.06,d:Math.max(1.5/t,(n+.8)/2/(t*this.asp))+.8});this.ta=setTimeout(()=>{if(!this.touched)this.fit()},1900)}
hi(h){if(!h){this.hl.visible=false;return this.draw()}const{m,cy}=h.me.userData,[,x,y,w,q]=h.i,b=h.z;this.hl.scale.set(w*.025,q*cy,b+.02);this.hl.position.set(h.me.userData.x+(x+w/2)*.025,.1+(m.h-y-q/2)*cy,b/2);this.hl.visible=true;this.draw()}
fit(now){const L=Math.max(this.len,this.room||0,1),t=Math.tan(14*Math.PI/180),h=t*this.asp,yaw=L>9?-.34:-.42,c=Math.cos(yaw),n=Math.sin(-yaw),d=Math.max(1.5/t/this.vh+L/2*n*.75,(L/2*c+.25)/h+L/2*n+.5);
 // recentre : l'extrémité proche paraît plus large que l'extrémité éloignée
 let lo=0,hi=L;for(let i=0;i<24;i++){const x=(lo+hi)/2,g=x*c/(d-x*n),r=(L-x)*c/(d+(L-x)*n);g>r?hi=x:lo=x}const x=(lo+hi)/2,k=Math.max(1.5/t/this.vh+x*n*.75,(x*c+.25)/h+x*n+.4);
 this.go({x,y:L>5?1.16:1.24,yaw,pit:.09,d:k},now)}
face(){const L=Math.max(this.len,1),t=Math.tan(14*Math.PI/180);this.touched=true;this.go({x:L/2,y:1.1,yaw:0,pit:.02,d:Math.max(1.36/t,(L+.3)/2/(t*this.asp))+.4})}
focus(j){const l=[...this.map.values()].sort((a,b)=>a.userData.x-b.userData.x);if(!l.length)return;this.i=(j+l.length)%l.length;const m=l[this.i].userData,t=Math.tan(14*Math.PI/180);this.touched=true;this.go({x:m.x+m.n/2,y:1.27,yaw:-.2,pit:.05,d:Math.max(1.42/t,(m.n+.3)/2/(t*this.asp))+.4})}
go(g,now){this.tour=null;this.g={...this.g,...g};if(now||matchMedia('(prefers-reduced-motion:reduce)').matches)this.v={...this.g};this.draw()}
draw(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))}
tick(t){this.raf=0;let mv=false;
 if(this.drift&&!this.calm){this.t0??=t;this.g.yaw=this.base.yaw+Math.sin((t-this.t0)/5200)*.16;mv=true}
 if(this.tour){const o=this.tour;o.t0=o.t0||t;const p=Math.min(1,(t-o.t0)/(3500+o.L*1300)),e=p*p*(3-2*p);this.g.x=e*o.L;this.g.yaw=-.5+e*.85;mv=true;if(p==1){this.tour=null;this.touched=false;this.fit()}}
for(const k in this.v){const d=this.g[k]-this.v[k];if(Math.abs(d)>.0008){this.v[k]+=d*.16;mv=true}else this.v[k]=this.g[k]}
 for(const m of this.wall.children){const dx=m.userData.x-m.position.x;if(Math.abs(dx)>.001){m.position.x+=dx*.2;mv=true}else m.position.x=m.userData.x;if(m.position.z){m.position.z=m.position.z<.004?0:m.position.z*.86;mv=true}const r=m.userData.r;r.position.copy(m.position);if(m.userData.px!=m.position.x||m.userData.pz!=m.position.z||!m.userData.sh){m.userData.px=m.position.x;m.userData.pz=m.position.z;m.userData.sh=1;this.r.shadowMap.needsUpdate=true}}
 const v=this.v,c=this.cam;c.position.set(v.x+Math.sin(v.yaw)*Math.cos(v.pit)*v.d,Math.max(.15,v.y+Math.sin(v.pit)*v.d),Math.cos(v.yaw)*Math.cos(v.pit)*v.d+.2);c.lookAt(v.x,v.y,.2);this.r.render(this.s,c);if(mv)this.draw()}
inputs(){const e=this.r.domElement,P=new Map();let mvd=0,pd=0,pm;const stop=()=>{this.touched=true;this.tour=null;this.drift=false;clearTimeout(this.ta)};e.style.touchAction='none';e.tabIndex=0;
 const mid=()=>{const a=[...P.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
 const pan=(dx,dy)=>{const s=this.g.d*2*Math.tan(14*Math.PI/180)/e.clientHeight;this.g.x=Math.min(this.len+.5,Math.max(-.5,this.g.x-dx*s));this.g.y=Math.min(2.2,Math.max(.2,this.g.y+dy*s))};
 e.addEventListener('pointerdown',v=>{e.setPointerCapture(v.pointerId);P.set(v.pointerId,{x:v.clientX,y:v.clientY});if(P.size==1)mvd=0;if(P.size==2){pm=mid();mvd=99}});
 e.addEventListener('pointermove',v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p.x,dy=v.clientY-p.y;p.x=v.clientX;p.y=v.clientY;mvd+=Math.abs(dx)+Math.abs(dy);if(mvd<6)return;stop();if(P.size==2){const m=mid();pan(m.x-pm.x,m.y-pm.y);this.zoom(pm.d/m.d);pm=m}else if(v.shiftKey||v.buttons==2)pan(dx,dy);else{this.g.yaw=Math.min(1.15,Math.max(-1.15,this.g.yaw-dx*.005));this.g.pit=Math.min(.7,Math.max(-.02,this.g.pit+dy*.004))}this.draw()});
 const up=v=>{if(P.delete(v.pointerId)&&v.type=='pointerup'&&mvd<6&&!P.size)this.pick(v)};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('contextmenu',v=>v.preventDefault());
 e.addEventListener('wheel',v=>{v.preventDefault();stop();if(Math.abs(v.deltaX)>Math.abs(v.deltaY))pan(-v.deltaX,0);else this.zoom(Math.exp(v.deltaY*.0012));this.draw()},{passive:false});
 e.addEventListener('keydown',v=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[v.key];if(k){v.preventDefault();stop();this.g.yaw=Math.min(1.15,Math.max(-1.15,this.g.yaw+k[0]));this.g.pit=Math.min(.7,Math.max(-.02,this.g.pit+k[1]));this.draw()}})}
zoom(f){this.g.d=Math.min(60,Math.max(1.6,this.g.d*f));this.draw()}
pick(v){const b=this.r.domElement.getBoundingClientRect(),r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2((v.clientX-b.left)/b.width*2-1,1-(v.clientY-b.top)/b.height*2),this.cam);const h=r.intersectObjects(this.wall.children)[0];if(!h)return this.on(null);
 const me=h.object,{m,A,cy,k}=me.userData,x=(h.point.x-me.position.x)/.025,y=m.h-(h.point.y-.1)/cy;let i=null,bd=1.6;for(const q of m.i){if(!A[m.p[q[0]-1]])continue;const dx=Math.max(q[1]-x,0,x-q[1]-q[3]),dy=Math.max(q[2]-y,0,y-q[2]-q[4]),D=Math.hypot(dx,dy);if(D<bd){bd=D;i=q}};this.on({me,k,i,z:i?this.depth(m,i,A[m.p[i[0]-1]]):0})}
depth(m,i,a){const t=Rayon.type(m,i,a),s=Produits.kind(a.d,a.g).s;return t=='tray'?.37:s=='rods'?.07:s=='cistern'?.16:Rayon.onShelf(m,i)||i[5]==2?.31:.085+(i[0]%3)*.008}
thumb(k,m,A,o,W,H,cb){ // prise de vue d'un module seul, fond transparent
 const me=this.module(k,m,A,o),s=new THREE.Scene(),c=new THREE.PerspectiveCamera(20,W/H,.1,60),l=this.sun.clone(),t=Math.tan(10*Math.PI/180),n=m.n;me.castShadow=me.receiveShadow=false;l.castShadow=false;l.intensity=.5;l.position.set(n/2-3,5,8);l.target.position.set(n/2,1,0);s.add(me,l,l.target,new THREE.HemisphereLight(0xffffff,0xdddddd,.66));
 const yaw=-.42,d=Math.max(1.27/t+n*.2,(n*Math.cos(yaw)+.45)/2/(t*W/H)+n*.24);c.position.set(n/2+Math.sin(yaw)*d,1.75,Math.cos(yaw)*d);c.lookAt(n/2+.03,1.13,.15);
 const rt=new THREE.WebGLRenderTarget(W,H,{samples:4}),b=new Uint8Array(W*H*4),r=this.r,bg=r.getClearAlpha();r.setClearAlpha(0);r.setRenderTarget(rt);r.clear();r.render(s,c);r.readRenderTargetPixels(rt,0,0,W,H,b);r.setRenderTarget(null);r.setClearAlpha(bg);rt.dispose();me.geometry.dispose();me.material.map.dispose();me.material.dispose();
 const L=Vue3D.lut??=Uint8ClampedArray.from({length:256},(_,i)=>{const v=i/255;return 255*(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)}),cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((H-1-y)*W+x)*4,j=(y*W+x)*4,a=b[i+3];im.data[j]=L[a?Math.min(255,b[i]*255/a):0];im.data[j+1]=L[a?Math.min(255,b[i+1]*255/a):0];im.data[j+2]=L[a?Math.min(255,b[i+2]*255/a):0];im.data[j+3]=a}q.putImageData(im,0,0);this.r.shadowMap.needsUpdate=true;return cv}}
