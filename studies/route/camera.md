# A clear line can still put the camera inside a sign

[Scrub the failure](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) · [Try the camera](https://dlcksghl159.github.io/realism-lab/route/) · [Transfer to your game](../../skills/realism-lab/references/camera.md) · [Shot records](shots.json.gz)

The courier crosses a doorway. A ray can see the courier while the screen shows the inside of a sign. There are three separate questions. Did the collision test include the entire near plane? Did the collision geometry include the sign? When the view changed, how abruptly did the camera move?

## 1. Test the lens

[Protocol](boom-plan.md) · [Fixture generator](fixtures.mjs) · [Independent reference](oracle.py) · [All groups and two complete failures](clearance.json)

Fix orientation for one extension along the boom. Sweep the solid pyramid from the eye to the near rectangle against axis-aligned obstacles. An independent solver finds the first possible distance with linear constraints. Of 23,040 obstacle queries, 1,773 also ran through SciPy linear programming, including 589 feasible cases. Maximum finite disagreement was 3.11 × 10⁻¹⁵ m.

Of 6,912 placements, 25 overlapped at minimum length. The pyramid identified all 25. Those starts need recovery and are excluded below. A miss is excess clearance over 0.01 mm. A pull is unnecessary retraction over 10 mm. Shortfall statistics in millimetres include zeros.

| Method | Misses | Pulls | Median | p95 | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Centre ray | 3,041 | 0 | 0 | 0 | 0 |
| Centre and four corners | 2,066 | 0 | 0 | 0 | 0 |
| Enclosing sphere | 0 | 4,370 | 45.27 | 850.67 | 4,408.53 |
| Oriented box | 0 | 4,075 | 33.09 | 265.00 | 280.00 |
| Swept pyramid | 0 | 0 | 0 | 0 | <0.001 |

| Fixture | Valid | Ray misses | Five-ray misses | Sphere pulls | Box pulls |
| --- | ---: | ---: | ---: | ---: | ---: |
| Door | 1,152 | 343 | 231 | 628 | 566 |
| Post | 1,152 | 687 | 643 | 914 | 927 |
| Overhead | 1,152 | 788 | 407 | 1,062 | 942 |
| Corner | 1,152 | 696 | 433 | 1,003 | 993 |
| Aisle | 1,127 | 527 | 352 | 762 | 647 |
| Clear | 1,152 | 0 | 0 | 0 | 0 |

In aisle 5450 the ray allowed 4.785 m. Even the corners allowed 4.149 m. First contact was at 0.445 m. In aisle 5259 the sphere allowed only 0.389 m in a clear 4.797 m sweep. These deliberately difficult placements do not represent frequencies in a game. The [solver](../../skills/realism-lab/scripts/boom.mjs) covers one symmetric perspective and fixed orientation at a time. An off-axis projection, camera shake added afterwards or a turn through an obstacle between samples needs another test.

## 2. Approach the obstruction early

[Protocol](travel-plan.md) · [Locked forecast](travel-lock.json) · [Controller](../../skills/realism-lab/scripts/lead.mjs)

A safe camera still moved 1.47 m in one 120 Hz step on a development drive. We tested predicting motion and steering towards a door. The latter could change the requested yaw by 11.81°. We kept the gaze and predicted the required distance using the current and previous pose. Look 12 steps ahead in 25 ms intervals. Allow 3.2 m of clearance per second ahead. Aim to contract at most 11 m/s, with the current hard limit always taking priority. Reset history on respawn.

On a new grid of three routes, four rates and four aspects, each group contained 48 paired shots and 29,872 frames per method. Measure the largest inward radial speed in every shot, skipping the discontinuity at respawn. The eye can also move with the courier and the player's gaze.

| View | Median peak, m/s | Largest peak, m/s | Max eye speed, m/s | Mean extra pull |
| --- | ---: | ---: | ---: | ---: |
| Drive | 44.77 → 11.00 | 134.73 → 11.00 | 138.90 → 25.74 | 1.56 cm |
| Reversing orbit | 122.65 → 11.00 | 279.56 → 11.80 | 282.41 → 19.61 | 9.57 cm |

No shot's radial peak rose. Both methods still missed the same 12 lines of sight. Near-grid failures went from 50 to 49 frames. The controller passed the planned motion comparison. The geometry was incomplete.

## 3. Cover the rendered solids

[Protocol](cover-plan.md) · [Locked coverage](cover-lock.json) · [Independent subtraction](proof.py) · [Ray tests](decode.py)

A header, rail and sign protruded from the authored volumes. The early [sight check](sight.py) also reconstructed quantisation in single precision. The encoder multiplies in double precision. Half steps can round differently. The later tests read the [game decoder](../../web/route/depot.js) directly, with its actual triangle order and positions.

Keep the 115 authored boxes. Cover the remaining triangle bounds on a grid and merge cells. Trial cells ranged from 480 to 80 mm. At 160 mm the supplement had 2,100 boxes. At 80 mm it had 4,270 for a reduction in mean additional contraction on the development orbit from 7.84 to 7.01 mm. We chose 160 mm. A separate closed-box subtraction verified coverage of all 467,280 static opaque triangles and 848 shutter triangles with its local transform. For 36,573 static bounds coverage required more than one box. We excluded decals, the courier and its cargo, the ghost, markers and animated parcels below the floor. A spatial index limits the runtime query.

For every frame, trace a centre segment from eye to anchor plus a 7 × 5 near-plane grid against the decoded room and moving shutter, allowing 0.1 mm. Repeating the earlier orbit removed all 49 bad near frames and all 12 blocked centres. The maximum additional contraction there was 0.877 m. Separately, run 144 new paired shots, 33,136 frames per view per method.

| View | Near frames | Blocked centres | Mean / max extra pull | Fastest contraction, m/s |
| --- | ---: | ---: | ---: | ---: |
| Drive | 0 → 0 | 0 → 0 | 0 / 0 m | 11.00 → 11.00 |
| Pan | 456 → 0 | 228 → 0 | 0.0276 / 1.904 m | 167.09 → 164.25 |
| Return | 0 → 0 | 0 → 0 | 0.0014 / 0.222 m | 217.11 → 217.11 |

Each method follows the same courier and requested heading. There were no invalid lengths or held views. The [pan comparison](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera) shows this pair before the subsequent change to the forecast. The return turn still snapped inward near the bridge.

## 4. Allow for a changing turn

[Protocol](margin-plan.md) · [Locked values](margin-lock.json) · [Runtime rule](margin.mjs) · [Decision](judge.py)

The forecast was late when the carrier turned. We expanded only future obstacles by an angular-speed-dependent allowance, growing quadratically with future time and capped at 12 cm. The hard current cast stayed unchanged. We set the parameters on the two earlier orbits, then tested 240 new paired shots over 151,700 frames per method.

| Peak inward speed in each manual shot | Previous | Revised |
| --- | ---: | ---: |
| Median | 11.00 m/s | 11.00 m/s |
| p95 | 13.98 m/s | 11.00 m/s |
| Maximum | 41.51 m/s | 19.52 m/s |

The p95 fell 21.3% and the worst ordinary drive stayed at 11 m/s. **Seven of 192 manual shots got worse.** The largest mean extra pull in any one view type was 4.70 cm. Both versions spent 418 frames at or below 0.68 m and had no measured near or centre obstruction. They preserved heading and passed the length checks. The game uses the revised rule. No sampled run establishes continuous clearance, player comfort or subjective preference.

## CPU cost

[Timing code](camera_cost.mjs) · [All run means and checksums](forecast-cost.json) · [Separate browser and GPU timings](lighting.md#cost-on-one-desktop)

An exploratory Node 22.17.0 run on a Ryzen 5 7500F replayed 512 jump poses at 60 Hz, 16:9, for each camera. The timing includes querying the same augmented geometry and updating the view. Poses were prepared before timing. Six warm-up and 30 measured traversals per method and view rotate all six method orders. Each cell is median / p95 of the per-traversal means, in microseconds per update. Browser scheduling, scene drawing and feedback are outside the timing.

| View | Current cast only | Forecast | Forecast with turn allowance |
| --- | ---: | ---: | ---: |
| Drive | 4.49 / 5.53 | 34.53 / 36.04 | 36.29 / 38.29 |
| Pan | 4.82 / 5.44 | 38.10 / 41.13 | 41.27 / 42.74 |

A forecast took substantially more work than one sweep. Profile the intended CPU, worst-case geometry density and number of local players before copying the settings.

## Reproduce

Use Node 22 and Python 3.10+ for the saved records.

```sh
node studies/route/cameras.mjs --report
node studies/route/camera_cost.mjs --check
python -S studies/route/shot_scores.py
```

After the [research setup](README.md), `python studies/route/replicate.py` acquires the solver reference, geometry proof, decoded repeat and two later challenges. It checks each against the published records. For the earlier forecast supply the [sample archive](lighting.md#reproduce-the-comparison) and run `python studies/route/replicate.py --stage both --file depot-samples.zip`. With the source geometry already built, omit `--file`. Run `node studies/route/camera_cost.mjs` to time this computer. The script writes to `.local/route`. Timing will vary.

The [ledger](shots.json.gz) also preserves diagnostics from discarded prototype proxies and tuning runs. [The original collection script](ledger.py) required those intermediate builds. The reproduction commands target the locked trials. Use the saved ledger across machines if floating-point differences affect an exact replay.
