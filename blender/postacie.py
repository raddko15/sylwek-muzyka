# Modele 3D do sceny próbnej. Wymaga Blendera jako modułu: pip install bpy
# python blender/postacie.py public/modele geralt mokka baltazar
# Każda postać to osobne ruchome części (glowa, oczy, usta, lewa, prawa, nogaL, nogaP, ogon); ruchy liczy public/scena3d.js.
import bpy, math, sys, os
from mathutils import Vector, noise
KAT, KTO = os.path.abspath(sys.argv[1]), sys.argv[2:]
HZ, VOX = 2.4, .034
lin = lambda h: [x/12.92 if x < .04045 else ((x+.055)/1.055)**2.4 for x in (int(h[i:i+2], 16)/255 for i in (1, 3, 5))]+[1]
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(max(0, min(1, (x-a)/(b-a))))
mix = lambda a, b, t: [a[i]+(b[i]-a[i])*t for i in range(4)]
materialy = {}
def mat(h, r=.5, **k):
    n = h+str(r)
    if n not in materialy:
        m = materialy[n] = bpy.data.materials.new(n); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']
        p.inputs['Base Color'].default_value = lin(h); p.inputs['Roughness'].default_value = r
        for a, b in k.items(): p.inputs[a.replace('_', ' ')].default_value = b
    return materialy[n]
def futro():
    if 'futro' not in materialy:
        m = materialy['futro'] = bpy.data.materials.new('futro'); m.use_nodes = True; n = m.node_tree; p = n.nodes['Principled BSDF']; c = n.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'Kolor'
        n.links.new(c.outputs[0], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .8
    return materialy['futro']
def gladko(o, m=None):
    for p in o.data.polygons: p.use_smooth = True
    if m: o.data.materials.append(m)
    return o
def kula(loc, s, m=None, seg=24, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg//2, location=loc, rotation=rot); o = bpy.context.object; o.scale = s; return gladko(o, m)
def stozek(loc, r, h, rot, s=(1, 1, 1), m=None, czub=.18):
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=r, radius2=r*czub, depth=h, location=loc, rotation=rot); o = bpy.context.object; o.scale = s; return gladko(o, m)
def rura(pts, r, m=None, tap=None, gest=8):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u = True; sp.order_u = min(4, len(pts)); sp.resolution_u = gest
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = tap[i] if tap else 1
    o = bpy.data.objects.new('c', cu); bpy.context.scene.collection.objects.link(o)
    if m: cu.materials.append(m)
    return o
def zlacz(obs, nazwa, os_=None, remesh=False, kolor=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if remesh:
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = VOX; s = o.modifiers.new('s', 'SMOOTH'); s.factor = .6; s.iterations = 6
        for x in ('r', 's'): bpy.ops.object.modifier_apply(modifier=x)
        a = o.data.color_attributes.new('Kolor', 'FLOAT_COLOR', 'POINT')
        for v in o.data.vertices: a.data[v.index].color = kolor(v.co)
        o.data.materials.clear(); gladko(o, futro())
    if os_:
        bpy.context.scene.cursor.location = os_; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    o.name = o.data.name = nazwa; return o
def dziecko(d, r):
    bpy.context.view_layer.update(); d.parent = r; d.matrix_parent_inverse = r.matrix_world.inverted(); return d
# ---------- usta: cienkie płatki ułożone na powierzchni głowy (promień od przodu), z kształtami "otwarte" i "smutek" ----------
def na_glowie(g, x, z, d):
    o = Vector((x, -4, HZ+z))-g.location; ok, p, n, _ = g.ray_cast(o, Vector((0, 1, 0)))
    if not ok or p.y+g.location.y > .1: ok, p, n, _ = g.closest_point_on_mesh(Vector((x, -.7, HZ+z))-g.location)
    return p+n*d+g.location
def rob_usta(g, z0, szer=.27, glebia=.25, kly=False, jezor=False, wargi='#2a1820', nos=-.13):
    STANY = ('zamkniete', 'otwarte', 'smutek')
    def gora(x, st): # linia warg: miękkie „w” z kącikami do góry albo podkówka
        a = abs(x)/szer
        if st == 'smutek': return z0-.02-.13*a**2
        return z0-.05*math.sin(math.pi*min(1, a*.95))+.12*max(0, a-.62)**1.3*(1.2 if st == 'otwarte' else 1)
    def dol(x, st):
        a = min(1, abs(x)/(szer*.86)); return gora(x, st)-(glebia*(1-a**2.4)**.75 if st == 'otwarte' else .002)
    W_ = szer*.86
    platy = [ # (kolumny, wiersze, punkt(u -1..1, v 0..1, stan) -> (x, z), odstęp(u, v), kolor)
        (28, 8, lambda u, v, st: (u*W_, gora(u*W_, st)*(1-v)+dol(u*W_, st)*v), lambda u, v: .006, '#4a1020'),
        (16, 5, lambda u, v, st: (u*W_*.62, dol(u*W_*.62, st)+(glebia*.42*(1-u*u)**.6*v if st == 'otwarte' else 0)), lambda u, v: .011, '#ff7f93'),
        (36, 2, lambda u, v, st: (u*szer*1.16, gora(u*szer*1.16, st)+(v-.5)*.03*(1-.75*abs(u)**3)), lambda u, v: .016, wargi),
        (2, 6, lambda u, v, st: (u*.011, (nos-.03)*(1-v)+gora(0, st)*v), lambda u, v: .014, wargi)]
    if kly: platy += [(6, 4, lambda u, v, st, s=s: (s*.085+u*.032*(1-v*.85), gora(s*.085, st)-(.085*v if st == 'otwarte' else .002*v)), lambda u, v: .02, '#fffdf5') for s in (1, -1)]
    if jezor: platy.append((14, 14, lambda u, v, st: (.05+u*.1*(1-max(0, v-.62)**2*4.4)**.5, gora(.05, 'otwarte')-.05-v*(.3 if st == 'otwarte' else .24 if st == 'zamkniete' else .02)), lambda u, v: .02+.045*(1-u*u)*min(1, v*3)*(1-v**4), '#ff7f93'))
    wierz, sciany, mats, ksztalty = [], [], [], {st: [] for st in STANY}
    for i, (K, R, f, d, kol) in enumerate(platy):
        b0 = len(ksztalty['zamkniete'])
        for st in STANY:
            for r_ in range(R+1):
                for k in range(K+1):
                    u, v = k/K*2-1, r_/R; ksztalty[st].append(na_glowie(g, *f(u, v, st), d(u, v)))
        for r_ in range(R):
            for k in range(K): a = b0+r_*(K+1)+k; sciany.append((a, a+K+1, a+K+2, a+1)); mats.append(i)
    os_ = Vector((0, -.8, HZ+z0)); me = bpy.data.meshes.new('usta'); me.from_pydata([p-os_ for p in ksztalty['zamkniete']], [], sciany); o = bpy.data.objects.new('usta', me); o.location = os_; bpy.context.scene.collection.objects.link(o)
    kolory = []
    for *_, kol in platy:
        if kol not in kolory: kolory.append(kol); me.materials.append(mat(kol, .55))
    for p, i in zip(me.polygons, mats): p.material_index = kolory.index(platy[i][4]); p.use_smooth = True
    o.shape_key_add(name='Basis')
    for st in STANY[1:]:
        sk = o.shape_key_add(name=st); sk.value = 0
        for i, p in enumerate(ksztalty[st]): sk.data[i].co = p-os_
    return o
W, CZ = lin('#f7f1e4'), lin('#17131a')
def oczy(t, dx=.33, z=.13, y=-.6, skala=1):
    l = []
    for s in (1, -1):
        e = Vector((s*dx, y, HZ+z)); k = skala
        l += [kula(e, (.225*k, .2*k, .255*k), mat('#fffdf5', .15)), kula(e+Vector((-s*.03, -.125, 0))*k, (.18*k, .088*k, .205*k), mat(t, .2)),
              kula(e+Vector((-s*.035, -.18, 0))*k, (.112*k, .04*k, .16*k), mat('#0d0a10', .1)), kula(e+Vector((.045, -.205, .075))*k, (.045*k, .02*k, .052*k), mat('#ffffff', .3, Emission_Color=(1, 1, 1, 1), Emission_Strength=1), 12)]
    return zlacz(l, 'oczy', (0, y, HZ+z))
def zwierz(k, glowa, kglowa, kcialo, klapa, knoga, dod_glowa, oko, usta, ogon=None, kogon=None, dod_cialo=(), brew='#3d342a', oczy_=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); materialy.clear()
    cialo = zlacz([kula((0, .03, 1.1), (.6, .5, .7)), kula((0, -.05, .85), (.66, .56, .5)), kula((0, 0, 1.66), (.38, .34, .3))], 'cialo', (0, 0, 0), True, kcialo)
    g = zlacz(glowa(), 'glowa', (0, 0, 1.8), True, kglowa); dziecko(g, cialo)
    czesci = dod_glowa()
    for s in (1, -1): czesci.append(rura([na_glowie(g, s*x, z, .012) for x, z in ((.17, .5), (.25, .55), (.35, .57), (.46, .53), (.56, .43))], .028, mat(brew, .8), [.6, 1, 1.1, .9, .5]))
    dziecko(zlacz(czesci, 'detale'), g); dziecko(oczy(oko, **(oczy_ or {})), g)
    dziecko(rob_usta(g, **usta), g)
    for s, n in ((-1, 'lewa'), (1, 'prawa')):
        dziecko(zlacz([rura([(s*.36, 0, 1.52), (s*.62, -.02, 1.44), (s*.8, -.06, 1.2), (s*.88, -.1, .98)], .165, None, [1.15, 1.05, 1, 1]), kula((s*.9, -.12, .9), (.2, .2, .22)), kula((s*.8, -.26, .95), (.08, .1, .09))], n, (s*.44, 0, 1.5), True, klapa), cialo)
        dziecko(zlacz([kula((s*.34, -.03, .42), (.27, .28, .36)), kula((s*.36, -.22, .14), (.26, .38, .15))], 'nogaL' if s < 0 else 'nogaP', (s*.32, 0, .6), True, knoga), cialo)
    if ogon: dziecko(zlacz(ogon(), 'ogon', (0, .42, .6), True, kogon), cialo)
    if dod_cialo: dziecko(zlacz(dod_cialo(), 'stroj'), cialo)
    n = sum(len(o.data.vertices) for o in bpy.data.objects)
    bpy.ops.export_scene.gltf(filepath=f'{KAT}/{k}.glb', export_format='GLB', export_yup=True, export_animations=False, export_texcoords=False, export_apply=False)
    print(k, n, 'wierzcholkow', os.path.getsize(f'{KAT}/{k}.glb')//1024, 'KB')
baza = lambda: [kula((0, 0, HZ), (.92, .8, .78)), kula((.42, -.18, HZ-.2), (.46, .5, .42)), kula((-.42, -.18, HZ-.2), (.46, .5, .42))]
def wasy(): return [rura([(s*.3, -.84, HZ-.22+k*.05), (s*.7, -.95, HZ-.18+k*.11), (s*1.1, -.86, HZ-.2+k*.2)], .01, mat('#ffffff', .5), [1, .8, .3]) for s in (1, -1) for k in (-1, 0, 1)]
def mucha(h, w): return [*[stozek((s*.17, -.42, 1.7), .16, .3, (0, -s*math.pi/2, 0), (1, .5, 1), mat(h, .5)) for s in (1, -1)], kula((0, -.45, 1.7), (.075, .065, .08), mat(w, .5))]

def geralt():
    F, D, J, R = lin('#8f8069'), lin('#3d342a'), lin('#e6d8bd'), lin('#d99a8c')
    def glowa(): return baza()+[kula((.17, -.68, HZ-.24), (.25, .22, .19)), kula((-.17, -.68, HZ-.24), (.25, .22, .19)), kula((0, -.6, HZ-.4), (.2, .2, .13)), *[stozek((s*.56, .02, HZ+.74), .36, .78, (.05, s*.36, 0), (1, .55, 1)) for s in (1, -1)]]
    def kg(p):
        x, y, z = p.x, p.y, p.z-HZ; n = noise.noise(p*5)*.035; ax = abs(x); c = F
        if z > .2:
            for k, w in ((0, .055), (.21, .046), (.4, .038)): c = mix(c, D, (1-ss(w*.6, w*1.5, abs(ax-k-.12*(z-.4)+n)))*ss(.3, .42, z)*(1-ss(.72, .82, z))*(ax < .62))
        if ax > .55 and y > -.62 and z < .32: c = mix(c, D, (1-ss(.02, .06, abs(((z+.18*(ax-.6)+n+.42) % .2)-.1)))*ss(.62, .74, ax)*ss(-.55, -.4, z))
        if y > .15: c = mix(c, D, (1-ss(.03, .07, abs(((z+n) % .26)-.13)))*ss(.15, .35, y)*(1-ss(.55, .7, z)))
        c = mix(c, J, (1-ss(.75, 1.1, (x/.47)**2+((z+.3)/.27)**2+n))*(1-ss(-.35, -.2, y)))
        if z > .55 and y < .02: c = mix(c, R, ss(.6, .72, z)*(1-ss(.98, 1.08, z))*(1-ss(.1, .17, abs(ax-(.5+.36*(z-.5)))))*(1-ss(-.12, -.02, y)))
        return c
    def kc(p):
        x, y, z = p; n = noise.noise(p*4)*.05; c = mix(F, D, (1-ss(.03, .08, abs(((z+.25*abs(x)+n) % .27)-.135)))*ss(.34, .48, abs(x)+max(0, y)*.9)*(1-ss(1.6, 1.7, z)))
        return mix(c, J, (1-ss(.8, 1.1, (x/.4)**2+((z-.95)/.55)**2+n))*(1-ss(-.3, -.1, y)))
    kl = lambda p: mix(mix(F, D, 1-ss(.03, .07, abs(((p.z+noise.noise(p*4)*.04) % .24)-.12))), J, 1-ss(1.0, 1.08, p.z))
    kn = lambda p: mix(F, J, 1-ss(.2, .28, p.z+noise.noise(p*4)*.04))
    og = lambda: [rura([(0, .4, .55), (.4, .85, .35), (.95, .8, .5), (1.15, .65, 1.0), (1.0, .6, 1.4), (1.2, .55, 1.62)], .13, None, [1.1, 1, 1, 1, 1, .9])]
    ko = lambda p: D if p.z > 1.42 else mix(F, D, 1-ss(.05, .1, abs(((p.z+p.x*.9) % .3)-.15)))
    zwierz('geralt', glowa, kg, kc, kl, kn, lambda: wasy()+[kula((0, -.9, HZ-.13), (.095, .06, .062), mat('#c9707a', .3))], '#d8b62f', dict(z0=-.33, kly=True), og, ko, lambda: mucha('#ff6b57', '#c9402f'))

def mokka():
    F, D, J = lin('#c08a4b'), lin('#2e2521'), lin('#e6bd84')
    PY = -.98
    def glowa(): return [kula((0, .02, HZ+.02), (.84, .76, .76)), kula((.36, -.16, HZ-.22), (.42, .46, .4)), kula((-.36, -.16, HZ-.22), (.42, .46, .4)), kula((0, -.66, HZ-.2), (.33, .42, .24)), kula((0, -.92, HZ-.17), (.24, .2, .18)), kula((0, -.62, HZ-.42), (.23, .34, .13)), *[stozek((s*.47, .1, HZ+.92), .36, 1.0, (.02, s*.16, 0), (1, .5, 1), None, .1) for s in (1, -1)]]
    def kg(p):
        x, y, z = p.x, p.y, p.z-HZ; n = noise.noise(p*4)*.05; ax = abs(x); c = F
        c = mix(c, D, ss(.42, .62, z+n+.25*max(0, y))) # czapka i uszy
        c = mix(c, D, ss(.1, .4, y+n)*ss(-.35, -.05, z))
        if z > .7 and y < .12: c = mix(c, lin('#d9a684'), ss(.72, .84, z)*(1-ss(1.18, 1.3, z))*(1-ss(.1, .19, abs(ax-(.42+.13*(z-.6)))))*(1-ss(-.06, .02, y)))
        c = mix(c, J, (1-ss(.7, 1.2, ((ax-.34)/.33)**2+((z-.14)/.34)**2))*(1-ss(-.4, -.2, y))*.55)
        c = mix(c, J, (1-ss(.42, .66, ax+n))*(1-ss(-.42, -.28, z))*(1-ss(-.3, -.1, y))*.9)
        c = mix(c, D, (1-ss(-.86, -.62, y+n))*(1-ss(.0, .1, z))*ss(-.42, -.3, z)*(1-ss(.26, .36, ax)))
        return mix(c, D, (1-ss(.05, .13, ax+n))*(1-ss(-.62, -.45, y))*(1-ss(.38, .55, z))*.8)
    def kc(p):
        x, y, z = p; n = noise.noise(p*4)*.06; c = mix(F, D, ss(-.05, .2, y+n)*ss(.6, .85, z)); return mix(c, J, (1-ss(.8, 1.15, (x/.4)**2+((z-1.0)/.6)**2+n))*(1-ss(-.3, -.1, y)))
    kl = lambda p: mix(F, J, 1-ss(.95, 1.1, p.z+noise.noise(p*4)*.05)); kn = lambda p: mix(F, J, 1-ss(.2, .35, p.z+noise.noise(p*4)*.05))
    og = lambda: [rura([(0, .4, .6), (.12, .75, .5), (.3, 1.05, .7), (.42, 1.1, 1.15), (.4, .95, 1.5)], .19, None, [.7, 1.1, 1.35, 1.1, .35])]
    ko = lambda p: mix(F, D, ss(.7, 1.1, p.z+noise.noise(p*5)*.2))
    dod = lambda: [kula((0, -1.11, HZ-.08), (.125, .085, .085), mat('#17131a', .25))]
    obroza = lambda: [rura([(.42*math.cos(a), .38*math.sin(a)-.01, 1.7) for a in [i*math.pi/8 for i in range(18)]], .055, mat('#ff6b57', .5), None, 3), kula((0, -.44, 1.6), (.09, .04, .09), mat('#f2c14e', .3, Metallic=.6))]
    zwierz('mokka', glowa, kg, kc, kl, kn, dod, '#8a5426', dict(z0=-.34, szer=.25, glebia=.22, jezor=True, wargi='#0f0b0e', nos=-.1), og, ko, obroza, '#1d1613', dict(dx=.31, z=.17, y=-.56, skala=.92))

def baltazar():
    B, C, G, S = lin('#f4f1ec'), lin('#2b2b33'), lin('#8c2f45'), lin('#262230')
    def glowa(): return baza()+[kula((0, -.62, HZ-.24), (.34, .34, .22)), kula((0, -.55, HZ-.42), (.24, .24, .13)), *[kula((s*.66, .05, HZ+.62), (.25, .15, .25)) for s in (1, -1)]]
    def kg(p):
        x, y, z = p.x, p.y, p.z-HZ; n = noise.noise(p*4)*.03; ax = abs(x); c = B
        c = mix(c, C, (1-ss(.17, .23, abs(ax-(.33+.12*z)+n)))*ss(-.4, -.28, z)*(1-ss(.0, .3, y-.3*z)))
        c = mix(c, C, ss(.35, .55, y+n)*ss(.12, .22, ax))
        d = (ax-.7)**2+(z-.68)**2
        if ax > .5 and z > .42: c = mix(C, B, 1-ss(.012, .03, d)) if y < .03 else C
        return c
    kc = lambda p: mix(G, W, (1-ss(.02, .07, abs(p.x)-.27*ss(.7, 1.55, p.z)))*(1-ss(-.25, -.15, p.y))*ss(.72, .8, p.z))
    kl = lambda p: mix(mix(G, W, 1-ss(1.06, 1.09, p.z)), C, 1-ss(1.0, 1.03, p.z)); kn = lambda p: mix(S, CZ, 1-ss(.24, .28, p.z))
    dod = lambda: [kula((0, -.95, HZ-.13), (.125, .075, .08), mat('#17131a', .25))]
    def stroj(): # klapy, guziki, chusteczka
        l = mucha('#f2c14e', '#d69a1e')
        for s in (1, -1): l.append(rura([(s*.24, -.33, 1.66), (s*.33, -.47, 1.42), (s*.2, -.58, 1.12), (s*.04, -.62, .82)], .05, mat('#6d2034', .6), [.8, 1.5, 1.1, .3]))
        return l+[kula((.03, -.625, z), (.035, .02, .035), mat('#f2c14e', .3), 12) for z in (.78, .62)]
    zwierz('baltazar', glowa, kg, kc, kl, kn, dod, '#7a4a22', dict(z0=-.34, szer=.29), None, None, stroj, '#17131a')
os.makedirs(KAT, exist_ok=True)
for k in KTO: globals()[k]()
