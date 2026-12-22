"""Desktop wallpaper: a grass hill in two depth layers (transparent PNGs).
blender -b --factory-startup --python room-src/meadow.py -- OUT_DIR near|far [width] [samples]"""
import bpy, sys, math
import numpy as np
A=sys.argv[sys.argv.index('--')+1:]; OUT,WHICH=A[0],A[1]; W=int(A[2]) if len(A)>2 else 2400; SM=int(A[3]) if len(A)>3 else 128
rng=np.random.default_rng(7 if WHICH=='near' else 8)
def lin(h):
    c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def height(x,y):                                  # rolling ground, crest to the right
    far=np.clip((y-9)/40,0,1); far=far*far*(3-2*far)
    return .10*np.sin(x*.5+1)+.07*np.sin(x*.9+y*.6)+far*(3.3*np.exp(-((x-13)/17)**2)+1.5*np.exp(-((x+20)/12)**2)+.05*np.sin(x*.45+2))
D0,D1=(1.25,10.5) if WHICH=='near' else (5.5,52)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mesh(name,V,F,col):
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel().astype('f4'))
    n=F.shape[1]; me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype('i4'))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,n,dtype='i4')); me.update(calc_edges=True); me.validate()
    a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(V))].ravel().astype('f4'))
    ob=bpy.data.objects.new(name,me); S.collection.objects.link(ob); return ob
def material(rough,trans):
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    c=nt.nodes.new('ShaderNodeVertexColor'); c.layer_name='Col'; nt.links.new(c.outputs[0],b.inputs['Base Color'])
    if trans:                                     # light glowing through the blades
        t=nt.nodes.new('ShaderNodeBsdfTranslucent'); mx=nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.38
        nt.links.new(c.outputs[0],t.inputs[0]); nt.links.new(b.outputs[0],mx.inputs[1]); nt.links.new(t.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
    return m
# ground
gx,gy=np.meshgrid(np.linspace(-60,60,300),np.linspace(D0,D1,200)); V=np.c_[gx.ravel(),gy.ravel(),height(gx,gy).ravel()-.01]
i=np.arange(200*300).reshape(200,300); F=np.c_[i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel()]
mesh('ground',V,F,np.tile(lin('24400f'),(len(V),1))).data.materials.append(material(1,False))
# blades: spread evenly on screen, so 1/y spacing
N=420000 if WHICH=='near' else 700000
u=rng.random(N); y=1/(1/D0*(1-u)+1/D1*u) if WHICH=='near' else (D0**.2+u*(D1**.2-D0**.2))**5
x=(rng.random(N)-.5)*2*(y*.86+1.2); z=height(x,y)
patch=np.sin(x*.8+3)*np.sin(y*.7+x*.3)+.6*np.sin(x*2.1+y*1.7)
size=(.17+.05*patch.clip(-1,1))*rng.uniform(.55,1.35,N)*(1 if WHICH=='near' else 1.25)
w=np.maximum(.0042,y*.00062)*rng.uniform(.7,1.3,N); ang=rng.uniform(0,2*math.pi,N); lean=rng.uniform(.1,.75,N)*size; wind=.25*size
dx,dy=np.cos(ang),np.sin(ang); px=np.cos(ang*3.7); py=np.sin(ang*3.7)*.5
R=[]; 
for t,ww in((0,1),(.4,.85),(.75,.5),(1,0)):
    cx=x+dx*lean*t*t+wind*t*t; cy=y+dy*lean*t*t; cz=z+size*t*(1-.18*t)
    if ww: R+= [np.c_[cx-px*w*ww,cy-py*w*ww,cz],np.c_[cx+px*w*ww,cy+py*w*ww,cz]]
    else: R+=[np.c_[cx,cy,cz]]
V=np.stack(R,1).reshape(-1,3); o=np.arange(N)[:,None]*7
F=np.concatenate([o+np.array([[0,1,3]]),o+np.array([[0,3,2]]),o+np.array([[2,3,5]]),o+np.array([[2,5,4]]),o+np.array([[4,5,6]])])
g0,g1,g2=lin('3f7d1c'),lin('6fb02c'),lin('b3cf4a'); m=(rng.random(N)*.75+patch*.16+.12).clip(0,1)[:,None]
base=np.where(m<.6,g0+(g1-g0)*(m/.6),g1+(g2-g1)*((m-.6)/.4)); tint=np.array([.42,.42,.75,.75,1,1,1.2])
col=(base[:,None,:]*tint[None,:,None]).reshape(-1,3)
mesh('grass',V,F,col).data.materials.append(material(.42,True))
S.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type='OPTIX'; pr.get_devices()
for d in pr.devices: d.use=d.type=='OPTIX'
S.cycles.device='GPU'; S.cycles.samples=SM; S.cycles.use_denoising=True; S.render.film_transparent=True
S.render.resolution_x=W; S.render.resolution_y=round(W*.6); S.view_settings.view_transform='Standard'; S.render.image_settings.color_mode='RGBA'
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.45,.68,1,1); b.inputs[1].default_value=.75
l=bpy.data.lights.new('s','SUN'); l.energy=4.6; l.angle=.012; l.color=(1,.93,.78); lo=bpy.data.objects.new('s',l); lo.rotation_euler=(math.radians(-38),math.radians(-42),0); S.collection.objects.link(lo)
cam=bpy.data.cameras.new('c'); cam.sensor_width=36; cam.lens=25; co=bpy.data.objects.new('c',cam); co.location=(0,0,1.12); co.rotation_euler=(math.radians(90.5),0,0); S.collection.objects.link(co); S.camera=co
S.render.filepath=f'{OUT}/{WHICH}.png'; bpy.ops.render.render(write_still=True); print('DONE')
