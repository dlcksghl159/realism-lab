"""Offline replay of motion, recorded engine observations and two-layer screen masks."""
import base64
from collections import Counter
import csv
import json
from math import cos, dist, radians, sin, sqrt, tan
from pathlib import Path
import sys
import zlib

sys.dont_write_bytecode = True
from model import A, B, FRACTIONS, N, RESERVE, RUNS, angle, display, simulate, tables

HERE = Path(__file__).resolve().parent
SIZE = 832, 454
TESTS = [
    ("jump","offset","guard",0), ("jump","query","guard",0), ("jump","query","guard",13),
    ("jump","blend","bare",0), ("jump","hold","offset",0), ("turn","hold","guard",8),
    ("refuse","guess","guard",8), ("wrap","long","guard",12), ("aim","guard","sync",1),
    ("loaded","carry","guard",0), ("loaded","clear","guard",0)
]


def records(file):
    with (HERE / file).open(encoding="utf-8", newline="") as stream:
        yield from csv.DictReader(stream, delimiter="\t")


def compare_motion():
    for runs, names in [(RUNS, ("core.tsv", "frames.tsv")), (RESERVE, ("reserve.tsv", "loaded.tsv"))]:
        for name, contents in zip(names, tables(runs)):
            assert (HERE / name).read_text(encoding="utf-8") == contents, name
    for f in FRACTIONS:
        for t in range(N+1):
            for scene in ("turn", "wrap", "refuse"):
                normal = "turn" if scene == "refuse" else scene
                goal = display(normal, "hold", t, f)[1]
                kept = display(scene, "guard", t, f)[1]
                assert angle(goal.body, kept.body) <= .1
            for scene in ("jump", "loaded"):
                pose, view = display(scene, "guard", t, f)
                assert angle(pose.actor, view.body) < 1e-6 and view.pos == B
                assert view.wing == (54 if scene == "loaded" else 12)


def engine():
    # Independent expectations for the world transforms of a parent and its descendants.
    expected = {(rig, "sample", tick, f) for rig in ("keep","before","after")
                for tick in (-1, 0, 1) for f in (0,.25,.5,.75)}
    expected.update((rig, stage, 0, -1.) for rig in ("free", "held")
                    for stage in ("mid","requested","reset","evaluated","placed"))
    for row in records("engine.tsv"):
        rig, stage = row["rig"], row["stage"]
        tick, phase = int(row["tick"]), float(row["phase"])
        expected.remove((rig, stage, tick, phase))
        if stage == "sample":
            actor = mount = body = -60 if tick < 0 else 60
            u = 0 if tick < 0 else phase if tick == 0 and rig != "after" else 1
            x, z = [a+(b-a)*u for a,b in zip(A,B)]
            seen = axis = faced = -60 + 120*u
        else:
            x, z = A if stage == "mid" else B
            actor = seen = -60 if stage == "mid" else 60
            axis = mount = -60 if rig == "held" and stage != "placed" else actor
            faced = body = mount + (16 if stage in {"mid", "requested", "reset"} else 0)
        target = [actor, mount, body, x, z, seen, x+.36*sin(radians(axis)),
                  z+.36*cos(radians(axis)), faced]
        observed = [float(v) for v in list(row.values())[4:]]
        assert len(target) == len(observed)
        assert max(abs(a-b) for a,b in zip(target, observed)) < .00002, row
    assert not expected


def order():
    expected = {(rig, t, f) for rig in ("none", "early", "late", "twice", "delayed")
                for t in (-1, 0, 1, 2) for f in (0, .25, .5, .75)}
    for row in records("order.tsv"):
        rig, t, f = row["rig"], int(row["tick"]), float(row["phase"])
        assert row["stage"] == "sample"
        expected.remove((rig, t, f))
        actor = -60 if t < 0 else 60
        u = 0 if t < 0 else f if rig == "none" and t == 0 else 1
        x, z = (a+u*(b-a) for a, b in zip(A, B))
        shown = -60+120*u
        prior = t < 0 or rig == "delayed" and t == 0
        partial = t == 0 and rig in ("none", "early") or t == 1 and rig == "delayed"
        # The 16-degree local turn lives below the actor. An early reset
        # leaves the previous local angle at one endpoint of the draw pair.
        carry = 1 if prior else 1-f if partial else 0
        goal = [actor, actor, actor+16*prior, x, z, shown,
                x+.36*sin(radians(shown)), z+.36*cos(radians(shown)), shown+16*carry]
        observed = [float(v) for v in list(row.values())[4:]]
        assert len(goal) == len(observed)
        assert max(abs(a-b) for a,b in zip(goal, observed)) < .00002, row
    assert not expected


def project(view, camera):
    # Compute the beak endpoint with a yaw/pitch camera, independently of the JS basis.
    eye, target, vfov = [
        ((.15,1.67,7.3),(-.18,.78,0),30.2),
        ((-.5,8.8,1.1),(-.2,.2,0),29),
        ((-4.3,2.65,-5.8),(-.92,.7,-.1),34)
    ][camera]
    theta = radians(view.body)
    tip = (view.pos[0]+1.49*sin(theta), 1.239, view.pos[1]+1.49*cos(theta))
    x,y,z = [p-e for p,e in zip(tip,eye)]
    dx,dy,dz = [t-e for t,e in zip(target,eye)]
    span = sqrt(dx*dx+dz*dz)
    length = dist(eye,target)
    horizontal = (-x*dz+z*dx)/span
    along = (x*dx+z*dz)/span
    vertical = (y*span-along*dy)/length
    depth = (y*dy+along*span)/length
    scale = SIZE[1]*.5/(tan(radians(vfov/2))*depth)
    return SIZE[0]*.5 + horizontal*scale, SIZE[1]*.5 - vertical*scale


def evidence():
    expected = {(scene,a,b,t,c) for scene,a,b,t in TESTS for c in range(3)}
    packed = {r["shot"]:r["deflate_base64"] for r in records("masks.tsv")}
    for row in records("views.tsv"):
        scene,a,b = row["scene"],row["a"],row["b"]
        tick,cam = int(row["tick"]),int(row["view"])
        expected.remove((scene,a,b,tick,cam))
        key = "-".join((scene,a,b,str(tick),str(cam)))
        binary = base64.b64decode(packed.pop(key), validate=True)
        decoder = zlib.decompressobj(-15)
        n = SIZE[0]*SIZE[1]
        pixels = decoder.decompress(binary, n+1)
        assert decoder.eof and not decoder.unused_data and len(pixels)==n
        counts = Counter(pixels)
        assert all(v < 128 and (v&7) <= 4 and ((v>>3)&7) <= 4 for v in counts)
        xor = sum(freq for v,freq in counts.items() if bool(v&7) != bool(v&56))
        rgb = sum(freq for v,freq in counts.items() if v&64)
        assert xor == int(row["outline_xor"]) and rgb == int(row["rgb_changes"])
        tips = []
        for tag,mode,shift in [("a",a,0),("b",b,3)]:
            for name,code in [("beak",2),("letter",3),("pin",4)]:
                total = sum(freq for v,freq in counts.items() if (v>>shift)&7 == code)
                assert total == int(row[name+"_"+tag]), (key,name)
            tips.append(project(display(scene,mode,tick,.25)[1],cam))
        assert abs(dist(*tips) - float(row["tip_shift_px"])) <= .00001
        if scene=="jump" and a=="query" and tick==0:
            assert xor==rgb==0
        if scene=="jump" and a=="query" and tick==13:
            assert xor > 0 and rgb > 0
    assert not expected and not packed


def browser():
    data = []
    for scene, modes in (RUNS | RESERVE).items():
        for mode in modes:
            for f in FRACTIONS:
                frames = []
                for t in range(N+1):
                    p, v = display(scene,mode,t,f)
                    prev = simulate(scene,mode,t-1)[0].root
                    if simulate(scene,mode,t)[1]:
                        prev = p.root
                    root = prev + f*((p.root-prev+180)%360-180)
                    root = (root+180)%360-180
                    frames.append([p.actor,p.offset,p.root,p.turn,p.phase,p.lead,p.chest,*v.pos,
                                   v.body,root,v.wing])
                data.append([scene, mode, f, frames])
    return {"tests":TESTS,"size":SIZE,"animation":data}


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Use Python without -O.")
    if sys.argv[1:] == ["--browser"]:
        print(json.dumps(browser(), separators=(",",":")))
    else:
        compare_motion()
        engine()
        order()
        evidence()
        print("Verified motion, engine samples, projected landmarks and the paired screen masks.")
