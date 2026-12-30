# Why does the camera jump on the way out?

Back a third-person camera under a low roof. Reverse direction at walking speed. The camera arm stays four metres long until **one update pulls it in by 3.80 m**. Every pose passes the collision check for the lens in use.

The trigger is easy to miss. We shortened the near clipping distance so the camera could pass under the roof. On the return, the usual near plane fits again **only with the camera almost touching the player**. Restoring it immediately forces the arm to collapse.

![Three arm traces over 14 seconds. On the return, restoring immediately cuts the arm from 4 m to 20 cm. Waiting keeps it extended. Moving inward at 2 m/s recovers the original framing gradually.](reversal.svg)

This is a synthetic replay of the [camera helper](../../skills/realism-lab/scripts/boom.mjs). The arm is the distance from the player’s camera anchor to the eye. The bars show how long the renderer would need the smaller near distance. A valid pose here says nothing about the visibility of the goal or how the move feels to a player.

## Try this in a level

1. **Mark one spot before the opening.** Start there, back under the lintel, turn the movement around without turning the camera and stop on the mark again. Keep the same aim, item and zoom. Compare the size of the character or a sign after two seconds at each stop.
2. **Draw the near rectangle and its path.** Save the desired arm length, the limit returned by each cast, the final eye and the near distance actually used to draw. Include the frame before the jump. The player can be clear while a corner of the lens catches. For example, [Godot’s spring arm](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html) can sweep a camera pyramid with a direct camera child and no shape override.
3. **Change one thing.** Temporarily keep the smaller near plane for the entire pass. If the jump disappears, replay with the usual lens and delay restoration. Check a lower ceiling, a side post and a second wall that stops the camera extending. An unusable minimum pose needs a different shot or anchor.
4. **Watch at play speed.** Compare the quickest outward move too. Restore the HUD, shoulder offset and camera effects. Recheck the final lens and the line of sight to the target. Inspect distant decals at both near settings in the shipping renderer.

![Side views at 90 degrees vertical field of view. The top corner at a near distance of 20 cm reaches 5 cm into the roof. At 10 cm it clears by 5 cm. Both center rays miss.](clearance.svg)

## Choose what to preserve

For our 60 Hz pass, the roof starts 15 cm above the eye line. A 90° vertical field of view makes the near rectangle’s half-height equal to the near distance. The rig uses 20 cm normally and permits 10 cm as a fallback.

| Recovery rule | Largest inward step | Time at 10 cm near in 14 s | Arm at the same mark on two visits¹ |
| --- | ---: | ---: | ---: |
| Restore as soon as any pose fits | 3.800 m | 2.13 s | 2.12 m / 2.12 m |
| Wait for the full arm | 0.030 m | 5.93 s | 2.12 m / 4.00 m |
| Wait until both casts allow the same reach | 0.030 m | 5.93 s | 2.12 m / 4.00 m |
| Keep 10 cm throughout | 0.000 m | 14.00 s | 4.00 m / 4.00 m |
| Move in at 2 m/s when a larger near plane becomes available | 0.033 m | 3.42 s | 2.12 m / 2.12 m |

¹ The last column comes from the separate **stops** replay with two extra two-second holds. The other columns use **roof**. The last row is a [follow-up](plan.md#follow-up-chosen-after-the-48-replays) designed after seeing the first four.

**For a wide view**, try waiting until the standard cast permits the current shorter plane’s full reach. When a rear wall limited both casts, this cut the time at 10 cm from 11.92 s to 5.93 s over an 18 s trip. It also changed near settings four times instead of twice. Both waiting rules kept different framing at the mark depending on which way the player arrived.

**For repeatable framing**, try a controlled return. Cast both planes at the current pose. If the standard plane has room for the old arm, restore it. If it only allows a shorter arm, stay on the small plane and move toward that limit. Recast every frame. Let a real obstruction shorten the arm immediately. [See the exact rule and the wall that exceeds the requested speed.](method.md#return-to-a-larger-near-plane)

**For a fixed near distance**, check the depth buffer first. With the [24-bit forward depth model](method.md#how-much-depth-precision) used here, one code near 100 m spans 2.98 mm at 20 cm near and 5.96 mm at 10 cm near. A floating-point reversed depth buffer needs its own calculation.

### Where the improvement stops

- The largest **outward** step stayed at 0.325 m for all three curves in the figure. The return rule does little for that first rapid extension.
- The same side rail produced a 3.80 m inward step with immediate restoration at 4∶3 and none at 9∶16. The narrower near rectangle cleared the rail. With the original roof, reducing vertical field of view to 60° also avoided contact.
- A lower roof rejected **124 of 841** samples under every rule. Skipping those poses would make the movement figures look good while leaving the game without a usable camera.

## Reproduce

From the repository root, each command works offline without installing packages. The Node check exercises the actual helper. The Python 3.10+ check uses an independent straight-axis intersection calculation and checks the saved traces, depth intervals and chart. The last command prints one replay for inspection.

```sh
node studies/retreat/check.mjs
python -B -S studies/retreat/check.py
node studies/retreat/check.mjs --trace roof retry
```

[Plan and amendments](plan.md) · [Method and limits](method.md) · [Routes](routes.json) · [First 48 replays](results.tsv) · [39 follow-ups](return.tsv) · [Depth intervals](depth.tsv) · [Camera guide](../../skills/realism-lab/references/camera.md)

Original experiment, writing, data and diagrams by Realism Lab contributors. [MIT code](../../LICENSE) and [CC BY 4.0 study material](../../ATTRIBUTION.md). Linked sources remain with their authors.
