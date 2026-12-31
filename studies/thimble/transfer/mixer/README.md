# Who brings the boot back?

Run to pose 10 and switch to Rest. On Thimble’s smallest animation set, one extra call before changing mixers decides whether the boot lands or hangs in the air.

**For an immediate switch, stop the old action while its mixer still owns the toy.** Start the incoming action and evaluate its pose before drawing. The display pose can be mid-flight. Here one full-body action controls the character at a time.

~~~js
outgoing.stop()
const incoming = mixer.clipAction(nextClip).reset().play()
incoming.time = seconds
mixer.update(0)
~~~

[Original test plan](../before.md) · [Reproduce the measurements](records.md) · [Node reader](sample.mjs)

## Five ways to leave a pose

We used Three.js r180 [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) on seven exports. Each trial began on a fresh copy. We opened each action on its own, then paired every one of 24 outgoing poses with every one of 24 incoming poses, both ways. All 336 cold starts came within 0.000016 mm of the source. The investigation threshold was 0.05 mm.

| Before the next action starts | Mixer for the next action | Switches over threshold out of 8,064 |
| --- | --- | ---: |
| Stop | Same | 0 |
| Disable | Same | 0 |
| Disable | New, same toy | 1,728 |
| Disable, update the old mixer by zero seconds | New, same toy | 0 |
| Stop | New, same toy | 0 |

All failures went from Run to Rest. In **sparse**, the near sole at Run 10 stayed 1.170 mm above the desk. Its ankle attachment missed the shin end by 19.563 mm at Rest 0. Adding the four boot tracks in **feet** cured that error but left the chest 3.750 mm forward. **upper** fixed the chest alone. All four exports with both sets of tracks passed, including the shaded file. Changing the display pose gave no measurable advantage in these switches.

[Disabling](https://threejs.org/docs/pages/AnimationAction.html) keeps an action’s clock. In r180, [stopping](https://github.com/mrdoob/three.js/blob/r180/src/animation/AnimationMixer.js#L117-L176) releases its bindings and restores a property when the last user lets go. An [update](https://github.com/mrdoob/three.js/blob/r180/src/animation/AnimationMixer.js#L638-L667) can also bring back the saved value through [the unused weight](https://github.com/mrdoob/three.js/blob/r180/src/animation/PropertyMixer.js#L194-L210). Skip both steps and a new mixer inherits a posed toy. The incoming clip leaves properties it never animates untouched.

## What a short fade costs

![A blended shin reaches below the boot socket at 50 ms. Bending the knee closes the mismatch.](leg.svg)

On the final file we tried a [100 ms crossfade](https://github.com/mrdoob/three.js/blob/r180/src/animation/AnimationAction.js#L312-L344) with both clocks running. In every one of the 1,152 pairs the largest single-tick movement of either sole fell. In every pair a shin and its boot attachment separated by more than the tolerance somewhere in the fade.

| Destination | Median largest sole step, cut | Median largest sole step, fade | Range of peak socket distances, fade |
| --- | ---: | ---: | ---: |
| Rest | 11.720 mm | 3.768 mm | 0.473–2.364 mm |
| Run | 11.720 mm | 3.503 mm | 0.474–2.364 mm |

Between ordinary keys, the largest distance at the halfway samples was just 0.0111 mm. During the fade the boot position and leg rotations mix separately. Look at the red point in the drawing. It overshoots the socket. The meshes could overlap.

**When the boot path matters**, [solve the two leg angles](knees.mjs) after mixing. We kept the blended boots and moved the knees up to 2.618 mm. All 11,520 intermediate leg samples reached their targets with residuals below 0.000001 mm. The helper restores the mixer’s angles after drawing. It assumes this toy’s planar joints and forward knee. We did not test joint limits, mesh clearance, foot sliding on moving ground or what a viewer notices.

[Check the data offline](records.md) · [Studio leg geometry](../../studio/boots.py)
