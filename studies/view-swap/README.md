# Keep the same stud under the cursor

You’re examining a gold stud on a dial. You switch from first person to a shoulder view. A brass bar slides across the cursor, then clears the stud. **Which one are you inspecting now?**

![Three crops of a blue astronomical dial. A foreground bar hides the gold stud, the cursor stays on that bar as the stud reappears to its right, and an alternative keeps the cursor on the stud.](dial.png)

**Left** shows the stud center hidden behind the bar at 450 ms. **Middle** uses each new cursor hit as the next aim point. One second into the move, the cursor is still on the bar and the stud is **47.08 px to the right**. **Right** keeps the original selection. The cursor is back on the stud at the same final eye position and lens setting.

An [itch.io player](https://itch.io/t/5396678/3rd-person-camera-for-people-with-nausea) asked about an alternative camera. [辛島信芳’s Unity example](https://note.com/karanobu/n/nf6c735932687) switches into first person to examine a monument. [D06](../doors/probes.tsv) asks what happens if the player changes view mid-inspection. This synthetic test measures geometry and selection state. It provides no evidence about nausea or comfort.

## Keep two records

- **Selection** stores the moving part’s identity, a local point on that part and the desired viewport coordinates. Update it on intentional retargeting. Release it if the part disappears or the stored point loses its meaning.
- **Hover** records the closest surface under the cursor now. Recheck the selected feature’s visibility and the game’s interaction conditions before acting. During obstruction, preserve the selection and suspend any prompt or action that requires a clear view.

For a Godot implementation, take the cursor in the active viewport. Use [Camera3D](https://docs.godotengine.org/en/stable/classes/class_camera3d.html) to get the ray with `project_ray_origin` and `project_ray_normal`. Run [`intersect_ray`](https://docs.godotengine.org/en/stable/classes/class_physicsdirectspacestate3d.html#class-physicsdirectspacestate3d-method-intersect-ray) in [`_physics_process`](https://docs.godotengine.org/en/stable/tutorials/physics/ray-casting.html). Resolve the hit’s `collider_id` to the moving part. Store [`to_local(position)`](https://docs.godotengine.org/en/stable/classes/class_node3d.html#class-node3d-method-to-local) on that part and recover its world point with `to_global`. Check its projected position with `unproject_position` after validating the frustum. Log the camera and object poses used for both the query and the rendered frame, especially with physics interpolation.

## Compare the routes

The eye moves 0.60 m right and 1.20 m back in one second. Vertical field of view narrows from 60° to 45°. The cursor stays at 62.5% across and 37.5% down a 960 × 540 view. Both endpoints have clear sight to the selected center. The near plane stays clear throughout.

**Pin** aims at the saved point each pose. **Replace** feeds the nearest hit into the next pose. It tests what goes wrong when hover can rewrite selection.

![Height of the stud sightline at the bar, then three strips of 61 cursor hits. The straight path hides the center from 353 to 581 ms. Keeping the selection restores the cursor hit after the bar clears.](sight.svg)

| Camera rule at 60 Hz | Stud hits in 61 poses | Largest center error | Last cursor hit |
| --- | ---: | ---: | --- |
| Straight, interpolate endpoint angles | 18 | 9.43 px | Stud |
| Straight, Pin | 48 | 0.00 px | Stud |
| Straight, Replace | 22 | 47.08 px | Bar |
| Lift 320 mm, Pin | 61 | 0.00 px | Stud |

Pin keeps the projection exact through 227.704 ms of obstruction. Replace picks up the bar 367 ms into the move. Every subsequent ray hits it again. Without the bar, both hit the stud 61 times. Interpolating angles still misses it 43 times.

Where the lifted sightline crosses the bar’s width, it stays at least 21 mm above the top. Eye travel grows from 1.342 to 1.524 m and pitch range from 2.30° to 7.57°. Raising the bar’s top by 80 mm defeats **every** continuous path to the same endpoint within the [allowed space](method.md#when-no-path-works). The left shoulder stays clear here if the endpoint can change. Otherwise decide explicitly whether to interrupt visibility, cut or defer the switch.

## Three ways to catch a false pass

1. **Narrow the bar.** With updates at multiples of 1/60 s, the 7 ms crossing from 405 to 412 ms falls between two samples. At 120 Hz one sample sees it. Replace then ends 43.22 px off. Of [12 schedules](thin.tsv), five leave Replace on the bar. Pin finishes on the stud in all twelve.
2. **Turn the dial.** With the initial world point fixed, all 61 rays still hit the dial during a quarter turn. Only four hits reach the stud. The last lands 339 mm away. Following the local point gives 61 stud hits.
3. **Remove the bar.** Compose at x = 600, query at 600.5 and feed each hit back. In one second at 60 Hz the stud drifts 27.93 px. At 120 Hz the query leaves the dial after 725 ms. Match the [sample location](method.md#half-a-pixel-on-every-update) and keep the selection independent of reads.

## Reproduce

Run `python -B -S studies/view-swap/check.py` from the repository root with Python 3.10 or newer. It checks five tables, both figures and independent geometric controls offline without writing files. See the [advance plan and follow-up](plan.md), [method](method.md), [routes](routes.tsv) and [per-pose trace](trace.tsv). Sources accessed 30 December 2026.
