"""Codes d'accès par client. Usage : CODE="XXXXX-XXXXX" python3 outils/codes.py [nombre par liste]
Chaque code n'ouvre qu'une liste de prix. Les codes existants sont gardés, seuls les manquants sont créés.
La série complète n'est lisible que dans l'espace commercial (chiffrée avec la clé commerciale). Ne jamais écrire un code dans ce dépôt."""
import sys,os,re,json,base64,hashlib,secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src','prix-chiffres.json');N=int(sys.argv[1]) if len(sys.argv)>1 else 15
X=json.load(open(F));S=base64.b64decode(X['s']);b=lambda v:base64.b64encode(v).decode();net=lambda c:re.sub(r'[^A-Z0-9]','',c.upper())
kdf=lambda c:hashlib.pbkdf2_hmac('sha256',net(c).encode(),S,X['n']);M=kdf(os.environ['CODE']);key=lambda t:hashlib.sha256(M+t.encode()).digest()[:16]
def enc(k,o):iv=os.urandom(12);return b(iv+AESGCM(k).encrypt(iv,json.dumps(o,separators=(',',':')).encode(),None))
def dec(k,v):v=base64.b64decode(v);return json.loads(AESGCM(k).decrypt(v[:12],v[12:],None))
dec(key('audit'),X['a']) # le code commercial est le bon
C=dec(key('audit'),X['q'])['codes'] if X.get('q') else {};AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
for g in('gen','meno','pro','ek'):
    L=C.setdefault(g,[])
    while len(L)<N:c=''.join(secrets.choice(AL) for _ in range(10));L.append(c[:5]+'-'+c[5:])
D=[enc(kdf(c),{'g':g,'k':b(key(g))}) for g in C for c in C[g]];D.sort() # ordre mélangé : rien n'indique la liste ouverte
X['d']=D;X['q']=enc(key('audit'),{'codes':C,'ek':b(key('ek'))});json.dump(X,open(F,'w'),separators=(',',':'));print({g:len(C[g]) for g in C})
