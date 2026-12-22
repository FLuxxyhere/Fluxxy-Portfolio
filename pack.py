# EXR renders -> web files. Run with Blender's python:  blender -b --python room-src/pack.py -- still|film|masks <renders> <outdir> [group] 
# Stored as c = (linear/8)^(1/3), undone in js/room.js. A little bloom is added here, per light.
import sys,os,json,numpy as np, OpenImageIO as oiio
from concurrent.futures import ThreadPoolExecutor
a=sys.argv[sys.argv.index('--')+1:]; mode,src,out=a[:3]; os.makedirs(out,exist_ok=True); G=['sun','lamp','neon','glow']
def rd(p): b=oiio.ImageBuf(p); assert not b.has_error,p; x=b.get_pixels(oiio.FLOAT); return x,[c for c in b.spec().channelnames]
def rs(x,w,h,f=''): b=oiio.ImageBuf(np.ascontiguousarray(x.astype(np.float32))); r=oiio.ImageBufAlgo.resize(b,f,0,oiio.ROI(0,w,0,h,0,1,0,x.shape[2])); return r.get_pixels(oiio.FLOAT)
def blur(x,s):  # separable: rows, then columns
    b=oiio.ImageBuf(np.ascontiguousarray(x))
    for w,h in ((s*3,1),(1,s*3)): b=oiio.ImageBufAlgo.convolve(b,oiio.ImageBufAlgo.make_kernel('gaussian',w,h))
    return b.get_pixels(oiio.FLOAT)
def enc(x,rng):
    h,w=x.shape[:2]; lo=rs(np.minimum(x,30),480,240,'box'); br=np.maximum(lo-.9,0); bl=sum(blur(br,s)*k for s,k in ((4,.05),(12,.04),(36,.03))); x=x+np.maximum(rs(bl,w,h,'triangle'),0)
    c=np.cbrt(np.clip(x,0,8)/8)*255; return np.clip(c+rng.random(c.shape)-.0,0,255).astype(np.uint8)
def wr(p,x): h,w,c=x.shape; o=oiio.ImageOutput.create(p); s=oiio.ImageSpec(w,h,c,oiio.UINT8); s['png:compressionLevel']=1; o.open(p,s); o.write_image(np.ascontiguousarray(x)); o.close()
if mode=='still':
    def one(t): n,g=t; x=rd(f'{src}/{n}_{g}.exr')[0][...,:3]; wr(f'{out}/{n}-{g}.png',enc(x,np.random.default_rng(1)))
    list(ThreadPoolExecutor(4).map(one,[(n,g) for n in 'ab' for g in G if os.path.exists(f'{src}/{n}_{g}.exr')]))
elif mode=='film':
    still=a[3]
    def one(i):
        T=np.zeros((1440,2880,3),np.uint8)
        for j,g in enumerate(G):
            x=rs(rd(f"{still}/{'a' if i==0 else 'b'}_{g}.exr")[0][...,:3],1440,720) if i in (0,40) else rd(f'{src}/f_{g}_{i:03d}.exr')[0][...,:3]
            T[j//2*720:j//2*720+720,j%2*1440:j%2*1440+1440]=enc(np.maximum(x,0),np.random.default_rng(i))
        wr(f'{out}/t_{i:03d}.png',T)
    list(ThreadPoolExecutor(6).map(one,range(41)))
elif mode=='masks':
    n=oiio.ImageBuf(f'{src}/mask_a.exr').nsubimages; xs=[];ch=[]
    for q in range(n): b=oiio.ImageBuf(f'{src}/mask_a.exr',q,0); y=b.get_pixels(oiio.FLOAT); xs.append(y); ch+=list(b.spec().channelnames)
    x=np.concatenate(xs,2); print(ch); iz=[i for i,c in enumerate(ch) if 'epth' in c or c.endswith('.Z')][0]; ii=[i for i,c in enumerate(ch) if 'ndex' in c][0]
    ids=np.rint(x[...,ii]).astype(int); wr(f'{out}/ids.png',np.repeat((ids*8).astype(np.uint8)[...,None],3,2))
    z=np.clip(x[...,iz],1.2,4); d=(1/z-1/3.2)/(1/1.7-1/3.2); d=np.clip(d,0,1)
    d=np.pad(d,8,mode='edge')
    for _ in range(3): d=np.maximum.reduce([np.roll(d,s,ax) for ax in (0,1) for s in (-1,0,1)])
    d=np.clip(blur(np.repeat(d[...,None],3,2).astype(np.float32),5),0,1)[8:-8,8:-8]; wr(f'{out}/depth.png',(d*255).astype(np.uint8))
    P=json.load(open(f'{src}/path.json')); json.dump(P,open(f'{out}/room.json','w'),separators=(',',':')); u=np.unique(ids); print('ids seen',[P['ids'][k] for k in u if k<len(P['ids'])])
print('PACKED',mode)
