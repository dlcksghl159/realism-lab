# Reconstruct the landing

[Viewer and findings](README.md) · [Source checks](evidence.md) · [Plan](plan.md) · [Later order test](order-plan.md)

## Four headings at one instant

The kingfisher uses a flat pair of piers, Y up, metres, and yaw from +Z towards +X. A hard cut changes the actor from (−2.4, 0, −0.8) at −60° to (0.2, 0, 0.5) at +60°. The red stud is fixed relative to the active pier. All angles are world headings unless marked local. Shortest signed differences use [−180°, 180°).

1. **Actor.** At tick 0 movement accepts the change. In the ordinary pivot only yaw changes. The refusal is an extra request at tick 8 during that pivot. A separate aiming case overwrites the accepted yaw from tick 1 after animation unless the command source is updated.
2. **Root with offset.** A compensating mount can keep its prior world heading even when the actor turns. The initial relative offset is the old mount heading minus the new actor heading, wrapped. The ordinary pivot multiplies that offset by `1 − 3u² + 2u³`, with `u = min(tick / 24, 1)`. A release alternative uses `2^(-(tick+1)/6)`. It starts 106.91° off and still misses at tick 24. This is an invented relaxation law.
3. **Animated body.** Search six authored entries. The direction feature is the requested yaw relative to the stored actor heading. The pose feature is wing opening. Score each combination of turn −120°, 0° or +120° and wing 12° or 54° by squared distance on the unit circle plus squared wing difference in radians. Pick the smallest. A turn adds `sign(turn) × 256u²(1−u)²` degrees to the mount. The neutral clip adds zero. Refreshing heading history sets the queried turn to zero. Forgetting wing history also returns to 12°.
4. **Displayed body.** Mix previous and current simulated positions linearly, and headings along their short arc. The default fraction is 0.25. A presentation cut seeds both samples with the new evaluated pose. Resetting only the pose leaves 2.180 m and 90° of displayed error at tick 0. Setting the fraction to 1 hides this case. The separate feet follow the displayed mount. The upper shell, pin and beak follow the displayed breast.

This small search picks an entry once. Feature costs separate cleanly by design. A database that ties available cargo poses to specific directions may lack the required combination. A search running every tick can reselect a turn even after an apparently correct reset.

## Read the numerical trials

[Main summary](core.tsv) · [Quarter-sample trace](frames.tsv) · [Reserved summary](reserve.tsv) · [Loaded turn trace](loaded.tsv) · [Python model](model.py)

| Mode | Change |
| --- | --- |
| hold | Retain prior direction, root compensation and presentation history |
| bare, bareCut | Bypass search and compensation, then also cut presentation in the second case |
| query, offset | Cut presentation and keep just the old direction for search, or just the compensating offset |
| release, blend | Let the old offset relax, or reset the pose but retain the previous display sample |
| guard, sync | Refresh heading, clear compensation and cut presentation only on accepted arrival. The second also updates the aim writer |
| guess | Reset on a large raw angle change. The refusal trial isolates a reset on the request alone |
| long | Unwind the raw 340° difference across the angle boundary |
| carry, clear | Move the hierarchy with the actor and continue any current clip, or rebuild everything with folded wings |

At 60 Hz tick 0 is the first landing pair. The summaries also check fractions 0, 0.5 and 1. `first_ok` is the first sample inside both bounds. `hold_from` starts the final uninterrupted run within bounds. A dash means missing or inapplicable. Peak step includes the change from the departure pose. The ordinary-turn promise compares every displayed sample against the intact turn within 0.1°. The large step on a deliberate cut is allowed. In the loaded case the wing must also stay at 54°.

After inspecting the principal comparisons, including fixed-camera renders, the reserved case started with actor +170°, eight ticks into a +120° turn. The mount still carried −88.89° and the clip added +12.64°. Applying the actor change of +20° to the whole hierarchy preserves that residual. The intended −170° facing requires a different choice. Carrying the old pose would be appropriate for a portal meant to preserve ongoing action in its local frame.

## Headless measurements

[Base script](probe.gd) · [Observed transforms](engine.tsv) · [Order extension](order.gd) · [Observed orders](order.tsv)

Godot 4.8 stable ran physics at 60 Hz with a fixed 240 Hz process cadence. The hierarchy is an actor, a mount and a child displaced 0.72 m up and 0.36 m forward. A manual AnimationPlayer uses 25 quaternion keys on the child. The probe checks the forward column of each transform. The browser's search is absent here.

- The first launch tried to query nodes before they entered the scene tree and raised an error. The recorded runs create the rigs during a physics update and warm both interpolation queries before the move. The retained-history and reset-before rigs gave identical interpolation. A reset after the move put both queries at the new transform.
- The separate playback test measures **direct** transforms at named stages, with phase −1. Requesting neutral and resetting interpolation left the previous 16° local lead intact. Immediate evaluation removed that lead. With a −120° parent offset the evaluated breast then read −60° until the offset was cleared.
- The follow-up combines pose and interpolation. At tick 0 the early reset preserves a local lead of `16° × (1 − fraction)` in the queried breast. The actor is at the destination. Deferring evaluation to tick 1 moves that residual into the next interval. A single late reset and the double reset agree across all recorded phases. This is an observation about these warmed Node3D queries, with manual playback and a stationary start. No engine framebuffer, root motion extraction or network layer was measured.

The test compares stored angles and positions to independent expectations within 0.00002 in degrees or metres. These numerical tolerances are separate from the drawing criteria.

## Screen evidence

[Paired views](views.tsv) · [Masks](masks.tsv) · [Browser verification](verify.mjs)

The viewer projects original indexed triangles through a perspective camera and keeps the closest fragment and part ID per pixel. It projects the bird's shadow onto the pier and intersects view rays with the sea. All clocks, lighting and background geometry stay fixed within a pair. The measured buffer is 832 × 454 before CSS scaling. The illustration in the README is a separate larger capture.

The browser compares the forward axis of the transformed breast pin against the heading. Python independently projects the beak endpoint (0, 1.239, 1.49) using camera yaw and pitch. A projected point can be occluded. The ID counts separately report visible beak, letter and breast-pin pixels. Views 0, 1 and 2 are quay, overhead and reverse.

Each mask row is base64-encoded raw DEFLATE, one byte per pixel in row order after decoding. Bits 0–2 and 3–5 identify A and B respectively. The values 0 to 4 mean background, other bird geometry, beak, letter and pin. Bit 6 marks a changed RGB value including shading and shadows. The offline check recounts pixels covered by only one bird silhouette and all changed colors. These are rendering observations. They establish no human recognition threshold.

## Commands

Use the repository root. The first check needs only Python 3.10 or newer. The next two require a local Godot console executable in place of `GODOT`. The browser check uses local Playwright and Chromium.

```sh
python -B -S studies/landfall/check.py
python -B -S studies/landfall/probe.py GODOT
python -B -S studies/landfall/probe.py GODOT --order
node studies/landfall/verify.mjs
```

The engine runner creates its temporary project under `.local/landfall/`. Add `--print` to inspect its version and observations. The browser check compares 2,700 numerical states, 33 render pairs, keyboard actions and the language switch. It tests the twelve shots in nine languages at widths 320, 375, 768, 1024 and 1400 CSS pixels with 100% and 200% root text. Passing these layouts does not validate every font or translation. With `--capture`, the browser writes fresh observations and stills to the same scratch directory. Engine and pixel comparisons are exact replays of one setup. Inspect any differences across versions before interpreting them.
