"""Données SCHÜTTE : python3 outils/schutte.py <dossier de travail> → schutte-donnees.js (public, sans prix) et prix chiffrés.
Le dossier de travail contient offre.json, img/, mod/r/ et les plans lus dans les fichiers « Schappenplannen 2027 »."""
import sys,os,json,re,base64,io,hashlib
W=sys.argv[1];sys.path.insert(0,W);os.chdir(W)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from plans import PL,P56,O,NEW
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
AUT=json.load(open('marque.json')) # emplacements réservés à l'autre marque : 1 mural, 0 posé. Seule une étiquette est publiée.
# hauteur réelle approchée (m) des articles posés sans modèle 3D
HT={'33110':.30,'33116':.30,'24110':.17,'57500':.27,'NI182GRCR':.27,'79010U':.24,'79016U':.24,'24250':.24,'24550U':.33,'24556U':.33,'79405U':.33,'79406U':.33,'79586':.43,'NI183CARCRBU':.47,'NI186FLBLU':.41,'NI186FLNIBU':.41,'77450':.15,'33250U':.15,'37950':.085,'41100U':.13,'44106':.16,'37955':.155,'37965':.155,'33612':.2,'33616':.2,'33617':.2,'34212':.16,'34213':.16}
# direction du bec dans le fichier 3D
DIR={'33100':'z','33106':'z','33160':'z','33166':'z','35755':'-x','35816':'z','37110':'z','37210':'z','46951':'-x','72500':'z','52445':'z','NI183CARBU':'z'}
def detoure(nr):
    im=Image.open(f'img/{nr}.webp').convert('RGBA');a=np.asarray(im).astype(float)
    if a[...,3].min()>200 or (a[...,3]<20).mean()<.02 or nr=='37110':
        a[...,:3]=a[...,:3]*(a[...,3:]/255)+255*(1-a[...,3:]/255)
        rgb=a[...,:3];bl=rgb.min(2);f=bl>(253 if nr in('77410','77250','37950','77266') else 247);L,n=nd.label(f);b=set(L[0])|set(L[-1])|set(L[:,0])|set(L[:,-1]);b.discard(0);fond=np.isin(L,list(b))
        # vides entièrement blancs à l'intérieur (entre le bec et le corps)
        sz=nd.sum(f,L,range(1,n+1));
        for i,s in enumerate(sz,1):
            if i not in b and s>.012*f.size:
                v=bl[L==i]
                if (v>=253).mean()>.97:fond|=L==i
        bord=nd.binary_dilation(fond,iterations=3)&~fond&((nd.minimum_filter(bl,7)<130)|nd.binary_dilation(fond,iterations=2));al=np.where(fond,0,255.);ni=nd.minimum_filter(bl,7);doux=np.where(ni<130,(255-bl)/np.maximum(255-ni,1)*255,(255-bl)*6);al=np.where(bord,np.clip(doux,0,255),al)
        rgb=np.where(bord[...,None],np.clip((rgb-255*(1-al[...,None]/255))/np.maximum(al[...,None]/255,.15),0,255),rgb);a=np.dstack([rgb,al])
    im=Image.fromarray(a.clip(0,255).astype('uint8'));bb=im.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox();im=im.crop(bb);im.thumbnail((430,430),Image.LANCZOS);o=io.BytesIO();im.save(o,'WEBP',quality=84,alpha_quality=90);return im.size,base64.b64encode(o.getvalue()).decode()
MEME={'79156U':'79155U','79860U':'79826U'}
MUR=re.compile(r'Wannenfüll|Duscharm|Wand-|Wandmontage')
nom=lambda n:n if n not in AUT else 'HGM' if AUT[n] else 'HG'
PL={k:[[*y[:3],nom(y[3]),*y[4:]] for y in L] for k,L in PL.items()};P56={k:[[*y[:3],nom(y[3]),*y[4:]] for y in L] for k,L in P56.items()}
ids=sorted({y[3] for L in PL.values() for y in L}|{y[3] for L in P56.values() for y in L});A={};P={}
for k in('HG','HGM'):A[k]=dict(n=['Hansgrohe']*4,f=[[]]*4,e='',b='Hansgrohe',t='',w=int(k=='HGM'),i='',r=1,g=1);ids.remove(k)
for nr in ids:
    o=O[nr];n=[];f=[]
    for i,l in enumerate(('fr','nl','de','en')):
        L=[x.strip(' •\t') for x in str(o[l] or '').split('\n') if x.strip(' •\t')];n.append(re.sub(r'\s+',' ',L[0]));f.append([re.sub(r'\s+',' ',x) for x in L[1:] if x!=L[0]][:9])
    if nr in MEME: # traductions oubliées dans l'offre : reprises de l'article jumeau
        q=O[MEME[nr]]
        for i,l in((0,'fr'),(1,'nl')):
            L=[x.strip(' •\t') for x in str(q[l]).split('\n') if x.strip(' •\t')];n[i]=L[0].replace('acier inoxydable brossé','noir mat').replace('geborsteld roestvrij staal','mat zwart');f[i]=[x for x in L[1:]][:9]
    n=[x.replace('chromée','chromé').replace('Graphit brossé','graphite brossé').replace('Graphit geborsteld','geborsteld grafiet').replace('goud geborsteld','geborsteld goud').replace('stainles ','stainless ').replace('chrome/ white','chrome/white').replace('NEW York','NEW YORK') for x in n]
    mur=bool(MUR.search(o['de']));s,img=detoure(nr)
    A[nr]=dict(n=n,f=f,e=o['e'],b='EISL' if o['m']=='EISL' else 'SCHÜTTE',t=('cm' if re.search('Wand-',o['de']) else 'lm' if 'Wandmontage' in o['de'] else 'b' if 'Wannen' in o['de'] else 'd' if 'Dusch' in o['de'] else 'k' if 'Spültisch' in o['de'] else 'l'),w=1 if mur else 0,i=img,r=round(s[0]/s[1],3))
    if nr in HT:A[nr]['h']=HT[nr]
    if os.path.exists(f'mod/r/{nr}.glb'):A[nr]['m']=base64.b64encode(open(f'mod/r/{nr}.glb','rb').read()).decode();A[nr]['d']=DIR.get(nr,'x')
LIG={4:0,8:.5,10:1,12:1,14:1.5,15:1.5,17:2,24:3,33:4}
def numero(L): # même sens que les plans 2027 : par mètre, de bas en haut puis de gauche à droite
    L.sort(key=lambda y:(y[0],-y[1],y[2]));return [[y[0],y[1],round(y[2],3),y[3],str(i)] for i,y in enumerate(L,1)]
for n,L in PL.items():
    G=[]
    for m,row,x,nr,q,r,e,o in L:
        lg=LIG[r];w=6 if lg>=3 or not A[nr]['w'] else None
        if not w:
            v=sorted(y[2] for y in L if y[0]==m and y[5]==r and A[y[3]]['w']);w=9 if any(a%12 for a in v) or (len(v)>1 and v[1]-v[0]==9) or len(v)==1 and r in(8,14) else 12
        G.append([m,lg,(x+w/2)/36,nr])
    P[n]=numero(G)
for k,L in P56.items():
    G=[]
    for m in range(6):
        for row in range(5):
            l=sorted((y for y in L if y[0]==m and y[1]==row),key=lambda y:y[2])
            if row>=3:G+=[[m,row,(y[2]+.5)/6,y[3],y[5]] for y in l];continue
            mur=[y for y in l if A[y[3]]['w']];po=[y for y in l if not A[y[3]]['w']]
            cuis=any(not A[y[3]]['w'] for y in L if y[0]==m and y[1]<3)
            if mur:G+=[[m,row,(.15+.29*i) if cuis else (i+.5)/len(mur),y[3],y[5]] for i,y in enumerate(mur)]
            if po:G+=[[m,row,(.68+.127*i) if mur else (i+.5)/6,y[3],y[5]] for i,y in enumerate(po)]
    P[k]=[[a,b,round(c,3),d,e] for a,b,c,d,e in G]
X={'32310':base64.b64encode(open('mod/r/32310.glb','rb').read()).decode()} # sert aux finitions 32310U et 32316U
D=dict(a=A,p=P,x=X);js='window.SCHD='+json.dumps(D,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'+open(R+'/vendor/three-gltf.min.js',encoding='utf8').read()
open(R+'/schutte-donnees.js','w',encoding='utf8').write(js);print(len(A),'articles',sum('m' in a for a in A.values()),'en 3D',{k:len(v) for k,v in P.items()},round(len(js)/1e6,1),'Mo')
# prix (liste de l'offre, client EK Retail) : chiffrés avec leur propre clé, donnée par le code commercial ou par un code client (codes.py)
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
code=re.sub(r'[^A-Z0-9]','',os.environ.get('CODE','').upper());assert len(code)>=10
F=R+'/src/prix-chiffres.json';X=json.load(open(F));M=hashlib.pbkdf2_hmac('sha256',code.encode(),base64.b64decode(X['s']),X['n']);AESGCM(hashlib.sha256(M+b'audit').digest()[:16]).decrypt(base64.b64decode(X['a'])[:12],base64.b64decode(X['a'])[12:],None) # le code est le bon
K=AESGCM(hashlib.sha256(M+b'ek').digest()[:16])
num=lambda v:float(str(v).replace(',','.')) if v not in(None,'') else None
pr={n:[num(O[n]['ikp']),num(O[n]['avp'])] for n in ids if O[n]['ikp']};iv=os.urandom(12);X['c']=base64.b64encode(iv+K.encrypt(iv,json.dumps(pr,separators=(',',':')).encode(),None)).decode()
json.dump(X,open(F,'w'),separators=(',',':'));print(len(pr),'prix chiffrés')
