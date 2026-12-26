// Vue 3D du rayonnage : volumes réels (profondeurs indicatives), texture de face issue de rayon.js.
class Vue3D{
constructor(el,on){const r=this.r=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});r.outputEncoding=THREE.sRGBEncoding;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setClearColor(0xe9e9e7);this.el=el;this.on=on;el.prepend(r.domElement);
 const s=this.s=new THREE.Scene();s.fog=new THREE.Fog(new THREE.Color(0xe9e9e7).convertSRGBToLinear(),14,60);this.cam=new THREE.PerspectiveCamera(28,1,.1,120);
 s.add(new THREE.AmbientLight(0xffffff,.62));const d=new THREE.DirectionalLight(0xffffff,.5);d.position.set(-3,6,9);s.add(d);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(200,80),new THREE.MeshBasicMaterial({color:new THREE.Color(0xd3d3d0).convertSRGBToLinear()}));fl.rotation.x=-Math.PI/2;fl.position.y=-.002;s.add(fl);
 this.wall=new THREE.Group();s.add(this.wall);this.deco=new THREE.Group();s.add(this.deco);this.map=new Map();this.len=0;this.v={x:0,y:1.05,yaw:-.42,pit:.09,d:7};this.g={...this.v};this.inputs();
 new ResizeObserver(()=>this.size()).observe(el);this.size()}
size(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.r.setSize(w,h);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();if(!this.touched)this.fit(true);this.draw()}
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
 for(const i of m.i){const a=A[m.p[i[0]-1]];if(!a)continue;const t=Rayon.type(m,i,a),on=Rayon.onShelf(m,i),s=Produits.kind(a.d,a.g).s,col=t=='tray'?'#c9a272':t=='bare'?(Produits.kind(a.d,a.g).m=='copper'?'#a65c35':Produits.kind(a.d,a.g).m=='black'?'#2c2e30':'#c6cbcc'):'#e3e6e7';
  put(i[1]+.1,i[2]+.06,i[3]-.2,i[4]-.12,.004,t=='tray'?.37:s=='rods'?.07:s=='cistern'?.16:on||i[5]==2?.31:.085+(i[0]%3)*.008,col)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(P.col,3));g.setIndex(P.idx);
 const t=new THREE.CanvasTexture(f.cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,this.r.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;
 const me=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,vertexColors:true}));me.userData={k,n:m.n};return me}
set(list,A,name){ // list : [{k,id,m,o}]
 const keep=new Set(list.map(l=>l.k+'|'+l.o.title+(l.o.v||'')));for(const[q,me]of this.map)if(!keep.has(q)){this.wall.remove(me);me.geometry.dispose();me.material.map.dispose();me.material.dispose();this.map.delete(q)}
 let x=0;const first=!this.started;this.started=true;for(const l of list){const q=l.k+'|'+l.o.title+(l.o.v||'');let me=this.map.get(q);if(!me){me=this.module(l.k,l.m,A,l.o);this.map.set(q,me);this.wall.add(me);me.position.x=x;if(!first&&!matchMedia('(prefers-reduced-motion:reduce)').matches){me.userData.t0=performance.now();me.position.z=1.1}}me.userData.x=x;x+=l.m.n}
 this.len=x;this.floor();this.touched=false;this.fit(first)}
floor(){this.deco.clear();const L=Math.max(this.len,1),S=64,c=document.createElement('canvas');c.width=Math.min(4096,L*160+320);const u=c.width/(L+2);c.height=256;const q=c.getContext('2d');
 q.fillStyle='#d3d3d0';q.fillRect(0,0,c.width,256);if(this.len){const g=q.createLinearGradient(0,0,0,130);g.addColorStop(0,'rgba(25,28,30,.6)');g.addColorStop(.45,'rgba(25,28,30,.35)');g.addColorStop(1,'rgba(25,28,30,0)');q.fillStyle=g;q.fillRect(u*.95,0,u*(L+.1),130)}
 q.strokeStyle=q.fillStyle='#4a4f52';q.lineWidth=u/70;q.beginPath();q.moveTo(u,170);q.lineTo(u*(L+1),170);for(let i=0;i<=L;i++){q.moveTo(u*(i+1),158);q.lineTo(u*(i+1),182)}q.stroke();q.font=`500 ${u*.17}px "Fira Sans",Arial`;q.textAlign='center';for(let i=0;i<=L;i++)q.fillText(i+' m',u*(i+1),182+u*.17);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const D=256/u,me=new THREE.Mesh(new THREE.PlaneGeometry(L+2,D),new THREE.MeshBasicMaterial({map:t}));me.rotation.x=-Math.PI/2;me.position.set(L/2,.001,D/2-.02);this.deco.add(me);
 if(!this.len){const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,2.1,.4)),new THREE.LineBasicMaterial({color:0x5c6062}));e.position.set(.5,1.05,.2);this.deco.add(e)}}
fit(now){const L=Math.max(this.len,1),t=Math.tan(14*Math.PI/180),h=t*this.cam.aspect,yaw=L>9?-.34:-.42,c=Math.cos(yaw),n=Math.sin(-yaw),d=Math.max(1.5/t+L/2*n*.75,(L/2*c+.25)/h+L/2*n+.5);
 // recentre : l'extrémité proche paraît plus large que l'extrémité éloignée
 let lo=0,hi=L;for(let i=0;i<24;i++){const x=(lo+hi)/2,g=x*c/(d-x*n),r=(L-x)*c/(d+(L-x)*n);g>r?hi=x:lo=x}const x=(lo+hi)/2,k=Math.max(1.5/t+x*n*.75,(x*c+.25)/h+x*n+.4);
 this.go({x,y:L>5?1.16:1.24,yaw,pit:.09,d:k},now)}
face(){const L=Math.max(this.len,1),t=Math.tan(14*Math.PI/180);this.touched=true;this.go({x:L/2,y:1.1,yaw:0,pit:.02,d:Math.max(1.36/t,(L+.3)/2/(t*this.cam.aspect))+.4})}
focus(j){const l=[...this.map.values()].sort((a,b)=>a.userData.x-b.userData.x);if(!l.length)return;this.i=(j+l.length)%l.length;const m=l[this.i].userData,t=Math.tan(14*Math.PI/180);this.touched=true;this.go({x:m.x+m.n/2,y:1.27,yaw:-.2,pit:.05,d:Math.max(1.42/t,(m.n+.3)/2/(t*this.cam.aspect))+.4})}
go(g,now){this.g={...this.g,...g};if(now||matchMedia('(prefers-reduced-motion:reduce)').matches)this.v={...this.g};this.draw()}
draw(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))}
tick(t){this.raf=0;let mv=false;for(const k in this.v){const d=this.g[k]-this.v[k];if(Math.abs(d)>.0008){this.v[k]+=d*.16;mv=true}else this.v[k]=this.g[k]}
 for(const m of this.wall.children){const dx=m.userData.x-m.position.x;if(Math.abs(dx)>.001){m.position.x+=dx*.2;mv=true}else m.position.x=m.userData.x;if(m.position.z){m.position.z=m.position.z<.004?0:m.position.z*.84;mv=true}}
 const v=this.v,c=this.cam;c.position.set(v.x+Math.sin(v.yaw)*Math.cos(v.pit)*v.d,Math.max(.15,v.y+Math.sin(v.pit)*v.d),Math.cos(v.yaw)*Math.cos(v.pit)*v.d+.2);c.lookAt(v.x,v.y,.2);this.s.fog.near=v.d+3;this.s.fog.far=v.d+26;this.r.render(this.s,c);if(mv)this.draw()}
inputs(){const e=this.r.domElement,P=new Map();let mvd=0,pd=0,pm;e.style.touchAction='none';e.tabIndex=0;
 const mid=()=>{const a=[...P.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}};
 const pan=(dx,dy)=>{const s=this.g.d*2*Math.tan(14*Math.PI/180)/e.clientHeight;this.g.x=Math.min(this.len+.5,Math.max(-.5,this.g.x-dx*s));this.g.y=Math.min(2.2,Math.max(.2,this.g.y+dy*s))};
 e.addEventListener('pointerdown',v=>{e.setPointerCapture(v.pointerId);P.set(v.pointerId,{x:v.clientX,y:v.clientY});if(P.size==1)mvd=0;if(P.size==2){pm=mid();mvd=99}});
 e.addEventListener('pointermove',v=>{const p=P.get(v.pointerId);if(!p)return;const dx=v.clientX-p.x,dy=v.clientY-p.y;p.x=v.clientX;p.y=v.clientY;mvd+=Math.abs(dx)+Math.abs(dy);if(mvd<6)return;this.touched=true;if(P.size==2){const m=mid();pan(m.x-pm.x,m.y-pm.y);this.zoom(pm.d/m.d);pm=m}else if(v.shiftKey||v.buttons==2)pan(dx,dy);else{this.g.yaw=Math.min(1.15,Math.max(-1.15,this.g.yaw-dx*.005));this.g.pit=Math.min(.7,Math.max(-.02,this.g.pit+dy*.004))}this.draw()});
 const up=v=>{if(P.delete(v.pointerId)&&v.type=='pointerup'&&mvd<6&&!P.size)this.pick(v)};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('contextmenu',v=>v.preventDefault());
 e.addEventListener('wheel',v=>{v.preventDefault();this.touched=true;if(Math.abs(v.deltaX)>Math.abs(v.deltaY))pan(-v.deltaX,0);else this.zoom(Math.exp(v.deltaY*.0012));this.draw()},{passive:false});
 e.addEventListener('keydown',v=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[v.key];if(k){v.preventDefault();this.touched=true;this.g.yaw=Math.min(1.15,Math.max(-1.15,this.g.yaw+k[0]));this.g.pit=Math.min(.7,Math.max(-.02,this.g.pit+k[1]));this.draw()}})}
zoom(f){this.g.d=Math.min(60,Math.max(1.6,this.g.d*f));this.draw()}
pick(v){const b=this.r.domElement.getBoundingClientRect(),r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2((v.clientX-b.left)/b.width*2-1,1-(v.clientY-b.top)/b.height*2),this.cam);const h=r.intersectObjects(this.wall.children)[0];if(h)this.on(h.object.userData.k)}}
