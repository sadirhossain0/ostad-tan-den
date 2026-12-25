# A real gripping hand and forearm for the driver's view, from the same MakeHuman body.
# usage: build_hand.py <mh repo> <assets repo> <texture dir> <out dir>
import sys,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_people.py')).read();exec(src[:src.index('def fit(')])
v=body(dict(sex='male',age=.25,race={'african':.3,'asian':.45,'caucasian':.25}))
J=lambda n:v[np.unique(BF[BG=='joint-l-'+n].reshape(-1,2)[:,0])].mean(0)
u=lambda a:a/np.linalg.norm(a)
wr,el=J('hand'),J('elbow');k=[J(f'finger-{i}-1') for i in range(1,6)]
f=u(J('finger-3-1')-wr);a=k[1]-k[4];a=u(a-f*(a@f));n=np.cross(a,f)
if (J('finger-1-4')-wr)@n<0:n=-n
R=np.stack([a,f,n]);loc=lambda p:(p-wr)@R.T
P=loc(v);jn={(i,j):loc(J(f'finger-{i}-{j}')) for i in range(1,6) for j in range(1,5)};E_=loc(el)
def rot(ax,t):
    x,y,z=u(np.array(ax,float));c,s=np.cos(t),np.sin(t);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
TH=[((.15,1,0),float(os.environ.get('T1','34'))),((.75,.45,-.35),float(os.environ.get('T2','26'))),((.8,.4,-.35),float(os.environ.get('T3','34')))]
FL={2:(48,66,42),3:(54,68,44),4:(58,68,44),5:(62,66,42)};D2=np.pi/180
acc=np.zeros((len(v),4));T4=lambda M,o:np.vstack([np.hstack([M,(o-M@o)[:,None]]),[0,0,0,1]])
from scipy.optimize import least_squares
RB=.150 # bar radius, decimetres
def chain(i,Rs):
    M=np.eye(4);o=[jn[i,1]];Ms=[]
    for j in range(1,4):
        M=M@T4(Rs[j-1],jn[i,j]);Ms.append(M);o.append((M@np.append(jn[i,j+1],1))[:3])
    return Ms,np.array(o)
sg={i:1 if (rot([1,0,0],.5)@(jn[i,2]-jn[i,1])-(jn[i,2]-jn[i,1]))[2]>0 else -1 for i in range(2,6)}
fing=lambda i,t,sp=0:chain(i,[rot([0,0,1],sp)@rot([1,0,0],sg[i]*t[0]),rot([1,0,0],sg[i]*t[1]),rot([1,0,0],sg[i]*t[2])])
c=np.array([0,.78,.27]);ax=u(np.array([1,.16,.06]));axis=lambda q:(np.array([0,q[0],q[1]]),u(np.array([1,q[2],q[3]])))
def rd(p,c,ax):d=p-c;d=d-np.outer(d@ax,ax);return np.linalg.norm(d,axis=1)
TG={2:(.10,.088,.062),3:(.10,.088,.062),4:(.096,.084,.060),5:(.085,.074,.054)}
def res(q):
    c,ax=axis(q[:4]);r=[]
    for n_,i in enumerate(range(2,6)):
        t=q[4+n_*4:8+n_*4];p=fing(i,t,t[3])[1];m=np.vstack([p[1:],(p[1]+p[2])/2,(p[2]+p[3])/2,p[0]]);g=rd(m,c,ax)-RB
        r+=list((g[:3]-TG[i])*10)+[(g[3]-TG[i][0]*.95)*6,(g[4]-TG[i][1]*.95)*6,min(0,g[5]-.13)*8,t[3]*1.2,(t[0]-1.0)*.12,(t[1]-1.25)*.12,(t[2]-.75)*.25]
    return r+[(ax[1]-.16)*1.2,(ax[2]-.06)*1.2]
q0=[.78,.27,.16,.06]+[1.0,1.25,.75,0]*4;so=least_squares(res,q0);c,ax=axis(so.x[:4]);print('fingers cost',so.cost,'axis',ax,'deg',np.round(so.x[4:].reshape(4,4)*57.3))
pose={i:fing(i,so.x[4+(i-2)*4:7+(i-2)*4],so.x[7+(i-2)*4]) for i in range(2,6)}
from scipy.spatial.transform import Rotation as RV
seg=u(jn[1,3]-jn[1,2]);h1=u(np.array([.75,.45,-.35]));h1=u(h1-seg*(h1@seg))
if (rot(h1,.4)@(jn[1,4]-jn[1,3]))[2]<(jn[1,4]-jn[1,3])[2]:h1=-h1
thumb=lambda t:chain(1,[RV.from_rotvec(t[:3]).as_matrix(),rot(h1,t[3]),rot(h1,t[4])])
ix=pose[2][1]
def rt(t):
    p=thumb(t)[1];g=rd(np.vstack([p[1:],(p[2]+p[3])/2]),c,ax)-RB;x=(p-c)@ax;xi=(ix-c)@ax
    tip=ix[3]-c;tip=tip-ax*(tip@ax);tp=p[3]-c;tp=tp-ax*(tp@ax);cs=u(tip)@u(tp)
    return [(g[1]-.115)*8,(g[2]-.085)*10,(g[3]-.105)*8,min(0,g[0]-.15)*8,(x[3]-xi.max()-.13)*3.0,(cs-.35)*.5,*(np.array(t[:3])*.30),(t[3]-.35)*.25,(t[4]-.45)*.25]
bt=min((least_squares(rt,[*a_,.35,.45]) for a_ in np.random.default_rng(1).normal(0,.3,(12,3))),key=lambda r:r.cost);print('thumb',bt.cost,np.round(bt.x*57.3),np.round(rd(thumb(bt.x)[1],c,ax),3))
pose[1]=thumb(bt.x)
acc=np.zeros((len(v),4,4));tot=np.zeros(len(v));rad=[RB]
for i in range(1,6):
    for j in range(1,4):
        b_=f'finger{i}-{j}.L'
        if b_ in W:
            q=np.array(W[b_]);k_=q[:,0].astype(int);acc[k_]+=q[:,1][:,None,None]*pose[i][0][j-1];tot[k_]+=q[:,1]
mc=[f'metacarpal{i}.L' for i in range(1,5)]
rest=np.clip(1-tot,0,1);acc+=rest[:,None,None]*np.eye(4);Q=np.einsum('nij,nj->ni',acc,np.c_[P,np.ones(len(P))]);Q=Q[:,:3]/Q[:,3:]
c=c+ax*((ix[0]+pose[5][1][0])/2-c)@ax
B2=np.stack([ax,u(np.array([0,1,0])-ax*ax[1]),np.cross(ax,u(np.array([0,1,0])-ax*ax[1]))])
X=(Q-c)@B2.T;r_=np.hypot(X[:,1],X[:,2]);k_=(np.abs(X[:,0])<.75)&(r_<RB+.004)&(r_>.01);X[k_,1:]*=((RB+.004)/r_[k_])[:,None];wrist=(-c)@B2.T;elbow=(E_-c)@B2.T
fw=np.zeros(len(v))
for b,l in W.items():
    if b.startswith('lowerarm') and b.endswith('.L') or b=='upperarm02.L':
        q=np.array(l);fw[q[:,0].astype(int)]+=q[:,1]
arm=np.zeros(len(v))
for b,l in W.items():
    if b.endswith('.L') and b.startswith(('lowerarm','wrist','metacarpal','finger')):
        q=np.array(l);arm[q[:,0].astype(int)]+=q[:,1]
F=BF[BG=='body'];F=F[(arm[F[:,:,0]]>.5).all(1)]
# one round of smooth subdivision
im=lambda n:np.asarray(Image.open(TX+'/'+n).convert('RGB'),float)/255
tex=im('skin_young_asian_male.jpg')*.42+im('skin_middleage_african_male.jpg')*.58
key={};V=[];uv=[];wt=[];src=[]
def vid(p,t):
    if (p,t) not in key:key[p,t]=len(V);V.append(X[p]);uv.append(BT[t]);wt.append(fw[p]);src.append(p)
    return key[p,t]
T=[[vid(*q) for q in t] for t in F];geo={}
def sub(V,uv,wt,src,T):
    V=list(V);uv=list(uv);wt=list(wt);src=list(src);o=len(V);mid={};edge={};nb={}
    for t in T:
        for i in range(3):
            A,B,Cc=t[i],t[(i+1)%3],t[(i+2)%3];e=tuple(sorted((src[A],src[B])));edge.setdefault(e,[]).append(V[Cc]);nb.setdefault(src[A],{})[src[B]]=V[B];nb.setdefault(src[B],{})[src[A]]=V[A]
    ids={}
    def m(A,B):
        k=tuple(sorted((A,B)))
        if k not in mid:
            e=tuple(sorted((src[A],src[B])));op=edge[e];p=(V[A]+V[B])*.375+(sum(op)*.125 if len(op)==2 else (V[A]+V[B])*.125)
            mid[k]=len(V);V.append(p);uv.append((uv[A]+uv[B])/2);wt.append((wt[A]+wt[B])/2);src.append(ids.setdefault(e,100000*(1+len(src)//100000)+len(src)))
        return mid[k]
    N=[]
    for a_,b,c_ in T:
        x,y,z=m(a_,b),m(b,c_),m(c_,a_);N+=[[a_,x,z],[x,b,y],[z,y,c_],[x,y,z]]
    Vn=V[:]
    for i in range(o):
        q=list(nb[src[i]].values());k=len(q);be=.1875 if k==3 else 3/(8*k);Vn[i]=V[i]*(1-k*be)+be*sum(q) if k>2 else V[i]
    return Vn,uv,wt,src,N
for _ in range(1):V,uv,wt,src,T=sub(V,uv,wt,src,T)
V=np.array(V)*.1;uv=np.array(uv);T=np.array(T);H,Wd=tex.shape[:2]
px=np.c_[uv[:,0]*Wd,(1-uv[:,1])*H];lo=np.floor(px.min(0)-6).astype(int);hi=np.ceil(px.max(0)+6).astype(int);lo=np.clip(lo,0,None);print('crop',lo,hi)
cr=tex[lo[1]:hi[1],lo[0]:hi[0]];ci=Image.fromarray((np.clip(cr,0,1)*255).astype('uint8'));sc=1024/max(ci.size);ci=ci.resize((round(ci.size[0]*sc),round(ci.size[1]*sc)),Image.LANCZOS);ci.save(OUT+'/hand.webp',quality=90);print(ci.size,os.path.getsize(OUT+'/hand.webp'))
uu=(px-lo)/(hi-lo)
if np.linalg.det(R)*np.linalg.det(B2)<0:T=T[:,::-1]
no=np.zeros_like(V);fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
g=dict((s,i) for i,s in enumerate(dict.fromkeys(src)));gi=np.array([g[s] for s in src]);G=np.zeros((len(g),3))
for i in range(3):np.add.at(G,gi[T[:,i]],fn)
no=G[gi];no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9
rec=np.zeros(len(V),dtype=[('p','<i2',3),('n','i1',3),('t','<u2',2),('w','u1'),('_','u1',2)]);rec['p']=np.clip(V*60000,-32767,32767);rec['n']=no*127;rec['t']=np.clip(uu,0,1)*65535;rec['w']=np.clip(np.array(wt),0,1)*255
import struct
wm,em=wrist*.1,elbow*.1;head=struct.pack('<II8f',len(V),T.size,*wm,*em,(np.mean(rad))*.1,0)
open(OUT+'/hand.bin','wb').write(head+rec.tobytes()+T.astype('<u2').tobytes());print(len(V),len(T),'wrist',wm,'elbow',em,'span',np.ptp(V,0),os.path.getsize(OUT+'/hand.bin'))
