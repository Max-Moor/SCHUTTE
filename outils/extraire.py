import openpyxl,glob,os,re,json,colorsys,warnings,collections,sys;warnings.filterwarnings('ignore')
if len(sys.argv)<2: sys.exit('Usage : python3 outils/extraire.py "dossier des plans Excel"')
D=sys.argv[1]; S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')
THEME=['FFFFFF','000000','E7E6E6','44546A','4472C4','ED7D31','A5A5A5','FFC000','5B9BD5','70AD47']
def theme(wb):
    x=wb.loaded_theme.decode() if isinstance(wb.loaded_theme,bytes) else wb.loaded_theme
    c=re.findall(r'<a:(dk1|lt1|dk2|lt2|accent\d)>.*?(?:lastClr|srgbClr val)="([0-9A-F]{6})"',x,re.S); d=dict(c)
    return [d[k] for k in('lt1','dk1','lt2','dk2','accent1','accent2','accent3','accent4','accent5','accent6')]
from openpyxl.styles.colors import COLOR_INDEX
def rgb(c,th):
    if c.type=='rgb': h=c.rgb[-6:]
    elif c.type=='theme': h=th[c.theme]
    elif c.type=='indexed':
        if c.indexed>=64:return None
        h=COLOR_INDEX[c.indexed][-6:]
    r,g,b=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    if c.type=='theme' and c.tint:
        H,L,Sx=colorsys.rgb_to_hls(r,g,b); L=L*(1+c.tint) if c.tint<0 else L*(1-c.tint)+c.tint; r,g,b=colorsys.hls_to_rgb(H,L,Sx)
    return '%02X%02X%02X'%tuple(round(v*255) for v in(r,g,b))
def ean_ok(e):
    if not re.fullmatch(r'\d{13}',e):return False
    d=[int(x) for x in e];return (10-sum(v*(3 if i%2 else 1) for i,v in enumerate(d[:12]))%10)%10==d[12]
arts={};mods={};issues=collections.defaultdict(list);labs=collections.Counter();groups=collections.Counter()
for f in sorted(os.listdir(D)):
    if f[0] in '1~.' or not f.endswith('.xlsx'):continue
    codes=[p for p in f.split('_') if re.fullmatch(r'(AB|IN|KU|KW|VZ|RS|HZ|WC|MSV|MS|RB)\d',p)]
    key='_'.join(codes)+('n' if 'neues' in f else '')
    wb=openpyxl.load_workbook(D+'/'+f,data_only=True);th=theme(wb);ws=wb['Plan'];li=wb['Liste']
    lst={}
    for r in li.iter_rows(min_row=5,values_only=True):
        if isinstance(r[0],int) and r[1] is not None:
            nr=str(r[1]).strip();ean=str(r[3] or '').strip();
            gc=[i for i,v in enumerate([c.value for c in li[3]]) if v in('Gruppenname','Warengruppe')]
            g=str(r[gc[0]] or '').strip() if gc else ''
            if r[0] in lst: issues['pos double liste'].append((key,r[0]))
            lst[r[0]]=nr
            if g in('#N/A','KIRCHHOFF'): g=''
            if g:groups[g]+=1
            desc=re.sub(r'\s+',' ',str(r[2] or '')).strip()
            if not ean_ok(ean): issues['ean'].append((key,r[0],nr,ean)); ean=''
            a=arts.setdefault(nr,{'d':desc,'e':ean,'g':g})
            if ean and a['e'] and a['e']!=ean: issues['ean differs'].append((nr,a['e'],ean,key))
            a['e']=a['e'] or ean;a['g']=a['g'] or g
            if desc.startswith('#') or not desc: issues['desc'].append((key,r[0],nr,desc))
    n=len(codes);W=5+40*n
    y0=[c.row for c in ws['A'] if c.value=='200 cm'][0]; y20=[c.row for c in ws['A'] if c.value=='20 cm'][0]
    if y20-y0!=72: print('!!',f,y20-y0)
    mg={}
    for m in ws.merged_cells.ranges: mg[(m.min_row,m.min_col)]=m
    top=4
    H=y0+81
    used=set();items=[]
    def bb(r,c): return bool(ws.cell(r,c).border.bottom and ws.cell(r,c).border.bottom.style) or bool(ws.cell(r+1,c).border.top and ws.cell(r+1,c).border.top.style)
    for r in range(y0-1,H):
        for c in range(5,W):
            v=ws.cell(r,c).value
            if not(isinstance(v,int) and 0<v<=400):continue
            m=mg.get((r,c)); c2=m.max_col if m else c
            nrv=ws.cell(r+1,c).value
            if v not in lst: issues['pos not in list'].append((key,v,nrv));continue
            if str(nrv).strip()!=lst[v]: issues['nr plan!=liste'].append((key,v,str(nrv),lst[v]))
            q=r+1
            def step(q):
                m2=mg.get((q,c)); return m2.max_row if m2 else q
            q=step(q)
            while q<H and not bb(q,c) and not (isinstance(ws.cell(q+1,c).value,int) and q>r+3 and 0<ws.cell(q+1,c).value<=400): q=step(q+1)
            
            if key=='VZ2_VZ3' and v==2 and str(nrv)==lst[22]: v=22
            if key=='VZ2_VZ3' and r-y0>10 and v==2: v=22
            fp=ws.cell(r,c).fill; fh=rgb(fp.fgColor,th) if fp and fp.fill_type=='solid' else None
            items.append([v,(c-5),(r-y0),(c2-c+1),(q-r+1)]+([1] if fh=='F8CBAD' else [2] if fh in('595959','7F7F7F','808080') else []))
            for a in range(r,q+1):
                for b in range(c,c2+1):used.add((a,b))
    miss=set(lst)-{i[0] for i in items}
    if miss: issues['list not in plan'].append((key,sorted(miss),[lst[x] for x in miss]))
    # labels
    txt=[]
    for r in range(y0-1,H):
        for c in range(5,W):
            v=ws.cell(r,c).value
            if isinstance(v,str) and (r,c) not in used and v[0]!='#' and not re.match(r'^[\d.\-]+$',v) :
                m=mg.get((r,c));txt.append([v.strip(),c-5,r-y0,(m.max_col-c+1) if m else 0,(m.max_row-r+1) if m else 1]);labs[v.strip()]+=1
    # fills
    grid={}
    for r in range(y0-1,H+3):
        for c in range(5,W):
            rr=ws.cell(r,c)
            p=rr.fill
            if p and p.fill_type=='solid':
                h=rgb(p.fgColor,th)
                if h and h not in('FFFFFF',): grid[(r,c)]=h
    # merged cells: copy fill of the anchor
    for (r,c),m in mg.items():
        if r<y0-1 or c<5:continue
        h=grid.get((r,c))
        for a in range(r,m.max_row+1):
            for b in range(c,m.max_col+1):
                if h: grid[(a,b)]=h
                else: grid.pop((a,b),None)
    rects=[];done=set()
    for r in range(y0-1,H+3):
        for c in range(5,W):
            h=grid.get((r,c))
            if not h or (r,c) in done:continue
            # stop at unit borders
            c2=c
            while c2+1<W and grid.get((r,c2+1))==h and (r,c2+1) not in done and (c2+1-5)%40: c2+=1
            r2=r
            while all(grid.get((r2+1,x))==h and (r2+1,x) not in done for x in range(c,c2+1)): r2+=1
            for a in range(r,r2+1):
                for b in range(c,c2+1):done.add((a,b))
            rects.append([c-5,r-y0,c2-c+1,r2-r+1,h])
    mods[key]={'c':codes,'h':78 if key=='VZ2_VZ3' else 80,'n':n,'p':[lst.get(i) for i in range(1,max(lst)+1)],'i':items,'t':txt,'f':rects}
    print(key,n,'arts',len(lst),'facings',len(items),'fills',len(rects),'minh',min(i[4] for i in items),'maxh',max(i[4] for i in items),'y',min(i[2] for i in items),max(i[2]+i[4] for i in items))
for nr,a in arts.items():
    if not a['g']:
        d=a['d'];a['g']='Verzinkte-Rohrdo' if d.startswith('TG Rohrdoppel') else '4020 VerzinkteFittin' if d.startswith('TG') else 'HeizungZubehör' if d.startswith(('KFR','Heizungsrohr')) else 'Auslaufventile' if 'Auslaufventil' in d else 'Inst-Zubehör'
    if a['g'].startswith('4029'):a['g']='Verzinkte-Rohrdo'
print(len(arts),'articles')
for k,v in issues.items(): print(k,len(v),v[:40])
print(labs);print(groups)
json.dump({'a':arts,'m':mods},open(S+'/data.json','w'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(S+'/data.json'))
