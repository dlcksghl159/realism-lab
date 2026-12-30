# One stick each, one view

**Decision before running the fixture.** We chose 3C after comparing both routes. The [German controls report](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#motorized) connects single-stick play with an automatic camera. In its [vision section](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#visual), some found the camera convenient and others found changes of direction confusing. The camera serves the leading role. Both sections checked 30 December 2026. The group does not describe the following input model.

[Exercise p964](https://dlcksghl159.github.io/realism-lab/library/?note=p964#results) switches the jobs of two sticks. A broader search after scoring found [p974](https://dlcksghl159.github.io/realism-lab/library/?note=p974#results) trying guided camera on and off with a gesture alternative. [Our access notes](../../skills/realism-lab/references/access.md) also check the next action after suppressing motion. Retain those tests. Here we add **a command held by one role across the other role’s fresh start**. Keep camera motion and available input devices identical between implementations. Use only one movement stick per player and no camera command.

## A falsifiable promise

Two couriers on a common floor enter a straight five-unit segment. For this task a trail fixes the promised world heading when a player tilts the stick. Keeping the stick unchanged should continue along that trail until release. Starting fresh should follow the current view. Save the starting basis of each command in the test script, independently of the implementation. Place a receiving disk at the end of the promised displacement. Count success within radius 5/4, including the boundary. This is our authored tolerance. No perception or usability threshold is involved.

Just before the scored segment an automatic camera turn has finished. One person held a full horizontal deflection through the turn, the other starts afterward. Give each role each start history, and test left and right on each stick independently. Hold the view fixed during the segment. Start the measured interval from the same two positions in every variant. We do not simulate the route leading up to it.

For each trial also replay the two commands one at a time with the other stick inactive. Keep the same recorded camera path even in solo trials. Controls use both starts before or both after the turn. Do not count mirrored starts twice when the ages agree. Keep zero turn. Report both passes per pair, exactly one pass and neither. Separate losses for older and newer commands. Count where two solo passes fail to predict a joint pass.

## Heading choices

Represent the starting right vector by (1, 0). For a halfway direction (a, b), final right is R = (a² − b², 2ab). Turn through the following half-directions. Reflect each interior entry across the first axis too.

| a | b |
| ---: | ---: |
| 1 | 0 |
| 99/101 | 20/101 |
| 24/25 | 7/25 |
| 12/13 | 5/13 |
| 4/5 | 3/5 |
| 21/29 | 20/29 |
| 3/5 | 4/5 |
| 0 | 1 |

These exact rotations deliberately bracket a small disagreement, a wide turn, a near-right-angle view and a reversal. We expect the near-right-angle case to expose a difference between projection models. A direction has unit length. A left input reverses its sign.

| Policy | Basis used by both active commands unless stated |
| --- | --- |
| First | Keep the oldest active gesture’s starting basis until everyone releases. |
| Last | Take the basis of the newest gesture. |
| Half | Use the halfway direction between the two active starting bases. Take the listed positive half-turn branch at reversal. |
| Own | Each gesture keeps its own starting basis. |
| Live | Use current camera right. |

With only one active input, First, Last, Half and Own all use that command’s starting basis. With two identical starting bases, Half keeps the common direction.

The primary comparison is **First versus Own** on mixed starts. Last and Half challenge a shared implementation. Also compare the sum of squared world endpoint errors and the sum of squared screen errors against the two individual disk tests. Splitting the angle might improve an average and lose a pass. Keep the small turn where a compromise may work. Derive when *any* single fixed-speed basis could pass both disks.

## Two drawings of the same commands

Use ground coordinates (x, z). Start at (0, 7) and (0, −7). Write F = (−Rz, Rx), u = dot(R, position) and v = dot(F, position). Coordinates below are pixels from the top left of a 960 × 640 frame.

- For a rotating 2D chart use (480 + 20u, 320 − 20v).
- For an oblique 3D camera use depth 40 + 3v/5 and image point (480 + 800u/depth, 320 − 640v/depth). This puts the floor center 40 units down the optical axis. Verify the construction against a world-space eye and basis.

Evaluate exact center positions. Compare the sign of horizontal travel with the stick sign in each drawing. Keep zero motion distinct. In the Own policy, count held inputs that travel the opposite horizontal way in one view but agree in the other. Do not pool the two projections as separate trials. Report any change in the direction of the error comparison between methods across views.

## A condition that could overturn the choice

On the **same commands and rendered paths**, explicitly change the promise. Holding right should keep moving right across the screen even after the camera turns. Put the endpoint goal five units along the current right or left. Repeat the disk checks. Compare the result with the world-trail contract. A passing world trajectory need not communicate the direction a person expects. No player behavior is modeled.
