# Did the asset survive the trip?

Use this when a body, weapon, prop, path or material changes between the art tool and the game. Make a copy. Preserve both the source and the settings used to import it. Limit the first test to one reader version and one camera.

## Put a number on the failure

Choose a point where the player notices a difference. A sword needs a grip and a tip. A moving platform needs the rider's landing point and the ledge. A door needs a hinge, a latch and its mate on the frame. Put the marker on the actual geometry, including motion from parents. A rotating pivot can stay perfectly still.

1. Capture the undisturbed result. Record the same instant after export, after import with reduction disabled, with the production preset, then under game playback. Compare each step to locate the first change. Keep the original as a separate end-to-end comparison.
2. Normalize to one origin, basis and unit. Transform offsets as points using the full transform including scale. For a local test apply the inverse transform of the same reference frame in each take. Also check the world motion if that frame moves. For a skinned vertex use the evaluated [deformation](skin.md), including pose corrections.
3. Match timestamps in seconds. Include the two sides of contacts, key midpoints, curve extrema, direction changes and holds. Request the final pose before wrapping and the first pose after wrapping. Repeat a sample after seeking backwards. Keep repeated visits distinct. Check [event delivery](markers.md) separately.
4. Set tolerances before judging. In an orthographic view covering 80 mm at 1,000 pixels, a quarter pixel spans 0.020 mm. In perspective, project each marker through both recorded view and projection matrices at the actual render size. A small screen error can still cross a gameplay threshold. Test the latch, hit or landing with the controller.

**Try the second visit.** Stop a run on a high heel and enter idle. Does the boot match a fresh idle? Does that fresh pose agree with the source? If either fails, inspect [missing components](keys.md#check-a-missing-component) before retiming. Compare the editor path and the runtime loader when the project uses both. In [our Godot test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/transfer/), the editor supplied eleven missing tracks but could also change a pose with every track present.

### What should still be editable?

Send a second instruction with an asset. Ask for a change to just one of two identical colors, one hand on a shared clip or one wheel of two instances. Save the before and after in the **destination**. Did the intended region change? Did the other copy move? Try the same change in the opposite direction. An unchanged first image can hide a lost control. A different internal ID can still preserve it. [Try this on a tram](https://github.com/dlcksghl159/realism-lab/tree/main/studies/palette-roles/).

## Compare matching captures

Write two CSVs with the same integer sample IDs, marker names and seconds at each ID. Use decimal seconds and coordinates in **metres**. Use a common clock to avoid comparing two rounded frame rates. Here a landing target sits 4 mm behind a platform in depth.

```csv
sample,time_s,marker,x_m,y_m,z_m
0,0.00,Platform,0,0,0
0,0.00,Target,0.1,0,0.004
1,0.50,Platform,0.1,0,0
1,0.50,Target,0.1,0,0.004
2,0.00,Platform,0,0,0
2,0.00,Target,0.1,0,0.004
```

Use this as `before.csv`. For `after.csv`, change the platform X at sample 1 to `0.099`. From the skill directory run

```sh
python -S scripts/marker_compare.py before.csv after.csv --pair Platform Target xy --max-mm 0.25
```

The [reader](../scripts/marker_compare.py) reports the largest shift of a marker in 3D and the change in the vector from the first point to the second. This case fails by reaching a 1 mm error at 0.50 s. Reading just the largest gap would hide it, since the target starts 100 mm away. Repeat `--pair` for other pairs. Use `xy`, `xz`, `yz` or `xyz`. A plane is appropriate only when the omitted offset is intentional.

- **Exit 0** means a readable comparison, within the optional change budget if supplied. **1** means a position or pair-vector change exceeded the budget. **2** indicates invalid input.
- The reference and trial gap maxima and repeated-time shifts are separate diagnostics. Apply their own criteria if exact contact or deterministic seeking matters. Large gaps that already existed in the reference need independent review. Exact equality of a reference and a copy proves nothing about the reference's accuracy.
- This is a sample test. Add a denser sweep near the worst instant. Use [all linear knots](linear.md) for suitable paths. Search the [swept volume](clearance.md) for possible collisions. Simulate at different render rates.

## Preserve the visible materials

Isolate one channel at a time. Start with [the source slots](surface.md) and colour space. After import, inspect the UV set, decoded bytes, compression, material factors, texture channel and effective filter. Render the value itself, then restore lighting and the intended exposure. For a discrete strip lookup, adjacent rows may be unrelated materials. Test a receding camera with and without mip selection. Ordinary painted textures usually need their mip chain. Change the lookup on its own. Check the reduced mesh and any distant impostor separately.

Before combining materials, count actual submissions at the target view. Keep a version with individual factors. Look for changes in depth competition, silhouette, light response and memory. Measure the frame before calling it faster.

[Inspect a piston](https://dlcksghl159.github.io/realism-lab/bench/) · [Godot capture example](https://github.com/dlcksghl159/realism-lab/blob/main/examples/line/traces.gd) · [Import experiments](https://github.com/dlcksghl159/realism-lab/tree/main/studies/line/transfer)
