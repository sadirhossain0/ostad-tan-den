"""Marine Drive south of Cox's Bazar, past Himchhari (OpenStreetMap + Copernicus GLO-30): build_cox.py cox.json N21E092.tif out.json"""
import sys,json,math,numpy as np
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
from scipy.ndimage import gaussian_filter,gaussian_filter1d as g1,map_coordinates
ov,tif,out=sys.argv[1:];N=841;S0=1170.
E=json.load(open(ov))['elements'];LA,LO=21.36,92.03;KY=110750.;KX=111320*math.cos(math.radians(LA));loc=lambda a,o:((o-LO)*KX,-(a-LA)*KY)
W={e['id']:[loc(p['lat'],p['lon']) for p in e['geometry']] for e in E if e['type']=='way'}
p=W[530547316][-20:]+W[655508235][::-1][1:]+W[655508234][::-1][1:]+W[162212277][::-1][1:]
P=np.array(p);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(s)>.01];P,s=P[k],s[k]
S=np.arange(S0-200,S0+N*4+200,4.);R=np.c_[np.interp(S,s,P[:,0]),np.interp(S,s,P[:,1])];R=np.c_[g1(R[:,0],3),g1(R[:,1],3)];R=R[50:50+N+20]
s2=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];S=np.arange(N)*4.;x,z=np.interp(S,s2,R[:,0]),np.interp(S,s2,R[:,1]);cx,cz=(x.min()+x.max())/2,(z.min()+z.max())/2;x-=cx;z-=cz
hd=np.unwrap(np.arctan2(np.gradient(z),np.gradient(x)));kk=g1(np.gradient(hd,4.),2);print('n',N,'min R',1/abs(kk).max(),'heading',np.degrees(hd[::80]).round())
dx,dz=np.gradient(x),np.gradient(z);l=np.hypot(dx,dz);dx/=l;dz/=l   # left of travel = (dz,-dx)
def frame(q):
    q=np.asarray(q)-(cx,cz);i=int(np.argmin((x-q[0])**2+(z-q[1])**2));a,b=q[0]-x[i],q[1]-z[i];return i*4+a*dx[i]+b*dz[i],a*dz[i]-b*dx[i]
# how far the high-water line lies to the right of the road
segs=[(np.array(a)-(cx,cz),np.array(b)-(cx,cz)) for e in E if e.get('tags',{}).get('natural')=='coastline' for a,b in zip(W[e['id']],W[e['id']][1:])]
A=np.array([a for a,b in segs]);B=np.array([b for a,b in segs]);c=[]
for i in range(N):
    r=np.array([-dz[i],dx[i]]);d=B-A;den=r[0]*d[:,1]-r[1]*d[:,0];den[abs(den)<1e-9]=1e-9;w=A-(x[i],z[i]);t=(w[:,0]*d[:,1]-w[:,1]*d[:,0])/den;u=(w[:,0]*r[1]-w[:,1]*r[0])/den
    t=t[(u>=0)&(u<=1)&(t>0)];c.append(t.min() if len(t) else np.nan)
c=np.array(c);c[np.isnan(c)]=np.interp(np.flatnonzero(np.isnan(c)),np.flatnonzero(~np.isnan(c)),c[~np.isnan(c)]);c=np.minimum(c,150);c=np.array([(c+.45*4*abs(np.arange(N)-i)).min() for i in range(N)]);c=g1(c,7);print('coast',c[::40].round())
b=[];poly=[]
for e in E:
    if e['type']!='way' or 'building' not in e.get('tags',{}): continue
    q=np.array(W[e['id']][:-1]);m=q.mean(0);a,d=frame(m)
    if not(4<a<N*4-8) or abs(d)>150 or len(q)<4: continue
    e1=max((q[(i+1)%len(q)]-q[i] for i in range(len(q))),key=lambda v:np.hypot(*v));e1=e1/np.hypot(*e1);e2=np.array([-e1[1],e1[0]]);u,v=(q-m)@e1,(q-m)@e2;m=m+e1*(u.max()+u.min())/2+e2*(v.max()+v.min())/2;a,d=frame(m);i=int(a/4)
    poly.append(dict(s=round(float(a),1),p=[round(float(v),1) for g in q for v in g-(cx,cz)]))
    ang=math.atan2(e1[0]*dz[i]-e1[1]*dx[i],e1[0]*dx[i]+e1[1]*dz[i]);b.append([round(float(a),1),round(float(d),1),round(float(np.ptp(u)),1),round(float(np.ptp(v)),1),round(ang%math.pi,2)])
b.sort();print('buildings',len(b),b)
for e in E:
    t=e.get('tags',{});n=t.get('name:en') or t.get('name')
    if (n and e['type']=='node') or t.get('waterway') or t.get('bridge'):
        for q in ([loc(e['lat'],e['lon'])] if e['type']=='node' else W.get(e['id'],[])):
            a,d=frame(q)
            if 0<a<N*4-4 and abs(d)<(60 if e['type']!='node' else 300):print(n,t.get('waterway') or t.get('bridge') or t.get('tourism') or t.get('place'),round(a),round(d));break
n=3600;T=np.array(Image.open(tif),float)
def H(X,Z): return map_coordinates(T,[(22-(LA-np.asarray(Z)/KY))*n-.5,((LO+np.asarray(X)/KX)-92)*n-.5],order=1)
y=g1(H(x+cx,z+cz),12);print('road y',y[::60].round(1))
X0,X1,Z0,Z1=x.min()-700,x.max()+1300,z.min()-900,z.max()+900;nx,nz=int((X1-X0)/30)+1,int((Z1-Z0)/30)+1;gx,gz=np.meshgrid(X0+np.arange(nx)*30,Z0+np.arange(nz)*30);D=H(gx+cx,gz+cz)-3.5
print('dem',nx,nz,D.min(),D.max())
o=np.array([15,30,45,60,90,130,180,260,400,700])
for i in range(0,N,50):print(i*4,round(c[i]),np.rint(H(x[i]+cx+dz[i]*o,z[i]+cz-dx[i]*o)-3.5).astype(int))
json.dump(dict(step=4,road=[[round(float(a),2),round(float(q),2)] for a,q in zip(x,z)],coast=[round(float(v)) for v in c],buildings=poly,homes=b,ponds=[],junctions=[],dem=dict(cell=30,x0=round(float(X0),2),z0=round(float(Z0),2),nx=nx,nz=nz,h=[int(v) for v in np.rint(D).ravel()])),open(out,'w'),separators=(',',':'))
