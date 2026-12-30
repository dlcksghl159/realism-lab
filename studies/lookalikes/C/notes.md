# Case C · Calico Shoal

A top-down diving game uses the ray’s moving shadow as a landing guide. The starting impression and all later contact marks intentionally share its wing and tail silhouette. Light grooves and a warm sandy color identify a bed. A closed shell opens permanently on approach, a ring appears in range, and bubbles briefly rise. The only new bed belongs to an actual bottom contact. A score increase also requires an available shell within reach.

## Working path and variants

Load the three player files together. Unmodified `game.js` is the clean condition. For each other build use the complete string returned by `variant(source, key)` as the script at the same URL in a fresh page. Call `await judge(page)` on each loaded page. No server, library in the game, or storage is required.

The simulation accepts live input and replay on the same tick path. It reveals or collects shells and records dives. The single canvas restores textured sand, impressions and shells as a static picture, rebuilt when a shell opens or the ray digs. It draws the moving shadow and swimmer over that picture. On the ticket’s unmodified run the impression on the left is real. The opened shell near the middle is surrounded by clean sand.

- `fault1` records a bed on every disturbance, including a shell opening. This adds a warm, grooved impression to the history without any dive. It survives later dives.
- `fault2` captures the surface after casting the moving shadow. A cool duplicate stays at first approach until the next surface rebuild. The launch and dives rebuild at zero lift, so they do not independently produce that artifact.
- `alternative` eliminates the mutable surface snapshot. It reconstructs the seabed from the base texture, beds and current scallops every frame. The picture and rules agree with the clean version.
- `muted` makes the landing guide nearly transparent. The crossing and visible-guide checks catch it.
- `paint` applies an extra displacement to the final cast. The simulated landing, collection and score remain correct but the shadow no longer indicates the right place.

## Independent expectations

All positions below use the unscaled 1024 × 640 canvas. Read the shadow center at launch and the three fan centers from the art. At full lift, the blue body sits roughly 35 pixels left and 65 pixels up. After the initial 30 ticks of rest, use speed 3 and the 24-pixel reach to predict first opening without inspecting the game. For a straight approach stop at the first tick whose distance from the fan is at most 24.

| Run | Starting point for approach | Fan | First opening |
| --- | --- | --- | --- |
| Ticket | (230, 350) | (470, 350) | East 72 ticks to (446, 350) |
| Reverse | (818, 476) | (632, 476) | West 54 ticks to (656, 476) |
| After a find | (758, 410) | (758, 242) | North 48 ticks to (758, 266) |

For example, 240 pixels to the middle fan minus 24 pixels of reach leaves 216 pixels, or 72 ticks. The two undisclosed routes change only legal inputs. The reverse pass skirts the central shell and approaches the southern fan from the right. The northbound pass first collects the middle fan, then approaches a fresh one from below. Both independently trigger a new opening while aloft. Neither can be passed by simply fixing the initial dig or clearing on a later dive.

## What the screens establish

- Each trial replays from launch. A wing probe outside the shell compares untouched sand, entry, departure and rest. At least 70% of its pixels must lose more than 32 levels in green-weighted brightness on entry. Over 91% must return within a summed RGB difference of 40 after departure and again after waiting. The ticket also checks the old wing early in flight, allowing sparse bubbles, then the broader outline and curved tail. The northbound exit takes 35 ticks so even the last 34-tick bubbles have dissipated before the strict comparison.
- Other checks use areas of color inside the raised and lowered ray, two wings, the cast tail, negative space, warm impressions, opened fan edges and HUD shells. Broad channel ranges separate blue, ochre and gold. Coverage thresholds tolerate edge smoothing and font differences. The first and missed beds are checked again after travel. A second miss up the lane lets the ray cross an old bed without introducing an adjacent discovery.
- Separate views check contact on ticks 14 and 15, misses at distance 27 versus hits at 21, and all four finds with the completion ribbon. The final trial clicks a destination with the real pointer, watches for the blue wing, presses Space and waits for the second gold shell. It resets to a reproducible raised pose.
- Clean and alternative should pass all three groups. Both faults should fail the departure and transfer checks and pass preservation. A weak or displaced shadow should fail the crossing, transfer and live-guide checks.

These tests exercise selected approaches and the supplied visual design. They cannot establish every diagonal, repeated overlap or timing sequence. Substantial palette, camera, silhouette or HUD changes would require recalibration. The measurements leave the choice of repair strategy open.
