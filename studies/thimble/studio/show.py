"""Make an original felt mouse for Thimble. Run from Blender with --help for options."""
import argparse
import json
import math
import sys
import time
from pathlib import Path

import bpy
sys.dont_write_bytecode = True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from felt import configure, object_at, V, unit, rgb, JOINTS, FIBERS
from fluff import dress
import model


def options():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--dir",type=Path, default=Path(".local/thimble"))
    p.add_argument("--name",default="portrait")
    p.add_argument("--camera", choices=("side","room","portrait","front","detail","back","face"),default="room")
    p.add_argument("--samples", type=int, default=32)
    p.add_argument("--size", type=int, default=960)
    p.add_argument("--device",default="CPU")
    p.add_argument("--width",type=float)
    p.add_argument("--seed",type=int,default=13)
    p.add_argument("--raw",action="store_true")
    p.add_argument("--density",type=float,default=1)
    p.add_argument("--action",default="rest")
    p.add_argument("--phase",type=float,default=0)
    p.add_argument("--angle",type=float)
    p.add_argument("--exposure",type=float,default=0)
    p.add_argument("--parts",default="full")
    p.add_argument("--opaque",action="store_true")
    return p.parse_args(sys.argv[sys.argv.index("--")+1:])


def point(ob,target,axis="-Z"):
    ob.rotation_euler = (V(target)*unit-ob.location).to_track_quat(axis,"Y").to_euler()


def light(name, eye, aim, color, energy, width, height=0):
    data = bpy.data.lights.new(name, "AREA")
    lamp = object_at(None,name,data,at=eye)
    data.energy = energy
    data.color = rgb(color)[:3]
    data.size = unit*width
    data.shape = "RECTANGLE" if height else "DISK"
    if height:
        data.size_y = unit*height
    point(lamp,aim)
    return lamp


def light_rig():
    light("High window", (86,-138,198), (5,0,62), "ffebcc", .97, 128, 80)
    light("Linen bounce", (180,76,90), (6,-8,57), "ffe5ce", .28, 124)
    light("Rim", (-99,75,160), (3,2,54), "ffc98f", 1.4, 68, 80)
    light("North", (-165,-94,108), (0,0,47), "b2d7ff", .42, 102, 147)
    light("Card", (64,-186,95), (8,-6,67), "fff3da", .12, 24, 54)


def aim(scene,p):
    angles = {
        "side": (0,0,(-7,0,47),143),
        "front": (71,4,(0,0,47),125),
        "back": (-105,5,(0,0,47),133),
        "room": (24,6,(-5,0,47),130),
        "portrait": (41,5,(0,0,59),116),
        "detail": (30,2,(5,0,66),72),
        "face": (30,2,(4,0,66),37)
    }
    az,up,focus,w = angles[p.camera]
    if p.angle is not None:
        az=p.angle
    if p.width:
        w=p.width
    d=380
    theta, pitch = math.radians(az),math.radians(up)
    eye = V(focus)+V([math.sin(theta)*math.cos(pitch),-math.cos(theta)*math.cos(pitch),math.sin(pitch)])*d
    camera = bpy.data.cameras.new('Portrait lens')
    scene.camera = object_at(None,"Camera",camera,at=eye)
    camera.type = 'ORTHO'
    camera.ortho_scale = w*unit
    camera.clip_start = .005
    camera.clip_end = 5
    scene.render.resolution_x = p.size
    scene.render.resolution_y = p.size
    point(scene.camera, focus)
    return az,up,focus,w


def main():
    start=time.perf_counter()
    opts=options()
    opts.dir.mkdir(parents=True,exist_ok=True)
    scene=configure(opts.seed,opts.samples,opts.device,not opts.raw)
    scene.view_settings.exposure=opts.exposure
    scene.render.film_transparent=not opts.opaque
    model.make(opts.parts)
    model.set_pose(opts.action,opts.phase)
    fibers=dress(opts.density)
    light_rig()
    view=aim(scene,opts)
    built=time.perf_counter()
    print("Built",len(bpy.data.objects),"objects with",fibers,"threads and",len(JOINTS),"joints.")
    path = opts.dir/(opts.name+".png")
    scene.render.filepath=str(path.resolve())
    bpy.ops.render.render(write_still=True)
    print(json.dumps(dict(view=view, build_s=round(built-start,3),
          render_s=round(time.perf_counter()-built,3), threads=fibers, file=path.name)))


if __name__=="__main__":
    main()
