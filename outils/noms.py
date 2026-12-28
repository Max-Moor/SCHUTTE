"""Désignations françaises : abréviations des listes Kirchhoff écrites en toutes lettres."""
import re
def propre(s):
    s=re.sub(r'\s+',' ',s or '').strip(' ,')
    s=re.sub(r'(\d")\s?F\b',r'\1 femelle',s);s=re.sub(r'(\d"|/\d)\s?M\b(?!\d)',r'\1 mâle',s)
    s=re.sub(r'\b(M\d+(?: ?x ?\d+)?) ?IG\b',r'\1 femelle',s);s=re.sub(r'\b(M\d+(?: ?x ?\d+)?) ?AG\b',r'\1 mâle',s)
    s=re.sub(r'\bvierge\b','brut',s);s=re.sub(r'^LT ','Laiton, ',s)
    return s[:1].upper()+s[1:]
