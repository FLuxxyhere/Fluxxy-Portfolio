"""Desktop objects: small voxel models, rendered at a fan of angles so the page can turn them.
blender -b --factory-startup --python room-src/icons3d.py -- OUT_DIR [name|all] [frames] [px]"""
import bpy, sys, math, os, random
import numpy as np
A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; ONLY = A[1] if len(A) > 1 else 'all'; N = int(A[2]) if len(A) > 2 else 21; PX = int(A[3]) if len(A) > 3 else 320
SWING = 40                                   # degrees either side

INK='22242c'; CREAM='f3ead6'; WHITE='fbfaf5'; GREY='b9b7b0'; ORANGE='ff6b2b'; PINK='ff2e63'; BLUE='2f8fff'; GREEN='38c24a'; YEL='ffc62e'; RED='e8323a'

class Vox(dict):
    def box(s, x0, x1, y0, y1, z0, z1, c):
        for x in range(x0, x1+1):
            for y in range(y0, y1+1):
                for z in range(z0, z1+1): s[x, y, z] = c
    def cut(s, x0, x1, y0, y1, z0, z1):
        for k in [k for k in s if x0<=k[0]<=x1 and y0<=k[1]<=y1 and z0<=k[2]<=z1]: del s[k]
    def disc(s, cx, cz, r, y0, y1, c):
        for x in range(int(cx-r)-1, int(cx+r)+2):
            for z in range(int(cz-r)-1, int(cz+r)+2):
                if (x-cx)**2+(z-cz)**2 <= r*r+.3:
                    for y in range(y0, y1+1): s[x, y, z] = c
    def art(s, x, z, y0, y1, rows, pal):          # rows top to bottom
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in pal:
                    for y in range(y0, y1+1): s[x+i, y, z-j] = pal[ch]

def works():
    v = Vox(); v.box(0,27,0,4,0,16,'2b2f3a')
    for x in range(28):
        for z in (0,16): v[x,0,z]='4a5060'
    for z in range(17): v[0,0,z]=v[27,0,z]='4a5060'
    for x in range(28):
        for z in range(17,21): v.box(x,x,0,4,z,z, WHITE if ((x+z)//4)%2 else INK)
        up = 22+round(x*.36)
        for z in range(4): v.box(x,x,0,4,up+z,up+z, WHITE if ((x-z)//4)%2 else INK)
    v.box(0,3,-1,5,18,24,ORANGE); v[1,-2,20]=v[1,-2,22]=v[2,-2,20]=v[2,-2,22]=YEL
    for i in range(6):                            # play button
        v.box(11+i,11+i,-2,-1,3+i,13-i,RED)
    for i in range(6): v[11+i,-2,13-i]='ff6a62'
    v.box(3,8,-1,-1,12,12,CREAM); v.box(3,8,-1,-1,8,8,CREAM); v.box(3,8,-1,-1,4,4,CREAM)
    v.box(20,24,-1,-1,12,12,YEL); v.box(20,24,-1,-1,8,8,CREAM); v.box(20,24,-1,-1,4,4,CREAM)
    return v

def about():
    v = Vox(); rnd = random.Random(4); skin='c98a5e'; dark='b0744b'; hair='1c1a1f'; hl='34313a'; navy='26365e'
    for x in range(-12,13):                       # jacket
        for y in range(-6,8):
            for z in range(0,8):
                r = 1-(z/11)**2
                if (x/12.5)**2+(y/7)**2 <= r: v[x,y,z] = navy
    for x in range(-7,8):                         # hood
        for y in range(-7,8):
            for z in range(5,10):
                if 12 <= x*x+y*y <= 52+(9-z)*4 and not (y<-3 and abs(x)<2): v[x,y,z] = 'dcdfe6'
    v.box(-3,-3,-8,-7,1,6,WHITE); v.box(3,3,-8,-7,2,6,WHITE); v.box(0,0,-7,-7,0,4,'dcdfe6')
    c=18
    for x in range(-8,9):
        for y in range(-8,9):
            for z in range(7,29):
                e=(x/7.2)**2+(y/7)**2+((z-c)/9.4)**2
                if e<=1:
                    beard = z<=15 and (y<1) and not (z>=14 and abs(x)<=2)
                    v[x,y,z] = hair if beard else skin
    for x in range(-11,12):                       # curls
        for y in range(-10,12):
            for z in range(10,33):
                e=(x/9.4)**2+((y-1.2)/9)**2+((z-19.5)/11)**2
                n=.14*math.sin(x*1.3+z*.7)+.14*math.sin(y*1.2-z*.9+1)+rnd.uniform(-.05,.05)
                front = y<-2 and z<24+ (1 if x<0 else 0)
                side = y<=0 and z<19 and abs(x)>5
                if .72<=e+n<=1.12 and not front and not side and not(z<13 and y<2): v[x,y,z]= hl if n>.17 else hair
    def face(x0,x1,z,c,out=0):                    # paint on, or raise from, the front surface
        for x in range(x0,x1+1):
            f=min(k[1] for k in v if k[0]==x and k[2]==z and abs(k[1])<9)
            for o in range(out+1): v[x,f-o,z]=c
    for sx in (-1,1):
        v.box(min(sx*7,sx*8),max(sx*7,sx*8),-1,0,16,19,dark)
        for z in (18,19,20):
            face(*sorted((sx*2,sx*4)),z,WHITE)
            if z<20: face(*sorted((sx*2,sx*3)),z,'2a1a12')
        face(*sorted((sx*2,sx*4)),23,hair); face(sx*5,sx*5,22,hair)
    face(-1,1,16,dark,1); face(0,0,17,dark,1)
    face(-3,3,14,hair,1); face(-3,3,13,WHITE); face(-2,2,12,WHITE); face(-3,3,11,hair,1); face(-2,2,10,hair,1)
    return v

def resume():
    v=Vox(); v.box(0,23,2,4,0,29,'c07a3c')
    for z in range(30): v[0,2,z]=v[23,2,z]='9b5d2a'
    for x in range(24): v[x,2,0]=v[x,2,29]='9b5d2a'
    v.box(2,21,0,1,2,26,WHITE)
    for i in range(5):                            # folded corner
        for j in range(5-i): v.pop((21-i,0,2+j),None); v.pop((21-i,1,2+j),None)
    for i in range(5): v[17+i,-1,2+i]= 'd8d2c2'
    for i in range(4):
        for j in range(4-i): v[17+i,-1,6-j]='e6e0d0'
    v.box(8,15,-1,3,26,28,'aeb4be'); v.box(10,13,-1,3,29,31,'8d949f'); v.box(9,14,-2,-2,27,27,'d9dee6')
    v.box(4,9,-1,-1,18,24,BLUE)                  # photo
    v.art(4,24,-2,-2,['.hhhh.','hhhhhh','hssssh','.ssss.','.bbbb.','.nnnn.','nnnnnn'],{'h':INK,'s':'c98a5e','b':INK,'n':'26365e'})
    v.box(12,19,-1,-1,23,23,ORANGE); v.box(12,17,-1,-1,21,21,GREY); v.box(12,18,-1,-1,19,19,GREY)
    for z,w in ((15,18),(13,16),(11,18),(8,13),(6,14),(4,11)): v.box(4,w,-1,-1,z,z,BLUE if z in(15,8) else GREY)
    return v

def notes():
    v=Vox()
    for y in range(6): v.box(0,21,y,y,0,21, YEL if y%2==0 else 'e0a51c')
    v.box(0,21,0,5,18,21,'e8902a')
    for x in range(2,21,4): v.box(x,x+1,-1,6,20,23,'d5d9e0')
    for z,w in ((15,18),(12,16),(9,18),(6,11)): v.box(3,w,-1,-1,z,z,'a8741a')
    for i in range(5):                            # curled corner
        for j in range(5-i): v.pop((i,0,j),None); 
    for i in range(5): v[i,-1,5-i]='ffe58c'
    for t in range(20):                           # pencil
        x=9+t; z=-1+t
        c='f0c9a0' if t in(1,2) else INK if t==0 else 'c9ced8' if t in(16,17) else 'ff7d95' if t>17 else GREEN
        w=0 if t==0 else 1 if t<2 else 2
        for a in range(-w,w+1):
            for y in range(-5+(w<2),-2): v[x-(a+1)//2,y,z+a//2+ (0)] = c if a!=w or c!=GREEN else '249336'
    return v

def music():
    v=Vox(); b='4a3b8f'
    v.box(0,29,0,4,0,19,b)
    for x,z in((0,0),(29,0),(0,19),(29,19)): v.cut(x,x,0,4,z,z)
    v.box(2,27,-1,-1,6,17,CREAM)
    for i,c in enumerate((ORANGE,PINK,BLUE)): v.box(2,27,-1,-1,6+i,6+i,c)
    v.box(5,24,-1,-1,16,16,GREY)
    v.box(6,23,-2,-1,9,14,INK)
    for cx in(9,20):
        v.box(cx-2,cx+2,-3,-2,10,13,WHITE); v.box(cx-1,cx+1,-3,-2,9,14,WHITE)
        for x,z in((cx,11),(cx,12)): v[x,-3,z]=INK
    v.box(13,16,-2,-2,10,13,'7a5a3c')
    v.box(6,23,-1,-1,0,3,'5f4fae'); 
    for x in(8,14,21): v[x,-2,1]=INK
    v.box(1,1,-1,-1,1,1,'d5d9e0'); v.box(28,28,-1,-1,1,1,'d5d9e0')
    g='1ed760'                                    # the note
    v.disc(20,20,2.3,-5,-3,g); v.disc(28,22,2.3,-5,-3,g)
    v.box(22,22,-5,-4,20,31,g); v.box(30,30,-5,-4,22,33,g)
    for x in range(22,31): v.box(x,x,-5,-4,30+(x-22)//4,32+(x-22)//4,g)
    return v

def contact():
    v=Vox(); v.box(0,29,0,4,0,19,CREAM)
    e='c9a878'
    for x in range(30): v[x,0,0]=v[x,0,19]=e
    for z in range(20): v[0,0,z]=v[29,0,z]=e
    for x in range(30):
        d=min(x,29-x); top=19-round(d*.72)
        for z in range(top,20): v[x,-1,z]='fff8e8'
        v[x,-1,top]=e
        if d<11: v[x,0,round(d*.75)]=e
    v.disc(14.5,9.5,2.6,-3,-2,ORANGE)
    v.art(13,11,-4,-4,['wwww','w...','www.','w...'],{'w':WHITE})
    v.disc(28,19,5.3,-3,0,RED); v.art(26,22,-4,-4,['.ww.','www.','.ww.','.ww.','.ww.','wwww'],{'w':WHITE})
    return v

def games():
    v=Vox(); c='e9e6df'; d='cfcac0'
    for x in range(-16,17):
        for z in range(-12,12):
            a=abs(x)
            body = a<=13 and -4<=z<=8 and not(a>11 and z>6)
            grip = ((a-11.5)/4.8)**2+((z+2)/9.5)**2<=1
            if body or grip:
                for y in range(0,6):
                    edge = y in(0,5) and not ((a<=12 and -3<=z<=7) or ((a-11.5)/3.9)**2+((z+2)/8.6)**2<=1)
                    if not edge: v[x,y,z]= c if y<4 else d
    v.box(-12,-7,1,4,9,10,ORANGE); v.box(7,12,1,4,9,10,ORANGE)
    v.box(-12,-6,-2,-1,2,3,INK); v.box(-10,-8,-2,-1,-1,6,INK) ; v.cut(-10,-10,-2,-1,-1,1); v.cut(-10,-10,-2,-1,4,6)
    for x,z,k in((9,5,YEL),(9,-1,GREEN),(6,2,BLUE),(12,2,RED)): v.disc(x+.5,z+.5,1.2,-2,-1,k)
    for x in(-5,5): v.disc(x,-3,2.4,-2,-1,'4a4d58'); v.disc(x,-3,1.6,-4,-3,INK)
    v.box(-2,2,-1,-1,4,6,'8a5cff'); v.box(-3,-2,-1,-1,1,1,INK); v.box(2,3,-1,-1,1,1,INK)
    return v

def recycle():
    v=Vox(); rnd=random.Random(2)
    for z in range(0,24):
        r=8.2+z*.13
        for x in range(-13,14):
            for y in range(-13,14):
                q=math.hypot(x,y)
                if q<=r and (q>r-1.6 or z<2):
                    a=math.atan2(y,x)*180/math.pi
                    rib=int((a+360)//15)%2
                    v[x,y,z]= 'dfe5ec' if z>=22 or z<1 else ('8fa1b5' if rib else 'b6c4d3')
                    if z>=22 and q>r-1.6: pass
        if z>=22:
            for x in range(-13,14):
                for y in range(-13,14):
                    if r-.5<math.hypot(x,y)<=r+1: v[x,y,z]='dfe5ec'
    G=['.....ggg.....','....ggggg..g.','...ggg.gg.gg.','...gg...gggg.','..gg...ggggg.','.............',
       '.g........gg.','ggg.......ggg','ggggg......gg','.gg..g...ggg.','.gggggg.gggg.','..ggggg.ggg..','.....g.......']
    for j,row in enumerate(G):
        for i,ch in enumerate(row):
            if ch=='g':
                x=i-6; z=17-j; y=-round(math.sqrt((8.2+z*.13)**2-x*x))-1
                v[x,y,z]=GREEN; v[x,y+1,z]=GREEN
    for cx,cy,cz,r,c in((-3,-3,23,5,WHITE),(4,1,23,5.4,'f1ede2'),(-1,5,24,4.6,'e6e2d6'),(3,-5,23,3.4,YEL)):
        for x in range(-12,13):
            for y in range(-12,13):
                for z in range(16,32):
                    q=math.sqrt((x-cx)**2+(y-cy)**2+(z-cz)**2)+.7*math.sin(x*1.7+y)+.7*math.sin(z*1.9-y*1.3)
                    if q<=r and math.hypot(x,y)<9.3: v[x,y,z]= c if rnd.random()>.18 else 'd4d0c4'
    return v

MODELS=dict(works=works,about=about,resume=resume,notes=notes,music=music,contact=contact,games=games,recycle=recycle)

def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return [x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]

def cube(s=.485,b=.06):                         # bevelled cube: 24 verts, 6 faces + 12 edges + 8 corners
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2*s); bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=b,segments=1,affect='EDGES')
    V=np.array([w.co[:] for w in bm.verts]); F=[[w.index for w in f.verts] for f in bm.faces]; bm.free(); return V,F
CV,CF=cube()

def build(v):
    keys=[k for k in v if not all((k[0]+a,k[1]+b,k[2]+c) in v for a,b,c in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)))]
    P=np.array(keys,float); lo,hi=P.min(0),P.max(0); mid=(lo+hi)/2; P-=mid
    P=np.c_[P[:,0],P[:,1],P[:,2]]
    rad=np.hypot(P[:,0],P[:,1]).max(); size=max(rad*1.75, hi[2]-lo[2]+1)
    verts=(P[:,None,:]+CV[None]).reshape(-1,3)/size*2
    faces=[]; cols=[]; rnd=random.Random(1)
    for i,k in enumerate(keys):
        c=np.array(lin(v[k])); c[:3]*=rnd.uniform(.9,1.06); o=i*len(CV)
        for f in CF: faces.append([o+j for j in f]); cols.append(c)
    me=bpy.data.meshes.new('v'); me.from_pydata(verts.tolist(),[],faces)
    at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    at.data.foreach_set('color',np.concatenate([np.tile(c,len(f)) for c,f in zip(cols,faces)]).astype('f4'))
    ob=bpy.data.objects.new('v',me); bpy.context.collection.objects.link(ob); me.materials.append(mat); return ob

bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences
try:
    pr.compute_device_type='OPTIX'; pr.get_devices()
    for d in pr.devices: d.use = d.type=='OPTIX'
    S.cycles.device='GPU'
except Exception as e: print('CPU',e)
S.cycles.samples=96; S.cycles.use_denoising=True; S.render.film_transparent=True; S.render.use_persistent_data=True
S.render.resolution_x=S.render.resolution_y=PX; S.view_settings.view_transform='Standard'
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
mat=bpy.data.materials.new('m'); mat.use_nodes=True; nt=mat.node_tree; bs=nt.nodes['Principled BSDF']
a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; nt.links.new(a.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=.38
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1); W.node_tree.nodes['Background'].inputs[1].default_value=.55
def area(loc,size,power,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc
    from mathutils import Vector
    o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
area((-3.5,-4,5),1.6,330,(1,.95,.86)); area((4.5,-2,1),2.5,60,(.8,.88,1)); area((2,4,3),2,160,(1,.8,.65))
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
el=math.radians(14); D=6.4; co.location=(0,-D*math.cos(el),D*math.sin(el)); co.rotation_euler=(math.pi/2-el,0,0)
os.makedirs(OUT,exist_ok=True)
for name,fn in MODELS.items():
    if ONLY not in('all',name): continue
    ob=build(fn())
    for i in range(N):
        t=i/(N-1)*2-1 if N>1 else -.6
        ob.rotation_euler[2]=math.radians(t*SWING)
        S.render.filepath=f'{OUT}/{name}-{i:02d}.png'; bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(ob)
print('DONE')
