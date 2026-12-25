import glob,math,xml.etree.ElementTree as ET,collections
N={};W={}
for f in glob.glob('t_*.osm'):
    try: r=ET.parse(f).getroot()
    except Exception as e: print(f,e); continue
    for n in r.iter('node'): N[n.get('id')]=(float(n.get('lat')),float(n.get('lon')),{t.get('k'):t.get('v') for t in n.iter('tag')})
    for w in r.iter('way'): W[w.get('id')]=([c.get('ref') for c in w.iter('nd')],{t.get('k'):t.get('v') for t in w.iter('tag')})
if __name__=='__main__':
    L=lambda g:sum(math.hypot((a[1]-b[1])*101900,(a[0]-b[0])*110750) for a,b in zip(g,g[1:]))
    c=collections.Counter()
    for i,(nd,t) in W.items():
        g=[N[k] for k in nd if k in N]; c['b']+='building' in t; c['bl']+='building:levels' in t
        if t.get('highway') in('primary','trunk','motorway') or 'railway' in t: print(i,t.get('highway') or 'RAIL '+t['railway'],t.get('name:en') or t.get('name'),t.get('oneway'),t.get('lanes'),t.get('layer'),int(L(g)),[(round(p[0],4),round(p[1],4)) for p in(g[0],g[-1])])
    print(c,len(N))
