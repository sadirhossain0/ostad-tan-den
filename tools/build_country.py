"""Dhaka-Aricha Highway at Manikganj from OSM tiles t_*.osm: python3 build_country.py out.json"""
import sys,math,json,random,os,numpy as np;sys.path.insert(0,os.path.dirname(__file__))
from scan import N,W
from scipy.ndimage import gaussian_filter1d
LA,LO=23.8718,90.0045;KY=110750;KX=111320*math.cos(math.radians(LA));P=lambda i:((N[i][1]-LO)*KX,-(N[i][0]-LA)*KY)
p=[]
for i,r in(('1370577760',1),('1370577761',1),('1370577764',0),('1370577765',0),('1546936174',0),('1546936169',1),('1546936170',1),('1546936172',1),('1546936178',1),('274914974',1)):
    n=W[i][0][::-1] if r else W[i][0]
    for k in n:
        if k in N:
            q=P(k)
            if not p or q[0]<p[-1][0]-.5: p.append(q)
p=np.array(p);s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,min(s[-1],3400),4.);R=np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])];R=np.c_[gaussian_filter1d(R[:,0],8),gaussian_filter1d(R[:,1],8)]
S=np.arange(len(R))*4.;T=np.gradient(R,axis=0);T/=np.hypot(*T.T)[:,None];L=np.c_[T[:,1],-T[:,0]]
def sx(q):
    d=R-q;i=np.hypot(*d.T).argmin();return S[i]+float((q-R[i])@T[i]),float((q-R[i])@L[i]),i
random.seed(3);b=[];w=[];jn=[]
for i,(nd,t) in W.items():
    if any(k not in N for k in nd): continue
    q=np.array([P(k) for k in nd])
    if 'building' in t or t.get('natural')=='water' or t.get('landuse')=='pond':
        q=q[:-1]
        if len(q)<3: continue
        f=[sx(v) for v in q];sd=1 if sum(a[1] for a in f)>0 else -1;m=min(sd*a[1] for a in f);c=float(np.mean([a[0] for a in f]))
        if m>(170 if 'building' in t else 260) or c<-20 or c>S[-1]+20: continue
        lim=11 if 'building' in t else 12
        if m<lim:
            if m<lim-7: continue
            q=q+L[f[0][2]]*sd*(lim-m)
        ar=abs(sum(a[0]*e[1]-e[0]*a[1] for a,e in zip(q,np.roll(q,-1,0))))/2
        if ar<10: continue
        (b if 'building' in t else w).append(dict(s=round(c),d=round(max(m,lim),1),l=random.choice([1,1,1,2]) if ar<220 else random.choice([1,2,3]),p=[round(float(v),1) for v in q.ravel()]))
    elif t.get('highway') in('residential','tertiary','unclassified','track','path','service','living_street'):
        for e in(q[0],q[-1]):
            a,x,_=sx(e)
            if 20<a<S[-1] and abs(x)<9 and all(abs(a-j[0])>25 for j in jn): jn.append([round(a),1 if len(jn)%2 else -1])
print('len',S[-1],'houses',len(b),'near',sum(v['d']<40 for v in b),'ponds',len(w),'lanes',len(jn),np.histogram([v['s'] for v in b],bins=12)[0])
json.dump(dict(step=4,road=[[round(float(v),2) for v in q] for q in R],buildings=b,ponds=w,junctions=jn),open(sys.argv[1],'w'),separators=(',',':'))
