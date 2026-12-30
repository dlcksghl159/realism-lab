# A sprung seat and a live head

[Try the cab](https://dlcksghl159.github.io/realism-lab/pivots/#cab) · [Inputs](trace.js) · [All conditions](cabs.tsv) · [Tilted crest](crest.tsv) · [Model](cab.py)

**Use one preference and resolve the active seat on every vehicle change.** Give the tracking origin and camera the same optional seat motion. In our two cabs this preserves a sideways look and applies travel once. A missing or misidentified seat still needs a binding. No global switch can infer an arbitrary vehicle’s intended node from its slot number alone.

The [German player](https://forum.giants-software.com/viewtopic.php?t=185422) wanted both movements without editing each vehicle. A [published FS22 modification](https://github.com/JanCraymer/FS22_HeadtrackingCameraSuspension/blob/master/HeadtrackingCameraSuspension.lua) relinks the tracking node when the setting changes. The [source reading](reading.md#which-part-of-the-camera-moved) explains the version and limits. This exercise is a developer test. It cannot verify a release, diagnose a particular installation or promise a universal player setting.

## Trace a single sample

Use column vectors. The rightmost map acts first. For this example, units are mm, +Y up, +X right and forward along −Z. Positive yaw looks right. Roll rotates around +Z. The display uses the inverse of the final eye pose.

| Map | Meaning |
| --- | --- |
| C | Cab into world, including chassis pose |
| M | Neutral tracking origin into cab, aligned at the authored rest eye |
| D | Seat displacement in those neutral axes, identity when disabled |
| H | Tracked eye relative to the calibrated tracking origin, including lean |
| E | Eye into world, `E = C M D H` |

Here `D` translates by `(0,s,0)`. This is virtual motion on a stationary tracking setup. If the hardware already reports motion from a physical platform, establish what its base includes before adding anything.

1. On entry resolve the cab, rest mount, live suspension and tracking reference. Reject a missing node, the wrong kind of node or an old vehicle ID. Keep tracking available and indicate unavailable suspension. A global preference can remain on for the next compatible vehicle.
2. For a common display sample, evaluate the cab and seat, then consume the tracked pose in the selected origin. A tracking provider can supply the latest predicted pose for the intended display time. Keep its time and revision. The replay supplies exact samples.
3. Give the final camera writer a single target. With camera parent `P`, write `inverse(P) E` locally. If `P = C M D`, the local write is just `H`. Adding another lift here doubles travel. Reparenting also needs the correct local rest offset.
4. Toggle at rest and at the crest. Compare the full on and off poses after every writer. Then switch vehicles while the preference stays on, switch back with it off and try a newly activated tracker. Clear state tied to the old rig. Separate head input from any smoothing of optional seat travel.

This needs a validated binding per active rig and one shared preference. With a cached neutral origin and pure lift, the extra world displacement is its up column times `s`. If switching instantly at our crest, the camera jumps **80 mm**. A ramp can reduce that jump and add lag. A separately adjustable or disabled effect matters for [players who reduce camera motion](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117). We tested the instantaneous switch only.

## Why a camera can be under the seat and still lose the bump

Suppose the writer expresses a pose from the old tracking origin `O = C M` in the new parent `P = O D`. The local pose becomes `inverse(P) O H`. Applying the parent restores

```text
P inverse(P) O H = O H
```

The correct seat motion just disappeared. This particular failure needs a live writer. Even a tracked identity pose can trigger it. A different [German case](https://www.modding-welt.com/forum/thread/20669-seat-suspension-funktioniert-nur-teilweise/) involved a copied index. We put A’s seat in slot 2 and B’s in slot 1. A third rival uses the previous suspension sample.

These are paired eye lifts in mm in cab B. The first B sample is the crest, immediately after a zero reading on A. For the second column we repeat the same arrival without a tracking writer. The last column resumes the tracked sequence. See the full replay with `--trace`.

| Setup | B at 4, turning | B at 4, tracking off | B at 5, turning |
| --- | ---: | ---: | ---: |
| Seat first | 80 | 80 | 54 |
| Old tracking origin | 0 | 80 | 0 |
| Slot 2 everywhere | 0 | 0 | 0 |
| Previous lift | 0 | 0 | 80 |

A single stationary view matches three different faults. Compare the untracked run and the next frame before editing the hierarchy. Inspect the binding even at rest, when valid and missing seats can both predict zero lift.

## What a sideways look misses

For seat-first, the on-minus-off eye vector in neutral seat axes is `d = (0,s,0)`. For head-first it is `R_head d`. Subtract positions at the **same** tracked pose. A path through time also includes the driver’s own translation. With pure yaw the two answers agree for any yaw and any lean. All 39 paired yaw samples passed both orders.

Roll the head by `φ` around +Z before yaw. The discrepancy has length `2 |s sin(φ/2)|`. At 90° yaw and 30° roll the two orders give

| Order | X | Y | Z | Total travel |
| --- | ---: | ---: | ---: | ---: |
| Seat first | 0 | 80 | 0 | 80 mm |
| Head first | 0 | 69.282 | −40 | 80 mm |

The length check still passes. A physical bolt fixed at `(720, −20, −60)` relative to the neutral mount lands at **(336.95, 294.05)** in the correct view and **(362.75, 300.97)** with head-first travel. That is a 26.72 px gap on the 800 × 500 logical frame. In eye coordinates the lens uses `u = 400 + 440 x/(−z)` and `v = 250 − 440 y/(−z)`. It has a 30 mm near plane and 59.21° vertical field of view. The [control](check.py) that moves the bolt with a lost bump reduces a 51.61 px gap to zero. Keep a separate cab mark.

## Read the complete comparison

The replay uses 13 phases on A, then B starting at phase 4, then A starting at 8. Each visit wraps once through all 13. We repeat this with tracking absent, tracked but still, a moving turn and the turn with 30° roll. The four profiles, nine rules and 39 pairs make 1,404 on/off comparisons. They are constructed counterexamples. Counts describe this input grid only.

The [summary](cabs.tsv) below is for the tilted turn. Each column counts faults in 39 pairs. Full pose compares the absolute on and off positions and relative orientation angle as well as their displacement. The separate point calculation in [cab.py](cab.py) reconstructs three axes from endpoint positions. It shares the input samples and conventions. It cannot validate calibration.

| Camera rule | Wrong length | Wrong vector | Wrong full result |
| --- | ---: | ---: | ---: |
| Seat first | 0 | 0 | 0 |
| Head first | 0 | 27 | 27 |
| Old tracking origin | 27 | 27 | 27 |
| Twice | 27 | 27 | 27 |
| Copied slot | 9 | 9 | 9 |
| Previous lift | 36 | 36 | 36 |
| World up | 0 | 9 | 9 |
| Frozen tracking | 0 | 0 | 39 |
| Previous mount on entry | 0 | 0 | 2 |

The copied slot was unbound for all 13 B samples. Only nine had nonzero travel. World up fails on B’s 12° bank. Frozen tracking cancels out of the paired vector. The previous mount similarly hides up to **232.51 mm** of absolute error in the tilted run. A’s and B’s rest yaws differ but their up vectors in cab coordinates match. The shared rule met all checks in 156 pairs across four profiles.

**Change the pivot before generalizing.** In an extra control, a hinge 700 mm below a still eye rolls 6°. With pivot `p` in the neutral axes use `D = T(p) R T(−p)`. The eye moves 73.27 mm and rotates 6°, despite zero translation at the hinge. A height-only camera cannot reproduce this. For a real moving mount with cab-space poses `S_now` and `S_rest`, a possible target is `C S_now inverse(S_rest) M H`. Check whether the art calls for inheriting that rotation. Additional mounts, non-rigid parents, late updates, tracking loss, clipping and comfort need separate tests.
