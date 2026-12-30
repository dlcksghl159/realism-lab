# One point. Which shot?

**Keep the hit that only lines up from the player's seat.** Give it a boundary the player can miss. In this tabletop game a red token scores when its edge reaches the enamel ring **in the view shown at release**. The opening in the middle stays safe.

[**Try both shots**](https://dlcksghl159.github.io/realism-lab/arcade/) · [한국어](https://dlcksghl159.github.io/realism-lab/arcade/#ko) · [Downloadable page](index.html)

Switch between **Shot A** and **Shot B**. Each camera gives one point across the two shots. They disagree on who earned it.

![The red token in shot A clears the hole's edge, then touches the inner rim. In shot B the token touches the outer rim, then moves clear. Only the camera changes between columns.](arcade.svg)

Tap **3×** to see the contact. The two crops follow the same patch of the board. Leave the shot alone and drag the sample time. The two strips below the totals summarize every horizontal position from left to right. The arrows show camera travel. The white marks follow your shot. Try a time that changes which shot wins while leaving the totals unchanged.

## What to capture in a game

1. Freeze the attack and target before either reacts. Save their scoring outlines, their separation in the scene and the view the rules use. Record the camera time separately from the simulation time.
2. Keep one allowed near miss in depth. Slide the camera far enough for that token to clear the rim. Give a second token the opposite result. Check **which shot paid**, even when the total stays right.
3. Put the token flush against the face. The same slide should now preserve the answer. Try a lock and the first disallowed depth too. A strong visual match cannot grant permission.

The [contact check](../../skills/realism-lab/references/impact.md#when-the-hit-lands-in-empty-space) compares surfaces from two angles. The [clarity check](../../skills/realism-lab/references/clarity.md#measure-one-frame) measures how much of one object remains visible. The extra question here is whether **the relation of two outlines from one particular view** can earn a point. Changing the camera alone is a legitimate way to change that answer. Borrowing the wrong camera for the same release is an error.

## Two still shots

The ring is a flat washer with radii 40 and 70 mm. An 8 mm radius token sits on a parallel plane. A locked ring never pays. An unlocked ring admits the token from flush to 80 mm in front, inclusive. Outside that range it cannot score. Within range even a tangent counts. Each shot has one scoring instant.

In the drawing the gap between planes is 80 mm. Shot A is 24 mm to the right of the ring axis. B is 64 mm to the right. The camera moves from 32 mm right to 32 mm left. The pictures follow the ring's center. All pixel measurements are in the game view before enlarging the crops.

| Shot | 80 ms early | Release |
| --- | --- | --- |
| A | Center at 22 px. Right edge stops at 32, leaving 8 px inside the opening. | Center at 38 px. Right edge reaches 48, crossing the inner edge by 8 px. |
| B | Center at 72 px. Left edge reaches 62, covering 8 px of the outer band. | Center at 88 px. Left edge stops at 78, leaving 8 px outside. |

**Try a one-millisecond change.** At −40 ms both shots just touch. One millisecond earlier A misses by 0.2 px. One millisecond later B misses by 0.2 px. Those are geometric distances. A person might see the same pixels in all three captures.

## How much can the wrong view hide?

Keep the 80 mm depth. Test all integer horizontal positions from −96 to 96 mm twice, once per slide direction. Compare all 386 shot IDs with the release decision. Lost and added count points by shot. Changed counts their sum.

| Camera or test | Points | Lost | Added | Changed |
| --- | ---: | ---: | ---: | ---: |
| −80 ms | 160 | 52 | 52 | 104 |
| −40 ms | 164 | 24 | 28 | 52 |
| 0 ms | 160 | 0 | 0 | 0 |
| 40 ms | 160 | 24 | 24 | 48 |
| 80 ms | 160 | 52 | 52 | 104 |
| Center on band | 96 | 64 | 0 | 64 |
| Filled target | 256 | 0 | 96 | 96 |
| Physical contact only | 0 | 160 | 0 | 160 |

The last three rows diagnose shortcuts against the same rule. Checking only the token's center loses edge contacts. Filling the hole awards shots that pass through empty space. Requiring physical contact rejects every accepted shot at this depth.

**Could a different world-space radius fit both views?** Of 193 world positions, 54 score both ways and 87 miss both ways. The other **52 each need two opposite answers**. A deterministic test using only the token and ring geometry must get at least 52 of the 386 decisions wrong. The fixed central camera at −40 ms reaches that lower bound on this grid.

**Change the depth.** At 40 mm, the earlier camera loses 28 and adds 28. At zero separation all five cameras agree on all 386 shots, including 188 hits. A parked camera also preserves the decisions. At 81 mm, 160 release outlines still meet and none score. One millimeter behind the ring, 184 line up and none score. Locking the ring at the normal depth rejects all 160 alignments.

## Reproduce the measurement

The pinhole camera looks straight ahead. Its focal length is 400 logical pixels. The ring sits 400 mm from the camera plane. Both centers lie on the horizontal midline. At time t in milliseconds the eye moves to c = s × (32 + 0.8t) mm, where s is −1 for the drawing or +1 for the reverse path. The token is at horizontal position x and depth d in front of the ring.

Project a point at horizontal position X and camera depth Z to 400 × (X − c) / Z. Subtract the projected ring center from both token edges. The token's relative center and radius in pixels are then

~~~
u = (400x − cd) / (400 − d)
r = 3200 / (400 − d)
~~~

The projected disc touches the annulus when |u| + r ≥ 40 and |u| − r ≤ 70. The [model](rim.py) separately projects each edge and checks the left and right strips through the center. This works for these parallel circles on one line. The [checker](check.py) verifies those results with the radius inequalities using integer arithmetic.

From the repository root, use Python 3.9 or later with the standard library.

~~~sh
python -B -S studies/apparent-hit/check.py
~~~

The offline check reads the table and SVG, compares the shared artwork in the local viewer and verifies 9,650 projections across five depths, five times and both directions. It writes no files and does not launch a browser.

For the interactive version, the [browser test](../../tests/arcade.mjs) independently projects both edges and intersects them with each side of the ring. On each copy it checks 497,168 plotted decisions (161 time settings × 386 shots × four depths × two lock states), 21,616 enlarged views and 108 language and size combinations. Run `npm run test:arcade` with [the site running locally](../../CONTRIBUTING.md). Copy `studies/apparent-hit/index.html` to `docs/arcade/index.html` after an edit. The two copies should be identical. A correct numerical label cannot tell us if a fraction of a pixel looks different to someone.

## Source C17 and limits

In [Nintendo's German developer interview, chapter 2](https://www.nintendo.com/de-de/News/2022/Marz/Frag-die-Entwickler-Teil-4-Kirby-und-das-vergessene-Land-2187039.html), director Tatsuya Kamiyama of HAL Laboratory describes using character position and camera angle to count certain attacks that appear to connect despite a small miss in 3D. In the opening exchange about attacks, he explains the team's aim of making combat less stressful for players new to 3D action.

The release clock, enamel ring, opening, lock, depth allowance and numerical tests are ours. The interview gives no such thresholds or scoring algorithm. The experiment uses flat shapes, one camera axis, no occlusion and one sample per shot. It measures agreement with an invented rule. We did not test a commercial game or measure how novices perceive or perform these shots.

Original code under [MIT](../../LICENSE). Original text, illustrations and results under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
