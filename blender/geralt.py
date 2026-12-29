# Próbny Geralt 3D. Użycie: pip install bpy, potem: python blender/geralt.py /pelna/sciezka/geralt.png 1000 56
import bpy, math, sys, time
from mathutils import Vector, noise
out, res, samp = sys.argv[-3], int(sys.argv[-2]), int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; C=bpy.context
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,h,r=.5,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=lin(h); p.inputs['Roughness'].default_value=r
    for a,b in k.items(): p.inputs[a.replace('_',' ')].default_value=b
    return m
def act(o,m=None):
    for p in o.data.polygons: p.use_smooth=True
    if m: o.data.materials.append(m)
    return o
def kula(loc,s,m=None,rot=(0,0,0),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=rot); o=C.object; o.scale=s; return act(o,m)
def stozek(loc,r,h,rot,s=(1,1,1)):
    bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=r*.18,depth=h,location=loc,rotation=rot); o=C.object; o.scale=s; return act(o)
def rura(pts,r,m,taper=None):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.use_fill_caps=True; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=4; sp.resolution_u=16
    for i,p in enumerate(pts): sp.points[i].co=(*p,1); sp.points[i].radius=taper[i] if taper else 1
    o=bpy.data.objects.new('c',cu); sc.collection.objects.link(o)
    if m: cu.materials.append(m)
    return o
def scal(obs,vox,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    C.view_layer.objects.active=obs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=C.object; o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.factor=.6; s.iterations=9
    for x in ('r','s'): bpy.ops.object.modifier_apply(modifier=x)
    return o
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
mix=lambda a,b,t:[a[i]+(b[i]-a[i])*t for i in range(4)]
FUR,DARK,LIGHT,PINK=lin('#8f8069'),lin('#3d342a'),lin('#e6d8bd'),lin('#d99a8c')
def pasy(o,fn):
    a=o.data.color_attributes.new('Kolor','FLOAT_COLOR','POINT')
    for v in o.data.vertices: a.data[v.index].color=fn(v.co)
    m=bpy.data.materials.new('futro'); m.use_nodes=True; n=m.node_tree; p=n.nodes['Principled BSDF']; c=n.nodes.new('ShaderNodeVertexColor'); c.layer_name='Kolor'; n.links.new(c.outputs[0],p.inputs['Base Color'])
    p.inputs['Roughness'].default_value=.75; p.inputs['Sheen Weight'].default_value=.5; p.inputs['Sheen Roughness'].default_value=.4
    t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=60; b=n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.12; b.inputs['Distance'].default_value=.03; n.links.new(t.outputs[0],b.inputs['Height']); n.links.new(b.outputs[0],p.inputs['Normal'])
    o.data.materials.clear(); o.data.materials.append(m); act(o)
HZ=2.4
# głowa
glowa=scal([kula((0,0,HZ),(.92,.8,.78)),kula((.42,-.18,HZ-.2),(.46,.5,.42)),kula((-.42,-.18,HZ-.2),(.46,.5,.42)),kula((.17,-.68,HZ-.24),(.25,.22,.19)),kula((-.17,-.68,HZ-.24),(.25,.22,.19)),kula((0,-.6,HZ-.4),(.2,.2,.13)),
  stozek((.56,.02,HZ+.74),.36,.78,(.05,.36,0),(1,.55,1)),stozek((-.56,.02,HZ+.74),.36,.78,(.05,-.36,0),(1,.55,1))],.022,'glowa')
def kol_glowa(p):
    x,y,z=p.x,p.y,p.z-HZ; n=noise.noise(p*5)*.035; ax=abs(x); c=FUR
    if z>.2:
        for k,w in ((0,.05),(.21,.042),(.4,.034)): 
            c=mix(c,DARK,(1-ss(w*.7,w*1.35,abs(ax-k-.12*(z-.4)+n)))*ss(.3,.42,z)*(1-ss(.72,.82,z))*(1 if ax<.62 else 0))
    if ax>.55 and y>-.62 and z<.32:
        d=abs(((z+.18*(ax-.6)+n+.42)%.2)-.1); c=mix(c,DARK,(1-ss(.025,.05,d))*ss(.62,.74,ax)*ss(-.55,-.4,z))
    if y>.15: c=mix(c,DARK,(1-ss(.03,.06,abs(((z+n)%.26)-.13)))*ss(.15,.35,y)*(1-ss(.55,.7,z)))
    m=((x/.47)**2+((z+.3)/.27)**2); c=mix(c,LIGHT,(1-ss(.75,1.1,m+n))*(1-ss(-.35,-.2,y)))
    for s in (1,-1): c=mix(c,LIGHT,(1-ss(.75,1.15,((x-s*.34)/.31)**2+((z-.13)/.31)**2+n))*(1-ss(-.35,-.2,y))*.22)
    # wnętrze ucha
    if z>.55 and y<.02: c=mix(c,PINK,ss(.6,.72,z)*(1-ss(.98,1.08,z))*(1-ss(.1,.17,abs(ax-(.5+.36*(z-.5))))) *(1-ss(-.12,-.02,y)))
    return c
pasy(glowa,kol_glowa)
# ciało, łapy, nogi, ogon
L=[(-.42,-.05,1.52),(-.72,-.16,1.36),(-.94,-.34,1.2),(-.92,-.58,1.24)]; R=[(.42,-.05,1.5),(.82,-.1,1.42),(1.14,-.16,1.66),(1.24,-.2,2.02)]
cialo=scal([kula((0,.03,1.05),(.62,.52,.78)),kula((0,-.06,.78),(.68,.58,.52)),kula((0,0,1.72),(.4,.36,.3)),rura(L,.17,None,[1.15,1,1,1]),rura(R,.17,None,[1.15,1,1,1]),kula((-.92,-.62,1.26),(.21,.21,.2)),kula((1.26,-.21,2.1),(.22,.17,.23)),
  kula((.36,-.12,.32),(.28,.3,.36)),kula((-.36,-.12,.32),(.28,.3,.36)),kula((.4,-.34,.14),(.27,.4,.16)),kula((-.4,-.34,.14),(.27,.4,.16)),
  rura([(0,.45,.45),(.5,.85,.3),(1.1,.75,.5),(1.3,.6,1.0),(1.12,.55,1.4),(1.3,.5,1.62)],.13,None,[1.1,1,1,1,1,.9])],.022,'cialo')
def kol_cialo(p):
    x,y,z=p; n=noise.noise(p*4)*.05; ax=abs(x); c=FUR
    if y>.4 or (x>.75 and y>.28): # ogon
        return mix(FUR,DARK,1-ss(.06,.1,abs(((z*1.0+x*.9+n)%.3)-.15))) if z<1.45 or x<.7 else DARK
    if ax>.66 and z>.95: # ręce
        d=abs(((ax*.8+(z*.9 if x>0 else 0)+n)%.26)-.13); c=mix(c,DARK,1-ss(.03,.06,d))
        if x>0: c=mix(c,LIGHT,ss(1.88,1.98,z))
        else: c=mix(c,LIGHT,ss(.4,.5,-y))
        return c
    if z<.6 and y<0: c=mix(c,LIGHT,1-ss(.2,.27,z+n*.5))
    c=mix(c,DARK,(1-ss(.035,.07,abs(((z+.25*ax+n)%.27)-.135)))*ss(.34,.48,ax+max(0,y)*.9)*ss(.35,.45,z)*(1-ss(1.6,1.7,z)))
    b=(x/.4)**2+((z-.95)/.6)**2; c=mix(c,LIGHT,(1-ss(.8,1.1,b+n))*(1-ss(-.3,-.1,y)))
    return c
pasy(cialo,kol_cialo)
# oczy
bialko=mat('bialko','#fffdf5',.12,Coat_Weight=1); tecz=mat('tecz','#d8b62f',.15,Coat_Weight=1); zren=mat('zren','#0d0a10',.08,Coat_Weight=1); blysk=mat('blysk','#ffffff',.2,Emission_Color=(1,1,1,1),Emission_Strength=2.5)
for s in (1,-1):
    e=Vector((s*.33,-.6,HZ+.13)); kula(e,(.235,.2,.265),bialko); g=Vector((-s*.05,-1,0)).normalized()
    kula(e+Vector((-s*.03,-.125,.0)),(.18,.088,.205),tecz); kula(e+Vector((-s*.035,-.18,.0)),(.112,.04,.16),zren); kula(e+Vector((.045,-.205,.075)),(.045,.02,.052),blysk); kula(e+Vector((-.05,-.2,-.07)),(.016,.012,.018),blysk)
    rura([(s*.17,-.8,HZ+.47),(s*.34,-.8,HZ+.62),(s*.55,-.68,HZ+.44)],.028,mat('brew','#3d342a',.8),[.7,1.1,.5])
    for k in (-1,0,1): rura([(s*.3,-.84,HZ-.22+k*.05),(s*.7,-.95,HZ-.18+k*.11),(s*1.12,-.86,HZ-.2+k*.2)],.009,mat('was','#ffffff',.4),[1,.8,.3])
    for i in (-1,0,1): pass
nos=mat('nos','#c9707a',.25,Coat_Weight=.6); kula((0,-.9,HZ-.13),(.095,.06,.062),nos)
usta=mat('usta','#4a1020',.5); jez=mat('jez','#ff7f93',.35)
kula((0,-.8,HZ-.43),(.21,.08,.135),usta); kula((0,-.835,HZ-.5),(.135,.055,.06),jez)
kreska=mat('kreska','#3a2028',.6)
for s in (1,-1): rura([(0,-.905,HZ-.2),(s*.03,-.915,HZ-.33),(s*.24,-.9,HZ-.4),(s*.44,-.74,HZ-.2)],.016,kreska,[1,1,1,.5])
for x in (-.055,.055): kula((x,-.865,HZ-.37),(.022,.014,.04),bialko)
# cylinder i mucha
filc=mat('filc','#4b3b8f',.55,Sheen_Weight=.6); wst=mat('wst','#ff6b57',.4)
bpy.ops.object.empty_add(location=(.12,-.02,HZ+.72)); H=C.object; H.rotation_euler=(-.1,.2,0)
def cyl(r1,z,h,m,b=.03):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r1,depth=h,location=(0,0,z)); o=C.object; o.parent=H; x=o.modifiers.new('b','BEVEL'); x.width=b; x.segments=4; return act(o,m)
cyl(.62,0,.06,filc,.025); cyl(.4,.34,.68,filc,.04); cyl(.412,.12,.15,wst,.01)
for s in (1,-1): stozek((s*.16,-.44,1.72),.15,.28,(0,-s*math.pi/2,0),(1,.55,1)).data.materials.append(wst)
kula((0,-.47,1.72),(.07,.06,.075),mat('wezel','#c9402f',.4))
# scena
podl=mat('podl','#3a2270',.25); bpy.ops.mesh.primitive_plane_add(size=40); act(C.object,podl)
bpy.ops.mesh.primitive_plane_add(size=40,location=(0,6,0),rotation=(math.pi/2,0,0)); act(C.object,mat('tlo','#2b1a54',.9))
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=1.75,depth=.16,location=(0,0,-.075)); act(C.object,mat('podest','#f2c14e',.25,Metallic=.6)); C.object.modifiers.new('b','BEVEL').width=.03
import random; random.seed(4)
for i in range(26):
    h=random.choice(['#f2c14e','#ff6b57','#5fe0a8','#8fb8ff']); kula((random.uniform(-6,6),random.uniform(3.4,5.4),random.uniform(.4,5.6)),(r:=random.uniform(.05,.17),r,r),mat('b',h,.5,Emission_Color=lin(h),Emission_Strength=5),seg=16)
def lampa(loc,e,size,col,cel=(0,0,1.6)):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.size=size; d.color=col; o=bpy.data.objects.new('l',d); o.location=loc; o.rotation_euler=(Vector(cel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
lampa((-3.2,-4.2,4.8),420,2.2,(1,.93,.82)); lampa((4,-3,2.6),150,3,(.75,.7,1)); lampa((2.8,3,4.6),420,1.4,(1,.55,.75)); lampa((-3,2.8,3.6),320,1.4,(.45,.75,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.1,.07,.2,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
cam=bpy.data.cameras.new('c'); cam.lens=58; co=bpy.data.objects.new('c',cam); co.location=(-.75,-8.6,2.35); co.rotation_euler=(Vector((.08,0,1.83))-co.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(co); sc.camera=co
cam.dof.use_dof=True; cam.dof.focus_distance=7.8; cam.dof.aperture_fstop=1.6
sc.render.engine='CYCLES'; sc.cycles.samples=samp; sc.cycles.use_denoising=True; sc.render.resolution_x=res; sc.render.resolution_y=int(res*1.05); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.render.filepath=out
t=time.time(); bpy.ops.render.render(write_still=True); print('render',round(time.time()-t,1),'s; wierzchołki',sum(len(o.data.vertices) for o in bpy.data.objects if o.type=='MESH'))
bpy.ops.wm.save_as_mainfile(filepath=out.replace('.png','.blend'))
