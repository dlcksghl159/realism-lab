# Test plan for one moving handle

Can a crew member pass a signal lamp to another without either glove sliding? Preserve one rigid lamp track, its marked ends, which hand holds which side, and both contact windows. Keep the visual action outside the game's input and scoring logic.

This is a constructed stress test. I chose link lengths and the 78° example after estimating their reach margins by hand. This plan precedes running the comparisons. Reserve the full yaw sweep, wider cuff and animation import until the flat cases have run. These are variations on one model, with no claim of statistical independence.

## Geometry and costs

Use millimetres, +Y up. The lamp moves along world X, centered at Y = Z = 0. The grip rail runs from −130 to +130 along lamp X. Interpolate the center and yaw linearly between these marks.

| Seconds | Center X | Yaw about +Y | Planted |
| ---: | ---: | ---: | --- |
| 0 | −330 | 0 | Giver |
| 3/8 | −45 | θ | Both |
| 5/8 | +45 | θ | Both |
| 1 | +330 | 0 | Receiver |

Each palm center has one coordinate along the rail. The wrist sits 55 mm above it. Reserve 42 mm on each side of each center and 6 mm between the gloves. Use closed intervals. The giver holds through 5/8 and the receiver from 3/8, endpoints included. Shoulders stay at X = −165 and +165 respectively, Y = 550, Z = 0.

- Use identical links on both sides. Upper and lower lengths are 305 and 255 on the source, 300 and 245 on the first transfer and 290 and 250 on the short rig. Keep 5 mm inside either reach limit. These are animation allowances on this drawing.
- For **carry**, prefer −68 and +68. For **switch**, the receiver has to use the lamp immediately. Prefer +33 and constrain its center to [28, 38] for the whole hold. Keep the giver unchanged.
- Keep the original shoulders first. On the short rig compare three edits with the same total displacement. Lower the giver by 8, the receiver by 8, or each by 4. Prefer no change where possible. Among passing edits compare the greatest departure from the preferred sockets. Leave ties visible.

## Comparisons

1. Set θ to zero. Try the preferred pair throughout the holds. Record worst positive excess beyond the permitted reach. Next, pick the nearest feasible socket or pair independently at each of 769 equally spaced times. Minimize squared axial displacement from the preferences. Count times with no solution and sum the two ranges of occupied center positions. Keep an interrupted sequence separate.
2. Ask for one fixed socket per hold. Intersect each hand's intervals across its own window, then check whether there is enough separation during shared contact. Record the spare separation or a single-hand failure. Use 128 subdivisions per segment with and without a bound on unsampled rotation. Classify a disagreement as unresolved. For short carry also test whether a deliberate slide during the solo portions can attain a lower bound on the total of the two ranges.
3. Repeat the short cases with θ from 0 through 85° by 1°. Compare full depth to the same reach calculation with depth discarded. Use true glove widths in both. Report the first loss and any reversals. At 78° repeat both tasks with 49 mm on each side of the giver's center. Do not retune the edits.
4. Check interval calculations against direct 3D distances at integer rail positions and an independent time grid. On the first transfer, short carry with split correction, short switch with only the giver lowered and the split carry at 78°, bake feasible fixed pairs to rigid chains. Use 8, 24 and 48 key intervals per second, including the contact boundaries. Compare marker residuals at keys and at every 1/768 s under actual glTF playback. Require less than 0.01 mm at stored keys. Use 0.5 mm at the playback samples as this close shot's art budget. If no density passes, report that result.

Report any changes here. None of these checks tests force, comfort, real-time solver speed, the path of unplanted fingers, collisions elsewhere on a body or the ability to recognize an action.

## Follow-up after the geometric sweep

The three shoulder edits all lost the short switch at 78°. They also lost the wide cuff carry there. A finite menu of edits can miss a solution. Before testing other allocations or importing a clip, add these two checks.

1. Keep the 8 mm budget. Bound the wider carry using the two solo endpoints and concavity of horizontal reach. For the ordinary switch, bound each shoulder separately at the giver's start and the receiver's catch. Those inequalities suggest an uneven split near 6 and 2 mm. Check every half-millimetre split at 78°.
2. Among passing splits, maximize the common axial error either center could tolerate independently. Allow the centers to move toward each other. Compare the most tolerant pair with the closest pair to the preferred positions on the same winning split. Import both alongside the first four clips. In all imports also check the projected gap between inner glove edges during overlap and the receiver's switch band throughout the hold. Allow 0.001 mm for floating-point comparison of the gap and switch boundaries. Report these separately from the center residual. If no density passes, retain that outcome.

These follow-up choices use the original results. They are exploratory.

## Follow-up after the first import

In the flat switch, the nearest pair missed the 6 mm allowance between keys despite positive clearance. Add a seventh clip with the same shoulder edit and a pair that maximizes axial tolerance. Keep the three rates, both budgets and the original result.

For a cutout rig in 2D, treat the sockets as authored sprite points. On all twelve flat cases compare rounding the continuous nearest pair with choosing a pair directly on the grid. Use pitches of 1, 0.5 and 0.25 mm with zero on a grid point. Round halfway toward positive X. Minimize the same squared edit on the grid, preferring lower coordinates in giver then receiver order on ties. Check the same intervals and spacing. Report failed continuous cases separately and watch for a finer grid losing after rounding. Only the authored sockets are quantized.

After recording the playback rows, I added a direct Python check of the stored transforms so readers can verify the measurements without Node.
