// Photos des catalogues Kirchhoff, décodées à la demande.
const Photos=(()=>{const D=typeof PHOTOS=='undefined'?{p:[],a:{}}:PHOTOS,im=new Map();
const has=nr=>D.a[nr]!==undefined;
function get(nr){const i=im.get(D.a[nr]);return i&&i.ok?i:null}
function one(k){let i=im.get(k);if(!i){i=new Image;i.p=new Promise(r=>{i.onload=()=>{i.ok=1;r()};i.onerror=r});i.src='data:image/webp;base64,'+D.p[k];im.set(k,i)}return i.p}
const load=nrs=>Promise.all([...new Set(nrs.filter(has).map(n=>D.a[n]))].map(one));
return{any:D.p.length>0,has,get,load,of:m=>load(m.p.filter(Boolean))}})();
