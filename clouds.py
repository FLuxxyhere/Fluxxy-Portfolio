"""Puffy clouds, lit by marching sunlight through a noise volume: python clouds.py OUT_DIR far|near"""
import sys, numpy as np
from scipy.ndimage import zoom, gaussian_filter, shift as nshift
from PIL import Image
OUT,WHICH=sys.argv[1:3]; NEAR=WHICH=='near'; rng=np.random.default_rng(12 if NEAR else 5)
def fbm(shape,base,octs):
    o=np.zeros(shape,'f4'); a=1
    for k in range(octs):
        n=[max(2,int(s/base*2**k)+2) for s in shape]; g=rng.random(n).astype('f4')
        z=zoom(g,[(s+1)/m for s,m in zip(shape,n)],order=1,grid_mode=False,mode='nearest')[:shape[0],:shape[1],:shape[2]]
        o[:z.shape[0],:z.shape[1],:z.shape[2]]+=a*(z-.5); a*=.52
    return o
def cloud(w,h,d,lobes):
    """grid indexed [z up, y depth, x]"""
    Z,Y,X=np.ogrid[0:h,0:d,0:w]; f=np.full((h,d,w),-9,'f4')
    for cx,top,r in lobes:                       # heaps of balls: wide base, piled towards the top
        for _ in range(26):
            t=rng.random()**.8; rr=r*(1-.55*t)*rng.uniform(.55,1); a=rng.uniform(-1,1)*(1-.72*t)*r*1.35
            x=cx+a; z=h*.14+t*(top-rr*.6)+rr*.25; y=d/2+rng.uniform(-.22,.22)*d*(1-t)
            x0,x1=int(max(0,x-rr*2)),int(min(w,x+rr*2)); 
            if x1<=x0: continue
            q=1-np.sqrt((X[:,:,x0:x1]-x)**2+((Y-y)*1.05)**2+((Z-z)*1.12)**2)/rr
            np.maximum(f[:,:,x0:x1],q.astype('f4'),out=f[:,:,x0:x1])
    f+=.62*fbm((h,d,w),46,5)
    f-=np.clip((h*.15-Z)/(h*.07),0,3)             # flat-ish base
    dens=np.clip(f*5.5,0,1)*.17
    L=np.ones((h,d,w),'f4'); acc=np.zeros((d,w),'f4')  # sun: high, from the left and in front
    for z in range(h-1,-1,-1):
        acc=nshift(acc,(.75,.62),order=1,mode='constant'); L[z]=acc; acc=acc+dens[z]
    sun=.74*np.exp(-L*.62)+.26*np.exp(-L*.11)
    T=np.ones((h,w),'f4'); C=np.zeros((h,w,3),'f4'); up=np.linspace(0,1,h)[:,None]
    amb=np.stack([.50+.14*up,.60+.13*up,.77+.09*up],-1); warm=np.array([1,.965,.90],'f4')
    for y in range(d):
        al=1-np.exp(-dens[:,y]*1.5); c=amb*.86+warm*(sun[:,y][...,None]*.56)
        C+=(T*al)[...,None]*c; T*=1-al
    A=1-T; C=C/np.maximum(A,1e-4)[...,None]
    return np.dstack([C.clip(0,1),A])[::-1]
W,H=2400,1440
cv=np.zeros((H,W,4),'f4')
def put(im,x,y,s):
    im=np.dstack([zoom(im[...,k]*(im[...,3] if k<3 else 1),s,order=1) for k in range(4)]); h,w=im.shape[:2]
    x,y=int(x),int(y); a,b=max(0,x),min(W,x+w); t=max(0,y); u=min(H,y+h); q=im[t-y:u-y,a-x:b-x]
    cv[t:u,a:b]=q+cv[t:u,a:b]*(1-q[...,3:])
if NEAR:
    put(cloud(800,330,260,[(200,120,75),(360,250,98),(510,170,86),(615,90,54)]),430,60,1.75)
    put(cloud(540,220,190,[(150,90,55),(270,150,72),(380,80,48)]),-260,330,1.45)
    put(cloud(540,230,190,[(150,80,50),(270,160,74),(380,100,55)]),1780,250,1.45)
else:
    for x,y,s,l in((-60,560,.95,[(120,70,48),(250,120,62),(400,85,52),(540,50,40)]),(760,580,.9,[(100,60,40),(230,95,55),(380,130,64),(540,60,44)]),(1450,520,1.0,[(120,80,50),(270,140,66),(420,95,56),(560,60,42)])):
        put(cloud(660,200,110,l),x,y,s)
cv[...,:3]/=np.maximum(cv[...,3:],1e-4)
Image.fromarray((cv.clip(0,1)*255).astype('u1')).save(f'{OUT}/clouds-{WHICH}.png'); print('DONE')
