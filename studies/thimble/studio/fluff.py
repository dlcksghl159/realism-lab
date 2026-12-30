"""Laboratory wool. Surface samples and frizzy curves anchored to each rigid piece."""
import bpy
import numpy as np
from felt import WOOL, FIBERS, COLORS, object_at, unit, shader


def normalize(v):
    return v / np.maximum(1e-11, np.linalg.norm(v, axis=-1, keepdims=True))


def scatter(obj, mat, colors, wool, density, rng):
    geo = obj.data
    geo.calc_loop_triangles()
    faces = np.empty(len(geo.loop_triangles)*3, dtype=np.int32)
    geo.loop_triangles.foreach_get("vertices", faces)
    faces = faces.reshape((-1,3))
    pos = np.empty(len(geo.vertices)*3, dtype=np.float32)
    normal = np.empty_like(pos)
    geo.vertices.foreach_get("co", pos)
    geo.vertices.foreach_get("normal", normal)
    pos = pos.reshape((-1,3))/unit
    normal = normal.reshape((-1,3))
    a, b, c = pos[faces[:,0]], pos[faces[:,1]], pos[faces[:,2]]
    area = np.linalg.norm(np.cross(b-a,c-a),axis=-1).astype(np.float64)*.5
    samples, length, width = wool[:3]
    grain = np.asarray(wool[3] if len(wool)>3 else (0,0,-.5),dtype=float)
    count = int(area.sum()*density*samples+.5)
    if count < 1:
        return 0
    tris = faces[rng.choice(len(area),count,p=area/area.sum())]
    # Uniform on each chosen triangle.
    w = rng.random((count,2))
    blend = np.where(w.sum(1,keepdims=True)>1, 1-w, w)
    blend = np.column_stack((blend, 1-blend.sum(1)))[:,:,None]
    at = np.sum(pos[tris]*blend,axis=1)
    n = normalize(np.sum(normal[tris]*blend,axis=1))
    if colors is not None:
        paint = np.sum(np.asarray(colors)[tris]*blend,axis=1)
    else:
        paint = np.tile(COLORS[mat], (count,1))
    paint[:,:3] *= rng.lognormal(-.035,.33,(count,1))
    # Each thread has a lay in the tangent plane, varied crimp and a loose end.
    q = rng.normal(0,.65,at.shape) + grain
    d = normalize(q-n*(q*n).sum(1,keepdims=True))
    side = np.cross(n,d)
    free = rng.random((count,1)) < .071
    h = length * rng.uniform(.53,1.48,(count,1)) * np.where(free,1.7,1.)
    raise_by = h * rng.uniform(.09,.44,(count,1)) * np.where(free,1.9,1.)
    if obj.name == "Hazelnut":
        # Comb the wool close around both glass beads.
        r = ((at[:,0]-11.97)**2+(np.abs(at[:,1])-12.24)**2+(at[:,2]-.52)**2)**.5
        crop = np.clip((r-2.66)*.61,.062,1.)[:,None]
        h *= crop
        raise_by *= crop
    wave = rng.uniform(.13,.35,(count,1))*h*side
    points = np.stack((
        at-n*.044-d*(.42*h),
        at+n*raise_by*.81-d*(.16*h)+wave*.1,
        at+n*raise_by*.96+d*(.19*h)-wave*.41,
        at+n*raise_by*np.where(free,1.3,.4)+d*(.46*h)+wave*.13,
        at+n*raise_by*np.where(free,1.45,-.09)+d*(.55*h)+wave*.4
    ),axis=1)
    radii = width * rng.uniform(.68,1.25,(count,1))*np.array([.76,1.,.99,.67,.095])
    data = bpy.data.hair_curves.new("Wool • "+obj.name)
    data.add_curves([5]*count)
    data.attributes['position'].data.foreach_set('vector',(unit*points).astype(np.float32).ravel())
    attr = data.attributes.new("radius", "FLOAT", "POINT")
    attr.data.foreach_set("value", (radii*unit).astype(np.float32).ravel())
    attr = data.attributes.new("Tint", "FLOAT_COLOR", "CURVE")
    attr.data.foreach_set("color",paint.astype(np.float32).ravel())
    obj = object_at(obj, "Carded "+obj.name, data, mat="Gossamer")
    FIBERS.append(obj)
    return count


def dress(density=1, seed=117):
    shader("Gossamer", "ffffff", rough=.8, tint=True, fuzz=.36)
    if not density:
        return 0
    rng = np.random.default_rng(seed)
    return sum(scatter(*record,density,rng) for record in WOOL)
