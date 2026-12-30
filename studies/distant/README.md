# Why does an open switch light up?

[Plan](plan.md) · [Godot scene script](probe.gd) · [Close view](close.jsonl) · [Wide view](wide.jsonl) · [Replay](#replay)

Two brass contacts ride a moving carriage, always 2 mm apart. The player watches an inspection panel. It draws a bar up to each tip and lights a lamp when the bars touch.

In the wide view, the panel gave **identical bar positions and lamp states for the first 43 samples** at the origin and 40 km away. Both runs lit the lamp 15 times in one second. Removing whole-pixel rounding fixed every false light at the origin. It fixed none at 40 km.

![Wide view on tick 2. At the origin, rounding closes a half-pixel gap. At 40 km the projected tips already coincide. The whole-pixel lamp traces first disagree on tick 43.](coupler.svg)

The diagram enlarges the space between the inner edges. The red strips show when Godot reported the lamp visible in the scene tree. These are headless UI measurements. We did not capture GPU pixels or test which flashes a player could see.

## Find the first lost gap

On a disputed tick, keep the two intended positions, both node positions, both projected coordinates and the final edges of the controls. Check where the values first become equal. In the wide view on tick 2, the game asked for offsets of 2 and 4 mm from the camera's horizontal anchor.

| Stage | At the origin | At 40 km |
| --- | --- | --- |
| Stored offsets, rounded here for reading | 2 and 4 mm | Both 3.90625 mm |
| Projected x | 640.5 and 641 px | Both 640.9765625 px |
| Whole-pixel edges | Both 641 px | Both 641 px |
| Lamp with unrounded bars | Off | On |

For a switch that matters to play, drive the lamp from the switch state or a trusted local measurement. If the gap is too small to draw, use a distinct symbol for an open switch. To diagnose uneven motion, keep following the edges even when the lamp tells the truth.

## Move the same carriage

The [published plan](https://github.com/dlcksghl159/realism-lab/blob/857fcbc72c9474306b04d44cddbea0510af9be2f/studies/distant/plan.md) specified both views before the run. We ran the close view first. Its orthographic camera sees 720 mm vertically in a 1280 × 720 viewport. One millimetre of travel should move each bar one pixel. Move the entire setup along +X, keeping the camera one metre in front of the contacts.

Each run has 61 poses from tick 0 to 60 at 60 Hz. A hold is an interval with no change in the left bar's inner edge. A start is the beginning of a lit run, including a light at tick 0. The table uses absolute coordinates and whole-pixel bars.

| Anchor | Holds / 60 | Largest step | False lights / 61 poses | Starts |
| --- | ---: | ---: | ---: | ---: |
| 0 km | 0 | 1 px | 0 | 0 |
| 4 km | 0 | 1 px | 0 | 0 |
| 20 km | 29 | 2 px | 0 | 0 |
| 40 km | 45 | 4 px | 29 | 15 |
| 1,000 km stress test | 59 | 63 px | 59 | 2 |

At **20 km** the left bar stalls on nearly half the intervals. The gap reads 2 px on 58 poses, 1 px twice and 4 px once. A review that counts only false lights misses this motion change.

At **40 km** the first false light comes on tick 2. The intended x coordinates of 40,000.002 and 40,000.004 m both come back as 40,000.00390625 m. The close camera projects both to 643.90625 px. Rounding moves the contact to 644 px.

Godot's [large world coordinates guide](https://docs.godotengine.org/en/4.8/tutorials/physics/large_world_coordinates.html#how-large-world-coordinates-work) distinguishes GDScript's 64-bit scalar floats from default 32-bit vector components. For a positive normal binary32 coordinate x, the spacing up to the next value is `2^(floor(log2(x)) − 23)` metres. At 20 km that is 1.953125 mm. At 40 km it is 3.90625 mm. Two tips 2 mm apart can now land on the same value. The exact times depend on alignment with that grid.

## Change the order of subtraction

We tried two edits at 40 and 1,000 km. Both put the camera at x = 0.

- **Early** subtracts the anchor from the scalar world coordinate before creating a Vector3. In the close view, every one-pixel step returned and the lamp stayed dark with a 2 mm gap. At 1,000 km, four of the 122 stored x readings for this gap still differed slightly from their counterparts at the origin. Their projections matched.
- **Late** assigns the world Vector3 to the node first, then subtracts the anchor from that stored position. All projections, edges and lamp readings matched the corresponding distant run. Once the tips share a value, subtracting the same amount keeps them together.

The close controls survived all nine combinations of anchor and coordinate path. With the switch closed the lamp stayed on for every pose. With a 125 mm gap it stayed off, even at 1,000 km. That wide gap spans exactly two coordinate steps at the stress distance.

## Widen the view

The second camera sees 2.88 m vertically. The intended step is 0.25 px and the gap is 0.5 px. The table counts lit samples out of 61 with the switch open.

| Placement | Whole-pixel bars | Unrounded bars |
| --- | ---: | ---: |
| At the origin | 30 | 0 |
| 40 km, absolute | 29 | 29 |
| 40 km, early subtraction | 30 | 0 |
| 40 km, late subtraction | 29 | 29 |

**Early subtraction alone added a false sample.** It restored the half-pixel gap, exposing the second way to lose it. At 40 km, only early subtraction together with unrounded layout kept the lamp dark in this view. A control can keep a fractional gap in its geometry even when a physical display cannot resolve it.

This test uses a deliberately sensitive feedback rule. The camera faces −Z, the two tips have equal depth and the bars share a horizontal centreline. We set both poses directly from the tick, without integrating velocity, running collision queries or taking positions from a solver. Distances here are examples for this scale, view and path. They do not establish engine limits.

## Replay

From the repository root, run the offline check with Python 3.10 or later. To repeat the measurements, set `GODOT` to an installed Godot executable or put `godot` on the path, then run the second command.

```sh
python -B -S studies/distant/check.py
python -B -S studies/distant/check.py --engine
```

The [checker](check.py) creates temporary projects under `.local/distant/` only for the engine run. It compares both complete traces after normalizing line endings. The reference used official Godot 4.8 stable for Windows x64, revision `6b1d9928`, [headless](https://docs.godotengine.org/en/4.8/tutorials/editor/command_line_tutorial.html). A different build or precision can change the results.

The [probe](probe.gd) feeds each tip's global position to [Camera3D.unproject_position](https://docs.godotengine.org/en/4.8/classes/class_camera3d.html#class-camera3d-method-unproject-position). Automatic [GUI snapping](https://docs.godotengine.org/en/4.8/classes/class_viewport.html#class-viewport-property-gui-snap-controls-to-pixels) is off. The game applies [roundf](https://docs.godotengine.org/en/4.8/classes/class_@globalscope.html#class-globalscope-method-roundf) for whole-pixel bars, with positive ties going up. It reads each [control rectangle](https://docs.godotengine.org/en/4.8/classes/class_control.html#class-control-method-get-global-rect), includes borders in [Rect2.intersects](https://docs.godotengine.org/en/4.8/classes/class_rect2.html#class-rect2-method-intersects) and sets a third ColorRect's visibility. A [visibility signal](https://docs.godotengine.org/en/4.8/classes/class_canvasitem.html#class-canvasitem-signal-visibility-changed) counts starts separately from the per-tick readings.

Each trace starts with the view, build, revision, tick rate, viewport dimensions, measured camera height and GUI snapping flag. Each remaining line stores the anchor in metres, path, gap in millimetres, whole-pixel flag, camera x, start count and samples. A sample contains two stored x positions in metres, two projections in pixels, two bar edges in pixels and the lamp state.

The independent check starts with integer millimetres and applies binary32 storage at the chosen stage. All 4,270 projected x readings matched `640 + (stored_x − camera_x) × 720 / height` rounded to binary32 using the recorded field height. The checker also verifies each edge, lamp, signal count, comparison and plotted trace.

Original code by Realism Lab contributors is available under [MIT](../../LICENSE). The study and diagram are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
