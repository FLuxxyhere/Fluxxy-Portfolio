# Draws the printed things in the room (posters, clapper, resume, sky...). Run: python room-src/textures.py
import os, random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); A=os.path.join(H,'..','assets'); T=os.path.join(H,'tex')
F='C:/Windows/Fonts/'
def font(n,s): return ImageFont.truetype(F+n,s)
random.seed(4); np.random.seed(4)
def paper(im,amt=7):
    a=np.asarray(im.convert('RGB')).astype(float); h,w=a.shape[:2]
    n=np.random.normal(0,amt,(h,w,1)); big=np.asarray(Image.fromarray((np.random.rand(9,7)*255).astype('uint8')).resize((w,h),3)).astype(float)[...,None]
    return Image.fromarray(np.clip(a+n+(big-128)*.10,0,255).astype('uint8'))
cats=[('long','LONG FORM','#e9dfc8','#1b1b1b'),('short','SHORT FORM','#f0b429','#1b1b1b'),('ai','AI UGC / VSL','#c9d3cf','#16201f'),
      ('doc','DOCUMENTARY','#d8452e','#fff3df'),('cine','CINEMATIC','#15171c','#f1e6cf'),('re','REAL ESTATE','#27506b','#f4ead6')]
for i,(k,t,bg,fg) in enumerate(cats):
    W,Hh=720,960; im=Image.new('RGB',(W,Hh),bg); d=ImageDraw.Draw(im)
    d.text((40,30),'FLUXXY',font=font('impact.ttf',46),fill=fg); d.text((W-40,40),f'NO.{i+1:02d}',font=font('consolab.ttf',32),fill=fg,anchor='ra')
    d.line((40,96,W-40,96),fill=fg,width=5)
    c=Image.open(f'{A}/cat-{k}.png').convert('RGBA'); s=min(600/c.width,600/c.height); c=c.resize((int(c.width*s),int(c.height*s)),Image.LANCZOS)
    im.paste(c,((W-c.width)//2,125+(600-c.height)//2),c)
    size=130
    while font('impact.ttf',size).getlength(t)>W-80: size-=2
    d.text((40,915),t,font=font('impact.ttf',size),fill=fg,anchor='ls')
    paper(im).save(f'{T}/poster-{k}.png')
# clapperboard
im=Image.new('RGB',(900,640),'#141414'); d=ImageDraw.Draw(im); w='#eeeae0'
for y in (210,400): d.line((20,y,880,y),fill=w,width=5)
for x in (300,600): d.line((x,210,x,400),fill=w,width=5)
d.rectangle((20,20,880,620),outline=w,width=5)
d.text((45,40),'PROD.',font=font('arialbd.ttf',30),fill=w); d.text((450,130),'FLUXXY',font=font('segoeprb.ttf',90),fill=w,anchor='mm')
for x,a,b in ((45,'ROLL','A07'),(325,'SCENE','4'),(625,'TAKE','47')):
    d.text((x,222),a,font=font('arialbd.ttf',30),fill=w); d.text((x+110,330),b,font=font('segoeprb.ttf',80),fill=w,anchor='mm')
d.text((45,420),'DIRECTOR   Fluxxy',font=font('segoeprb.ttf',44),fill=w); d.text((45,520),'CAMERA     Fluxxy too',font=font('segoeprb.ttf',44),fill=w)
paper(im,4).save(T+'/clapper.png')
im=Image.new('RGB',(900,120),'#efece4'); d=ImageDraw.Draw(im)
for i in range(-1,8): d.polygon([(i*140,120),(i*140+70,120),(i*140+140,0),(i*140+70,0)],fill='#141414')
im.save(T+'/sticks.png')
# resume sheet
im=Image.new('RGB',(850,1100),'#f7f3ea'); d=ImageDraw.Draw(im); av=Image.open(A+'/avatar.png').convert('RGBA').resize((170,170)); im.paste(av,(70,70),av)
d.text((270,75),'FLUXXY',font=font('impact.ttf',90),fill='#1b1b1b'); d.text((272,185),'Video Editor / Videographer',font=font('arialbd.ttf',32),fill='#c8402a')
y=300
for h,ls in (('EXPERIENCE',['Video Editor, 4+ years','Videographer, 1+ year']),('SOFTWARE',['Premiere Pro, After Effects, Photoshop']),('I MAKE',['Long form, short form, documentary','AI UGC and VSL, cinematic, real estate']),('SAY HI',['workwithfluxxy@gmail.com'])):
    d.text((70,y),h,font=font('impact.ttf',44),fill='#1b1b1b'); d.line((70,y+60,780,y+60),fill='#c8402a',width=4); y+=80
    for l in ls: d.text((70,y),l,font=font('arial.ttf',34),fill='#333'); y+=50
    y+=30
paper(im,3).save(T+'/resume.png')
# colour checker
im=Image.new('RGB',(720,500),'#111'); d=ImageDraw.Draw(im)
cc='735244 c29682 627a9d 576c43 8580b1 67bdaa d67e2c 505ba6 c15a63 5e3c6c 9dbc40 e0a32e 383d96 469449 af363c e7c71f bb5695 0885a1 f3f3f2 c8c8c8 a0a0a0 7a7a79 555555 343434'.split()
for i,c in enumerate(cc): x,y=20+(i%6)*115,20+(i//6)*117; d.rectangle((x,y,x+103,y+105),fill='#'+c)
im.save(T+'/checker.png')
# sunset skyline
W,Hh=1400,1000; g=np.zeros((Hh,W,3)); st=[(0,(38,44,98)),(.35,(140,72,124)),(.6,(238,112,78)),(.8,(255,172,90)),(1,(255,214,140))]
for y in range(Hh):
    t=y/(Hh*.86); t=min(t,1)
    for (a,c1),(b,c2) in zip(st,st[1:]):
        if a<=t<=b: k=(t-a)/(b-a); g[y]=np.array(c1)*(1-k)+np.array(c2)*k
yy,xx=np.mgrid[0:Hh,0:W]; r=np.hypot(xx-520,yy-640); g+=np.exp(-(r/170)**2)[...,None]*np.array([90,90,70])+np.exp(-(r/50)**2)[...,None]*255
cl=np.zeros((Hh,W))
for o in (6,12,24,48): cl+=np.asarray(Image.fromarray((np.random.rand(o*2,o)*255).astype('uint8')).resize((W,Hh),3)).astype(float)/255*(6/o)
cl=np.clip((cl/cl.max()-.55)*4,0,1)*np.clip(1-yy/700,0,1); g=g*(1-cl[...,None]*.5)+np.array([255,150,130])*cl[...,None]*.5
im=Image.fromarray(np.clip(g,0,255).astype('uint8'))
for lay,(col,lo,hi) in enumerate((('#9a4f5e',120,260),('#5a2f4c',90,330),('#2a1a33',60,230))):
    d=ImageDraw.Draw(im); x=-20
    while x<W:
        bw=random.randint(40,110); bh=random.randint(lo,hi); d.rectangle((x,Hh-bh,x+bw,Hh),fill=col)
        if random.random()<.3: d.line((x+bw//2,Hh-bh-50,x+bw//2,Hh-bh),fill=col,width=4)
        if lay:
            for wy in range(Hh-bh+14,Hh,22):
                for wx in range(x+8,x+bw-10,16):
                    if random.random()<.25: d.rectangle((wx,wy,wx+6,wy+9),fill='#ffd58a')
        x+=bw+random.randint(0,14)
im.filter(ImageFilter.GaussianBlur(4)).save(T+'/sky.png')
# handwritten notes
def note(n,lines,bg,size):
    im=Image.new('RGB',(500,500),bg); d=ImageDraw.Draw(im)
    for i,l in enumerate(lines): d.text((250,250+(i-(len(lines)-1)/2)*size*1.25),l,font=font('segoeprb.ttf',size),fill='#22252d',anchor='mm')
    paper(im,3).save(f'{T}/{n}.png')
note('note-todo',['export v12','(final)','(FINAL final)'],'#f29bb0',58)
note('note-idea',['cut on','the beat'],'#9fd3c4',84)
note('note-blank',[''],'#f6d451',60)
# contact strip + storyboard
im=Image.new('RGB',(1000,300),'#0f0d0c'); d=ImageDraw.Draw(im)
for i in range(25): d.rounded_rectangle((8+i*40,14,30+i*40,40),4,fill='#cfc7b6'); d.rounded_rectangle((8+i*40,260,30+i*40,286),4,fill='#cfc7b6')
for i,k in enumerate(('photo.jpg','wallpaper.jpg','cat-cine.png','cat-doc.png')):
    c=Image.open(f'{A}/{k}').convert('RGB'); s=max(230/c.width,190/c.height); c=c.resize((int(c.width*s)+1,int(c.height*s)+1)).crop((0,0,230,190)); im.paste(c,(14+i*248,55))
im.save(T+'/strip.png')
Image.open(A+'/logo-f.png').save(T+'/f.png')
print(os.listdir(T))
