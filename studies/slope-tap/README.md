# Can a steep slope give the player another jump?

**Three controllers pass the same 51 flat jump tests. One grants a second jump on a 60° slope.** A single tick of mistaken ground contact makes 15 different press timings succeed.

The [French OpenClassrooms question](https://openclassrooms.com/forum/sujet/deplacement-dun-personnage-unity) combined repeat jumps with unwanted climbing. [Q17](../find-it/sources.md) adds a specific test during descent. [M033](../find-it/second-items.tsv) suggests moving the press around takeoff and landing. Here we keep those timing checks and change which faces count as ground.

## Try the second press

1. Jump at 0 ms and release. With 6 m/s upward launch speed and 20 m/s² downward gravity, the character is descending at 4 m/s by 500 ms.
2. At 500 ms, brush a stationary 60° face for one tick and tap again. Log the press time, **which contact authorized takeoff**, its time and the vertical speed before and after the decision.
3. A controller accepting any upward-facing normal launches at **+6 m/s**. In the intended slide, removing the inward normal velocity leaves **−3 m/s** along the up axis. For a vertical approach that's `−4 + 4 cos²(60°)`.
4. Put a 25° landing at 570 ms. The saved press should launch once **on landing**. Move the landing to 620 ms. The press has expired, so stay grounded until a fresh tap at 630 ms launches at +6 m/s.

This fixture allows one jump per support, with an 80 ms input buffer before landing and 60 ms of coyote time after walking off a ledge. Both limits include their endpoints. Takeoff consumes the press and the support. Maddy Thorson describes [both timing allowances and deliberate wall jumps](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html). If wall jumps belong in your game, log and test their own eligibility and launch direction.

## Which test exposes the failure?

The fixture allows slopes up to 45°. All three rules ignore separating contacts. The flat checks cover 21 press offsets around the last grounded tick, 21 around the first landing tick and nine fresh air presses after launch. Each other column counts second jumps in 21 separate replays. Move the second press from 100 ms before to 100 ms after one contact sample in 10 ms steps.

| Support rule | Flat checks passed | 60° brush | V with ±60° faces | 30° ledge beside 70° face |
|---|---:|---:|---:|---:|
| Any upward face | 51 | 15 | 15 | 15 |
| Normalized average | 51 | 0 | 15 | 0 |
| One walkable face | 51 | 0 | 0 | 15 |

For the 60° brush, each mark below is one replay. Eight buffered presses (B), the contact tap (X) and six late presses (C) can all exploit the same error. Dots mean no second jump.

```text
Any upward face
..BBBBBBBBXCCCCCC....
One walkable face
.....................
```

Disabling both timers leaves the contact tap bug and loses 14 of 15 valid ledge timings. **Check the support first.** In this design, at least one individual face must be walkable. A steep V may physically hold the character while offering no jump. Its averaged normal points straight up. Averaging the ledge and its neighbor instead gives 50°, hiding the usable face.

## Port the check

- For a unit contact normal `n` pointing toward the body, require `dot(n, up) ≥ cos(45°)` and `dot(bodyVelocity − surfaceVelocity, n) ≤ 0`. Use the game's up direction. See Godot's [2D platform options](https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html#class-characterbody2d-property-platform-on-leave) and [3D floor classification](https://docs.godotengine.org/en/stable/classes/class_characterbody3d.html#class-characterbody3d-property-floor-max-angle).
- A lift rising at 2 m/s catches a character rising at 1 m/s. This fixture inherits the lift velocity once for a launch at 8 m/s. A lingering contact while separating cannot grant another jump.
- Walk off a ledge. Brush the slope and tap 20 ms later. Preserve this valid late jump and record the ledge as its support. At 70 ms the same press fails.

Run `python -B -S studies/slope-tap/check.py` from the repository root. Python 3.9+ checks the table offline without writes. Counts are per orientation and agree across two mirrored 2D directions and twelve 3D headings. These are scripted contacts and one analytic slide. They cannot establish engine collision order, actual level geometry, player intent or the cause of the reported issue.

Text by Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Python code](check.py) under [MIT](https://opensource.org/license/mit).
