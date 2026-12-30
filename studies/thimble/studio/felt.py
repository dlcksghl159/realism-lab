"""Shape and light the miniature. All authored distances are in mm.
Blender 4.5 LTS with its bundled numpy. Original code under MIT.
"""
import bpy
import numpy as np
from math import cos, sin, pi, tau, sqrt, copysign, radians
from mathutils import Vector, Euler, Matrix

V = Vector
unit = .001
origin = (0, 0, 0)
P = {}
WOOL = []
JOINTS = {}
FIBERS = []
COLORS = {}
levels = 1
thickness = 1
FLEECE = {"density": 1, "group": "all"}


def linear(k):
    s = int(k, 16) / 255
    return s / 12.92 if s <= .04045 else ((s+.055)/1.055)**2.4


def rgb(s):
    if not isinstance(s, str):
        return list(s)[:3] + [1.]
    return tuple([linear(s[i:i+2]) for i in (0, 2, 4)] + [1.])


def mix(a, b, t):
    t = max(0., min(1., t))
    return tuple(x+(y-x)*t for x, y in zip(rgb(a), rgb(b)))


def ramp(a, b, t):
    x = max(0., min(1., (t - a)/(b-a)))
    return x*x*(3-2*x)


def tilt(value, k):
    return copysign(abs(value)**k, value)


def configure(seed, samples, device, denoise=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for bucket in (P, WOOL, FIBERS, JOINTS, COLORS):
        bucket.clear()
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    s = scene.cycles
    s.samples = samples
    s.seed = seed
    s.use_animated_seed = False
    s.use_denoising = denoise
    s.use_adaptive_sampling = False
    s.max_bounces = 5
    s.diffuse_bounces = 2
    s.glossy_bounces = 4
    s.transmission_bounces = 3
    s.transparent_max_bounces = 6
    s.sample_clamp_indirect = 8
    s.caustics_reflective = False
    s.caustics_refractive = False
    if device != "CPU":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = device
        prefs.get_devices()
        for card in prefs.devices:
            card.use = card.type == device
        if not any(card.use for card in prefs.devices):
            raise ValueError("No " + device + " device")
        s.device = "GPU"
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.world = bpy.data.worlds.new("Window")
    scene.world.use_nodes = True
    sky = scene.world.node_tree.nodes.get("Background")
    sky.inputs["Color"].default_value = (.28, .43, .58, 1)
    sky.inputs["Strength"].default_value = .16
    return scene


def object_at(parent, name, data=None, at=origin, angles=origin, mat=None):
    obj = bpy.data.objects.new(name, data)
    obj.parent = parent
    obj.location = V(at) * unit
    obj.rotation_euler = Euler(tuple(radians(v) for v in angles))
    if mat:
        obj.data.materials.append(P[mat])
    bpy.context.scene.collection.objects.link(obj)
    return obj


def pivot(parent, name, at=origin, angles=origin):
    if name in JOINTS:
        raise ValueError("Duplicate pivot "+name)
    obj = object_at(parent, name, None, at, angles)
    obj.empty_display_size = .004
    JOINTS[name] = obj
    return obj


def setpose(k, loc=None, angles=None):
    joint = JOINTS[k]
    if loc is not None:
        joint.location = V(loc)*unit
    if angles is not None:
        joint.rotation_euler = Euler(tuple(radians(v) for v in angles))
    return joint


def shader(name, ink, rough=.54, metallic=0, coat=0, size=0, scale=2.4, fuzz=0,
           tint=False, tooth=.038, grain=None, shine=0):
    mat = bpy.data.materials.new(name)
    P[name] = mat
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    connect = mat.node_tree.links.new

    def node(kind, at):
        n = nodes.new("ShaderNode"+kind)
        n.location = at
        return n

    b = nodes.get("Principled BSDF")
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .105
    b.inputs["Sheen Weight"].default_value = fuzz
    b.inputs["Sheen Roughness"].default_value = .53
    if shine:
        b.inputs["Emission Color"].default_value = rgb(ink)
        b.inputs["Emission Strength"].default_value = shine
    palette = ink.split() if isinstance(ink, str) else [ink]
    color = rgb(palette[len(palette)//2])
    COLORS[name] = color
    b.inputs["Base Color"].default_value = color
    mat.diffuse_color = color
    mat.roughness = rough
    mat.metallic = metallic
    if len(palette)>1 or size:
        space = node("TexCoord", (-1420, -144)).outputs["Object"]

        def pattern(freq, y, ratio=None):
            source = space
            if ratio:
                mul = node("VectorMath", (-1200, y))
                mul.operation = 'MULTIPLY'
                mul.inputs[1].default_value = ratio
                connect(source, mul.inputs[0])
                source = mul.outputs[0]
            tex = node("TexNoise", (-997, y))
            tex.inputs["Scale"].default_value = 1000/freq
            tex.inputs["Detail"].default_value = 3.2
            tex.inputs["Roughness"].default_value = .61
            tex.inputs["Distortion"].default_value = .34
            connect(source, tex.inputs["Vector"])
            return tex.outputs["Fac"]
    if len(palette)>1:
        m = node("ValToRGB", (-725, 70))
        knots = m.color_ramp.elements
        knots[0].position = .24
        knots[-1].position = .76
        for i, shade in enumerate(palette):
            e = knots[0] if i==0 else knots[-1] if i==len(palette)-1 else knots.new(.24+.52*i/(len(palette)-1))
            e.color = rgb(shade)
        connect(pattern(scale, 0, grain), m.inputs[0])
        socket = m.outputs["Color"]
    if tint:
        attr = node("Attribute", (-602,384))
        attr.attribute_name = "Tint"
        if len(palette)>1:
            mult = node("MixRGB", (-259, 261))
            mult.blend_type = 'MULTIPLY'
            mult.inputs[0].default_value = 1.
            connect(socket, mult.inputs[1])
            connect(attr.outputs['Color'], mult.inputs[2])
            socket = mult.outputs[0]
        else:
            socket = attr.outputs['Color']
    if tint or len(palette)>1:
        connect(socket, b.inputs["Base Color"])
    if size:
        bump = node("Bump", (-316, -313))
        bump.inputs["Strength"].default_value = .47
        bump.inputs["Distance"].default_value = tooth*unit
        connect(pattern(size, -431, grain), bump.inputs["Height"])
        connect(bump.outputs["Normal"], b.inputs["Normal"])
    return mat


def mesh(parent, name, mat, xyz, faces, *, smooth=True, colors=None, at=origin,
         angles=origin, bevel=0, wool=None):
    geo = bpy.data.meshes.new(name)
    geo.from_pydata((np.asarray(xyz)*unit).tolist(), [], faces)
    geo.update()
    if smooth:
        geo.polygons.foreach_set("use_smooth", [True]*len(geo.polygons))
    if colors is not None:
        channel = geo.color_attributes.new(name='Tint', type='FLOAT_COLOR', domain='POINT')
        channel.data.foreach_set('color',np.asarray(colors,dtype=np.float32).ravel())
    obj = object_at(parent, name, geo, at, angles, mat)
    if bevel:
        m = obj.modifiers.new(name='Soft edge', type='BEVEL')
        m.width = bevel*unit
        m.segments = 3
        m.angle_limit = .36
        m.harden_normals = True
        obj.modifiers.new(name='Normals', type='WEIGHTED_NORMAL')
    if wool:
        WOOL.append((obj, mat, colors, wool))
    return obj


def grid(n, m, cyclic=True, flip=False, tube=False):
    faces = []
    for i in range(m if tube else m-1):
        for j in range(n if cyclic else n-1):
            k = (j+1) % n
            b = (i+1) % m
            r = (i*n+j, i*n+k, b*n+k, b*n+j)
            faces.append(r[::-1] if flip else r)
    return faces


def lathe(parent, name, mat, rings, *, segments=56, shape=None, paint=None,
          reverse=False, close=False, **kw):
    xyz, colors = [], [] if paint else None
    for i, ring in enumerate(rings):
        z, a, b = (*ring, ring[1])[:3]
        x, y = (tuple(ring[3:])+(0,0))[:2]
        for j in range(segments):
            t = tau*j/segments
            p = (x+a*cos(t), y+b*sin(t), z)
            if shape:
                p = shape(p,t,i)
            xyz.append(p)
            if paint:
                colors.append(rgb(paint(p,t,i)))
    faces = grid(segments,len(rings),flip=reverse,tube=close)
    return mesh(parent,name,mat,xyz,faces,colors=colors,**kw)


def ellipsoid(parent, name, mat, at, radii, *, segments=40, depth=None, exponent=1., **kw):
    a,b,c = radii
    depth = depth or max(8,segments//2)
    steps = []
    for j in range(depth+1):
        t = pi*(j/depth-.5)
        f = max(.0002,cos(t)**exponent)
        steps.append((c*tilt(sin(t),exponent),a*f,b*f))
    return lathe(parent,name,mat,steps,at=at,segments=segments,**kw)


def ring(parent, name, mat, at, radius, width, segments=64, sides=10, **kw):
    shape = []
    for j in range(sides):
        t = tau*j/sides
        shape.append((width*sin(t),radius+width*cos(t)))
    return lathe(parent,name,mat,shape,at=at,segments=segments,close=True,**kw)


def yarn(parent, name, mat, points, radius, *, loop=False, at=origin, angles=origin,
         taper=None, sides=8, smooth=True, **kw):
    # Parallel transport for the cross section. Use circular paths for closed hoops.
    p = [V(v) for v in points]
    axis = None
    xyz = []
    last = len(p)-1
    for i,v in enumerate(p):
        a = p[i-1] if i>0 or loop else v
        b = p[(i+1)%len(p)] if i<last or loop else v
        tangent = (b-a).normalized()
        if axis is None:
            ref = V((1,0,0)) if abs(tangent.x)<.8 else V((0,1,0))
            axis = tangent.cross(ref).normalized()
        else:
            axis = (axis-tangent*tangent.dot(axis)).normalized()
        thick = radius*(taper(i/last) if taper else 1)
        other = tangent.cross(axis)
        for j in range(sides):
            w = tau*j/sides
            xyz.append(tuple(v+thick*(axis*cos(w)+other*sin(w))))
    faces = grid(sides,len(p),tube=loop)
    if not loop:
        faces += [tuple(reversed(range(sides))),tuple(range(last*sides,len(p)*sides))]
    return mesh(parent,name,mat,xyz,faces,at=at,angles=angles,smooth=smooth,**kw)


def sample(fn, steps=18):
    return [fn(i/steps) for i in range(steps+1)]


def bezier(a,b,c,d,n=18):
    return sample(lambda x: V(a)*((1-x)**3)+V(b)*(3*(1-x)**2*x)+V(c)*(3*x*x*(1-x))+V(d)*(x**3),n)


def box(parent,name,mat,at,side,bevel=0,**kw):
    x,y,z=[s*.5 for s in side]
    xyz=[(a,b,c) for c in (-z,z) for b in (-y,y) for a in (-x,x)]
    faces=[(3,1,0,2),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)]
    return mesh(parent,name,mat,xyz,faces,at=at,bevel=bevel,**kw)
