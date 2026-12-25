# People for the game, from the public-domain MakeHuman body, shape targets, clothes, hair and skins.
# usage: build_people.py <mh repo> <assets repo> <texture dir> <out dir>
import sys,json,os,re
import numpy as np
from PIL import Image,ImageFilter
from scipy.spatial import cKDTree
MH,AS,TX,OUT=sys.argv[1:5];os.makedirs(OUT,exist_ok=True);ONLY=sys.argv[5:]
D=MH+'/makehuman/data/'
def obj(p):
    v=[];t=[];f=[];g=[];cur=''
    for l in open(p,errors='ignore'):
        a=l.split()
        if not a:continue
        if a[0]=='v':v.append([float(x) for x in a[1:4]])
        elif a[0]=='vt':t.append([float(x) for x in a[1:3]])
        elif a[0]=='g':cur=a[1] if len(a)>1 else ''
        elif a[0]=='f':
            c=[(q.split('/')+['0'])[:2] for q in a[1:]];c=[(int(i)-1,int(j or 0)-1) for i,j in c]
            for k in range(1,len(c)-1):f.append((c[0],c[k],c[k+1]));g.append(cur)
    return np.array(v),np.array(t or [[0,0]]),np.array(f,int),np.array(g)
BV,BT,BF,BG=obj(D+'3dobjs/base.obj')
_c={}
def target(n):
    if n not in _c:
        i=[];d=[]
        for l in open(D+'targets/'+n+'.target'):
            a=l.split()
            if len(a)==4 and a[0][0]!='#':i.append(int(a[0]));d.append([float(x) for x in a[1:]])
        _c[n]=(np.array(i,int),np.array(d,float).reshape(-1,3))
    return _c[n]
W=json.load(open(D+'rigs/default_weights.mhw'))['weights'];SK=json.load(open(D+'rigs/default.mhskel'))
# bones as the game knows them: 0 trunk 1,2 thighs 3,4 upper arms 5,6 shins 7,8 forearms 9 cloth 10 head
def bone(n):
    s=0 if n.endswith('.L') else 1;b=n.split('.')[0]
    if b.startswith('upperleg'):return 1+s
    if b.startswith(('lowerleg','foot','toe')):return 5+s
    if b.startswith(('upperarm','shoulder')):return 3+s
    if b.startswith(('lowerarm','wrist','metacarpal','finger')):return 7+s
    if b in('root','clavicle','breast','neck01') or b.startswith(('spine','pelvis','clavicle','breast')):return 0
    return 10
BW=np.zeros((len(BV),11))
for n,l in W.items():
    a=np.array(l);BW[a[:,0].astype(int),bone(n)]+=a[:,1]
BW[BW.sum(1)==0,0]=1;BW/=BW.sum(1,keepdims=True)
def body(o):
    v=BV.copy();add=lambda n,w:np.add.at(v,target(n)[0],target(n)[1]*w)
    g,age=o['sex'],o.get('age',0)
    for e,w in o.get('race',{'caucasian':.6,'african':.18,'asian':.22}).items():
        add(f'macrodetails/{e}-{g}-young',w*(1-age));age and add(f'macrodetails/{e}-{g}-old',w*age)
    fat=o.get('fat',0);W_=[('averageweight',1-abs(fat)),('maxweight' if fat>0 else 'minweight',abs(fat))]
    for a,aw in(('young',1-age),('old',age)):
        for wn,ww in W_:
            for mn,mw in(('averagemuscle',.55),('minmuscle',.45)):
                if aw*ww*mw>0:add(f'macrodetails/universal-{g}-{a}-{mn}-{wn}',aw*ww*mw)
    for n,w in o.get('shape',{}).items():add(n,w)
    return v
def fit(p,v):
    ref=[];sc=[1,1,1];dele=[];mode=0;path=None
    for l in open(p,errors='ignore'):
        a=l.split()
        if not a or a[0]=='#':continue
        if a[0] in('x_scale','y_scale','z_scale'):sc['xyz'.index(a[0][0])]=(int(a[1]),int(a[2]),float(a[3]));continue
        if a[0]=='obj_file':path=os.path.join(os.path.dirname(p),a[1]);continue
        if a[0]=='verts':mode=1;continue
        if a[0]=='delete_verts':mode=2;continue
        if mode==1:
            if re.match(r'^-?\d+$',a[0]) and len(a) in(1,9):ref.append(([int(a[0])]*3+[1,0,0,0,0,0]) if len(a)==1 else [int(x) for x in a[:3]]+[float(x) for x in a[3:]])
            else:pass
        elif mode==2:
            q=l.replace('-',' - ').split();i=0
            while i<len(q):
                if q[i]=='-':dele.extend(range(int(q[i-1])+1,int(q[i+1])+1));i+=2
                else:
                    if not q[i].isdigit():mode=0;break
                    dele.append(int(q[i]));i+=1
    r=np.array(ref);I=r[:,:3].astype(int);w=r[:,3:6];o=r[:,6:9]
    s=np.array([abs(v[a[0]][k]-v[a[1]][k])/a[2] if isinstance(a,tuple) else 1 for k,a in enumerate(sc)])
    V=(v[I]*w[...,None]).sum(1)+o*s;B=(BW[I]*w[...,None]).sum(1);B=np.maximum(B,0);B/=B.sum(1,keepdims=True)
    _,T,F,_=obj(path);return V,T,F,B,dele
def rot(ax,a):
    x,y,z=ax/np.linalg.norm(ax);c,s=np.cos(a),np.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=np.cross(a,b);return rot(c,np.arctan2(np.linalg.norm(c),a@b)) if np.linalg.norm(c)>1e-6 else np.eye(3)
def joints(v):
    j=lambda n:v[SK['joints'][n]].mean(0);o={}
    for s,k in(('L',0),('R',1)):o['hip',k]=j('upperleg01.%s____head'%s);o['knee',k]=j('lowerleg01.%s____head'%s);o['ank',k]=j('foot.%s____head'%s);o['sho',k]=j('upperarm01.%s____head'%s);o['elb',k]=j('lowerarm01.%s____head'%s);o['wri',k]=j('wrist.%s____head'%s)
    o['neck']=j('neck02____head');o['head']=j('head____head');o['eye']=(j('eye.L____head')+j('eye.R____head'))/2;o['eyeL']=j('eye.L____head');return o
def poser(J):  # arms hang, elbows a little bent, feet under the hips
    M={}
    for k,s in((0,1),(1,-1)):
        R=between(J['elb',k]-J['sho',k],np.array([s*.19,-1,-.05]));e=J['sho',k]+R@(J['elb',k]-J['sho',k]);R2=between(R@(J['wri',k]-J['elb',k]),np.array([s*.04,-1,.17]))@R
        M[3+k]=(R,J['sho',k],J['sho',k]);M[7+k]=(R2,J['elb',k],e)
        L=between(J['ank',k]-J['hip',k],np.array([s*.018,-1,-.02]));M[1+k]=(L,J['hip',k],J['hip',k]);M[5+k]=M[1+k]
    def f(v,b):
        o=np.zeros_like(v)
        for i in range(11):
            w=b[:,i:i+1]
            if i in M:R,p,q=M[i];o+=w*((v-p)@R.T+q)
            else:o+=w*v
        return o
    return f,M
A=1024
def crop(im,box,size):W_,H=im.size;return im.crop((int(box[0]*W_),int(box[1]*H),int(box[2]*W_),int(box[3]*H))).resize(size,Image.LANCZOS)
REG={'head':((.62,.155,1,.67),(0,0,512,690)),'hand':((0,.80,.72,1),(0,692,512,150)),'body':((0,0,.66,.80),(0,844,512,180)),'suit':((0,0,1,1),(512,0,512,512)),'hair':((0,0,1,1),(512,514,512,396)),'eye':((0,0,1,1),(514,912,108,110)),'shoe':((0,0,1,1),(626,912,110,110)),'flat':((0,0,1,1),(742,914,40,40))}
def uvmap(uv,reg):  # obj uv, origin bottom left -> atlas uv, origin top left
    (x0,y0,x1,y1),(X,Y,w,h)=REG[reg];x=np.clip((uv[:,0]-x0)/(x1-x0),0.002,.998);y=np.clip(((1-uv[:,1])-y0)/(y1-y0),.002,.998);return np.stack([(X+x*w)/A,(Y+y*h)/A],1)
def normals(P,F):
    k=np.unique(np.round(P,3),axis=0,return_inverse=True)[1].ravel();n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros((k.max()+1,3))
    for i in range(3):np.add.at(N,k[F[:,i]],n)
    N=N[k];return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
class Mesh:
    def __init__(s):s.parts=[]
    def add(s,P,F,B,uv,tag,col=(1,1,1),q=1.,N=None,name=''):
        P=np.asarray(P,float);F=np.asarray(F,int);col=np.broadcast_to(np.asarray(col,float),(len(P),3));tag=np.broadcast_to(np.asarray(tag),(len(P),))
        s.parts.append(dict(P=P,F=F,B=B,uv=uv,tag=tag,col=col,N=normals(P,F) if N is None else N,q=q,name=name))
def split(P,T,F,B):  # one vertex per position/uv pair
    k,i=np.unique(F.reshape(-1,2),axis=0,return_inverse=True);return P[k[:,0]],T[np.maximum(k[:,1],0)],i.reshape(-1,3),B[k[:,0]],k[:,0]
def onebone(n,b):o=np.zeros((n,11));o[:,b]=1;return o
def grid(P,close=True):
    r,c,_=P.shape;F=[]
    for i in range(r-1):
        for j in range(c if close else c-1):
            a=i*c+j;b=i*c+(j+1)%c;d=a+c;e=b+c;F+=[(a,b,d),(b,e,d)]
    return P.reshape(-1,3),np.array(F)
flatuv=lambda n:np.tile([[762/A,934/A]],(n,1))
def human(name,o):
    v=body(o);J=joints(v);pose,M=poser(J);m=Mesh();S=o['h']/(v[BG_body][:,1].max()-v[BG_body][:,1].min())
    fl=v[BG_body][:,1].min();fin=lambda P:(P-[0,fl,0])*S
    hide=set();cl=[]
    for p in o['wear']:
        V,T,F,B,d=fit(f'{AS}/base/clothes/{p}/{p}.mhclo',v);hide|=set(d);cl.append((p,V,T,F,B))
    pv=pose(v,BW)
    # ---- skin
    keep=BG=='body';F=BF[keep];vis=~np.isin(F[...,0],list(hide)).all(1);
    if o.get('cover'):vis&=~(BW[F[...,0]][...,[1,2]].sum((1,2))>.5)
    F=F[vis];P,T,F2,B,src=split(pv,BT,F,BW);hd=B[:,10]>.5
    x,y=T[:,0],1-T[:,1];reg=np.where((x>.62)&(y>.155)&(y<.67),0,np.where(y>.80,1,2));uv=np.zeros((len(P),2))
    for i,n in enumerate(['head','hand','body']):uv[reg==i]=uvmap(T[reg==i],n)
    # faces that straddle regions would smear: assign by majority
    Pn=normals(pv,BF[keep][...,0])
    fr=np.median(reg[F2],axis=1).astype(int)
    for part,sel,q in(('face',hd[F2].any(1),o.get('qf',1)),('skin',~hd[F2].any(1),.4)):
        G=F2[sel];rg=fr[sel]
        for i,n in enumerate(['head','hand','body']):
            g=G[rg==i]
            if not len(g):continue
            u,inv=np.unique(g,return_inverse=True);m.add(fin(P[u]),inv.reshape(-1,3),B[u],uvmap(T[u],n),3,q=q if n=='head' else .35,N=Pn[src[u]],name=part+n)
    Jp={k:fin(x) for k,x in J.items()};E=Jp['eye'];
    # ---- eyes
    V,T,F,B,_=fit(D+'eyes/low-poly/low-poly.mhclo',v);P,T,F,B,_=split(V,T,F,B);m.add(fin(P),F,onebone(len(P),10),uvmap(T,'eye'),0,q=1,name='eye')
    # ---- clothes
    hullsrc=[fin(pv[BG_body])];hw=[BW[BG_body]]
    for p,V,T,F,B in cl:
        Q=pose(V,B);P,T,F,B2,s=split(Q,T,F,B);fp=fin(P);sh=p.startswith('shoes')
        if sh:tag=0;c=o.get('shoe',(.09,.07,.06));reg='shoe'
        else:
            waist=Jp['hip',0][1]+o.get('waist',.075);low=(B2[:,[1,2,5,6]].sum(1)>.45)|(fp[:,1]<waist);
            # trousers and shirt are separate pieces of cloth: decide per connected piece
            par=np.arange(len(Q))
            def fd(a):
                while par[a]!=a:par[a]=par[par[a]];a=par[a]
                return a
            for a,b,c_ in F_pos(F,s):
                ra,rb,rc=fd(a),fd(b),fd(c_);par[rb]=ra;par[fd(rc)]=ra
            root=np.array([fd(a) for a in s]);tag=np.ones(len(P),int);
            for r in np.unique(root):
                z=root==r
                if low[z].mean()>.62:tag[z]=2
            c=(1,1,1);reg='suit'
        if o.get('notrouser') and not sh:
            f=~(tag[F]==2).all(1);F=F[f]
            f=~(B2[F][...,[5,6]].sum((1,2))>1.2);F=F[f]
        u,inv=np.unique(F,return_inverse=True);n0=normals(fin(Q),F_pos_all(cl,p))
        m.add(fp[u],inv.reshape(-1,3),B2[u],uvmap(T[u],reg),tag if np.isscalar(tag) else tag[u],c,q=.5 if not sh else .3,N=n0[s[u]],name=p);hullsrc.append(fin(Q));hw.append(B)
    H=np.concatenate(hullsrc);HB=np.concatenate(hw);tr=HB[:,[3,4,7,8,10]].sum(1)<.25;H=H[tr]
    HT=cKDTree(H);HN=None
    def radii(y,N=48,band=.03,legs=True):
        q=H[np.abs(H[:,1]-y)<band];c=np.array([0,q[:,2].mean() if len(q) else 0]);r=np.zeros(N)
        if not len(q):return c,r+.1
        for i in range(N):
            a=i/N*2*np.pi;d=np.array([np.sin(a),np.cos(a)]);r[i]=((q[:,[0,2]]-c)@d).max()   # support function: a taut convex cloth
        return c,r
    def hull(y0,y1,n,off,flare,tag,bone_=9,pleat=0,npl=9,col=(.55,.55,.55),ph=0,q=.45,front=None,N=48):
        # support function -> points on the convex outline
        R=[];th=np.arange(N)/N*2*np.pi;prev=None
        for i in range(n+1):
            t=i/n;y=y0+(y1-y0)*t;c,r=radii(y,N);r=r+off;
            if prev is not None:r=np.maximum(r,prev*(1.0 if flare>=0 else .985))
            prev=r;r=r+flare*t;dr=(np.roll(r,-1)-np.roll(r,1))/(2*2*np.pi/N)
            px=r*np.sin(th)+dr*np.cos(th);pz=r*np.cos(th)-dr*np.sin(th);k=1+pleat*t*np.sin(th*npl+ph+.6*np.sin(th*3))+pleat*.6*t*np.sin(th*(npl*2+3)+1)
            R.append(np.stack([px*k,np.full(N,y+.006*np.sin(th*5+ph)*t),c[1]+pz*k],1))
        P,F=grid(np.array(R)[:, ::1]);P,F=P,F[:,[0,2,1]];nn=normals(P,F)
        if ((nn*(P-[0,0,0]))[:,[0,2]].sum(1).mean())<0:F=F[:,[0,2,1]]
        t=np.repeat(np.arange(n+1)/n,N);B=np.zeros((len(P),11));w=np.clip((Jp['hip',0][1]+.06-P[:,1])/.12,0,1) if bone_==9 else np.ones(len(P));B[:,bone_]=w;B[:,0]+=1-w
        m.add(P,F,B,flatuv(len(P)),tag,col,q=q,name='hull');hullsrc.append(P);hw.append(onebone(len(P),0))
    def ribbon(guide,widths,off,tag,bones=None,col=(.58,.58,.58),nseg=26,nw=7,q=.6,snap=1.,ripple=.004):
        g=np.array(guide,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(g,axis=0),axis=1))];t=np.linspace(0,d[-1],nseg);c=np.stack([np.interp(t,d,g[:,k]) for k in range(3)],1)
        for _ in range(2):c[1:-1]=(c[:-2]+2*c[1:-1]+c[2:])/4
        w=np.interp(t,d,widths);tan=np.gradient(c,axis=0);rows=[]
        A_=np.concatenate(hullsrc);AB=np.concatenate(hw);tr2=AB[:,[7,8,10]].sum(1)<.3;A2=A_[tr2];kt=cKDTree(A2)
        for i in range(nseg):
            _,ix=kt.query(c[i],k=10);ctr=np.array([0,c[i][1],A2[np.abs(A2[:,1]-c[i][1])<.05][:,2].mean() if (np.abs(A2[:,1]-c[i][1])<.05).any() else 0]);out=c[i]-ctr;out[1]*=.6;out=out/np.linalg.norm(out);side=np.cross(tan[i],out);side/=np.linalg.norm(side)+1e-9;row=[]
            for j in range(nw):
                u=j/(nw-1)*2-1;p=c[i]+side*u*w[i]/2;dd,ix=kt.query(p,k=14);b=A2[ix].mean(0);o2=b-np.array([0,b[1]-.02,ctr[2]]);o2/=np.linalg.norm(o2);h=((p-b)@o2);s=np.clip(snap if np.isscalar(snap) else np.interp(t[i],d,snap),0,1)
                p=p+o2*((off-h)*s if s>0 else 0)+o2*ripple*np.sin(j*2.1+i*.25);row.append(p)
            rows.append(row)
        R_=np.array(rows)
        for _ in range(3):R_[1:-1]=(R_[:-2]+2*R_[1:-1]+R_[2:])/4;R_[:,1:-1]=(R_[:,:-2]+2*R_[:,1:-1]+R_[:,2:])/4
        for i in range(nseg):  # never under the cloth below it
            _,ix=kt.query(R_[i],k=5);b=A2[ix];o2=R_[i]-np.array([0,c[i][1]-.02,.02]);o2/=np.linalg.norm(o2,axis=1,keepdims=True);h=((R_[i][:,None]-b)*o2[:,None]).sum(2).min(1);R_[i]+=o2*np.clip(off*.8-h,0,.03)[:,None]
        P,F=grid(R_,False);R2=normals(P,F);cc=P-[0,P[:,1].mean(),0]
        if (R2*cc)[:,[0,2]].sum()<0:F=F[:,[0,2,1]]
        P2=P;B=np.zeros((len(P2),11));B[:,0]=1;m.add(P2,F,B,flatuv(len(P2)),tag,col,q=q,name='ribbon')
    def lathe(rings,tag,col,b=10,q=.5,N=20,cap=True):
        R=[]
        for(y,rx,rz,cx,cz)in rings:
            a=np.arange(N)/N*2*np.pi;R.append(np.stack([cx+rx*np.sin(a),np.full(N,y),cz+rz*np.cos(a)],1))
        P,F=grid(np.array(R));n=normals(P,F)
        if (n*(P-P.mean(0)))[:,[0,2]].sum()<0:F=F[:,[0,2,1]]
        if cap:
            k=len(P);top=np.array([[rings[-1][3],rings[-1][0]+.002,rings[-1][4]]]);P=np.r_[P,top];l=(len(rings)-1)*N;F=np.r_[F,[(l+i,l+(i+1)%N,k) for i in range(N)]]
        m.add(P,F,onebone(len(P),b),flatuv(len(P)),tag,col,q=q,name='lathe')
    head=fin(pv[BG_body])[BW[BG_body][:,10]>.6];top=head[:,1].max();sk=head[head[:,1]>E[1]+.045];hx=np.abs(sk[:,0]).max();zc=(sk[:,2].max()+sk[:,2].min())/2;hz=(sk[:,2].max()-sk[:,2].min())/2
    # ---- hair
    if o.get('hair'):
        V,T,F,B,_=fit(f"{AS}/base/hair/{o['hair']}/{o['hair']}.mhclo",v);P,T,F,B,_=split(V,T,F,B);P=pose(P,onebone(len(P),10));F=F[(fin(P)[F][...,1].mean(1)<E[1]+o.get('cut',9))];m.add(fin(P),F,onebone(len(P),10),uvmap(T,'hair'),4,q=o.get('qh',.55),name='hair')
    def shell(sel,off,tag,col,down=0,b=None,q=.6,smooth=0):
        f=BF[BG=='body'][...,0];ok=sel[f].all(1);f=f[ok];u,i=np.unique(f,return_inverse=True);f=i.reshape(-1,3);p=fin(pv[u]);n=normals(fin(pv),BF[BG=='body'][...,0])[u];ed=np.zeros(len(u),int);
        from collections import Counter
        c=Counter()
        for t in f:
            for a,b_ in((0,1),(1,2),(2,0)):c[tuple(sorted((t[a],t[b_])))]+=1
        bd=np.zeros(len(u),bool)
        for(a,b_),k in c.items():
            if k==1:bd[a]=bd[b_]=1
        nb=[[] for _ in u]
        for t in f:
            for a in range(3):nb[t[a]]+=[t[(a+1)%3],t[(a+2)%3]]
        of=np.broadcast_to(off(p) if callable(off) else off,(len(p),)).copy();
        if down is not 0:of=np.where(bd,.0015,of)
        r=p+n*of[:,None]
        if down is not 0:r[:,1]-=np.where(bd,0,down(p));r[:,2]+=np.where(bd,0,down(p)*.25)
        for _ in range(smooth):r=np.array([(r[k]+np.mean(r[x],0))/2 if x else r[k] for k,x in enumerate(nb)])
        B=BW[u] if b is None else onebone(len(u),b);m.add(r,f,B,flatuv(len(u)),tag,col,q=q,name='shell')
    FP=fin(pv);hb=(BW[:,10]>.35)&BG_mask;mo=Jp.get('mouth')
    ref=dict(E=E,top=top,FP=FP,hb=hb,hx=hx,hz=hz,zc=zc,J=Jp,Hd=head);
    for g in o.get('make',[]):g(dict(hull=hull,ribbon=ribbon,lathe=lathe,shell=shell,m=m,**ref))
    # ---- atlas
    skin=lambda n:np.asarray(Image.open(TX+'/skin_'+n+'.jpg').convert('RGB'),float)/255
    a,b=skin(o['skin'][0]),skin(o['skin'][1]);
    dt=lambda s:s/np.maximum(s[330:1300,1700:1950].mean((0,1)),.02)
    S1=dt(a);S2=dt(b);mix=S1**1.15*.72+np.clip(S2,.25,2.2)*.28;sk_=np.clip(mix*np.array(o.get('tone',(.62,.40,.27))),0,1)
    im=Image.fromarray((sk_*255).astype('uint8'));at=Image.new('RGBA',(A,A),(255,255,255,255))
    for n in('head','hand','body'):bx,(X,Y,w,h)=REG[n];at.paste(crop(im,bx,(w,h)),(X,Y))
    paintface(at,m,o,E,Jp)
    c=o['wear'][0];nm=Image.open(f'{TX}/outfit_{c}_normal.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS);n=np.asarray(nm,float)/127.5-1;sh=np.clip(.86+n[...,0]*.42-n[...,1]*.5,.35,1.25)
    dy=np.asarray(Image.open(f'{TX}/outfit_{c}_dye.jpg').convert('L').resize((1024,1024),Image.LANCZOS),float)/255
    pants=np.zeros((1024,1024))+1
    if o.get('denim'):  # keep the worn look of the trousers only
        ys,ye,xs,xe=o['denim'];pants[int(ys*1024):int(ye*1024),int(xs*1024):int(xe*1024)]=.62+.45*dy[int(ys*1024):int(ye*1024),int(xs*1024):int(xe*1024)]
    s=np.clip(sh*pants*.86,0,1);at.paste(Image.fromarray((s*255).astype('uint8')).convert('RGB').resize((512,512),Image.LANCZOS),(512,0))
    if o.get('hair'):
        hi=Image.open(f"{TX}/hair_{o['hair']}_dye.png").convert('RGBA');al=np.asarray(hi)
        if al[...,3].min()==255:hi=Image.open(f"{TX}/hair_{o['hair']}.png").convert('RGBA')
        g=np.asarray(hi.resize((512,396),Image.LANCZOS)).copy();l=g[...,:3].mean(2)/255;l=np.clip(.25+l*.85,0,1);g[...,:3]=(l[...,None]*255);A_=np.array(at);A_[514:910,512:1024]=g;at=Image.fromarray(A_)
    ey=Image.open(f'{TX}/eyes_darkbrown.png').convert('RGB').resize((108,110),Image.LANCZOS);ey=Image.fromarray((np.asarray(ey)*np.array([.86,.82,.78])).astype('uint8'));at.paste(ey,(514,912))
    if len(o['wear'])>1:at.paste(Image.open(f"{TX}/outfit_{o['wear'][1]}.jpg").convert('L').convert('RGB').resize((110,110),Image.LANCZOS).point(lambda x:min(255,90+x)),(626,912))
    at.save(f'{OUT}/{name}.webp',quality=80,method=6)
    # ---- raw parts for the simplifier
    J2={'hip':Jp['hip',0],'knee':Jp['knee',0],'sho':Jp['sho',0],'neck':Jp['neck'],'eye':E,'top':[0,top,zc],'skull':[hx,hz,zc]}
    j=M[1];J2['knee']=fin((J['knee',0]-j[1])@j[0].T+j[2]);r=M[7];J2['elb']=fin(r[2]);J2['wri']=fin((J['wri',0]-r[1])@r[0].T+r[2])
    parts=[]
    for p in m.parts:parts.append(dict(P=p['P'].round(5).ravel().tolist(),F=p['F'].ravel().tolist(),B=p['B'].round(4).ravel().tolist(),uv=p['uv'].round(5).ravel().tolist(),tag=p['tag'].tolist(),col=p['col'].round(3).ravel().tolist(),N=p['N'].round(4).ravel().tolist(),q=p['q'],name=p['name']))
    json.dump(dict(name=name,joints={k:np.asarray(x).round(4).tolist() for k,x in J2.items()},parts=parts),open(f'{OUT}/{name}.raw.json','w'));print(name,sum(len(p['F']) for p in m.parts),{k:np.asarray(x).round(3).tolist() for k,x in J2.items()})
def F_pos(F,s):return s[F]
def F_pos_all(cl,p):
    for q,V,T,F,B in cl:
        if q==p:return F[...,0]
BG_mask=np.zeros(len(BV),bool);BG_mask[np.unique(BF[BG=='body'][...,0])]=1;BG_body=np.where(BG_mask)[0]
def paintface(at,m,o,E,J):
    # 3D position of every texel of the face, then brows, stubble and lips by where they are on the head
    X,Y,w,h=REG['head'][1];pos=np.full((h,w,3),np.nan)
    for p in m.parts:
        if p['name']!='facehead':continue
        uv=p['uv']*A-[X,Y]
        for f in p['F']:
            a,b,c=uv[f];x0,x1=int(max(0,min(a[0],b[0],c[0]))),int(min(w-1,max(a[0],b[0],c[0])+1));y0,y1=int(max(0,min(a[1],b[1],c[1]))),int(min(h-1,max(a[1],b[1],c[1])+1))
            if x1-x0>90 or y1-y0>90:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(d)<1e-9:continue
            u=((gx-a[0])*(c[1]-a[1])-(c[0]-a[0])*(gy-a[1]))/d;t=((b[0]-a[0])*(gy-a[1])-(gx-a[0])*(b[1]-a[1]))/d;k=(u>=-.02)&(t>=-.02)&(u+t<=1.02);P=p['P'][f];q=P[0]+u[...,None]*(P[1]-P[0])+t[...,None]*(P[2]-P[0]);s=pos[y0:y1+1,x0:x1+1];s[k]=q[k]
    im=np.asarray(at.crop((X,Y,X+w,Y+h)).convert('RGB'),float)/255;p=np.nan_to_num(pos,nan=9.);x=p[...,0];y=p[...,1]-E[1];z=p[...,2]-E[2];rg=np.random.default_rng(3);nz=rg.random((h,w));nz=np.asarray(Image.fromarray((nz*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)),float)/255;nz=np.clip((nz-.5)*3+.5,0,1)
    S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));fr=S(-.05,-.01,z);dark=np.array([.05,.035,.03]);ax=np.abs(x);fem=o['sex']=='female'
    by=.0225+.0035*np.sin(np.clip((ax-.012)/.042,0,1)*2.6)-.05*np.clip(ax-.046,0,1);th=(.0034 if fem else .0050)*np.clip(1.25-(ax-.012)/.055,.25,1.1);br=(1-S(th*.55,th*1.25,np.abs(y-by)))*S(.009,.014,ax)*(1-S(.050,.057,ax))*fr*(.62+.5*nz)
    im=im*(1-np.clip(br*.93,0,1)[...,None])+dark*np.clip(br*.93,0,1)[...,None]
    li=o.get('mouthy',-.069)
    if not fem:
        st=o.get('stubble',.35);jaw=S(-.040,-.052,y)*(1-S(.010,.0,np.maximum(ax-.030,0)*0+0))*S(-.11,-.06,z)*S(-.165,-.12,y);ch=np.maximum(jaw*S(-.045,-.075,y+ (ax-.03)*-.35),0);mu=(1-S(.0065,.0105,np.abs(y-(li+.0165)+ax*.13)))*(1-S(.026,.034,ax))*fr
        k=np.clip(ch*st*(.35+.9*nz)+mu*o.get('must',.3)*(.55+.6*nz),0,.94);im=im*(1-k[...,None])+dark*1.3*k[...,None]
    li_=(1-S(.0085,.012,np.abs(y-li)))*(1-S(.020,.027,ax))*fr*.35;im=im*(1-li_[...,None])+im*np.array([.86,.58,.55] if not fem else [1.0,.45,.48])*li_[...,None]
    eb=(1-S(.0125,.022,np.hypot((ax-.031)/1.35,y+.001)))*fr*.42;im=im*(1-eb[...,None]*np.array([.75,.9,1.]))
    if fem and o.get('tip'):
        d=1-S(.0036,.0046,np.hypot(x,y-.030));d=d*fr;im=im*(1-d[...,None])+np.array([.72,.03,.08])*d[...,None]
    at.paste(Image.fromarray((np.clip(im,0,1)*255).astype('uint8')),(X,Y))
# ---------------------------------------------------------------- garments
def kurta(k):k['hull'](k['J']['hip',0][1]+.16,k['J']['knee',0][1]+.0,12,.012,.028,1,pleat=.018,npl=7)
def kameez(k,orna=1):
    y=k['J']['hip',0][1];k['hull'](y+.12,k['J']['knee',0][1]+.02,12,.012,.05,1,pleat=.03,npl=8);s=k['J']['sho',0][1]
    if not orna:return
    k['ribbon']([[.12,s-.42,.14],[.115,s-.2,.15],[.09,s-.02,.10],[.075,s+.045,.0],[.09,s-.05,-.12],[.10,s-.35,-.15],[.10,s-.62,-.15]],[.13,.12,.10,.10,.11,.13,.14],.022,2)
    k['ribbon']([[-.12,s-.42,.14],[-.115,s-.2,.15],[-.09,s-.02,.10],[-.075,s+.045,.0],[-.09,s-.05,-.12],[-.10,s-.35,-.15],[-.10,s-.62,-.15]],[.13,.12,.10,.10,.11,.13,.14],.022,2)
def lungi(k):k['hull'](k['J']['hip',0][1]+.095,.13,14,.014,.012,2,pleat=.035,npl=6,ph=1)
def sari(k):
    y=k['J']['hip',0][1];s=k['J']['sho',0][1];k['hull'](y+.09,.035,14,.015,.05,2,pleat=.045,npl=11)
    k['ribbon']([[-.17,y+.03,.05],[-.10,y+.11,.14],[.0,s-.24,.17],[.085,s-.08,.14],[.115,s+.03,.02],[.11,s-.06,-.12],[.09,s-.30,-.16],[.08,s-.62,-.17],[.08,s-.85,-.17]],[.20,.24,.25,.20,.15,.17,.22,.26,.28],.022,2,nw=9,nseg=32,snap=[1,1,1,1,1,1,.9,.6,.4])
def robe(k):
    s=k['J']['sho',0][1];k['hull'](s-.09,.03,18,.022,.075,2,pleat=.028,npl=8,bone_=9);sel=k['hb']*0==1;E=k['E'];P=k['FP'];x,y,z=P[:,0],P[:,1]-E[1],P[:,2]-E[2]
    face=(np.abs(x)<.050)&(z>-.045)&(y>-.017)&(y<.024);sel=BG_mask&((BW[:,10]>.02)|(P[:,1]>s-.10)&(BW[:,[3,4,7,8]].sum(1)<.5))&~face&~((np.abs(x)>.066)&(np.abs(y+.01)<.045)&(z<-.03)&False)
    k['shell'](sel,lambda p:np.where(p[:,1]>E[1]+.03,.026,np.where(p[:,1]<E[1]-.09,.022,.013)),2,(.55,.55,.55),q=.5,smooth=5)
    k['lathe']([(s+.115,.085,.09,0,-.012),(s+.05,.115,.115,0,-.008),(s-.02,.17,.135,0,-.004),(s-.10,.205,.155,0,0),(s-.20,.225,.175,0,.002)],2,(.55,.55,.55),b=0,cap=False)
def hijab(k):
    s=k['J']['sho',0][1];E=k['E'];P=k['FP'];x,y,z=P[:,0],P[:,1]-E[1],P[:,2]-E[2];face=(z>-.055)&(((x/.058)**2+((y+.028)/.088)**2)<1);sel=BG_mask&((BW[:,10]>.02)|(P[:,1]>s-.06)&(BW[:,[3,4,7,8]].sum(1)<.5))&~face
    k['shell'](sel,lambda p:np.where(p[:,1]>E[1]+.03,.024,.018),2,(.55,.55,.55),q=.5,smooth=4);k['lathe']([(s+.105,.082,.088,0,-.012),(s+.05,.11,.11,0,-.008),(s-.02,.165,.13,0,-.004),(s-.10,.205,.18,0,.010),(s-.17,.215,.195,0,.012)],2,(.55,.55,.55),b=0,cap=False)
def tupi(k):
    y=k['E'][1];r=(k['hx'],k['hz'],k['zc']);k['lathe']([(y+.058,r[0]*1.10,r[1]*1.08,0,r[2]-.004),(y+.075,r[0]*1.09,r[1]*1.07,0,r[2]-.006),(k['top']+.004,r[0]*1.0,r[1]*.98,0,r[2]-.012),(k['top']+.019,r[0]*.88,r[1]*.88,0,r[2]-.014)],0,(.90,.89,.85),N=26)
def cap(k):
    y=k['E'][1];hx,hz,zc=k['hx'],k['hz'],k['zc'];N=(.028,.05,.10);k['lathe']([(y+.050,hx*1.1,hz*1.08,0,zc),(y+.088,hx*1.12,hz*1.10,0,zc)],0,(.02,.03,.05),cap=False);k['lathe']([(y+.088,hx*1.12,hz*1.10,0,zc),(y+.115,hx*1.55,hz*1.42,0,zc+.008),(y+.128,hx*1.56,hz*1.43,0,zc+.008),(y+.140,hx*1.2,hz*1.15,0,zc)],0,N)
    a=np.linspace(-1.05,1.05,13);i=np.stack([np.sin(a)*hx*1.1,np.full(13,y+.052),zc+np.cos(a)*hz*1.08],1);o_=np.stack([np.sin(a)*hx*1.16,np.full(13,y+.030),zc+np.cos(a)*hz*1.08+.055*np.cos(a*1.4).clip(0)],1);P,F=grid(np.array([i,o_]),False);F=np.r_[F,F[:,[0,2,1]]];k['m'].add(P,F,onebone(len(P),10),flatuv(len(P)),5,(.015,.015,.02),name='peak')
    t=np.linspace(0,6.283,9)[:-1];P=np.r_[[[0,y+.106,zc+hz*1.36]],np.stack([.013*np.sin(t),y+.106+.015*np.cos(t),np.full(8,zc+hz*1.34)],1)];k['m'].add(P,[(0,1+(i+1)%8,1+i) for i in range(8)]+[(0,1+i,1+(i+1)%8) for i in range(8)],onebone(9,10),flatuv(9),5,(.75,.55,.15),name='badge')
def jawsel(k,lo,side):
    E=k['E'];P=k['FP'];x,y,z=np.abs(P[:,0]),P[:,1]-E[1],P[:,2]-E[2];return k['hb']&(y<-.052-(.03-x).clip(0)*.95+(x>.04)*.02*side)&(y>lo)&(z>-.095)&(z>-.075-(y+.06)*.2)
def beard(k):k['shell'](jawsel(k,-.150,1),lambda p:np.full(len(p),.013),4,(.42,.42,.42),down=lambda p:np.clip((k['E'][1]-.075-p[:,1])*1.25,0,.075),b=10,smooth=1)
def must(k,big=1.):
    E=k['E'];P=k['FP'];ax=np.abs(P[:,0]);y=P[:,1]-E[1];sel=k['hb']&(P[:,2]>E[2]-.01)&(np.abs(y+.0535+ax*.16)<.0085*big)&(ax<.033*big);
    if sel.sum()>6:k['shell'](sel,lambda p:np.full(len(p),.0055*big),4,(.42,.42,.42),down=lambda p:np.full(len(p),.002),b=10)
def gamcha(k):
    s=k['J']['sho',0][1];k['ribbon']([[.10,s-.46,.14],[.10,s-.22,.15],[.085,s-.02,.10],[.07,s+.05,.0],[.0,s+.07,-.07],[-.07,s+.05,.0],[-.085,s-.02,.10],[-.10,s-.22,.15],[-.10,s-.50,.14]],[.12]*3+[.10]*3+[.12]*3,.017,6,nseg=40)
def collar(k):
    n=k['J']['neck'];a=np.linspace(.36,6.283-.36,22);R=[]
    for y,rx,rz,z in((-.022,.071,.074,.006),(.024,.061,.066,-.004),(.026,.066,.071,-.004),(-.018,.088,.089,.006)):R.append(np.stack([rx*np.sin(a),n[1]+y-.024*np.clip(np.cos(a),0,1)**2-.0*a,n[2]+z+rz*np.cos(a)],1))
    P,F=grid(np.array(R),False);k['m'].add(P,F,onebone(len(P),0),flatuv(len(P)),1,(.62,.62,.62),q=.8,name='collar')
def belt(k):
    y=k['J']['hip',0][1]+.085;k['hull'](y+.02,y-.02,1,.010,0,5,bone_=0,col=(.03,.02,.015),q=1.);
def sash(k):
    y=k['J']['hip',0][1];k['hull'](y+.24,y+.19,1,.012,0,5,bone_=0,col=(.75,.80,.12),q=1.)
FACE={'nose/nose-scale-horiz-incr':.35,'nose/nose-hump-incr':.25,'nose/nose-point-down':.2,'mouth/mouth-scale-vert-incr':.0}
import glob as _g
FACE={k:w for k,w in FACE.items() if w}
D3=(.02,.60,.0,1.);D4=(.42,1.,.0,.86)
CH={
 'shirt':dict(sex='male',h=1.70,fat=-.45,wear=['male_casualsuit03','shoes02'],hair='short02',skin=('young_caucasian_male','young_african_male'),tone=(.58,.37,.245),stubble=.32,must=.45,denim=D3,make=[collar],shape={**FACE,'head/head-oval':.4}),
 'lungi':dict(sex='male',h=1.64,fat=-.6,age=.45,wear=['male_casualsuit04'],hair='short04',skin=('middleage_caucasian_male','middleage_african_male'),tone=(.47,.285,.185),stubble=.6,must=.9,notrouser=1,make=[lungi,lambda k:must(k,1.1),gamcha],shape={**FACE,'head/head-fat-decr':.5}),
 'kameez':dict(sex='female',h=1.56,fat=-.2,wear=['female_casualsuit01','shoes05'],hair='long01',skin=('young_caucasian_female','young_african_female'),tone=(.62,.41,.28),make=[kameez],tip=1,shape={'head/head-oval':.5}),
 'sari':dict(sex='female',h=1.55,fat=.25,age=.3,wear=['female_casualsuit01'],hair='ponytail01',skin=('middleage_caucasian_female','middleage_african_female'),tone=(.56,.36,.24),notrouser=1,make=[sari],tip=1),
 'panjabi':dict(cut=.05,sex='male',h=1.68,fat=.1,age=.6,wear=['male_casualsuit03','shoes02'],hair='short04',skin=('old_caucasian_male','middleage_african_male'),tone=(.55,.35,.235),stubble=.8,must=.35,make=[kurta,tupi,beard],shape=FACE),
 'police':dict(cut=.05,sex='male',h=1.75,fat=.3,age=.2,wear=['male_casualsuit03','shoes01'],hair='short04',skin=('middleage_caucasian_male','middleage_african_male'),tone=(.54,.345,.23),stubble=.35,must=.95,make=[collar,belt,sash,cap,lambda k:must(k,1.15)],shape=FACE),
 'borka':dict(sex='female',h=1.57,fat=.1,wear=['female_elegantsuit01'],hair=None,skin=('young_caucasian_female','young_african_female'),tone=(.60,.39,.265),notrouser=1,cover=1,make=[robe]),
 'uncle':dict(sex='male',h=1.66,fat=.85,age=.45,wear=['male_casualsuit04','shoes02'],hair='short04',skin=('middleage_caucasian_male','old_african_male'),tone=(.56,.355,.235),stubble=.4,must=1.,denim=D4,make=[collar,lambda k:must(k,1.25)],shape={**FACE,'head/head-fat-incr':.5,'stomach/stomach-pregnant-incr':.45}),
 'hijab':dict(sex='female',h=1.57,fat=.0,wear=['female_casualsuit01','shoes05'],hair=None,skin=('young_caucasian_female','young_african_female'),tone=(.61,.40,.275),make=[lambda k:kameez(k,0),hijab]),
}
if __name__=='__main__':
    for n in ONLY or CH:human(n,CH[n])
