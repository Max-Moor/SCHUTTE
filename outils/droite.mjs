// Manettes latérales à droite, bec face au client. node droite.mjs <entrée> <sortie>
// Sous le plan de coupe et près de l'axe, le corps et la manette tournent d'un quart de tour ; le tube est rond, le raccord ne se voit pas.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import {dequantize,meshopt,prune,weld} from '@gltf-transform/functions';import fs from 'fs';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
// coupe (m, repère du fichier), portée de la manette (m), direction du bec
const G={'35816':[.278,.08,'z'],'33120':[.413,.07,'x'],'33126':[.413,.07,'x'],NI183CARBU:[.147,.07,'z']};
for(const n of['79116U','79126U','79161U','79162U','79166U','79167U'])G[n]=[.1,.08,'x'];for(const n of['79140U','79141U','79146U','79147U'])G[n]=[.112,.072,'x'];for(const n of['79150U','79155U','79156U'])G[n]=[.163,.1,'x'];for(const n of['79616U','79666U'])G[n]=[.127,.09,'x'];for(const n of['79700U','79705U','79720U','79760U','79770U','79816U','79826U','79860U','79866U'])G[n]=[.0935,.0885,'x',1]; // tube ovale : séparé pièce par pièce
const [,,IN,OUT]=process.argv;fs.mkdirSync(OUT,{recursive:true});
const inv=M=>{const d=(a,b,c,e,f,g,h,i,j)=>a*(f*j-g*i)-b*(e*j-g*h)+c*(e*i-f*h);return d};
for(const id in G){const f=`${IN}/${id}.glb`;if(!fs.existsSync(f)){console.log('absent',id);continue}const[cut,por,dir,comp]=G[id],d=await io.read(f);await d.transform(dequantize());const root=d.getRoot(),L=[];
 // tout en coordonnées du monde : les nœuds sont remis à zéro
 const sc=root.listScenes()[0]||d.createScene();
 for(const n of root.listNodes()){const m=n.getMesh();if(!m)continue;L.push([n.getWorldMatrix().slice(),m])}
 for(const c of sc.listChildren())sc.removeChild(c);
 const buf=root.listBuffers()[0]||d.createBuffer();const T=[];let miny=9,maxy=-9;
 for(const[M,m]of L)for(const p of m.listPrimitives()){const A={};for(const s of p.listSemantics())if(/^(POSITION|NORMAL|TEXCOORD_0)$/.test(s))A[s]=p.getAttribute(s);const n=A.POSITION.getCount(),V=[];const e=[];for(let i=0;i<n;i++){A.POSITION.getElement(i,e);const P=[0,1,2].map(r=>M[r]*e[0]+M[4+r]*e[1]+M[8+r]*e[2]+M[12+r]);let N=[0,1,0];if(A.NORMAL){A.NORMAL.getElement(i,e);N=[0,1,2].map(r=>M[r]*e[0]+M[4+r]*e[1]+M[8+r]*e[2]);const l=Math.hypot(...N)||1;N=N.map(x=>x/l)}let U=[0,0];if(A.TEXCOORD_0){A.TEXCOORD_0.getElement(i,e);U=[e[0],e[1]]}V.push([...P,...N,...U]);miny=Math.min(miny,P[1]);maxy=Math.max(maxy,P[1])}
  const I=p.getIndices()?Array.from(p.getIndices().getArray()):V.map((_,i)=>i);T.push({V,I,mat:p.getMaterial(),uv:!!A.TEXCOORD_0})}
 // axe : centre du pied
 let a=[9,9],b=[-9,-9];for(const t of T)for(const v of t.V)if(v[1]<miny+.012){a=[Math.min(a[0],v[0]),Math.min(a[1],v[2])];b=[Math.max(b[0],v[0]),Math.max(b[1],v[2])]}const cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;
 const long=v=>dir=='x'?v[0]-cx:dir=='-x'?cx-v[0]:v[2]-cz,rot=v=>{const x=v[0]-cx,z=v[2]-cz;return[cx+z,v[1],cz-x,v[5],v[4],-v[3],v[6],v[7]]},mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
 const no=d.createNode('m'),me=d.createMesh('m');no.setMesh(me);sc.addChild(no);let tour=0,tot=0;
 let dx=0,dz=0;const parts=t=>{const K=new Map,R=t.V.map((q,i)=>{const k=q.slice(0,3).map(x=>Math.round(x*2e4)).join();if(!K.has(k))K.set(k,i);return K.get(k)}),U=R.map((_,i)=>i),ff=i=>{while(U[i]!=i)i=U[i]=U[U[i]];return i};for(let i=0;i<t.I.length;i+=3){const q=[0,1,2].map(j=>R[t.I[i+j]]);U[ff(q[0])]=ff(q[1]);U[ff(q[1])]=ff(q[2])}const B={};for(let i=0;i<t.I.length;i++){const r=ff(R[t.I[i]]),v=t.V[t.I[i]],q=B[r]=B[r]||[-9,-9];q[0]=Math.max(q[0],v[1]);q[1]=Math.max(q[1],long(v))}return i=>{const q=B[ff(R[i])];return q[0]<cut&&q[1]<por}};
 // le tube suit son collier quand celui-ci n'est pas au centre du corps
 if(comp){let y0=9;const S=[];for(const t of T){const f=parts(t);for(const i of new Set(t.I))if(!f(i)){S.push(t.V[i]);y0=Math.min(y0,t.V[i][1])}}const q=S.filter(v=>v[1]<y0+.02),x=q.map(v=>v[0]-cx),z=q.map(v=>v[2]-cz),m=l=>(Math.min(...l)+Math.max(...l))/2,sx=m(x),sz=m(z);dx=sz-sx;dz=-sx-sz;console.log(id,'collier',(sx*1e3).toFixed(1),(sz*1e3).toFixed(1))}
 for(const t of T){const O=[],add=(r,...v)=>{for(const q of v)O.push(r?rot(q):dx||dz?[q[0]+dx,q[1],q[2]+dz,...q.slice(3)]:q);tot++;if(r)tour++};let pieces=null;
  if(comp)pieces=parts(t);
  for(let i=0;i<t.I.length;i+=3){const v=[0,1,2].map(j=>t.V[t.I[i+j]]);if(pieces){add(pieces(t.I[i]),...v);continue}const h=v.map(q=>q[1]<cut),near=(long(v[0])+long(v[1])+long(v[2]))/3<por;const k=h.filter(Boolean).length;if(!near||!k){add(false,...v);continue}if(k==3){add(true,...v);continue}
   // triangle à cheval : coupé au plan
   const u=k==1?h.indexOf(true):h.indexOf(false),p=v[u],q=v[(u+1)%3],r=v[(u+2)%3],c=(x,y)=>mix(x,y,(cut-x[1])/(y[1]-x[1])),pq=c(p,q),pr=c(p,r);add(k==1,p,pq,pr);add(k!=1,pq,q,r);add(k!=1,pq,r,pr)}
  const n=O.length,at=(o,k,ty)=>{const A=new Float32Array(n*k);O.forEach((v,i)=>{for(let j=0;j<k;j++)A[i*k+j]=v[o+j]});return d.createAccessor().setType(ty).setArray(A).setBuffer(buf)};const p=d.createPrimitive().setAttribute('POSITION',at(0,3,'VEC3')).setAttribute('NORMAL',at(3,3,'VEC3')).setMaterial(t.mat);if(t.uv)p.setAttribute('TEXCOORD_0',at(6,2,'VEC2'));me.addPrimitive(p)}
 await d.transform(prune(),weld(),meshopt({encoder:MeshoptEncoder,level:'medium'}));const o=await io.writeBinary(d);fs.writeFileSync(`${OUT}/${id}.glb`,o);console.log(id,'hauteur',((maxy-miny)*1000).toFixed(0),'coupe',((cut-miny)*1000).toFixed(0),'axe',(cx*1000).toFixed(1),(cz*1000).toFixed(1),tour+'/'+tot,Math.round(fs.statSync(f).size/1024)+'→'+Math.round(o.length/1024)+' ko')}
