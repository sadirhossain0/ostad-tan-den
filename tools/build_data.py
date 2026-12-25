"""Farmgate -> Shahbag street data from OpenStreetMap. Run in a folder of t_*.osm tiles: python3 build_data.py out.json"""
import sys,json,math,random,numpy as np
from scipy.ndimage import gaussian_filter1d
from scan import N,W
LA,LO=23.7482,90.3930;KY=110750;KX=111320*math.cos(math.radians(LA))
P=lambda i:((N[i][1]-LO)*KX,-(N[i][0]-LA)*KY)
def line(ids): 
    o=[]
    for i in ids: o+=[P(k) for k in W[i][0]]
    return np.array(o)
def res(p,d=2.):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];k=np.r_[True,np.diff(s)>.01];p,s=p[k],s[k];t=np.arange(0,s[-1],d);return np.c_[np.interp(t,s,p[:,0]),np.interp(t,s,p[:,1])]
A=res(line(['528310084','155271803','691209729']));B=res(line(['235293033','528310083'])[::1])
mid=np.array([(a+B[np.hypot(*(B-a).T).argmin()])/2 for a in A]); mid=res(mid,4.)
mid=np.c_[gaussian_filter1d(mid[:,0],9),gaussian_filter1d(mid[:,1],9)];R=res(mid,4.)
s=np.arange(len(R))*4.; T=np.gradient(R,axis=0);T/=np.hypot(*T.T)[:,None]; NL=np.c_[T[:,1],-T[:,0]]   # left of travel
print('length',s[-1],'start',R[0],'end',R[-1],'max turn deg/4m',np.degrees(np.abs(np.diff(np.unwrap(np.arctan2(T[:,1],T[:,0]))))).max())
def sx(p):
    d=R-p;i=np.hypot(*d.T).argmin();return s[i]+float((p-R[i])@T[i]),float((p-R[i])@NL[i]),i
random.seed(4);bl=[];FRONT=16.2;drop=0
for i,(nd,t) in W.items():
    if 'building' not in t or any(k not in N for k in nd): continue
    q=np.array([P(k) for k in nd[:-1]]); 
    if len(q)<3 or np.hypot(*(R-q.mean(0)).T).min()>130: continue
    f=[sx(p) for p in q];xs=[a[1] for a in f];side=1 if sum(xs)>0 else -1
    m=min(side*v for v in xs)
    if not(-2<=min(a[0] for a in f)): pass
    if m<FRONT:
        if FRONT-m>9: drop+=1;continue
        j=f[int(np.argmin([side*v for v in xs]))][2]; q=q+NL[j]*side*(FRONT-m); m=FRONT
    if m>85: continue
    area=abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,np.roll(q,-1,0))))/2
    if area<14: continue
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,np.roll(q,-1,0)))<0: q=q[::-1]
    try: lv=int(float(t.get('building:levels','0')))
    except: lv=0
    if not lv: lv=random.choice([4,5,6,6,7,8,9,12] if area>160 and m<40 else [2,3,4,5,6]) if area>60 else random.choice([1,2,3])
    bl.append(dict(l=min(lv,22),d=round(m,1),s=round(float(np.mean([a[0] for a in f]))),p=[round(float(v),1) for v in q.ravel()]))
cov={1:np.zeros(len(s),bool),-1:np.zeros(len(s),bool)}
for b in bl:
    if b['d']<34:
        q=np.array(b['p']).reshape(-1,2);f=[sx(p) for p in q];sd=1 if f[0][1]>0 else -1;a,c=min(v[0] for v in f),max(v[0] for v in f);cov[sd][(s>=a-1)&(s<=c+1)]=1
jn=[]
for i,(nd,t) in W.items():
    if t.get('highway') in('residential','tertiary','secondary','primary','unclassified','service','living_street') and i not in('343245804',):
        for e in(nd[0],nd[-1]):
            if e in N:
                a,x,_=sx(np.array(P(e)))
                if 0<a<s[-1] and abs(x)<15: jn.append((round(a),1 if x>0 else -1,t['highway'],t.get('name:en','')))
J=[]
for a in sorted(set(jn)):
    if not J or all(abs(a[0]-b[0])>22 or a[1]!=b[1] for b in J): J.append(a)
print('buildings',len(bl),'dropped',drop,'front coverage L/R',cov[1].mean().round(2),cov[-1].mean().round(2));print('junctions',[(a[0],a[1],a[3]) for a in J])
for sd in(1,-1): print(sd,''.join('#' if v else '.' for v in cov[sd][::4]))
json.dump(dict(step=4,road=[[round(float(v),2) for v in p] for p in R],buildings=bl,junctions=[[a[0],a[1]] for a in J]),open(sys.argv[1],'w'),separators=(',',':'))
