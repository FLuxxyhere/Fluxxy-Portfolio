# Fluxxy's room, built procedurally. blender -b --factory-startup --python room-src/room.py -- <mode> <outdir> [args]
# X right, Y into the back wall (wall at y=0), Z up, metres.
import bpy, bmesh, sys, os, math, random, json
from math import pi, sin, cos, radians as rad
from mathutils import Vector, Matrix
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=HERE+'/tex/'; ASSET=HERE+'/../assets/'
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; random.seed(7)
IDS=['','monitor','lamp','speaker','headphones','phone','resume','camera','clapper','drives','mug','keyboard','mouse','window','neon','plant','books','note','checker','fairy','pens',
     'poster-long','poster-short','poster-ai','poster-doc','poster-cine','poster-re']
CUR=0; PARENT=None
def ident(n): 
    global CUR; CUR=IDS.index(n)
LIGHTS={'sun':[],'lamp':[],'neon':[],'glow':[]}   # (kind, obj/node, strength)

# ---------- materials ----------
def mat(name,col,rough=.5,metal=0,bump=0,bscale=60,var=.0,vscale=6,coat=0,spec=.5,sss=0,sheen=0,rvar=.12,trans=0):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; n=nt.nodes; l=nt.links; b=n.get('Principled BSDF')
    if isinstance(col,str): h=col.lstrip('#'); col=[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4)]
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Specular IOR Level'].default_value=spec
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Transmission Weight'].default_value=trans
    tc=n.new('ShaderNodeTexCoord')
    if rvar or var:
        no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=vscale; no.inputs['Detail'].default_value=8; no.inputs['Roughness'].default_value=.65
        l.new(tc.outputs['Object'],no.inputs['Vector'])
        r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7
        r.inputs['To Min'].default_value=max(.02,rough-rvar); r.inputs['To Max'].default_value=min(1,rough+rvar)
        l.new(no.outputs[0],r.inputs['Value']); l.new(r.outputs[0],b.inputs['Roughness'])
        if var:
            hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=(*col,1)
            r2=n.new('ShaderNodeMapRange'); r2.inputs['From Min'].default_value=.3; r2.inputs['From Max'].default_value=.7; r2.inputs['To Min'].default_value=1-var; r2.inputs['To Max'].default_value=1+var*.6
            l.new(no.outputs[0],r2.inputs['Value']); l.new(r2.outputs[0],hs.inputs['Value']); l.new(hs.outputs[0],b.inputs['Base Color'])
    if bump:
        nb=n.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value=bscale; nb.inputs['Detail'].default_value=6
        l.new(tc.outputs['Object'],nb.inputs['Vector']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.002
        l.new(nb.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    return m
def wood(name,c1,c2,rough=.38,scale=1,axis='X'):
    m=mat(name,(.2,.1,.05),rough,coat=.15,rvar=0); nt=m.node_tree; n=nt.nodes; l=nt.links; b=n['Principled BSDF']
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); sc=(1.2,14,14) if axis=='X' else (14,1.2,14) if axis=='Y' else (14,14,1.2)
    mp.inputs['Scale'].default_value=[s*scale for s in sc]; l.new(tc.outputs['Object'],mp.inputs['Vector'])
    a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=2.2; a.inputs['Detail'].default_value=10; a.inputs['Roughness'].default_value=.62; a.inputs['Distortion'].default_value=1.1
    l.new(mp.outputs[0],a.inputs['Vector'])
    f=n.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=16; f.inputs['Detail'].default_value=6; l.new(mp.outputs[0],f.inputs['Vector'])
    mx=n.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; mx.inputs[1].default_value=.25; l.new(f.outputs[0],mx.inputs[0]); l.new(a.outputs[0],mx.inputs[2])
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[1].position=.8
    r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); l.new(mx.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.001; l.new(mx.outputs[0],bp.inputs['Height']); l.new(bp.outputs[0],b.inputs['Normal'])
    rr=n.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value=rough-.1; rr.inputs['To Max'].default_value=rough+.2; l.new(f.outputs[0],rr.inputs['Value']); l.new(rr.outputs[0],b.inputs['Roughness'])
    return m
def pic(name,path,rough=.7,coat=0,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path,check_existing=True); t.extension='EXTEND'
    b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; l.new(t.outputs[0],b.inputs['Base Color'])
    if emit: b.inputs['Base Color'].default_value=(0,0,0,1); l.remove(b.inputs['Base Color'].links[0]); l.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit; b.inputs['Specular IOR Level'].default_value=0
    return m
def glow(name,col,strength,group):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*[c*.4 for c in col],1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=strength
    LIGHTS[group].append(('mat',b,strength)); return m

# ---------- geometry ----------
def link(o,m=None,smooth=True):
    S.collection.objects.link(o); o.pass_index=CUR
    if PARENT: o.parent=PARENT
    if m: o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def group(x,y,z,rz=0,rx=0,ry=0):
    global PARENT
    e=bpy.data.objects.new('g',None); S.collection.objects.link(e); e.location=(x,y,z); e.rotation_euler=(rx,ry,rz); PARENT=e; return e
def end():
    global PARENT; PARENT=None
def bev(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=rad(35); b.harden_normals=True; return o
def box(w,d,h,x,y,z,m,r=.003,rot=(0,0,0),seg=3,taper=1):
    """centre x,y ; z = bottom"""
    me=bpy.data.meshes.new('box'); v=[]
    for k,t in ((0,1),(h,taper)):
        v+=[(-w/2*t,-d/2*t,k),(w/2*t,-d/2*t,k),(w/2*t,d/2*t,k),(-w/2*t,d/2*t,k)]
    me.from_pydata(v,[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); o=bpy.data.objects.new('box',me)
    o.location=(x,y,z); o.rotation_euler=rot; link(o,m,bool(r))
    if r: bev(o,r,seg)
    return o
def lathe(prof,x,y,z,m,rot=(0,0,0),seg=64):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*pi*i/seg
        for r,h in prof: v.append((r*cos(a),r*sin(a),h))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): f.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new('lathe'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new('lathe',me); o.location=(x,y,z); o.rotation_euler=rot; link(o,m)
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=rad(38); return o
def cyl(r,h,x,y,z,m,rot=(0,0,0),b=.0015,seg=48):
    b=min(b,r*.4,h*.4); return lathe([(0,0),(r-b,0),(r-b*.3,b*.3),(r,b),(r,h-b),(r-b*.3,h-b*.3),(r-b,h),(0,h)],x,y,z,m,rot,seg)
def tube(pts,r,m,cyclic=False,res=10):
    c=bpy.data.curves.new('tube','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; c.resolution_u=res; c.use_fill_caps=True
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyclic
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('tube',c); return link(o,m,False)
def plane(w,h,x,y,z,m,rot=(pi/2,0,0),curl=0,nx=1):
    """picture plane, centre at x,y,z, facing -Y by default"""
    me=bpy.data.meshes.new('pl'); n=12 if curl else 1; v=[];f=[];uv=[]
    for j in range(n+1):
        for i in range(n+1):
            u,t=i/n,j/n; v.append(((u-.5)*w,(t-.5)*h,curl*((1-t)**3)*(.6+.4*sin(u*3)))); 
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; f.append((a,a+1,a+n+2,a+n+1))
    me.from_pydata(v,[],f); L=me.uv_layers.new()
    for p in me.polygons:
        for li in p.loop_indices: vi=me.loops[li].vertex_index; L.data[li].uv=((vi%(n+1))/n,(vi//(n+1))/n)
    o=bpy.data.objects.new('pl',me); o.location=(x,y,z); o.rotation_euler=rot; return link(o,m)
def text(s,size,x,y,z,m,rot=(pi/2,0,0),f='impact.ttf',ex=.0004,al='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.extrude=ex; c.align_x=al; c.align_y='CENTER'; c.font=bpy.data.fonts.load('C:/Windows/Fonts/'+f,check_existing=True)
    o=bpy.data.objects.new('t',c); o.location=(x,y,z); o.rotation_euler=rot; return link(o,m,False)
def light(kind,name,grp,power,col,loc,rot=(0,0,0),**k):
    d=bpy.data.lights.new(name,kind); d.energy=power; d.color=col
    for a,b in k.items(): setattr(d,a,b)
    o=bpy.data.objects.new(name,d); o.location=loc; o.rotation_euler=rot; S.collection.objects.link(o); o.visible_camera=False; o.visible_glossy=kind!='AREA'; LIGHTS[grp].append(('light',d,power)); return o

# ---------- palette ----------
black=mat('black','#17171a',.45,bump=.12,bscale=500); rubber=mat('rubber','#0d0d0f',.8,bump=.1,bscale=400); gloss=mat('gloss','#0a0a0c',.12,coat=.6,rvar=.05)
steel=mat('steel','#a9adb3',.28,1,rvar=.1,vscale=40); dark=mat('darkmetal','#2b2d31',.35,1,vscale=30); brass=mat('brass','#c49a4a',.25,1,vscale=30)
beige=mat('beige','#cfc3a4',.46,bump=.14,bscale=700,var=.07,vscale=5); beige2=mat('beige2','#b9ab8a',.5,bump=.12,bscale=700,var=.08); paperw=mat('paper','#efe9db',.85,bump=.1,bscale=200)
red=mat('red','#a92818',.26,coat=.5,var=.08,rvar=.08); cream=mat('cream','#efe6d2',.25,coat=.4); tape=mat('tape','#d9cda6',.6,trans=.2)
desk=wood('desk',(.085,.032,.012),(.30,.135,.055)); dkwood=wood('dk',(.03,.013,.006),(.12,.05,.022),.45)

# ---------- shell ----------
wall=mat('wall','#4d5f5b',.88,bump=.6,bscale=38,var=.10,vscale=2.2,rvar=.05)
WX0,WX1,WZ0,WZ1=-1.52,-.78,1.03,1.86
for x0,x1,z0,z1 in ((-3,WX0,0,2.7),(WX1,3,0,2.7),(WX0,WX1,0,WZ0),(WX0,WX1,WZ1,2.7)): box(x1-x0,.14,z1-z0,(x0+x1)/2,.07,z0,wall,0)
box(.1,5,2.7,-3.05,-2.4,0,wall,0); box(.1,5,2.7,3.05,-2.4,0,wall,0); box(6.2,.1,2.7,0,-4.9,0,wall,0)
box(6.2,5,.1,0,-2.4,2.7,mat('ceil','#6b625a',.9),0); box(6.2,5,.1,0,-2.4,-.1,wood('floor',(.05,.02,.009),(.17,.075,.03),.4,.6),0)
# ---------- window ----------
ident('window'); fr=mat('frame','#d8cfbd',.4,bump=.15,bscale=90,var=.05)
W=WX1-WX0; Hh=WZ1-WZ0; cx=(WX0+WX1)/2
for x in (WX0-.02,WX1+.02): box(.07,.05,Hh+.14,x,-.012,WZ0-.07,fr,.006)
box(W+.16,.05,.075,cx,-.012,WZ1-.01,fr,.006); box(W+.22,.13,.035,cx,-.05,WZ0-.03,fr,.008)
box(.03,.04,Hh,cx,.06,WZ0,fr,.004); box(W,.04,.03,cx,.06,WZ0+Hh*.48,fr,.004)
for x in (WX0+.018,WX1-.018): box(.036,.045,Hh,x,.06,WZ0,fr,.004)
box(W,.045,.036,cx,.06,WZ0,fr,.004)
sky=pic('sky',TEX+'sky.png',1,0,1.25); LIGHTS['sun'].append(('mat',sky.node_tree.nodes['Principled BSDF'],1.25)); so=plane(2.1,1.5,-1.50,.9,1.56,sky); so.visible_shadow=False
slat=mat('slat','#c9b996',.5,var=.05,sss=.0)
for i in range(13): box(W-.02,.034,.0016,cx,-.0+.02,WZ1-.05-i*.030,slat,0,rot=(rad(24),0,0))
box(W,.045,.04,cx,.02,WZ1-.045,fr,.004); box(W-.01,.03,.014,cx,.02,WZ1-.05-13*.030,fr,.003)
for x in (WX0+.12,WX1-.12): tube([(x,.0,WZ1-.03),(x,.0,WZ1-.25),(x,.0,WZ1-.44)],.0011,paperw)
tube([(WX1-.05,-.02,WZ1-.03),(WX1-.048,-.022,WZ1-.3),(WX1-.052,-.02,WZ1-.55)],.0013,paperw); lathe([(0,0),(.007,.002),(.004,.03),(0,.03)],WX1-.052,-.02,WZ1-.585,cream,seg=20)
ident('')if False else None
CUR=0
# ---------- desk ----------
DZ=.75
box(2.7,.78,.038,.05,-.415,DZ-.038,desk,.005); box(2.6,.03,.09,.05,-.76,DZ-.13,dkwood,.003); 
for x in (-1.2,1.3): box(.07,.07,DZ-.04,x,-.74,0,dkwood,.005)
box(.62,.6,.5,.93,-.44,.2,dkwood,.004)
for z in (.47,.23): box(.58,.02,.21,.93,-.745,z,desk,.004); tube([(.86,-.758,z+.12),(.87,-.785,z+.12),(.99,-.785,z+.12),(1.0,-.758,z+.12)],.005,brass)

# ---------- CRT ----------
ident('monitor'); MX,MY=0,-.36; GZ=DZ+.262; GW,GH=.424,.318; FY=MY-.105 # glass plane y
g=group(MX,0,0)
b=box(.545,.09,.445,0,FY+.040,GZ-.232,beige,0)   # bezel body with a real recessed opening
cut=bpy.data.meshes.new('cut'); v=[]
for y,ex in ((-.02,.030),(.018,.004),(.2,.004)): v+=[(-(GW/2+ex),y,-(GH/2+ex)),((GW/2+ex),y,-(GH/2+ex)),((GW/2+ex),y,(GH/2+ex)),(-(GW/2+ex),y,(GH/2+ex))]
cut.from_pydata(v,[],[(0,1,2,3),(11,10,9,8)]+[(k*4+i,(k*4+(i+1)%4),(k*4+4+(i+1)%4),k*4+4+i)[::-1] for k in range(2) for i in range(4)])
bm=bmesh.new(); bm.from_mesh(cut); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(cut); bm.free()
co=bpy.data.objects.new('cut',cut); S.collection.objects.link(co); co.parent=g; co.location=(0,FY-.012,GZ+.0); co.hide_render=True
mo=b.modifiers.new('cut','BOOLEAN'); mo.operation='DIFFERENCE'; mo.object=co; mo.solver='EXACT'; bev(b,.009,5)
# tube housing
o=box(.50,.24,.40,0,FY+.20,GZ-.205,beige,.028,seg=5); box(.36,.14,.29,0,FY+.375,GZ-.15,beige2,.03,seg=5)
for i in range(16): box(.012,.12,.004,-.15+i*.02,FY+.2,GZ+.194,black,.0008)
for s in (-1,1):
    for i in range(9): box(.004,.012,.15,s*.249,FY+.13+i*.019,GZ-.07,black,.0008)
# groove, badge, buttons, led
box(.51,.002,.0022,0,FY-.0052,GZ-.192,beige2,0); text('FLUXXY',.0165,-.225,FY-.0055,GZ-.2055,mat('badge','#4a4438',.4),al='LEFT')
for i in range(4): box(.018,.006,.008,.10+i*.025,FY-.006,GZ-.2095,beige2,.0018)
cyl(.009,.007,.232,FY-.004,GZ-.2055,beige2,rot=(pi/2,0,0)); box(.007,.003,.004,.205,FY-.006,GZ-.2075,glow('led',(.15,1,.3),9,'glow'),.001)
# glass
me=bpy.data.meshes.new('glass'); n=24; v=[];f=[]
for j in range(n+1):
    for i in range(n+1): a,c=i/n*2-1,j/n*2-1; v.append((a*(GW/2+.004),-.007*(1-a*a)*(1-c*c),c*(GH/2+.004)))
for j in range(n):
    for i in range(n): a=j*(n+1)+i; f.append((a,a+1,a+n+2,a+n+1))
me.from_pydata(v,[],f); go=bpy.data.objects.new('glass',me); go.location=(0,FY+.010,GZ); link(go,mat('crt','#050607',.13,coat=.0,rvar=.03,spec=.4))
# stand
lathe([(0,0),(.155,0),(.16,.004),(.158,.014),(.10,.022),(.085,.03),(0,.03)],0,FY+.17,DZ,beige2)
end()
tube([(.12,FY+.42,GZ-.05),(.17,-.03,DZ+.12),(.25,-.02,DZ+.03),(.40,-.03,DZ+.008),(.60,-.03,DZ+.02)],.0045,rubber); tube([(-.1,FY+.42,GZ-.1),(-.14,-.03,DZ+.05),(-.3,-.05,DZ+.007),(-.55,-.03,DZ+.006)],.0035,rubber)
# sticky notes: ink on the yellow one is drawn live by the page
ident('note'); NOTE=plane(.074,.074,.262,FY-.0068,GZ+.150,pic('nb',TEX+'note-blank.png',.85),rot=(pi/2,rad(5),0),curl=.010)
CUR=IDS.index('monitor'); plane(.062,.062,-.247,FY-.0068,GZ-.12,pic('nt',TEX+'note-todo.png',.85),rot=(pi/2,rad(-6),0),curl=.009)

# ---------- keyboard + mouse ----------
ident('keyboard'); group(-.02,-.635,DZ,rad(1.5)); box(.445,.155,.020,0,0,.003,beige,.006,rot=(rad(5),0,0)); 
kc=mat('key','#ddd2b6',.45,bump=.1,bscale=900,var=.04); kd=mat('key2','#a89b7c',.45,bump=.1,bscale=900,var=.04); kr=mat('key3','#c0472f',.4,bump=.1,bscale=900)
rows=[(.056,[1]*15),(.036,[1]*13+[2]),(.017,[1.5]+[1]*12+[1.5]),(-.002,[1.8]+[1]*11+[2.2]),(-.021,[2.3]+[1]*10+[2.7]),(-.040,[1.4,1.2,1.4,6.6,1.4,1.2,1.4])]
for ri,(y,ks) in enumerate(rows):
    u=.422/sum(ks); x=-.211
    for i,k in enumerate(ks):
        w=k*u; x+=w; box(w-.0022,.0168,.010,x-w/2,y,.0205+y*.0875+random.uniform(-.0003,.0003),kr if (ri==0 and i==0) else kd if (ri==0 or k>1.1) and not k>6 else kc,.0022,rot=(rad(5+[-4,-3,-1,1,3,4][ri]),0,0),taper=.80,seg=2)
end(); tube([(-.16,-.555,DZ+.012),(-.19,-.50,DZ+.006),(-.13,-.44,DZ+.004),(-.1,-.38,DZ+.004)],.0028,beige2)
CUR=IDS.index('mouse'); box(.235,.195,.003,.36,-.635,DZ,mat('mat','#20242c',.95,bump=.4,bscale=900,sheen=.3),.001,rot=(0,0,rad(-3))); text('F',.05,.435,-.69,DZ+.0033,mat('matf','#8d2d1f',.9),rot=(0,0,rad(-3)),ex=.0001)
group(.35,-.625,DZ+.003,rad(6)); me=bpy.data.meshes.new('ms'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=1)
for q in bm.verts: q.co=Vector((q.co.x*.031*(1-.08*q.co.y),q.co.y*.055,max(0,q.co.z)*.032*(1-.22*q.co.y)))
bm.to_mesh(me); bm.free(); link(bpy.data.objects.new('ms',me),beige); box(.0012,.045,.0012,0,.030,.0262,black,0,rot=(rad(-24),0,0)); cyl(.007,.006,-.003,.032,.022,rubber,rot=(0,pi/2,0)); end()
tube([(.352,-.57,DZ+.012),(.36,-.50,DZ+.006),(.31,-.44,DZ+.004),(.26,-.36,DZ+.004)],.0022,beige2)

# ---------- lamp ----------
ident('lamp'); LX,LY=-.63,-.30
lathe([(0,0),(.082,0),(.086,.004),(.084,.016),(.05,.026),(.018,.032),(.012,.045),(0,.045)],LX,LY,DZ,red)
P0=Vector((LX,LY,DZ+.045)); P1=Vector((LX-.085,LY+.04,DZ+.29)); P2=Vector((LX+.155,LY-.055,DZ+.50))
for a,b2 in ((P0,P1),(P1,P2)):
    d=(b2-a).normalized(); s=d.cross(Vector((0,1,0))).normalized()*.0
    for off in (-.008,.008): tube([a+Vector((0,off,0)),(a+b2)/2+Vector((0,off,0)),b2+Vector((0,off,0))],.0042,steel)
for p in (P0,P1,P2): cyl(.013,.034,p.x,p.y+.017,p.z,dark,rot=(pi/2,0,0)); cyl(.006,.044,p.x,p.y+.022,p.z,brass,rot=(pi/2,0,0))
hel=[]; 
for i in range(120): t=i/119; q=P0.lerp(P1,.12+.42*t); hel.append(q+Vector((.018+.0045*cos(i*1.05),.0045*sin(i*1.05),0)))
c=bpy.data.curves.new('sp','CURVE'); c.dimensions='3D'; c.bevel_depth=.0009; sp=c.splines.new('POLY'); sp.points.add(119)
for p,q in zip(sp.points,hel): p.co=(*q,1)
link(bpy.data.objects.new('sp',c),steel,False)
hd=group(P2.x+.012,P2.y,P2.z,rad(-12),0,rad(-24)); lathe([(.016,.045),(.03,.044),(.034,.03),(.036,-.005),(.05,-.02),(.075,-.05),(.090,-.090),(.093,-.093),(.090,-.093),(.0725,-.052),(.048,-.024),(.030,-.010),(0,-.010)],0,0,0,red)
lathe([(0,.058),(.011,.056),(.013,.044),(.013,.044)],0,0,0,brass); lathe([(0,-.078),(.012,-.076),(.022,-.064),(.025,-.05),(.019,-.034),(.012,-.022),(.012,-.01)],0,0,0,glow('bulb',(1,.62,.27),75,'lamp'),seg=32)
ll=light('SPOT','lampL','lamp',95,(1,.60,.27),(0,0,-.055),spot_size=rad(140),spot_blend=.7,shadow_soft_size=.028); ll.parent=hd; end()
tube([(LX-.02,LY+.075,DZ+.008),(LX-.08,LY+.16,DZ+.004),(LX+.02,LY+.24,DZ+.004),(LX+.05,-.01,DZ-.02)],.003,rubber)

# ---------- books ----------
ident('books'); x=-1.13; bt=[('EDIT','#7a2a22','georgiab.ttf',.030,.235),('COLOR','#1f3e55','impact.ttf',.038,.255),('SOUND','#c99a3a','impact.ttf',.026,.215),('STORY','#e1d6bd','georgiab.ttf',.034,.245),('CUT','#22362b','impact.ttf',.042,.225),('LIGHT','#8b4a24','georgiab.ttf',.028,.25),('MOTION','#2a2533','impact.ttf',.032,.23)]
for i,(t,c,f,w,h) in enumerate(bt):
    lean=rad(9) if i==len(bt)-1 else 0; group(x+w/2+(.022 if lean else 0),-.145,DZ,0,0,-lean); m=mat('bk'+t,c,.6,bump=.3,bscale=350,var=.12); 
    box(w,.004,h,0,-.078,0,m,.0018); box(.0028,.16,h,-w/2+.0014,0,0,m,.001); box(.0028,.16,h,w/2-.0014,0,0,m,.001); box(w-.005,.15,h-.008,0,0,.004,paperw,0)
    ink=mat('ink2' if c in('#e1d6bd','#c99a3a') else 'ink','#2b2018' if c in('#e1d6bd','#c99a3a') else '#e6d3a2',.5); text(t,w*.62,0,-.0803,h*.52,ink,rot=(pi/2,rad(90),0),f=f,ex=.0001)
    for zz in (.02,h-.025): box(w+.0004,.0046,.0022,0,-.078,zz,ink,0)
    end(); x+=w+.0012
# ---------- clapperboard ----------
ident('clapper'); group(-.43,-.44,DZ,rad(20),rad(-13)); fb=box(.215,.009,.145,0,0,0,black,.0015); plane(.205,.137,0,-.0048,.0725,pic('cl',TEX+'clapper.png',.5,.1)); st=pic('sk',TEX+'sticks.png',.45)
box(.215,.011,.026,0,0,.146,black,.001); plane(.213,.024,0,-.0058,.159,st); group_o=PARENT; h2=group(-.10,0,.174,0,0,rad(-17)); h2.parent=group_o; box(.215,.011,.026,.1,0,0,black,.001); plane(.213,.024,.1,-.0058,.013,st); cyl(.006,.014,0,.007,.004,steel,rot=(pi/2,0,0)); end()
# ---------- phone ----------
ident('phone'); group(-.345,-.67,DZ,rad(14)); box(.074,.152,.0075,0,0,0,dark,.0035,seg=4); box(.070,.148,.0006,0,0,.0074,gloss,.0002); 
ph=glow('ph',(.30,.48,1),1.0,'glow'); box(.066,.142,.0002,0,0,.0080,ph,0); text('fluxxy',.013,0,.03,.0084,glow('pt',(1,1,1),2.5,'glow'),rot=(0,0,0),f='segoeuib.ttf',ex=.0001)
for i in range(3): box(.056,.017,.0002,0,-.002-i*.021,.0083,glow('pn%d'%i,(.75,.8,1),1.1,'glow'),0)
end()
# ---------- resume on clipboard ----------
ident('resume'); group(-.70,-.60,DZ,rad(16)); box(.225,.315,.0035,0,0,0,mat('clip','#6b452a',.6,bump=.4,bscale=300,var=.15),.0015); plane(.205,.268,0,-.008,.0045,pic('rs',TEX+'resume.png',.8),rot=(0,0,rad(1)),curl=.006)
box(.08,.022,.006,0,.143,.005,steel,.002); tube([(-.025,.15,.010),(-.02,.165,.016),(.02,.165,.016),(.025,.15,.010)],.0022,steel); end()
# ---------- mug ----------
ident('mug'); group(.60,-.60,DZ,rad(-35)); lathe([(0,.0),(.034,0),(.038,.004),(.0405,.02),(.041,.09),(.0405,.094),(.0385,.094),(.0375,.09),(.0365,.012),(0,.010)],0,0,0,cream); lathe([(0,.080),(.0377,.080)],0,0,0,mat('coffee','#1c0d05',.06,coat=.3,rvar=.02)); tube([(.039,0,.076),(.062,0,.074),(.070,0,.050),(.060,0,.026),(.0395,0,.022)],.0052,cream); text('F',.045,.0,-.0414,.047,red,ex=.0004); end()
lathe([(0,0),(.052,0),(.053,.002),(.052,.005),(0,.005)],.60,-.60,DZ-.0,mat('coaster','#7d5a38',.85,bump=.5,bscale=300)) if False else None
# ---------- headphones on stand ----------
ident('headphones'); group(.385,-.215,DZ,rad(-14)); lathe([(0,0),(.055,0),(.057,.003),(.055,.010),(.01,.014),(0,.014)],0,0,0,dkwood); cyl(.006,.235,0,0,.012,dkwood); box(.07,.028,.014,0,0,.240,dkwood,.006)
A=[]; 
for i in range(13): a=pi*i/12; A.append((.078*cos(a),0,.172+.088*sin(a)))
tube(A,.0075,black); tube([(p[0]*.93,0,(p[2]-.172)*.92+.172) for p in A[2:-2]],.0085,mat('leather','#3a1d14',.5,bump=.5,bscale=250))
for s in (-1,1):
    r=(0,s*pi/2,0); lathe([(0,0),(.036,0),(.040,.004),(.041,.016),(.034,.024),(.012,.027),(0,.027)],s*.076,0,.155,black,rot=r); lathe([(0,.0272),(.010,.0272),(.012,.029),(0,.030)],s*.076,0,.155,brass,rot=r)
    lathe([(.018,0),(.034,-.002),(.040,-.010),(.034,-.019),(.018,-.019)],s*.076,0,.155,mat('leather','#3a1d14',.5),rot=r)
end(); tube([(.30,-.22,DZ+.12),(.31,-.27,DZ+.02),(.36,-.32,DZ+.004),(.46,-.30,DZ+.004),(.50,-.22,DZ+.004)],.0021,rubber)
# ---------- boombox ----------
ident('speaker'); group(.83,-.24,DZ,rad(-15)); bb=mat('bb','#8b8f94',.33,.55,bump=.1,bscale=500,var=.05); box(.46,.125,.215,0,0,.004,bb,.014,seg=5); box(.435,.01,.192,0,-.060,.015,black,.006); mesh=mat('grille','#1b1c1f',.5,.7)
for s in (-1,1):
    X=s*.143; r=(pi/2,0,0); lathe([(.060,0),(.072,.0),(.074,.006),(.070,.011),(.062,.009),(.060,.004)],X,-.064,.105,steel,rot=r); lathe([(0,.004),(.018,.002),(.024,-.004),(.05,.001),(.056,.006),(.061,.003)],X,-.066,.105,rubber,rot=r); lathe([(0,.012),(.012,.010),(.018,.003)],X,-.066,.105,steel,rot=r)
    for k in range(7): lathe([(.010+k*.0085,.0095),(.0116+k*.0085,.0105),(.0128+k*.0085,.0095)],X,-.064,.105,mesh,rot=r,seg=48)
    for k in range(6): a=k*pi/3; tube([(X+.008*cos(a),-.0745,.105+.008*sin(a)),(X+.066*cos(a),-.0745,.105+.066*sin(a))],.0011,mesh)
    lathe([(0,.003),(.010,.004),(.014,.001),(.016,.004),(.019,0)],s*.143,-.065,.192-.004,steel,rot=r) if False else None
box(.115,.006,.066,0,-.066,.028,dark,.004); box(.092,.004,.040,0,-.069,.042,gloss,.002)
for s in (-1,1): lathe([(.004,0),(.013,0),(.0135,.002),(.004,.002)],s*.022,-.0712,.062,cream,rot=(pi/2,0,0),seg=24)
for i in range(6): box(.015,.010,.008,-.044+i*.0176,-.068,.104,steel if i!=3 else red,.0015)
box(.13,.004,.030,0,-.066,.130,gloss,.002); box(.118,.001,.012,0,-.0685,.139,glow('dial',(1,.55,.18),2.2,'glow'),0)
for i in range(13): box(.0008,.001,.005+(i%4==0)*.004,-.054+i*.009,-.0692,.139,black,0)
box(.0016,.0015,.020,.018,-.0693,.135,glow('needle',(1,.1,.05),6,'glow'),0); text('FLUXXY FM',.013,0,-.0655,.182,steel,f='ariblk.ttf')
for s in (-1,1): cyl(.013,.012,s*.082,-.062,.188,steel,rot=(pi/2,0,0))
tube([(-.20,0,.20),(-.205,-.005,.255),(-.17,-.008,.272),(0,-.008,.275),(.17,-.008,.272),(.205,-.005,.255),(.20,0,.20)],.0078,bb); tube([(.17,.04,.215),(.215,.045,.36),(.245,.05,.40)],.0018,steel); end()
# ---------- camera ----------
ident('camera'); group(.83,-.56,DZ,rad(24)); box(.128,.058,.076,0,0,0,black,.009,seg=4); box(.129,.054,.046,0,-.001,.012,mat('grip','#151517',.85,bump=1,bscale=1100),.007); box(.050,.052,.028,-.004,0,.072,black,.009,taper=.72,seg=4)
box(.034,.022,.066,-.052,-.032,.004,mat('grip','#151517',.85),.009); r=(pi/2,0,0)
lathe([(0,0),(.034,0),(.034,.012),(.0365,.014),(.0365,.046),(.0345,.048),(.0345,.056),(.0375,.058),(.0375,.088),(.036,.092),(.031,.092),(.029,.082),(.020,.070),(0,.066)],.012,-.028,.038,black,rot=r); lathe([(.0378,.060),(.0385,.061),(.0385,.063),(.0378,.064)],.012,-.028,.038,red,rot=r)
gl=mat('lens','#0c1430',.03,coat=1,rvar=.01); lathe([(0,.084),(.010,.083),(.020,.080),(.0285,.074)],.012,-.028,.038,gl,rot=r)
for k in range(44): a=2*pi*k/44; box(.0022,.026,.0014,.012+.0365*cos(a),-.028-.030,.038+.0365*sin(a),rubber,0,rot=(0,-a,0)) 
cyl(.010,.007,.044,.004,.076,dark); cyl(.007,.006,-.050,-.018,.074,steel); box(.018,.014,.004,-.004,.004,.0995,steel,.001); text('FLUXXY',.0085,-.004,-.0235,.086,cream,rot=(rad(76),0,0)); box(.004,.002,.004,.050,-.0295,.060,glow('rec',(1,.05,.03),14,'glow'),.001)
tube([(-.064,.0,.066),(-.10,-.03,.04),(-.13,-.02,.006),(-.10,.07,.005),(0,.10,.005),(.09,.07,.005),(.10,.02,.03),(.064,.0,.066)],.0045,mat('strap','#5a2418',.8,bump=.5,bscale=300)); end()
# ---------- drives, checker, pens ----------
ident('drives'); 
for i,(c,a) in enumerate((('#25272b',4),('#c25425',-6),('#8f959c',9))): group(.555,-.31,DZ+i*.021,rad(a)); box(.082,.125,.020,0,0,0,mat('hd%d'%i,c,.4,.4 if i!=1 else 0,bump=.1,bscale=500),.004); box(.03,.0004,.006,-.015,-.0626,.007,paperw,0); box(.003,.001,.002,.03,-.0625,.009,glow('hl%d'%i,(.2,.5,1),8,'glow'),0); end()
ident('checker'); group(1.10,-.62,DZ,rad(-20),rad(0)); box(.13,.095,.006,0,0,0,black,.002); plane(.12,.083,0,0,.0063,pic('cc',TEX+'checker.png',.7),rot=(0,0,0)); end()
ident('pens'); group(-.80,-.33,DZ); lathe([(0,0),(.036,0),(.038,.003),(.038,.098),(.0365,.1),(.035,.098),(.035,.005),(0,.005)],0,0,0,mat('pencup','#2f5a55',.35,coat=.3,var=.1))
for i,c in enumerate(('#c0472f','#e0b040','#202226','#dcd6c8','#3a6ea5')):
    a=i*1.3; m=mat('pn'+c,c,.35); q0=Vector((.012*cos(a),.012*sin(a),.006)); q1=Vector((.034*cos(a),.034*sin(a),.17+.012*(i%3))); tube([q0,q0.lerp(q1,.5),q1],.0036,m)
end()
# ---------- plant ----------
ident('plant'); group(1.27,-.24,DZ); lathe([(0,0),(.050,0),(.054,.004),(.066,.10),(.070,.102),(.071,.118),(.066,.12),(.062,.115),(.060,.104),(0,.104)],0,0,0,mat('terra','#a5532f',.85,bump=.5,bscale=120,var=.12)); lathe([(0,.108),(.061,.106)],0,0,0,mat('soil','#1c120b',1,bump=1,bscale=300))
lf=mat('leaf','#2c5a2a',.42,var=.25,vscale=10,sss=.12,coat=.15)
for i in range(26):
    a=i*2.39996; ln=.12+.09*random.random(); el=.55+.75*(i/26); v=[];f=[]; N=9
    for k in range(N+1):
        t=k/N; w=.021*sin(pi*min(1,t*.96+.02))**.8*(1-.25*t); R=ln*t*cos(el*(1-.55*t)); Z=.108+ln*1.25*(sin(el)*t-.42*t*t*(1.4-el*.6))
        for s in (-1,0,1): v.append((R*cos(a)-s*w*sin(a),R*sin(a)+s*w*cos(a),Z+abs(s)*w*.35))
    for k in range(N): 
        for s in (0,1): q=k*3+s; f.append((q,q+1,q+4,q+3))
    me=bpy.data.meshes.new('lf'); me.from_pydata(v,[],f); o=link(bpy.data.objects.new('lf',me),lf); o.modifiers.new('s','SUBSURF').render_levels=2
end()
# ---------- posters ----------
keys=['long','short','ai','doc','cine','re']
for i,k in enumerate(keys):
    ident('poster-'+k); c=i%3; r=i//3; w,h=.235,.313; X=.61+c*.292+random.uniform(-.006,.006); Z=1.71-r*.352+random.uniform(-.006,.006); a=rad([-1.6,1.1,-.6,1.4,-1.2,.9][i])
    g=group(X,-.004,Z,0,0,a); plane(w,h,0,-.002,0,pic('p'+k,TEX+f'poster-{k}.png',.55,.08),curl=.012)
    for s in (-1,1): box(.05,.0006,.017,s*(w/2-.012),-.003,h/2-.012,tape,0,rot=(0,rad(s*42),0))
    end()
CUR=0; g=group(.02,-.004,1.335,0,0,rad(1)); plane(.36,.108,-.0,-.002,0,pic('strip',TEX+'strip.png',.3,.4),curl=.012); end()
g=group(-.60,-.004,1.44,0,0,rad(-4)); plane(.082,.082,0,-.002,0,pic('ni',TEX+'note-idea.png',.85),curl=.012); end()
# ---------- neon sign: extruded from the real logo ----------
ident('neon'); im=bpy.data.images.load(ASSET+'logo.png'); w,h=im.size; al=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,4)[...,3]
NW=.84; NX=-.045; px=NW/w; NZ=1.655; on=al>.5; v=[];f=[]; vid={}
def vt(i,j,k):
    q=(i,j,k)
    if q not in vid: vid[q]=len(v); v.append(((i-w/2)*px,-.012 if k else 0,(j-h/2)*px))
    return vid[q]
ys,xs=np.nonzero(on)
for j,i in zip(ys.tolist(),xs.tolist()):
    f.append((vt(i,j,1),vt(i+1,j,1),vt(i+1,j+1,1),vt(i,j+1,1)))
    for di,dj,a,b2 in ((-1,0,(0,0),(0,1)),(1,0,(1,1),(1,0)),(0,-1,(1,0),(0,0)),(0,1,(0,1),(1,1))):
        ii,jj=i+di,j+dj
        if not(0<=ii<w and 0<=jj<h) or not on[jj,ii]: f.append((vt(i+a[0],j+a[1],0),vt(i+b2[0],j+b2[1],0),vt(i+b2[0],j+b2[1],1),vt(i+a[0],j+a[1],1)))
me=bpy.data.meshes.new('neon'); me.from_pydata(v,[],f); o=bpy.data.objects.new('neon',me); o.location=(NX,-.045,NZ); link(o,glow('neon',(1,1,1),7,'neon'),False)

for zz in (.075,-.045): box(NW*.97,.006,.007,NX,-.034,NZ+zz,dark,.001)
for sx in (-1,1):
    for sz in (.0785,-.0415): cyl(.006,.034,NX+sx*NW*.40,0,NZ+sz,steel,rot=(pi/2,0,0))
light('AREA','neonL','neon',16,(1,1,1),(NX,-.08,NZ),rot=(-pi/2,0,0),shape='RECTANGLE',size=NW,size_y=.2); light('AREA','neonB','neon',7,(1,1,1),(NX,-.10,NZ),rot=(pi/2,0,0),shape='RECTANGLE',size=NW,size_y=.2)
# ---------- fairy lights ----------
ident('fairy'); pts=[]; anch=[(-1.72,1.98),(-1.15,2.0),(-.55,1.99),(0,2.0),(.55,1.99),(1.12,2.0),(1.75,1.97)]
for (x0,z0),(x1,z1) in zip(anch,anch[1:]):
    for t in (0,.25,.5,.75): pts.append((x0+(x1-x0)*t,-.022,z0+(z1-z0)*t-.075*4*t*(1-t)))
pts.append((1.75,-.022,1.97)); tube(pts,.0017,mat('wire','#1f2b1f',.6)); fb=glow('fairy',(1,.56,.22),38,'glow')
for i in range(len(pts)-1):
    for t in (.25,.75):
        p=Vector(pts[i]).lerp(Vector(pts[i+1]),t); sw=random.uniform(-.4,.4); cyl(.0036,.010,p.x,p.y,p.z-.008,mat('wire','#1f2b1f',.6),seg=12); lathe([(0,-.018),(.004,-.016),(.0062,-.010),(.0052,-.003),(.003,0)],p.x,p.y,p.z-.006,fb,rot=(0,sw,0),seg=16)
for x,z in anch: cyl(.004,.022,x,0,z,brass,rot=(pi/2,0,0),seg=16)
CUR=0
# ---------- lights ----------
d=Vector((.78,-.47,-.66)); sun=light('SUN','sun','sun',48,(1,.50,.22),(0,0,3),angle=rad(1.4)); sun.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
light('AREA','skyL','sun',55,(1,.55,.42),(cx,.10,(WZ0+WZ1)/2),rot=(-pi/2,0,0),shape='RECTANGLE',size=W,size_y=Hh)
light('AREA','roomFill','sun',42,(.60,.62,1),(.9,-3.4,2.45),rot=(rad(52),0,rad(8)),size=2.2)
light('AREA','screenL','glow',5,(.30,.50,1),(0,FY+.001,GZ),rot=(-pi/2,0,0),shape='RECTANGLE',size=GW*.95,size_y=GH*.95)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; wb=S.world.node_tree.nodes['Background']; wb.inputs[1].default_value=0

# ---------- cameras ----------
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.sensor_width=36; cd.clip_start=.02
A=dict(pos=Vector((.05,-2.62,1.36)),look=Vector((.0,-.1,1.255)),fov=61.0)
B=dict(pos=Vector((0,FY-1.02,GZ+.006)),look=Vector((0,FY,GZ+.006)),fov=2*math.degrees(math.atan(GH/.76)/1)) # glass = 76% of a 2:1 frame's height
B['fov']=2*math.degrees(math.atan((GH/.76)*2/2/1.02))
def setcam(k):
    e=k*k*k*(k*(k*6-15)+10); p=A['pos'].lerp(B['pos'],e); l=A['look'].lerp(B['look'],min(1,e*1.15)); cam.location=p; cam.rotation_euler=(l-p).to_track_quat('-Z','Y').to_euler(); cd.angle=rad(A['fov']+(B['fov']-A['fov'])*e)
def quad(k):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    setcam(k); bpy.context.view_layer.update(); 
    def pr(p): q=w2c(S,cam,Vector(p)); return [round(q.x,5),round(1-q.y,5)]
    y=FY+.009; scr=[pr((sx*GW/2,y,GZ+sz*GH/2)) for sx,sz in ((-1,1),(1,1),(1,-1),(-1,-1))]
    M=NOTE.matrix_world; nq=[pr(M@Vector((sx*.037,sy*.037,.002 if sy>0 else .009))) for sx,sy in ((-1,1),(1,1),(1,-1),(-1,-1))]
    return dict(screen=scr,note=nq)
def only(g):
    for k,L in LIGHTS.items():
        for kind,o,st in L:
            val=st if (g=='all' or k==g) else 0
            if kind=='light': o.energy=val
            else: o.inputs['Emission Strength'].default_value=val
def setup(w,h,spp,exr=True):
    S.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
    for q in p.devices: q.use=q.type=='OPTIX'
    c=S.cycles; c.device='GPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_use_gpu=True; c.sample_clamp_indirect=6; c.max_bounces=8; c.diffuse_bounces=5; c.glossy_bounces=4; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False
    S.render.use_persistent_data=True; S.render.resolution_x=w; S.render.resolution_y=h; S.render.resolution_percentage=100
    S.render.image_settings.file_format='OPEN_EXR' if exr else 'PNG'
    if exr: S.render.image_settings.color_depth='16'; S.render.image_settings.exr_codec='ZIP'
def shot(path): S.render.filepath=path; bpy.ops.render.render(write_still=True)

args=sys.argv[sys.argv.index('--')+1:]; mode,out=args[0],args[1]; os.makedirs(out,exist_ok=True)
FR=40
if mode=='preview':
    setup(1200,600,48,False); S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
    for k in [float(x) for x in args[2].split(',')]: setcam(k); shot(f'{out}/prev_{k:.2f}.png')
elif mode=='groups':
    setup(800,400,32,False); setcam(0)
    for g in LIGHTS: only(g); shot(f'{out}/g_{g}.png')
    only('sun'); 
    for k,o,st in LIGHTS['sun']:
        if k=='light' and o.type!='SUN': o.energy=0
    shot(f'{out}/g_sunonly.png')
elif mode=='still':
    setup(2880,1440,int(args[2])) 
    for nm,k in (('a',0),('b',1)):
        setcam(k)
        for g in LIGHTS: only(g); shot(f'{out}/{nm}_{g}.exr')
elif mode=='film':
    setup(1440,720,int(args[2])); fs=range(1,FR)
    for g in LIGHTS:
        only(g)
        for i in fs:
            if not os.path.exists(f'{out}/f_{g}_{i:03d}.exr'): setcam(i/FR); shot(f'{out}/f_{g}_{i:03d}.exr')
elif mode=='masks':
    setup(1440,720,1); S.cycles.use_denoising=False; S.cycles.use_adaptive_sampling=False; S.cycles.pixel_filter_type='BOX'; S.cycles.filter_width=.01; vl=bpy.context.view_layer; vl.use_pass_object_index=True; vl.use_pass_z=True
    S.render.image_settings.media_type='MULTI_LAYER_IMAGE' if hasattr(S.render.image_settings,'media_type') else 'IMAGE'; S.render.image_settings.file_format='OPEN_EXR_MULTILAYER'; S.render.image_settings.color_depth='32'
    for nm,k in (('a',0),('b',1)): setcam(k); shot(f'{out}/mask_{nm}.exr')
    json.dump(dict(ids=IDS,frames=FR,quads=[quad(i/FR) for i in range(FR+1)]),open(f'{out}/path.json','w'))
print('DONE',mode)
