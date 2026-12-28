# Two swords, one camera

The parry was correct. On screen the raised arm covered it. Moving the camera across the line made the two blades legible. Then a new problem appeared. When we pulled the camera back just enough to contain the whole swing, it lurched with every cut.

[Protocol and sources](framing-plan.md) · [Use the group fit in another game](../../skills/realism-lab/references/camera.md#frame-two-or-more-actors) · [Actual controller](../../web/court/bounds.js)

## See the contact

Start at the same five parries. During the windup walk forward or back at a fraction of full input, then guard at action age 70. At contact the actors are 1.184 to 2.008 m apart, measured between root pivots. Move a 42° lens around their midpoint at 4.34 m. Keep all 374,612 triangles from the loaded characters. The endpoints are inside the picture in all 180 views.

For each view, check a ray to the resolved contact on the collision capsules and nine samples along each curved weapon centerline. Reject an obstruction unless a double-sided triangle lies at least 2 mm nearer than the test point. Exclude triangles rigidly bound to either sword so the weapon itself cannot make its own centerline invisible. Armour, costume and hands still count. Check blades separately by the acute angle between their projected end-to-end directions.

| Signed yaw in radians | Hidden contacts out of 15 | Hidden blade samples out of 270 | Smallest angle |
| ---: | ---: | ---: | ---: |
| +0.984 | 15 | 227 | 36.2° |
| +1.175 | 10 | 189 | 51.2° |
| +1.400 | 0 | 76 | 77.8° |
| −0.984 | 0 | 0 | 64.9° |
| −1.175 | 0 | 0 | 71.5° |
| −1.400 | 0 | 0 | 78.3° |

The rehearsal uses −1.175 rad. At its middle tilt of 0.201 rad all five contacts were clear and the smallest projected angle was 84.8°. The more side-on −1.400 also worked. At three tilts of 0.065, 0.201 and 0.388 rad it had a larger minimum angle overall. We kept more of the player's back in view. This is a compositional choice. Try moving the weapon to the other hand before carrying it to another character. This test does not cover the stage, effects, contrast or comprehension. [All camera samples](cover.json)

## Keep the frame stable

The fixed-basis perspective calculation asks how close the eye can be while a group of spheres fits inside a safe rectangle. Each side plane gives a linear constraint on the eye. Opposing planes give a lower bound on distance and an interval for lateral position. The far plane gives an upper bound. Out of 8,192 seeded groups, 6,412 fit. For every one, a separate Three.js cropped-frustum test rejected a depth 0.1 mm closer. In the 1,780 others no placement fit the available depth. [Six-plane check](../../tests/fit-group.mjs)

Use the [original rehearsal gait](initial.mjs) to hold the animation constant across views. The [later footwork test](planted.md) measures changes in the rig. Play an automatic win and a passive loss, then circle with sidesteps and reverse into cuts. Project actual rig points at 60 and 24 Hz and four aspect ratios. Count frames where **either** actor fails. A foot can cross the safe margin while still visible. A tip outside the screen is also outside the safe area.

| View | Foot past margin | Tip past margin | Tip off screen | Longest tip miss¹ | Radial travel | Largest radial step |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rehearsal | 7,096 | 2,948 | 1,074 | 958 ms | 214.71 m | 344 mm |
| Closest full fit | 0 | 0 | 0 | 0 ms | 1,044.89 m | 2,659 mm |
| Smooth body fit | 0 | 3,596 | 1,678 | 958 ms | 128.94 m | 571 mm |
| Preview the tip | 0 | 325 | 180 | 500 ms | 359.87 m | 974 mm |
| Reserve room | 0 | 125 | 10 | 250 ms | 85.98 m | 119 mm |

¹ Longest consecutive run outside the **safe area**, multiplied by sample period. Each version has 13,184 pictures. The safe area reserves 4% at each side, 12% above and 14% below. No tested head or sword grip left that area. We tracked the helmet, face, sole near heel and toe, grip pivot and actual pointed end. Only these landmarks are covered. The test includes hitstop and the result poses. Radial travel sums absolute changes of distance from camera to filtered focus across all runs. Rounding each run to millimetres precedes summation. [Per-run data](framing.json)

**Cost.** The full fit came closer than the rehearsal view in 10,760 pictures. The long tip then forced it back, sometimes by more than two metres in a single presentation. The final controller treats a helmet, feet and grip as hard composition constraints. It samples the current animation in the actor's frame up to 36 ticks ahead in steps of four. No future input is used. The tip can request extra space. We limit that extra distance, ease the return and store the lateral offset in camera coordinates during a turn. These last changes were developed together after seeing the earlier results. The comparison does not isolate their individual contributions.

The final controller was closer than rehearsal in 2,601 pictures. At the smallest, a vertical 1.7 m reference at an actor occupied 19.4% of the height, up from 16.2%. Its worst single **world-space** move was 1.173 m, slightly more than the rehearsal's 1.133 m. Much of that travel follows orbit yaw. A smoother change in radius does not guarantee a steadier image.

## Try other moves

After choosing the controller, generate eight sequences of independent direction changes, waits and presses. Run each at 40 and 30 Hz with 21:9, 5:4, 10:16 and 9:21 views. In these 26,944 additional pictures the rehearsal lost feet past the margin 12,844 times and tips off screen 2,129 times. The chosen controller recorded zero and 174. All 174 off-screen misses were in portrait. The worst radial step increased to 686 mm and the minimum reference height fell to 12.3%. Space is still scarce when the players separate. [Additional runs](framing-extra.json)

Run from the repository root with `npm ci` and `npm run test:composition`. Add `--screen` or `--detail` to `node studies/court/framing.mjs` to group the main results. The samples use game ticks without GPU scheduling, collisions with walls or client smoothing between ticks. The HUD here is a provisional inset. Test the actual menu, captions and hands in front of the game separately.
