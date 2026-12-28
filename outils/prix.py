"""Prix intégrés au site, tirés des listes Kirchhoff (Excel). Usage : python3 outils/prix.py gen=LISTE.xlsx meno=LISTE.xlsx [pro=LISTE.xlsx]
Attention : le site est public, donc ces prix aussi."""
import sys,re,json,os,openpyxl
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src');key=lambda s:re.sub(r'\D','',str(s or ''))
A=json.load(open(S+'/data.json',encoding='utf8'))['a'];o={}
def num(v):
    try:v=float(str(v).replace(',','.'))
    except ValueError:return None
    return int(v*100+.5+1e-6)/100 if v>0 else None
for a in sys.argv[1:]:
    g,f=a.split('=',1);ws=openpyxl.load_workbook(f,data_only=True).worksheets[0];R=list(ws.iter_rows(values_only=True))
    h=next(i for i,r in enumerate(R) if any(re.search(r'\bEAN\b',str(c or '')) for c in r));e=next(i for i,c in enumerate(R[h]) if re.search(r'\bEAN\b',str(c or '')))
    d=next((m[0] for r in R[:h] for c in r for m in [re.search(r'\d\d\.\d\d\.\d{4}',str(c or ''))] if m),'') or next(c.strftime('%d.%m.%Y') for r in R[:h] for c in r if hasattr(c,'strftime'))
    L={key(r[e]):[num(r[e+4]),num(r[e+5]),int(r[e+2] or 1)] for r in R[h+1:] if key(r[e]) and num(r[e+4])}
    p={n:L[key(v['e'])] for n,v in A.items() if v.get('e') and key(v['e']) in L};o[g]={'d':d,'p':p};print(g,d,len(p),'articles')
json.dump(o,open(S+'/prix.json','w',encoding='utf8'),separators=(',',':'))
