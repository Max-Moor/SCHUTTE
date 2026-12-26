import json,os
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');r=lambda f:open(p+'/'+f,encoding='utf8').read()
d=json.load(open(p+'/src/data.json',encoding='utf8'))
J=json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
head='''<title>Configurateur de rayons</title>
<meta name="claude:search" content="Configurateur de rayons de plomberie pour tablette, en français, néerlandais et allemand. On indique les mètres disponibles, on choisit famille par famille, l'outil équilibre le métrage, dessine chaque rayon à l'échelle avec ses articles et produit un PDF. Aussi : planogramme, schappenplan, Regalplaner.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@500;600;700&family=Barlow:wght@400;500;600;700&display=swap">
'''
body='<style>\n'+r('src/style.css')+'</style>\n<header><div class="in" id="hd"></div></header><nav aria-label="Étapes"><div class="in" id="nv"></div></nav><main></main><div class="meter" id="mt"></div><dialog></dialog><div id="toast" role="status" hidden></div>\n<script>'+r('vendor/jspdf.umd.min.js')+'</script>\n<script>const DATA='+J+';</script>\n<script>'+r('src/i18n.js')+'</script>\n<script>'+r('src/app.js')+'</script>\n'
open(p+'/index.html','w',encoding='utf8').write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="robots" content="noindex"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icone-192.png"><link rel="icon" href="icone-192.png"><style>[hidden]{display:none!important}</style>\n'+head+'</head><body>'+body+"<script>if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})</script>"+'</body></html>')
print(os.path.getsize(p+'/index.html'))
import hashlib
v=hashlib.sha1(open(p+'/index.html','rb').read()).hexdigest()[:10]
open(p+'/sw.js','w').write("""const C='rayons-%s',F=['./','index.html','manifest.webmanifest','icone-192.png','icone-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rayons-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
"""%v)
