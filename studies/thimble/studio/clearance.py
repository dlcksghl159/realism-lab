"""Audit the rigid toy. Evaluate selected closed pieces with the Blender BVH, in mm."""
import sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import bpy
from collections import Counter,defaultdict
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from felt import configure, JOINTS, V, unit
import model, boots


def surface(objects,layer=None):
    xyz=[]
    faces=[]
    for obj in objects:
        scale=obj.matrix_world
        g=obj.data
        start=len(xyz)
        xyz.extend(scale@v.co / unit for v in g.vertices)
        if layer=="cloth":
            faces.extend(tuple(i+start for i in p.vertices) for p in g.polygons
                         if p.center.z/unit > -6.85)
        else:
            faces.extend(tuple(i+start for i in p.vertices) for p in g.polygons)
    return xyz,BVHTree.FromPolygons(xyz,faces,epsilon=0.)


def meshes(parent,prefixes):
    return [obj for obj in JOINTS[parent].children_recursive if obj.type=='MESH'
            and obj.name.partition('.')[0] in prefixes]


def audit(actions,count):
    boot_names=['Sole','Welt','Oxhide','Piping','Shoelace','Eyelet']
    coat=[bpy.data.objects["Bell coat"]]
    pairs={k:meshes("Boot "+k,boot_names) for k in ("Near","Far")}
    assert all(len(pairs[k])>=8 for k in pairs)
    lower=meshes("Hips",['Plus fours','Sock','Knit rib'])
    hands=meshes("Chest",['Finger','Paw','Thumb'])
    board=meshes('Pack',['Satchel','Gusset','Gusset seam','Flap'])
    body=meshes("Chest",['Bell coat'])
    feet=meshes("Motion",['Sole'])
    ribbons=meshes("Loose end",['Ribbon'])
    tails=meshes("Tail",['Tail wire'])
    assert all([lower,hands,board,body,feet,ribbons,tails])
    for action in actions:
        events=defaultdict(list)
        separation=[]
        clearance=[]
        lift=[]
        offsets=[]
        for i in range(count):
            model.set_pose(action,i/count)
            bpy.context.view_layer.update()
            (a,na),(b,nb)=[surface(pairs[k]) for k in ("Near","Far")]
            gap=min(v[1] for v in b)-max(v[1] for v in a)
            separation.append(gap)
            lower_wall=surface(coat,'cloth')[1]
            for key,x,y in [
                ("boots",na,nb),
                ("coat",lower_wall,surface(lower)[1]),
                ("paws vs bag",surface(hands)[1],surface(board)[1]),
                ("paws vs cloth",surface(hands)[1],lower_wall),
                ("tail vs cloth end",surface(ribbons)[1],surface(tails)[1])
            ]:
                if x.overlap(y):
                    events[key].append(i)
            lift.append(min(v[2] for v in a+b))
            clearance.append(min(v[2] for v in surface(tails)[0]))
            for k in ['Near','Far']:
                ankle=JOINTS["Knee "+k].matrix_world@V((0,0,-boots.SHIN*unit))
                pivot=JOINTS["Boot "+k].matrix_world@V((0,0,boots.HEEL*unit))
                offsets.append((ankle-pivot).length/unit)
        print(action,count,"boot lateral separation",min(separation),"lowest sole",min(lift),
              "tail clearance",min(clearance),"socket mismatch",max(offsets))
        for key,indices in events.items():
            print(key,len(indices),indices[:34])
        yield events,min(lift),min(separation),min(clearance),max(offsets)


if __name__=='__main__':
    configure(1,1,"CPU")
    model.make("full")
    for bad, z, gap, tail, mismatch in audit(["rest","run"],96):
        assert not bad and abs(z)<.00001 and gap>.5 and tail>7 and mismatch<.0001
