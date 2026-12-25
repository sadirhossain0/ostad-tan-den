"""Boga Lake -> Darjeeling Para track (OpenStreetMap + Copernicus GLO-30): build_hill.py ruma.json N22.tif N21.tif out.json"""
import sys,json,math,numpy as np
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
from scipy.ndimage import gaussian_filter,gaussian_filter1d as g1,map_coordinates
ov,tn,ts,out=sys.argv[1:];EASE=.72;N=833
LA,LO=21.978,92.482;KY=110750.;KX=111320*math.cos(math.radians(LA));loc=lambda a,o:((o-LO)*KX,-(a-LA)*KY)
W={e['id']:[loc(p['lat'],p['lon']) for p in e['geometry']] for e in json.load(open(ov))['elements'] if e['type']=='way'}
p=W[163053182][-60:]+W[1044332389][1:]+W[1044332391][1:]+W[39814286][1:]
P=np.array(p);s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(s)>.01];P,s=P[k],s[k]
end=s[len(W[163053182][-60:])-1];s0=end-420;S=np.arange(s0-140,s0+N*4+500,4.);R=np.c_[np.interp(S,s,P[:,0]),np.interp(S,s,P[:,1])];R=np.c_[g1(R[:,0],3.4),g1(R[:,1],3.4)]
T=np.vstack([np.array(Image.open(tn),float),np.array(Image.open(ts),float)]);T=gaussian_filter(T[2400:4400,1200:2300],.9);n=3600
def H(x,z): return map_coordinates(T,[(23-(LA-np.asarray(z)/KY))*n-2400-.5,(LO+np.asarray(x)/KX-92)*n-1200-.5],order=1)
y=g1(H(R[:,0],R[:,1])*EASE,11);MAXG=.17
for _ in range(400):   # cut and fill until a loaded jeep can climb it
    g=np.gradient(y,4.);b=abs(g)>MAXG
    if not b.any(): break
    m=g1(b.astype(float),8)>.004;y=np.where(m,g1(y,9),y)
q=slice(35,35+N+30);x,z,y=R[q,0],R[q,1],y[q];cx,cz=(x.min()+x.max())/2,(z.min()+z.max())/2;x,z=x-cx,z-cz
s=np.r_[0,np.cumsum(np.hypot(np.diff(x),np.diff(z)))];S=np.arange(0,min(s[-1],(N-1)*4+.1),4.);x,z,y=[np.interp(S,s,v) for v in(x,z,y)]
hd=np.unwrap(np.arctan2(np.gradient(z),np.gradient(x)));print('n',len(S),'min R',1/abs(np.gradient(hd,4.)).max(),'climb',y[0],y.max(),y[-1]);y0=y.mean();yy=y-y0
C=np.array([(2*np.pi/l*np.cos(t),2*np.pi/l*np.sin(t)) for l in np.geomspace(300,5200,44) for t in np.linspace(0,np.pi,36,endpoint=False)]);ph=np.outer(x,C[:,0])+np.outer(z,C[:,1]);dp=np.outer(np.gradient(x,4.),C[:,0])+np.outer(np.gradient(z,4.),C[:,1])
WG=float(__import__('os').environ.get('WG',40));tgt=np.r_[yy,np.gradient(yy,4.)*WG]   # the climb itself counts as much as the height
def mat(sel): c,q=np.cos(ph[:,sel]),np.sin(ph[:,sel]);return np.vstack([np.c_[c,q,np.ones(len(x))],np.c_[-q*dp[:,sel],c*dp[:,sel],np.zeros(len(x))]*np.float64(WG)])
def fit(sel,lam=4):
    A=mat(sel);w=np.linalg.solve(A.T@A+lam*np.eye(A.shape[1]),A.T@tgt);return A@w,w
sel=[]
for i in range(8):
    best=None
    for j in range(len(C)):
        if j in sel: continue
        q,w=fit(sel+[j]);e=((tgt-q)**2).sum()
        if best is None or e<best[0]: best=(e,j)
    sel.append(best[1])
for it in range(3):    # swap waves while it helps
    for a in range(8):
        rest=sel[:a]+sel[a+1:];best=min(((((tgt-fit(rest+[j])[0])**2).sum(),j) for j in range(0,len(C)) if j not in rest));sel=rest+[best[1]]
f,w=fit(sel);f=f[:len(x)];r=yy-f
gr=np.gradient(f,4.);print('resid',r.std(),abs(r).max(),'grade',abs(gr).max(),'range',np.ptp(f));c0=w[-1];m=len(sel)
waves=[[round(float(C[j,0]),7),round(float(C[j,1]),7),round(float(np.hypot(w[i],w[m+i])),3),round(float(np.arctan2(w[i],w[m+i])),4)] for i,j in enumerate(sel)]
F=sum(A*np.sin(x*a+z*b+c) for a,b,A,c in waves);X0,X1,Z0,Z1=x.min()-1100,x.max()+1100,z.min()-1100,z.max()+1100;nx,nz=int((X1-X0)/30)+1,int((Z1-Z0)/30)+1;gx,gz=np.meshgrid(X0+np.arange(nx)*30,Z0+np.arange(nz)*30);D=H(gx+cx,gz+cz)*EASE-y0-c0
json.dump(dict(step=4,road=[[round(float(a),2),round(float(b),2)] for a,b in zip(x,z)],y=[round(float(v),1) for v in yy-c0],buildings=[],ponds=[],junctions=[],waves=waves,dem=dict(cell=30,x0=round(float(X0),2),z0=round(float(Z0),2),nx=nx,nz=nz,h=[int(v) for v in np.rint(D).ravel()]),eased=EASE),open(out,'w'),separators=(',',':'))
print('low',[(int(S[i]),round(F[i])) for i in range(10,len(F)-10) if F[i]==F[i-10:i+11].min()],'high',[(int(S[i]),round(F[i])) for i in range(10,len(F)-10) if F[i]==F[i-10:i+11].max()],'dem',nx,nz,D.min(),D.max());print('grade/160m',[round(float(v),2) for v in gr[::40]])
