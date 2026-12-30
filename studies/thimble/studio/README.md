# A thimble, a thread and two planted feet

![Three views. The cap catches a warm light, the scarf changes direction, the pack carries a spool.](turn.webp)

Render the whole character with one command from the project root. Use Blender 4.5 LTS. The script clears the scene **inside this background process** and generates its own materials, meshes, hair curves and cameras. It needs no input assets. Pick a new name for each output.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/studio/show.py -- --dir .local/toy --name first --size 768 --samples 32 --action run --phase 0.25
```

Choose `--action rest` for the idle clip, `--density 0` to omit the extra wool or `--camera detail` for the eye. Try `--camera side --width 128` to line up with the [study](../cloth/). The default device here is CPU.

## What we looked at

- **Animal.** The [Woodland Trust](https://www.woodlandtrust.org.uk/trees-woods-and-wildlife/animals/mammals/wood-mouse) and [PTES](https://ptes.org/get-informed/facts-figures/wood-long-tailed-field-mouse/) describe the coat, eye and ear proportions and the lighter underside. We kept a dark bead and a pale wedge under the nose. The boots, posture and occupation are inventions.
- **Making a toy.** [Needle felting](https://www.berginandbath.co.uk/post/make-a-needle-felted-mouse), [a puppet maker’s account of choosing fabric](https://www.sofst.org/puppets-magic-how-daniel-byrne-turns-textiles-into-characters/) and [animators on wool](https://www.cartoonbrew.com/stop-motion/styles-in-animation-felt-stop-motion-215313.html) suggested different jobs for the surface. The loose ends catch the rim light. Tightly trimmed wool leaves the eye clear. The cloth under it carries the broad color change.
- **Rendering.** [A cloth sheen model](https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_sheen.pdf) and [research on cloth at different scales](https://sites.cs.ucsb.edu/~lingqi/publications/paper_sig24cloth.pdf) made us separate reflection from geometry. We used Blender's own Principled shader and procedural curves. These papers provide context for the comparison. We did not implement their models.

The choices and geometry here are ours. No source images, meshes, textures or motion files are included.

## Find a seam

| Try changing | File | What should stay |
| --- | --- | --- |
| Shape of the muzzle, ear cup, blush or eye rim | [model.py](model.py) | A clean edge around the bead as the head turns |
| Dimples in the cap, placket and button threads | [wardrobe.py](wardrobe.py) | The brass lip and stitching separate from the wool |
| Buckle, spool, forearms or curling tail | [kit.py](kit.py) | The hand clears the bag when swinging back |
| Coat grain, velvet, lathe and tube construction | [felt.py](felt.py) | Rough cloth beside sharp metal |
| Curl or density of loose fibers | [fluff.py](fluff.py) | Roots stay attached across the stride |
| Hip, boot lift and ear timing | [boots.py](boots.py) | The foot itself stays on the desk in stance |
| Five studio lights or the lens | [show.py](show.py) | A repeatable view when measuring a change |

The assembly grows around 28 rigid pivots. For the measured toy, 119,745 five-point strands lie along local surfaces. We sample triangles in proportion to area, reflect random barycentric pairs back into the triangle and interpolate normals and colors. Project a chosen lay direction with variation onto the tangent plane. Bend each strand into and out of the cloth and taper the last segment. The hairs move with their parent. A test of loose dynamics would need another model.

## Why the first step failed

The ankle socket lies 6.86 mm above the local sole origin. The visible flat contact lies 3.12 mm forward of that origin. Tilting the shoe moves the ankle **and** the tip. Solving to a marker on the ground instead of the ankle can seem fine until toe-off.

We kept upper and lower leg lengths of 11.33 and 10.84 mm. Place the sole first, rotate the ankle offset with the shoe and look at the distance from hip to ankle. A bent two-link solution needs a distance between 0.49 and 22.17 mm. The knee bends forward. Distances beyond the limit need a different request.

| Request | Contact fraction | Heel lift coefficient | Largest span on 24 poses | Largest span on 24,000 phases |
| --- | ---: | ---: | ---: | ---: |
| First | 3/8 | 11.29 mm | 22.377 mm | 22.400 mm |
| Revised | 1/3 | 7.90 mm with early bias | 21.794 mm | 21.856 mm |

The old pose 10 reached 22.336 mm and pose 23 reached 22.377. [Compare the requests](reach.py). We adjusted several variables together, including hip phase, height and foot rotation. This is a feasible alternative. We did not isolate a single cause.

For one moving foot, let `p` be the stride fraction, `d` the contact fraction and `u = max(0, (p − d)/(1 − d))`. The unrotated center travels by `54 × (d/2 − p + u³(10 − 15u + 6u²))` mm relative to the actor. The quintic term brings the foot through a full stride in swing with zero first and second derivatives at each end. While planted, the negative linear term cancels an actor moving 54 mm per stride. A different playback speed or travel distance breaks that cancellation.

## Check the fit

```sh
python -B -S studies/thimble/studio/reach.py
blender -b --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/studio/clearance.py
```

On each clip we sampled 96 phases. Both had minimum sole height zero and lateral separation of the tested boot pieces at least 0.596 mm. Minimum tail height was 7.23 mm at rest and 8.17 in motion. The two ankle constructions agreed within 0.000005 mm.

[The intersection check](clearance.py) tests selected source meshes, before modifiers and fibers. It looks for triangle intersections between boots, paws and pack, paws and coat, trouser or sock and coat, loose scarf and tail. The coat test omits the bottom return with local face centers below −6.85 mm. A joint hidden inside another piece, a stray hair, untested accessories or an overlap between samples can escape the test. The distance and intersection checks answer different questions.

## Read the markers

[poses.json](poses.json) records millimeters after updating the hierarchy. X points forward, Z up, the observer looks along positive Y. For the side lens, the origin projects to `(426, 666)` on a 768 square, measured from the top left. Project a point to `(426 + 6X, 666 − 6Z)`. The two sets of boot markers give center, front and back on the flat sole. The nose tip marker is at the center of the nose bead. The hip marker belongs to the moving skeleton. The motion parent is fixed at zero in these drawings. See [model.json](model.json) for the other lenses.

## Rebuild the three views

Use the first command with size 1024 and 96 samples. We used `--device OPTIX` for the plate.

| Name | Additional arguments |
| --- | --- |
| `card-gaze` | `--camera front --angle 77 --width 120 --phase 0.30` |
| `card-run` | `--camera side --angle 8 --action run --phase 0.395833333333333 --width 122` |
| `card-away` | `--camera back --angle -145 --width 119 --phase 0.625` |

Run `node studies/thimble/studio/turn.mjs .local/toy` with Playwright Chromium and ImageMagick 7. The layout adds soft ground shadows and a ruler at the scale of the middle view. The measurements use the transparent renders and the actual joint transforms.
