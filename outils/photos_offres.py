"""Photos et désignations des articles, tirées des « Offer Sheets » et listes de prix Kirchhoff (Excel).
Usage : python3 outils/photos_offres.py OFFER_SHEET.xlsx LISTE_FR.xlsx LISTE_NL.xlsx LISTE_DE.xlsx LISTE_EN.xlsx
Les articles sont reliés par code EAN. Les prix passent par prix.py."""
import sys,re,io,json,base64,zipfile,os
from xml.etree import ElementTree as E
import numpy as np,cv2,openpyxl
from PIL import Image
from noms import propre
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src');N='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
key=lambda s:re.sub(r'\W','',str(s or '')).upper()
def images(f): # photos « dans la cellule » : cellule > métadonnées > valeur enrichie > fichier
    z=zipfile.ZipFile(f);X=lambda p:E.fromstring(z.read('xl/'+p))
    rel={r.get('Id'):r.get('Target').split('/')[-1] for r in X('richData/_rels/richValueRel.xml.rels')}
    R=[next(v for k,v in x.attrib.items() if k.endswith('}id')) for x in X('richData/richValueRel.xml')]
    rv=[[v.text for v in x] for x in X('richData/rdrichvalue.xml')];m=z.read('xl/metadata.xml').decode()
    fut=re.findall(r'<xlrd:rvb i="(\d+)"',m);vm=re.findall(r'<rc t="\d+" v="(\d+)"',re.search(r'<valueMetadata.*?</valueMetadata>',m,re.S)[0])
    T=[''.join(t.text or '' for t in s.iter(N+'t')) for s in X('sharedStrings.xml')];o={}
    for r in X('worksheets/sheet1.xml').iter(N+'row'):
        im=ean=None
        for c in r:
            k=re.sub(r'\d','',c.get('r'));v=c.find(N+'v')
            if k=='B' and c.get('vm'):im=rel[R[int(rv[int(fut[int(vm[int(c.get('vm'))-1])])][0])]]
            if k=='D' and v is not None:ean=key(T[int(v.text)] if c.get('t')=='s' else v.text)
        if im and ean:o[ean]=im
    return z,o
def clean(b,mx=460): # détoure le fond blanc et recadre
    im=Image.open(io.BytesIO(b)).convert('RGBA');im.thumbnail((mx*2,mx*2),Image.LANCZOS);a=np.asarray(im).astype('f4');al=a[...,3:]/255
    rgb=a[...,:3]*al+255*(1-al);mn=rgb.min(2);H,W=mn.shape;k=max(1,round(max(H,W)/900))
    near=(mn>=250).astype('u1');p=np.pad(near,1,constant_values=1);n,l=cv2.connectedComponents(p,connectivity=4);bg=(l==l[0,0])[1:-1,1:-1]&(near>0)
    # trous des joints et colliers : blanc pur entouré de sombre
    pn,pl,ps,_=cv2.connectedComponentsWithStats(((mn>=251)&~bg).astype('u1'),connectivity=4)
    for i in range(1,pn):
        if ps[i,4]<H*W*.004:continue
        g=pl==i;r=(cv2.dilate(g.astype('u1'),np.ones((9,9),'u1'))>0)&~g
        if np.median(mn[r])<165 and mn[g].mean()>253:bg|=g
    # bord adouci : la blancheur des pixels voisins du fond devient de la transparence
    ring=cv2.dilate(bg.astype('u1'),np.ones((3,3),'u1'),iterations=k)>0;A=np.where(bg,0,1.).astype('f4');e=ring&~bg;A[e]=np.clip((255-mn[e])/70,.25,1)
    c=np.clip((rgb-255*(1-A[...,None]))/np.maximum(A[...,None],.01),0,255)
    y,x=np.where(A>.1)
    if not len(y):return None
    o=np.dstack([c,A*255]).round().astype('u1')[max(0,y.min()-1):y.max()+2,max(0,x.min()-1):x.max()+2];o=Image.fromarray(o,'RGBA');o.thumbnail((mx,mx),Image.LANCZOS);w=io.BytesIO();o.save(w,'WEBP',quality=84,alpha_quality=80,method=6);return w.getvalue()
def names(f):
    ws=openpyxl.load_workbook(f,data_only=True,read_only=True).worksheets[0]
    return {key(r[2]):re.sub(r'\s+',' ',str(r[3])).strip(' ,') for r in ws.iter_rows(min_row=4,max_col=4,values_only=True) if r[2] and r[3]}
def main(sheet,*L):
    D=json.load(open(S+'/data.json'));old=json.load(open(S+'/photos.json'));z,im=images(sheet);T=[names(f) for f in L]
    P=[];ix={};M={};keep=0;miss=[]
    def add(k,b):
        if k not in ix:ix[k]=len(P);P.append(base64.b64encode(b).decode())
        return ix[k]
    for a,v in D['a'].items():
        e=key(v.get('e'));f=im.get(e) if e else None;b=None
        if f and f not in ix:b=clean(z.read('xl/media/'+f))
        if f and (f in ix or b):M[a]=add(f,b)
        elif a in old['a']:M[a]=add('old%d'%old['a'][a],base64.b64decode(old['p'][old['a'][a]]));keep+=1
        else:miss.append(a)
        n=[t.get(e,'') for t in T] if e else []
        if any(n):n[0]=propre(n[0])
        if any(n):v['n']=n
        # absent des listes : la désignation déjà traduite dans data.json est gardée
    J=lambda o,f:json.dump(o,open(S+'/'+f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    J({'p':P,'a':M},'photos.json');J(D,'data.json');print(len(M),'articles avec photo,',len(P),'images, reprises des catalogues :',keep,', sans photo :',miss,', nommés :',sum('n' in v for v in D['a'].values()),os.path.getsize(S+'/photos.json'))
if __name__=="__main__":main(*sys.argv[1:])
