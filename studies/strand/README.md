# Why does the tassel stretch when I turn?

Grab one point on a 72 cm strand, move the hand away and bring it back. At 60 Hz, six solves in one large step left the tip of one elastic cord **77.92 mm** from our finer path on average by RMS distance. Spreading the same solves across six time steps cut the deviation to **20.51 mm**. It also took nearly twice the CPU time here.

[Try the solver](../../skills/realism-lab/scripts/strand.mjs) · [Check a character rig](../../skills/realism-lab/references/animation.md#finish-the-silhouette) · [Reproduce](#reproduce)

## What to do in a scene

- **A 2D scarf tip.** Drive the pin from the final neck transform, including squash and turns. Keep the simulation in a consistent world or character frame. Move the camera without moving the character. Subpixel camera movement should never pump energy into the scarf. Round the rendered outline only where the art needs it.
- **A 3D lantern chain.** Mark the last attachment on the glove, move the shoulder, and look from above and from the side. A correct tip can hide links passing through the sleeve. Test the pose that reverses fastest. For an actual lamp, compare a rigid pendulum and an authored pose as well.
- **An interruption.** Split a normal frame across the new pose. For a teleport, translate the stored positions with the root. For a rigid reorientation, apply the same rotation to the rest directions and velocity, or initialize a plausible new pose. A camera cut on its own leaves a world-space chain alone. Freeze, coast or reset decorative motion deliberately on pause.

Check the timing of contact independently of the decoration. A hanging chain alone cannot establish how heavy a character looks. In a [study of judgments of lifted mass](https://doi.org/10.1080/17470210902730597) the surrounding motion and playback conditions affected judgments. That was a study of lifters. Our test measures a moving line of points, with no judgment of weight, comfort or preference.

## Count time steps and solver passes separately

We adapted the distance constraints in [Macklin, Müller and Chentanez, 2016](https://mmacklin.com/xpbd.pdf) and the time split in [Small Steps in Physics Simulation, 2019](https://mmacklin.com/smallsteps.pdf). Each substep advances velocity, samples the pin, predicts position and solves adjacent lengths in order from root to tip. A pass repeats only the length corrections. After all passes in that substep the displacement gives the new velocity.

For edge length `r`, rest length `L`, inverse masses `wa, wb`, compliance `c` in m/N **per edge** and substep `h`, use the following update. The multiplier starts at zero each substep and survives all passes inside it.

```text
a = c / h²
change = (L − r − a × multiplier) / (wa + wb + a)
multiplier += change
point A moves by −wa × change × unit(B − A)
point B moves by  wb × change × unit(B − A)
```

The pin has zero inverse mass. Degenerate edges use their previous direction. Gravity in our test is 9.81 m/s² downward. We multiply the old velocity by `exp(−1.7h)` before adding gravity. Uniform drag helps compare a settling path, with no model of air flow or friction.

```js
import { strand } from '../../skills/realism-lab/scripts/strand.mjs'

const tail = strand([[0, 0], [0, -0.12], [0, -0.24]], [0.02, 0.04], 0.002)
const oldX = 0, newX = 0.01
tail.step(1 / 60, u => [oldX + u * (newX - oldX), 0], [0, -9.81],
  { substeps: 3, passes: 2, drag: 1.7 })
const renderedTip = tail.pos.at(-1).slice()
tail.relocate([4, 1])  // Rebase the whole strand after a translation.
```

Check that the two pin poses exist on the same timeline. Interpolation between known poses can be practical. Holding the **last** pose at the start of every substep artificially advances it. In our 24 cases linear pin sampling beat that shortcut in 22. In both 12-link rigid cases at 30 Hz the shortcut happened to be closer. Preserve those exceptions before adopting a rule.

## How much accuracy did six solves buy?

Each row below averages the per-path root-mean-square tip distance across **the same 24 paths**. The baseline has one integration with six solver passes. The other six-solve cases use more integrations with fewer passes each. The last row is a separate cost comparison.

| Substeps | Passes each | Pin during frame | Mean RMS tip distance |
| ---: | ---: | --- | ---: |
| 1 | 6 | End | 90.060 mm |
| 2 | 3 | Known curve | 52.203 mm |
| 3 | 2 | Known curve | 37.049 mm |
| 6 | 1 | Known curve | 21.521 mm |
| 6 | 1 | Linear | 21.727 mm |
| 6 | 1 | Held at end | 27.566 mm |
| 1 | 12 | End | 65.928 mm |

**Stretch can point the wrong way.** At 60 Hz with six rigid links in 3D, holding the end pose during six substeps reduced the largest sampled length distortion from 0.83% to 0.68% but increased tip deviation from 11.16 to 27.07 mm. A soft edge should also stretch under load. Across all cases, six smaller steps on the curve gave *larger* peak strain than six passes in six cases and smaller tip distance in all 24. Decide whether the tip path, local strain or contact matters more.

### What we held fixed

Two or three dimensions, six or twelve edges, 0 or 0.004 m/N per edge, and 30, 60 or 120 updates per second. A strand has 120 g distributed equally over free points and another 25 g at the tip. It starts straight down from rest, moves through a 1.2 s arc and settles until two seconds. The [path function](swing.mjs) is sampled at substep ends. Each comparison uses the same dimension, count, material parameters and display times. Doubling the number of compliant edges changes the total series compliance. These tests do not identify a best link count.

The numerical reference has 1,920 substeps per second and 12 passes per substep. We compare against 960 with eight passes and 3,840 with sixteen at 120 shared samples per second. Across eight distinct strand motions, the largest RMS differences with the middle reference were 2.761 mm or less and 1.724 mm or less respectively. The ranking of the two six-solve extremes held in every case with the finer reference as well. All solve the same approximate model. No observed object or exact continuum solution serves as ground truth.

### A cut that looks like a launch

We inserted a 1.6 m translation just after 0.5 s into the elastic 12-edge 3D case at 60 Hz. Replaying the jump as pin motion created a peak sampled tip speed of **44.23 m/s**. Translating the stored state kept the peak at **2.03 m/s** and copied the uncut tip path within 0.001 mm. No pose, rotation or velocity discontinuity except the translation was intended. A real yank needs different handling.

## CPU cost

One Windows x64 run on an AMD Ryzen 5 7500F, Node 22.17.0. Sixteen identical 12-edge 3D elastic strands each take 120 steps at a simulated 60 Hz. The clock covers the solver, pin computation and related allocations. It excludes construction, drawing, collision and skinning. We divided each batch time by 1,920. After eight warm-up blocks, 32 measured blocks rotated the eight treatments through every slot with reversed blocks. Each treatment ran four times in each position.

| Steps × passes | Fourth fastest | Median | Fourth slowest | RMS tip error for this case |
| --- | ---: | ---: | ---: | ---: |
| 1 × 6 | 2.119 µs | 2.342 µs | 3.054 µs | 77.92 mm |
| 3 × 2 | 2.875 µs | 3.262 µs | 4.883 µs | 27.63 mm |
| 1 × 12 | 3.923 µs | 4.488 µs | 5.652 µs | 52.02 mm |
| 6 × 1 | 4.058 µs | 4.538 µs | 6.385 µs | 20.51 mm |

The within-block median ratio for six substeps over six passes was **1.958**. Twelve passes came near the time of six substeps on this machine. That comparison was selected after timing. Recheck in the actual runtime including a full cast of characters, frustum changes, shadows and collision. The reference code favors inspection over allocation efficiency.

A line of points has no bend stiffness, thickness, surface area, twist or self-contact. Use a dedicated solver or an authored fallback before shipping cloth, long hair or a ribbon in contact with a body. [Lewin’s GDC production note](https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/gdc2018-chrislewin-clothselfcollisionwithpredictivecontacts.pdf) describes why ordering and contact prediction matter.

## Reproduce

```sh
python -S studies/strand/check.py
node studies/strand/swing.mjs
node studies/strand/bench.mjs
```

[Offline check](check.py) verifies the [paired table](results.json), recomputes one complete 3D case independently and checks the [timing arithmetic](cost.json). The Node replay checks every row plus equilibrium under load, an edge collapsing exactly and a translation. The [benchmark](bench.mjs) prints a new local series. Its timings will vary. Use `--save` only to replace your own timing fixture intentionally.

[More studies](../) · [Motion at a menu interruption](../handoff/)
