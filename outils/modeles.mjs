// Allège les modèles 3D SCHÜTTE : node outils/modeles.mjs <dossier des .glb> <sortie>
// sortie/NR.glb : version d'inspection ; sortie/r/NR.glb : version légère pour le rayon.
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,simplify,textureCompress,flatten,join,meshopt,getBounds,dequantize,unpartition} from '@gltf-transform/functions';
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';import draco from 'draco3dgltf';import sharp from 'sharp';import fs from 'fs';
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;
const [,,IN,OUT,only]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule(),'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
fs.mkdirSync(OUT+'/r',{recursive:true});
const PNG=await sharp({create:{width:4,height:4,channels:3,background:{r:128,g:128,b:255}}}).png().toBuffer();
function read(f){ // quelques fichiers citent une image externe absente : normale neutre à la place
 const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString()),res={};const o=20+n;if(o<b.length){const l=b.readUInt32LE(o);res['@glb.bin']=b.subarray(o+8,o+8+l)}
 const miss=[];for(const im of j.images||[])if(im.uri&&!im.uri.startsWith('data:')){miss.push(im.uri);res[im.uri]=PNG}
 return [io.readJSON({json:j,resources:res}),miss]}
const unie=async t=>{const{channels:c}=await sharp(t.getImage()).stats();return c.slice(0,3).every(x=>x.stdev<3)?c.slice(0,3).map(x=>x.mean/255):null},lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const varie=async t=>{const{channels:c}=await sharp(t.getImage()).stats();return c.slice(0,3).some(x=>x.stdev>18)};
async function simple(d,force){const uv=new Set();for(const m of d.getRoot().listMaterials()){let t=m.getBaseColorTexture(),u;if(force&&t&&await varie(t))uv.add(m);else if(t&&(u=await unie(t))||t&&force&&(u=(await sharp(t.getImage()).stats()).channels.slice(0,3).map(x=>x.mean/255))){const f=m.getBaseColorFactor();m.setBaseColorFactor([...u.map((v,i)=>lin(v)*f[i]),f[3]]).setBaseColorTexture(null)}
  t=m.getMetallicRoughnessTexture();if(t&&((u=await unie(t))||force&&(u=(await sharp(t.getImage()).stats()).channels.slice(0,3).map(x=>x.mean/255))))m.setRoughnessFactor(u[1]*m.getRoughnessFactor()).setMetallicFactor(u[2]*m.getMetallicFactor()).setMetallicRoughnessTexture(null);
  t=m.getNormalTexture();if(t&&await unie(t))m.setNormalTexture(null);t=m.getOcclusionTexture();if(t&&(force||await unie(t)))m.setOcclusionTexture(null);if(force)m.setNormalTexture(null).setEmissiveTexture(null)}
 if(force)for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())for(const a of p.listSemantics())if(a!='POSITION'&&!(a=='TEXCOORD_0'&&uv.has(p.getMaterial())))p.setAttribute(a,null)}
const tris=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((a,p)=>a+(p.getIndices()||p.getAttribute('POSITION')).getCount()/3,0),R=[];
for(const f of fs.readdirSync(IN).filter(f=>f.endsWith('.glb')&&(!only||f.startsWith(only)))){const nr=f.split('_')[0];if(fs.existsSync(`${OUT}/r/${nr}.glb`))continue;try{
 const sz=[];let t0,miss,bb;
 for(const[dir,target,err,px]of[['',26000,.0006,1024],['/r',5000,.006,128]]){let[p,m]=read(IN+'/'+f);miss=m;const d=await p;t0=tris(d);for(const e of d.getRoot().listExtensionsUsed())if(e.extensionName=='KHR_draco_mesh_compression')e.dispose();
  for(const a of d.getRoot().listAnimations())a.dispose();
  for(const mt of d.getRoot().listMaterials()){const n=mt.getNormalTexture();if(n&&(dir||n.getImage()===null||n.getImage().length<200))mt.setNormalTexture(null);if(dir)mt.setOcclusionTexture(null)}
  await simple(d,!!dir);
  await d.transform(dequantize(),dedup(),flatten(),join(),weld(),simplify({simplifier:MeshoptSimplifier,ratio:Math.min(1,target/t0),error:err}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[px,px],quality:82}),prune(),dedup());
  const b=getBounds(d.getRoot().listScenes()[0]);bb=[...b.min,...b.max].map(v=>+v.toFixed(4));const t=tris(d);
  await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium'}));const g=await io.writeBinary(d);fs.writeFileSync(`${OUT}${dir}/${nr}.glb`,g);sz.push(Math.round(t)+'t '+Math.round(g.length/1024)+'k')}
 fs.appendFileSync(OUT+'/bornes.txt',nr+' '+JSON.stringify(bb)+'\n');console.log(nr,Math.round(t0),sz.join(' / '),bb.join(','),miss.join(' '))}catch(e){console.log(nr,'ERR',e.message)}}
