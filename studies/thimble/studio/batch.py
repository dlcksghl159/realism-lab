"""Make the two sprite strips and matched comparisons in the same Blender session.

Blender 4.5 LTS. Samples and rig are independent of the preview scripts.
Do not mix incomplete or differently configured directories when measuring cost.
"""
import sys
from pathlib import Path
import json
import time

import bpy
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from show import options, light_rig, configure, aim
from felt import V, unit, FIBERS, JOINTS
import model
from fluff import dress


def record_markers(action, i):
    p = i/24
    model.set_pose(action, p)
    bpy.context.view_layer.update()
    def at(key, local=(0,0,0)):
        obj = JOINTS[key]
        return [round(v, 5) for v in (obj.matrix_world @ (V(local)*unit))/unit]
    return dict(action=action, step=i, joint=at("Hips"), head=at("Head"), tip=at("Head",(25.04,0,-4.86)),
                near=at("Boot Near",(3.12,0,0)), far=at("Boot Far",(3.12,0,0)),
                nearToward=at("Boot Near",(11.31,0,0)), farToward=at("Boot Far",(11.31,0,0)),
                nearBack=at("Boot Near",(-5.07,0,0)), farBack=at("Boot Far",(-5.07,0,0)))


def views():
    # Vary order across poses to avoid always charging the first render to one type.
    for angle, action, items in [(0,"run",range(24)), (0,"rest",range(24)), (52,"run",[1,7,10,16]),
                                (52,"rest",[0,7,13,18]), (30,"rest",[0])]:
        for i in items:
            primary = angle==0 and action=="rest" and i>0
            quartet = [(True,13),(False,13),(False,307),(True,307)]
            if primary:
                quartet = quartet[:1]
            elif i%2:
                quartet = [(False,13),(True,13),(True,307),(False,307)]
            for full,seed in quartet:
                yield angle,action,i,full,seed


def batch(p):
    start = time.perf_counter()
    p.dir.mkdir(exist_ok=True,parents=True)
    root = p.dir.resolve()
    scene=configure(13,p.samples,p.device,not p.raw)
    model.make("full")
    count=dress(1)
    light_rig()
    scene.render.use_persistent_data=True
    p.camera="side"
    p.width=128
    aim(scene,p)
    camera=scene.camera
    cameras={}
    for angle in (0,52,30):
        p.camera="face" if angle==30 else "side"
        p.width=40 if angle==30 else 128
        p.angle=angle
        view=aim(scene,p)
        cameras[angle]=(scene.camera,view)
    meta=dict(blender=bpy.app.version_string, device=p.device, size=p.size, samples=p.samples,
              denoising=not p.raw,threads=count,views={k:d for k,(_,d) in cameras.items()})
    with (root/"model.json").open("x",encoding="utf-8") as f:
        json.dump(meta,f,indent=2)
    poses=[record_markers(k,i) for k in ["run","rest"] for i in range(24)]
    with (root/"poses.json").open("x",encoding="utf-8") as f:
        json.dump(poses,f,indent=2)
    # Warm up without recording the render time as a treatment cost.
    scene.camera=camera
    scene.cycles.samples=min(6,p.samples)
    bpy.ops.render.render()
    scene.cycles.samples=p.samples
    with (root/"render.tsv").open("x",encoding="utf-8",newline="") as report:
        report.write("image\tazimuth\tclip\tindex\tfibers\tseed\tseconds\n")
        for k,(angle,action,i,full,seed) in enumerate(views()):
            scene.camera=cameras[angle][0]
            model.set_pose(action,i/24)
            scene.cycles.seed=seed
            for obj in FIBERS:
                obj.hide_render=not full
            letter="w" if full else "s"
            name=f"{action}{i:02d}-{angle}-{letter}{seed}.png"
            path=root/name
            if path.exists():
                raise FileExistsError(name)
            scene.render.filepath=str(path)
            before=time.perf_counter()
            bpy.ops.render.render(write_still=True)
            cost=time.perf_counter()-before
            report.write(f"{name}\t{angle}\t{action}\t{i}\t{int(full)}\t{seed}\t{cost:.4f}\n")
            report.flush()
            print("Repeat",k+1,name,round(cost,3),"seconds",flush=True)
    print("Batch duration",round(time.perf_counter()-start,2))


if __name__=="__main__":
    batch(options())
