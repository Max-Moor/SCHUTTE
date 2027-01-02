"""Prix intégrés au site, CHIFFRÉS : une clé par type de client, toutes dérivées du code commercial.
Usage : CODE="XXXXX-XXXXX" python3 outils/prix.py gen=LISTE_FR.xlsx meno=LISTE_FR.xlsx [pro=LISTE_FR.xlsx]
COMPLEMENTS=fichier.json (facultatif, hors dépôt) ajoute des prix donnés à part.
Garder le même CODE d'une mise à jour à l'autre : les liens déjà envoyés restent valables. Ne jamais écrire le code ni les listes dans ce dépôt."""
import sys,re,json,os,hashlib,base64,openpyxl
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src');key=lambda s:re.sub(r'\D','',str(s or ''))
from noms import propre
code=re.sub(r'[^A-Z0-9]','',os.environ.get('CODE','').upper());assert len(code)>=10,'CODE manquant'
F=S+'/prix-chiffres.json';old=json.load(open(F)) if os.path.exists(F) else {}
salt=base64.b64decode(old['s']) if old else os.urandom(16);IT=400000;M=hashlib.pbkdf2_hmac('sha256',code.encode(),salt,IT)
def enc(t,o):
    iv=os.urandom(12);return base64.b64encode(iv+AESGCM(hashlib.sha256(M+t.encode()).digest()[:16]).encrypt(iv,json.dumps(o,ensure_ascii=False,separators=(',',':')).encode(),None)).decode()
def num(v):
    try:v=float(str(v).replace(',','.'))
    except ValueError:return None
    return int(v*100+.5+1e-6)/100 if v>0 else None
A=json.load(open(S+'/data.json',encoding='utf8'))['a'];out={'s':base64.b64encode(salt).decode(),'n':IT,'l':{}};aud={};ean={key(v['e']):n for n,v in A.items() if v.get('e')};Q={}
C=json.load(open(os.environ['COMPLEMENTS'])) if os.environ.get('COMPLEMENTS') else {}
for a in sys.argv[1:]:
    g,f=a.split('=',1);R=list(openpyxl.load_workbook(f,data_only=True).worksheets[0].iter_rows(values_only=True))
    h=next(i for i,r in enumerate(R) if any(re.search(r'\bEAN\b',str(c or '')) for c in r));e=next(i for i,c in enumerate(R[h]) if re.search(r'\bEAN\b',str(c or '')))
    d=next((m[0] for r in R[:h] for c in r for m in [re.search(r'\d\d\.\d\d\.\d{4}',str(c or ''))] if m),'') or next(c.strftime('%d.%m.%Y') for r in R[:h] for c in r if hasattr(c,'strftime'))
    p={}
    for r in R[h+1:]:
        k=key(r[e]);ek=num(r[e+4])
        if not k or not ek:continue
        nr=ean.get(k)
        if nr:p[nr]=[ek,num(r[e+5])];Q[nr]=int(r[e+2] or 1)
        aud.setdefault(k,[str(r[e-1]),propre(str(r[e+1])),nr or 0,num(r[e+5]),{}])[4][g]=ek
    for nr,x in C.items(): # prix donnés à part par Kirchhoff : {"n° article":{"gen":…,"meno":…,"uvp":…,"ue":…}}
        if nr in A and nr not in p and x.get(g):
            p[nr]=[x[g],x.get('uvp')];aud.setdefault('c'+nr,[nr,(A[nr].get('n') or [A[nr]['d']])[0],nr,x.get('uvp'),{}])[4][g]=x[g]
            if x.get('ue'):Q[nr]=x['ue']
    out['l'][g]=enc(g,{'d':d,'p':p});print(g,d,len(p),'articles dans les rayons')
for k in'cdq':
    if old.get(k):out[k]=old[k] # prix SCHÜTTE (schutte.py) et codes clients (codes.py)
out['a']=enc('audit',list(aud.values()))
json.dump(out,open(F,'w'),separators=(',',':'));json.dump(Q,open(S+'/quantites.json','w'),separators=(',',':'));print(os.path.getsize(F),len(aud),'articles contrôlés')
