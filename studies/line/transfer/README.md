# The missing turn

[A working miniature](https://dlcksghl159.github.io/realism-lab/bench/) · [23.5 s in Godot](https://dlcksghl159.github.io/realism-lab/bench/#film) · [Download the kit](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/rolling-stock.zip) · [Use the marker test in another engine](../../../skills/realism-lab/references/transfer.md)

The shaft on this locomotive should touch the crosshead throughout each turn. Exporting the linkage at 60 intervals took 854 keys. Our first import looked convincing until we stopped the wheel. Where the two parts should meet, we could see daylight.

| Native optimizer, 311 keys | Pinned times and wheel edit, 618 keys |
| --- | --- |
| ![Two piston marks in Godot, 1.2534 mm apart](../../../docs/bench/piston.webp) | ![The same camera and time, marks coincident at displayed precision](../../../docs/bench/pinned.webp) |

Both captures are from Godot 4.8 at 47/60 of a revolution. In the [viewer](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston), select **Optimized**, **All keys** and **Pinned** without moving the playhead. Try **Jump to peak** under each metric. For the default import the surface and joint peaks occur at different times.

## What shipped

- The [workshop](../../../examples/line/) ships a dense one-second GLB and a 60 Hz Godot preset that preserves keys. It derives the other clips on duplicates in memory. A pinned position test plus a wheel edit saved 236 keys on this engine while keeping the maximum sampled joint gap under 0.006 mm. The edit depends on a known constant-speed turn. We measured key counts and alignment. Runtime cost and memory savings are open questions.
- A [separate path study](paths.md) shows a small case where identical speed through a turn is enough for the middle key to vanish. A 25 mm lift missed a corner by 3.214 mm. Two different seven-key versions behaved differently.
- A [material study](materials.md) takes the engine from 75 draw submissions to 14 in a fixed Three.js view. A lookup needs its own sampling rules. We also ship a version with editable roughness and metalness factors. A fresh Godot import of all 23 files caught a separate precision issue with the long stand.
- [Reproduction instructions](reproduce.md) include the original plans, file generation, native readers, press-to-compare example and frame capture.

## Test geometry

The [plan](../transfer-plan.md) starts at the decoded game mesh. Its existing quantization is shared. The frame carries four drivers, two coupling rods, two connecting rods, two crossheads and two piston shafts. The [linkage](../../../web/line/drive.mjs) drives the [game poses](../../../web/line/pose.mjs) directly. Each exported rigid part instead has its own local mesh and pivot in metres. Wheel radius is 10.5 mm for the engine, 6 mm for the wagon. The clock holds the chassis stationary.

```text
side view, local millimetres                      +Y
                                                   ↑
forward ←    piston             cab                │     +X
            ─────╴○═════════════○                   └──────→
                 ( O )       ( O )                   +Z toward viewer
                  −20.5       20.5
          engine origin 0        link +47       wagon origin +83
```

One positive revolution about Z corresponds to travel of 2πr toward −X. The far and near cranks differ in phase. The moving demo applies translation separately to keep phase tied to signed distance. The Godot workshop enlarges the common parent 100 times. The source assets remain in metres.

## What to measure

One uniform grid of 720 intervals, extra interval midpoints and both endpoints produced **737 distinct times**. Ten additional requests revisited times in a different order. Each reader was asked for the same times. We disabled playback looping while checking the last sample so that 1.0 could not silently wrap to 0.0.

1. **Motion.** Transform the same original vertices with the analytical and the recorded transforms. Take the maximum Euclidean separation over all parts and times. For a rigid triangle at any one time, an interior point's displacement is a convex combination of vertex displacements. A vertex bound covers that triangle at that instant. We make no continuous-time claim.
2. **Joints.** Check ten pairs of points in XY, five per side. The front and rear crank pins meet the coupling rod. The rear pin and the slide meet the two ends of a connecting rod. The shaft end meets its socket. Stacked parts intentionally sit at different Z depths. The live piston gauge uses the far shaft pair only.
3. **Storage.** Check local point sets separately, using the worst nearest-neighbour distance in both directions within each body. Scale this bound by the largest singular value of its recorded transform. Add per-body motion and storage bounds before taking the maximum. This test covers vertex sets. It cannot detect a retessellated face, bad normals or a remapped UV by itself.
4. **Acceptance.** The budget is 0.020 mm. The [follow-up plan](optimization-plan.md) reserves 0.003 mm for storage, leaving 0.017 mm for each of motion and joint alignment. The seam and repeat-seek limits are 0.0001 mm. These values reflect our miniature and camera. Choose tolerances again for your scene.

## Choose a source cadence

We used [typed tracks and Three.js interpolants](measure.mjs) before writing the files. All distances below are maximum sampled errors in mm on the full engine. The key count includes both endpoints of each changing channel.

| Authored intervals per second | Total keys | Surface | Worst joint |
| --- | ---: | ---: | ---: |
| 8 | 126 | 0.330918 | 0.326062 |
| 16 | 238 | 0.084455 | 0.082922 |
| 24 | 350 | 0.038123 | 0.036977 |
| 30 | 434 | 0.024676 | 0.023704 |
| 60 | 854 | 0.006164 | 0.005930 |
| 120 | 1,694 | 0.001544 | 0.001484 |
| 60, wheels at 4 | 630 | 0.006164 | 0.005930 |

[All four meshes](sweep.json) · [Editable GLB writer](build.mjs) · [Rotation and loop handling](motion.mjs)

The four-interval wheels looked promising in memory. An independent [GLTFLoader playback](device.json) also passed. But after import in [Blender 4.5.11 LTS](base-blender.json) at a 24 fps scene rate, the sparse candidate put a rim vertex **0.177218 mm** out of position. Full-rate rotation brought this down to **0.006165 mm** for the whole train engine. The phase at the same time matters even if consecutive orientations describe the same arc. This comparison measures the reader's output without attributing the result to a particular interpolation algorithm.

## Choose a reader preset

We then fixed the source at 60 intervals. Godot 4.8 returned the following [sampled motion](base-godot.json). These are the actual playback track counts, summed over channels. Precision rows hold the import rate at 60 Hz. The parameter affects the optimizer's decisions. Its numeric value is not a distance limit on the mechanism.

| Import | Keys | Surface (mm) | Joint (mm) | Within budget |
| --- | ---: | ---: | ---: | :---: |
| Default | 202 | 0.970314 | 0.954832 | No |
| 30 Hz, optimizer off | 434 | 0.024676 | 0.023704 | No |
| 60 Hz, precision 3 | 311 | 1.254034 | 1.253414 | No |
| 60 Hz, precision 4 | 495 | 0.098362 | 0.090688 | No |
| 60 Hz, precision 5 | 513 | 0.051094 | 0.051094 | No |
| 60 Hz, precision 6 | 513 | 0.051094 | 0.051094 | No |
| **60 Hz, optimizer off** | **854** | **0.006165** | **0.005929** | **Yes** |
| 120 Hz, optimizer off | 1,694 | 0.006165 | 0.005929 | Yes |

Sampling an existing 60-interval clip twice as often gave us twice the intermediate keys without restoring any of the missing curvature. Authoring at 120 intervals in the first experiment had changed the curve itself.

The [smaller engine](other-godot.json) reproduced the default drift and passed with our chosen import. The wagon needed only seven keys to pass under the default optimizer. It has a simpler mechanism with just two rotating axles. The [other Blender imports](other-blender.json) passed at full source cadence. None of these tests measure time to load or draw.

## Can we still cut keys?

In a [second test](contact-plan.md), we edited duplicates of the full-rate, unoptimized native clip. The [results](contacts.json) show what survived. The first edit operated only on straight position segments, within 0.005 mm at the original times. The wheel edit retained a quarter turn per interval only on named, constant-rate wheels. We measured the result on the complete assembly after both changes.

| Godot edit | Keys | Missing requested times¹ | Surface (mm) | Joint (mm) |
| --- | ---: | ---: | ---: | ---: |
| Intact | 854 | 0 | 0.006165 | 0.005929 |
| Native defaults | 311 | 12 | 1.254034 | 1.253414 |
| Native tight settings | 776 | 8 | 0.024676 | 0.024675 |
| Positions | 842 | 1 | 0.006165 | 0.005929 |
| Positions with pins | 842 | 0 | 0.006165 | 0.005929 |
| Positions with pins at 0.050 mm tolerance | 611 | 0 | 0.055345 | 0.053205 |
| Quarter turns only | 630 | 0 | 0.006165 | 0.005929 |
| **Positions with pins and quarter turns** | **618** | **0** | **0.006165** | **0.005929** |

¹ Two times per position track, 0.25 and 0.75 s. A missing key does not by itself mean a missed gameplay event. The native optimizer was given no pin information.

A [last run with the shipping settings](workshop.json) included the different mesh settings and embedded images. The upper bound on sampled motion plus point-set drift for the intact and pinned full engines was 0.006752 mm or less. Use the dense source across tools. Test a smaller runtime copy after import. Recheck each camera, assembly, animation blend and target build separately.
