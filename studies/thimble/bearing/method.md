# Measuring a turn

[The first drawing](README.md) · [Original plan](../plan.md) · [Shipped toy](../../../docs/thimble/Thimble.glb) · [Studio poses](../studio/poses.json)

## Replay

From the repository root, run either check without changing files.

~~~sh
python -B -S studies/thimble/bearing/check.py
node studies/thimble/bearing/sample.mjs
~~~

The [Python check](check.py) uses only Python 3.10+ and the included data. Its [GLB reader](toy.py) takes every fourth Run key and composes the rigid transforms up the hierarchy. The [Node sweep](sample.mjs) uses the project's Three.js r180, evaluating the [mixer](https://threejs.org/docs/pages/AnimationMixer.html) at `i / 60` seconds. We rotate the actual parent by π to check the shortcut used in the sweeps. Both paths run on the CPU.

To regenerate, add `--write` to the Node command, then run `python -B studies/thimble/bearing/figure.py`. The [figures](figure.py) use Pillow with WOFF2 and WebP support, tested with Pillow 9.5 and the repository fonts. The offline check verifies the measurements and the input pixels. Figure typography can vary with the font renderer.

## Frames and markers

One stride spans 24 ticks of 1/60 s and 54 mm. The clip stays in place. We advance the root by 2.25 mm per tick relative to its support. Convert glTF metres to workshop millimetres by `1000 (X, −Z, Y)`. The last coordinate is height. Yawing 180° negates both horizontal coordinates. The sprite reflects only the first coordinate.

[Keys](keys.json) are the 24 evaluated poses in order. The nose is at local glTF `(25.04, −4.86, 0)` mm on Head. A boot's center, toe and heel lie at local x of 3.12, 11.31 and −5.07 mm on the sole. The socket sits 6.86 mm above the boot pivot. The shin ends 10.84 mm below its knee in local space. See [the leg construction](../studio/boots.py).

Comparing nine markers at every pose, the raw keys differ from the studio coordinates by at most 0.000014 mm. Across all 15 measured points, the raw keys and Three agree within 0.000004 mm. We allow 0.0001 mm for numerical noise. These markers say where authored points go. They cannot establish pressure, collision or readability.

## What to compare on screen

[Passes](passes.tsv) cross nine policies, both directions, both view signs and two carriers. Each row covers all 24 starts. Tick 0 is the cut, with root position unchanged. We count drawings 0 through 23 and include 24 only to close the last interval. The incoming pose at the cut is a reference at the same instant, with no extra hold.

- **A** has a stationary board and camera. **B** moves the board by +3.50 and the camera by +0.40 mm per tick. The profile view covers 256 × 128 mm at 48 × 24 pixels, centered on the relative path at tick 12. `move` is travel on the board. `travel` is the projected root sign.
- `forward` plays the requested run at the original phase. `turn` reflects the phase. `swap` also offsets it by half a stride. `late` shows the old facing at tick 0 before joining `turn`. `air` plays backward until the first airborne pose.
- `stale` keeps the old facing and advances the clip, sliding 4.50 mm in each of 384 planted intervals. `rewind` keeps that facing and reverses the clip. All 384 intervals hold, yet zero drawings face the requested way. `backward` requests exactly that backpedal.
- Each interval requires the same planted boot at both ends. Subtract the board's motion before comparing. `maxCenter` and `maxTip` are peak shifts in mm during these intervals, starting **after** the cut. The last four columns separately count lost contacts, retained boot identities and coincident centers and toes at the cut, each out of 18.
- `skip` drops every planted start directly into the next flight drawing. The following stride still has 384 planted intervals and zero slide. All 18 original contacts are gone. Compare `swap`, which keeps all 18 centers but changes every supporting boot.

For the sprite, take both 24 and 48 px plates, both texture offsets and both seeds from [the finished drawings](../windows/method.md). The head and tip project to distinct columns with nonzero opacity at the marked cells. Locate those unique columns again after orienting the actual pixel data. The check repeats the side-view sequences on these columns. A whole-picture translation leaves their order intact.

Use `desired facing × baked facing` for the sheet flip, with signs ±1. Reflect the camera last. Ignoring a pre-flipped sheet reverses every result. Two errors can cancel. With a left-facing sheet and a mirrored view, flipping the sheet again shows a mouse facing left on the screen. That passes a comparison to the raw left command. The correctly projected command points right.

## Why a marker can lie

[Views](views.tsv) sample 0° through 180° in 1° increments from profile toward +X. Each row covers all 24 poses, one facing, lens and square size. Aim at height 47 mm from 380 mm away. Span 128 mm at the target plane. For a point `(x, y, z)` and angle `a` the horizontal offset in pixels is

~~~text
size / 128 × (x cos a + y sin a) × gain
gain = 1                                      parallel
gain = 380 / (380 − x sin a + y cos a)        perspective
~~~

We checked that expression against [Three's camera projection](https://threejs.org/docs/pages/Vector3.html). From the evaluated head pivot, compare a 25.04 mm arrow in the requested world direction with the arrow to the nose. A width under one pixel in either arrow means ambiguous. This is a diagnostic threshold. A clipped endpoint is a separate result. Reflecting the view reverses both signed widths.

At 84° and 48 px, a correctly oriented +X body gives a target width of +1.089 to +1.134 px and a nose width of −1.355 to −1.173 px. With the body reversed, `oppositeMatches` counts 14 false passes. Raising the minimum to 1.25 px leaves both cases ambiguous. We chose this angle after sweeping the views.

[Surface probes](rays.mjs) use [ray intersections](https://threejs.org/docs/pages/Raycaster.html) on the loaded triangles. [Rays](rays.tsv) list the first surface through the exact marker and the center of its pixel. The profile control at tick 3 hits the nose on the first ray and the pale muzzle on the second. At 84° with the body reversed, 19 marker rays meet head felt first, four meet the spindle and one meets the needle. In all 24 rear views a felt triangle blocks the ray over 40 mm before the marker. The nose fits inside 4 mm of that marker.

Requiring a hit on the nose material would reject every false match at 84°. It would also discard 20 of 24 **correct profile poses** using the exact marker ray, or 12 using the pixel center. A missed ray does not tell us whether some other part of the nose is visible.

[Ray pixels](rays.rgb) store three 48 × 48 RGB fields in figure order. We interpolate the first triangle's vertex colors at each cell center, encode as sRGB and leave misses slate. These are single samples with no new lighting. The counts 1, 4 and 0 refer to cells hitting the Cherry nose material at tick 3.

Node searches the whole scene. Python re-intersects the recorded first, felt and nose triangles on each marker ray, plus the first triangle on its pixel ray. It checks all 288 hits and reconstructs the marked cell's color in each picture to within one byte value per channel. `Ahead` distances run from the nose marker toward the lens. `cellRange` runs from the lens to the reported pixel hit. Both use mm.

## Where the foot goes

At stance age `a` the planted center is `9 − 2.25a` mm along the run. Near and far are **rig names**. They stay attached through a turn. At sampled phases 0–8 and 12–20 one boot is down. The endpoints count. Of those 18 starts, 16 already had contact one tick earlier. At the other six phases neither boot is planted.

[Cut rows](cuts.tsv) give the right-to-left distances in mm. A dot means no such comparison. Reversing the whole experiment preserves distances.

- `samePhase` measures the center jump from a plain mirror, zero only at 4 and 16. `j = (8 − i) mod 24` mirrors the contact age about midstance. `sprite` and `segment` are then zero. The two ends land on the same pair of points, exchanging identities. `toe` moves 16.38 mm. With any extra horizontal translation `d` the worse endpoint moves `16.38 + |d|` mm.
- `left` gives planted intervals still to come after reflection. At age 1 the original seven become one. `delay` gives ticks to an airborne switch playing the old run backward. At elapsed tick `t`, reflecting phase `i − t` lands exactly on `j + t`. With no stance we switch immediately. Even in flight the next landing can move. Tick 9 becomes 23, shortening the wait from three ticks to one.
- For the 14 interior contacts, compare **one step later** after moving the root left. `step` uses `j + 1` and holds the center. `noStep` uses `j` and misses by 2.25 mm. `stepFirst` uses `turnPhase(i + 1)` and misses by 4.50 mm.
- `yaw` and `yawToe` track the same 3D boot. Its depth is fixed at ±6.28 mm. No phase can remove the 12.56 mm lane change at fixed root. Translating the whole toy to recover the center would move its root that far. `handoff` uses `j + 12` and measures the other center. It matches on all 18 contacts.

**Pin the old shoe and try to reconnect the leg.** At the reflected phase the socket misses the turned shin by `hypot(12.56, 6.24) = 14.025` mm (`pinGap`). Even allowing the knee to bend in any plane, the two links can reach at most 22.17 mm. Only ages 1–4 pass that length test at the cut (`pinReach`). All reach the equivalent of age 0 by the last planted drawing, where the required span is 22.367 mm. `otherReach` tests keeping the old shoe orientation with the opposite leg. Its span exceeds the limit at age 8. These are necessary length tests with the recorded hips. No joint or clearance solution is implied.

**Compare the outlines.** Take the convex hull of each boot's 104 Sole vertices at local height zero. The 52-point boundary encloses 125.512 mm². Clip the turned hull against the old one. From tick 3 to 17 the intersection covers 88.67% of the union. At the next stored quarter step, 17.25, coverage rises to 91.47%. The center slips 0.5625 mm and the heel shift grows from 16.38 to 16.9425 mm. This uses the model's flat base as a geometric proxy.

## From the sheet to the desk

The [studio lens](../studio/) puts the original horizontal pivot at `P = 426 × width / 768` on the unshifted plates. The reflected pivot is `width − P` in continuous coordinates. An individual pixel index maps to `width − 1 − x`. Leaving the pivot at P moves the reflected art by −14 mm even with correct facing.

Place the left edge at `floor(cursor − pivot + 0.5)`. At 48 px and cursor zero the two origins round to −27 and −21. The realized root changes from −0.375 to +0.375 px. In row `floor(666 × width / 768)` count cells with alpha at least 128, across the whole sprite. At tick 3 they cover columns −3 through 2 on either side of a plain flip. Mirroring tick 5 covers −2 through 3. With cursor +0.25 px, the first row moves one cell right and the two reflected rows stay put.

| Changed cells summed over the 18 cuts, original plates | Plain mirror | Reflect phase | Reflect phase, stale pivot |
| --- | ---: | ---: | ---: |
| 24 px | 72 | 24 | 96 |
| 48 px | 120 | 32 | 184 |
| 48 px, cursor +0.25 | 124 | 4 | 184 |

Both render seeds gave these totals. The check also varies the texture's own quarter-pixel offset separately. At alpha 64 the six-cell tie disappears. At 192 the 48 px row is empty at every contact on the original grid. Equal empty rows supply no evidence of a plant.

## Reuse

The [module](../../../skills/realism-lab/scripts/bootstep.mjs) needs no engine. `turnPhase(tick, stanceTicks, period)` assumes a centered linear stance and equally spaced steps. `runSupport(tick)` is specific to this clip. `screenFacing(project, wantedPair, shownPair, minWidth)` takes two pairs of points and a function returning pixel coordinates or null. `footChange(before, after)` accepts center, toe and heel arrays already expressed in the same support coordinates. It reports the three distances and the smaller worst endpoint distance over both pairings. Supply identity and contact separately.

For a sprite turn starting on an integer drawing, choose whether the first visible sample comes before or after advancing the root.

~~~js
const atTurn = turnPhase(incomingTick)
const first = (atTurn + stepsSinceTurn) % 24
const sheetSign = wantedFacing * bakedFacing
const pivot = sheetSign < 0 ? width - bakedPivot : bakedPivot
~~~

Here `stepsSinceTurn` is 0 or 1. Both facing signs are relative to the workshop. `bakedPivot` already belongs to the chosen sheet. Apply the camera reflection later.

The [plan](../plan.md) fixed the questions. The update-order controls, alpha and pixel cutoffs, selected lens, ray tests, reach limits and outline comparison were developed during this study. They describe this material and these cameras.
