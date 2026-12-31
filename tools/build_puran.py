"""Old Dhaka: Water Works Road -> Mitford Road -> Babu Bazar bridge -> Ahsanullah Road -> Sadarghat -> Bahadur Shah Park, from OpenStreetMap.
Overpass answers (out geom) in two files: python3 build_puran.py ways.json relations.json out.json"""
import sys,json,math,random,heapq,collections,numpy as np
from scipy.ndimage import gaussian_filter1d
A=json.load(open(sys.argv[1]))['elements'];B=json.load(open(sys.argv[2]))['elements']
LA,LO=23.709,90.405;KY=110750;KX=111320*math.cos(math.radians(LA))
P=lambda p:((p['lon']-LO)*KX,(LA-p['lat'])*KY);Q=lambda la,lo:P(dict(lat=la,lon=lo))
G=collections.defaultdict(list);ok=('trunk','primary','secondary','tertiary','unclassified','residential','living_street','service')
for e in A:
    t=e.get('tags',{})
    if e['type']!='way' or t.get('highway') not in ok or t.get('bridge'): continue
    q=[tuple(round(v,1) for v in P(p)) for p in e['geometry']];w={'service':3,'living_street':2}.get(t['highway'],1)
    for a,b in zip(q,q[1:]): L=math.dist(a,b);G[a].append((b,L*w));G[b].append((a,L*w))
near=lambda c:min(G,key=lambda q:math.dist(Q(*c),q))
def route(a,b):
    D={a:0};pr={};H=[(0,a)]
    while H:
        c,u=heapq.heappop(H)
        if u==b: break
        if c>D[u]: continue
        for v,w in G[u]:
            if c+w<D.get(v,1e18): D[v]=c+w;pr[v]=u;heapq.heappush(H,(D[v],v))
    o=[b]
    while o[-1]!=a: o.append(pr[o[-1]])
    return o[::-1]
VIA=[(23.7153,90.3963),(23.7116,90.4030),(23.7107,90.4027),(23.7097,90.4024),(23.7055,90.4103),(23.7096,90.4121)]
path=[]
for a,b in zip(VIA,VIA[1:]): path+=route(near(a),near(b))[1 if path else 0:]
def res(p,d):
    p=np.array(p,float);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];k=np.r_[True,np.diff(s)>.01];p,s=p[k],s[k];t=np.arange(0,s[-1],d);return np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
r=res(path,2.);raw=r;S=6;MINR=21
r=np.c_[gaussian_filter1d(r[:,0],S,mode='nearest'),gaussian_filter1d(r[:,1],S,mode='nearest')]
def curv(r):
    T=np.gradient(r,axis=0);l=np.hypot(*T.T);return np.gradient(np.unwrap(np.arctan2(T[:,0],T[:,1])))/l
# a bus has to get round and the houses must not fold into each other: corners are rounded until the tightest is 21 m
for _ in range(4000):
    bad=np.abs(curv(r))>1/MINR
    if not bad.any(): break
    w=np.clip(gaussian_filter1d(bad.astype(float),6)*3,0,1)[:,None];m=r.copy();m[1:-1]=(r[:-2]+r[2:])/2;r=r+(m-r)*w*.8
R=res(r,4.)[1:]
s=np.arange(len(R))*4.;T=np.gradient(R,axis=0);T/=np.hypot(*T.T)[:,None];NL=np.c_[T[:,1],-T[:,0]]
yaw=np.unwrap(np.arctan2(T[:,0],T[:,1]));k=np.gradient(yaw,4.)
def sx(p):
    d=R-p;i=np.hypot(*d.T).argmin();return s[i]+float((p-R[i])@T[i]),float((p-R[i])@NL[i])
if __name__=='__main__':
    print('length',s[-1],'min radius',(1/np.abs(k).max()).round(1),'at',s[np.abs(k).argmax()],'off the mapped line, most',max(np.hypot(*(raw-p).T).min() for p in R).round(1))
    print('bends',[(int(a),round(float(1/v))) for a,v in zip(s,k) if abs(v)>1/45])
    for n,c in dict(south_gate=(23.7177,90.3866),bibi=(23.71882,90.38761),chawk=(23.7153,90.3963),tara=(23.7158,90.4015),ahsan_w=(23.70855,90.40576),ahsan_e=(23.70855,90.40633),park=(23.7096,90.4121)).items(): a,x=sx(np.array(Q(*c)));print(n,round(a),round(x))
    for e in A+B:
        t=e.get('tags',{});n=t.get('name:en') or t.get('name')
        if not n or t.get('highway'): continue
        g=e.get('geometry') or ([e] if 'lat' in e else [p for m in e.get('members',[]) for p in m.get('geometry',[])])
        if not g: continue
        c=np.mean([P(p) for p in g],0);a,x=sx(c)
        if 0<=a<=s[-1] and abs(x)<150 and any(q in t for q in('tourism','historic','man_made','amenity')) and t.get('amenity') not in('atm','bank','pharmacy','cafe','toilets'): print('  ',round(a),round(x),n,{q:t[q] for q in('tourism','historic','man_made','amenity','building') if q in t})
    # the houses on the street are built by the game, wall to wall; the map gives the rows behind them
    random.seed(6);FRONT=6.4;ROW=FRONT+11;L=s[-1];rnd=lambda q:[round(float(v),1) for v in np.array(q).ravel()];bl=[];palace=None   # the inner ring 624025793 is the Rang Mahal of Ahsan Manzil
    for e in A:
        t=e.get('tags',{})
        if e['type']!='way' or 'building' not in t: continue
        q=np.array([P(p) for p in e['geometry'][:-1]])
        if len(q)<3 or np.hypot(*(R-q.mean(0)).T).min()>110: continue
        if e['id']==624025793: palace=q;continue
        f=[sx(p) for p in q];xs=[abs(a[1]) for a in f];m=min(xs);a=float(np.mean([v[0] for v in f]));side=1 if f[0][1]>0 else -1
        if m<ROW-3 or m>80 or not -60<a<L+90 or side<0 and 1010<a<1965: continue
        if side>0 and 1320<a<1480 and m<100: continue
        if side<0 and a>2330 and m<75: continue
        ar=sum(u[0]*v[1]-v[0]*u[1] for u,v in zip(q,np.roll(q,-1,0)))/2
        if abs(ar)<20: continue
        if ar<0: q=q[::-1]
        try: lv=int(float(t.get('building:levels','0')))
        except ValueError: lv=0
        bl.append(dict(l=min(lv or random.choice([2,3,3,4,4,5,5,6,7]),14),d=round(m,1),s=round(a),p=rnd(q)))
    J=[]
    for e in A:
        t=e.get('tags',{})
        if e['type']!='way' or t.get('highway') not in('residential','tertiary','secondary','unclassified','service','living_street','pedestrian') or t.get('bridge'): continue
        g=[sx(np.array(P(p))) for p in e['geometry']]
        for u,v in zip(g,g[1:]):   # side roads: one end at our road, the other one away from it
            if min(abs(u[1]),abs(v[1]))<7<max(abs(u[1]),abs(v[1])):
                n,w=(u,v) if abs(u[1])<abs(v[1]) else (v,u)
                if abs(w[1])-abs(n[1])>.6*abs(w[0]-n[0]): J.append((round(n[0]),1 if w[1]>0 else -1))
    j=[]
    for a in sorted(set(J)):
        if 25<a[0]<L-15 and all(abs(a[0]-b[0])>24 or a[1]!=b[1] for b in j): j.append(a)
    river=[m for e in B if e.get('id')==5347205 for m in e['members']]
    def bank(ref,pad): 
        q=res([P(p) for m in river if m['ref']==ref for p in m['geometry']],12.);d=[np.hypot(*(R-p).T).min() for p in q];return rnd([p for p,k in zip(q,d) if k<pad])
    br=[rnd([P(p) for p in e['geometry']]) for e in A if e.get('id') in(34298990,244554388)]
    pr=[dict(f=int(e['tags'].get('floating')=='yes'),p=rnd([P(p) for p in e['geometry']])) for e in A if e.get('tags',{}).get('man_made')=='pier' and np.hypot(*(R-np.array(P(e['geometry'][0]))).T).min()<80]
    print('second row',len(bl),'side roads',j,'piers',len(pr),'bridge',len(br));print('palace',[tuple(round(v) for v in sx(p)) for p in palace])
    json.dump(dict(step=4,road=[[round(float(v),2) for v in p] for p in R],buildings=bl,junctions=[list(a) for a in j],bank=bank(460708306,330),far=bank(44860616,620),bridge=br,piers=pr,palace=rnd(palace)),open(sys.argv[3],'w'),separators=(',',':'))
