import json,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');r=lambda f:open(p+'/'+f,encoding='utf8').read()
d=json.load(open(p+'/src/data.json',encoding='utf8'))
J=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
import base64,re
b64=lambda f:base64.b64encode(open(p+'/'+f,'rb').read()).decode()
fonts=''.join('@font-face{font-family:"Fira Sans";font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2")}\n'%(w,b64('polices/fira-sans-latin-%s-normal.woff2'%w)) for w in(400,500,600))
logo=re.sub(r'\s+',' ',r('src/logo.svg')).replace('<svg ','<svg role="img" aria-label="Kirchhoff" ')
S=lambda s:'<script>'+s+'</script>\n'
corps='<style>\n'+fonts+r('src/style.css')+"""</style>
<div id="gt" hidden></div><div id="sk" hidden></div>
<div id="app"><header id="hd"></header>
<section class="st"><div id="v3"></div><div id="vf" hidden></div><div id="hm"></div><div id="pq"></div><div id="so"></div><div id="zb"></div><div class="ov tl" id="tl"></div><div class="ov tr" id="tr"></div><p class="ind" id="ind"></p></section><nav class="spn" id="sp"></nav>
<main id="pa"></main><footer class="ft" id="ft"></footer></div>
<dialog></dialog><div id="toast" role="status" hidden></div>
"""+S(r('vendor/jspdf.umd.min.js'))+S(r('vendor/three.min.js'))+S('const PHOTOS='+(r('src/photos.json') if os.path.exists(p+'/src/photos.json') else '{"p":[],"a":{}}')+';')+S('const PRIXC='+r('src/prix-chiffres.json').strip()+';')+S('const QTE='+r('src/quantites.json')+';')+S('const DATA='+J+',LOGO='+json.dumps(logo)+',LOGOS={meno:"data:image/jpeg;base64,'+b64('src/meno.jpg')+'",pro:"data:image/jpeg;base64,'+b64('src/procoop.jpg')+'"},SCHUTTE="data:image/webp;base64,'+b64('src/schutte.webp')+'",SCHLOGO="data:image/webp;base64,'+b64('src/schutte-logo.webp')+'";')+S('\n'.join(r('src/'+f) for f in('i18n.js','photos.js','prix.js','produits.js','rayon.js','vue3d.js','robinets.js','schutte.js')))+S(r('src/app.js'))
titre='<title>SCHÜTTE et KIRCHHOFF | Planification de rayon</title>\n'
if os.environ.get('CORPS'): open(os.environ['CORPS'],'w',encoding='utf8').write(corps)
open(p+'/index.html','w',encoding='utf8').write('<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+titre+'<meta name="description" content="Planification de rayons SCHÜTTE et KIRCHHOFF"><meta name="robots" content="noindex"><meta name="theme-color" content="#ffffff"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Kirchhoff"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icone-192.png"><link rel="icon" href="icone-192.png">\n<style>[hidden]{display:none!important}</style>\n</head><body>\n'+corps+"<script>if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})</script>\n</body></html>\n")
print(os.path.getsize(p+'/index.html'))
# COMPLET=fichier.html : version en un seul fichier, données SCHÜTTE comprises (les modèles détaillés viennent du site)
if os.environ.get('COMPLET'):
    h=open(p+'/index.html',encoding='utf8').read();i=h.index('<div id="gt"');open(os.environ['COMPLET'],'w',encoding='utf8').write(h[:i]+S(r('schutte-donnees.js'))+h[i:])
import hashlib
v=hashlib.sha1(open(p+'/index.html','rb').read()).hexdigest()[:10]
open(p+'/sw.js','w').write("""const C='rayons-%s',F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png','schutte-donnees.js'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rayons-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 if(e.request.url.includes('/modeles/')){e.respondWith(caches.open('modeles-1').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
"""%v)
