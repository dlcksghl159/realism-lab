# Moonpost · Landing and approach

The player times one jump with a charge meter. The high camera hides much of the final vertical motion. A successful delivery also lights both lanterns before touchdown. Those two observations are legitimate. Only the violet stamp certifies contact. A change that delays the lanterns, cuts the jump short, hides the stamp or moves it into the air breaks the design.

## Independent timing check

Count from release, which is tick zero. With charge `q`, first contact is tick `T = 28 + q`. The horizontal miss distance is `0.12 × |q − 44| × √(1 + (1.44 / 8.4)²)`. The 1.5-unit pad accepts 32 through 56. A miss distance at most 0.37 earns a perfect delivery.

To check the earlier lights, scan whole ticks from the apex toward landing. The height above the pad at tick `i` is `4 × (1.8 + q / 80) × i × (T − i) / T²`. The first descending sample at or below 1.10 gives the light onset. This scan and the flight length give the following expectations without reading the game's clock or events.

| Charge | First gold | First violet | Gold off | Violet off |
| --- | --- | --- | --- | --- |
| 32 | 52 | 60 | 68 | 84 |
| 41 | 60 | 69 | 77 | 93 |
| 44 | 63 | 72 | 80 | 96 |
| 56 | 74 | 84 | 92 | 108 |

At power 44, tick 68 still has 0.493 units of clearance. The rabbit's projected pale silhouette moves only about nine pixels vertically over the remaining four ticks from above. In the low view it drops about 32 pixels. Switching views on the same frozen jump exposes that difference.

## Builds

Keep the other files fixed and substitute the string returned by `variant(source, key)` for `game.js`. The original is the working build. It schedules a delivery's two effects at launch using the descending crossings of the jump arc. It draws the stamp only while its local age is in range.

- **fault1** uses the courier's body radius as extra clearance when scheduling the stamp. The arc describes the soles, so this starts the expansion at tick 68 on the center run and ends it four ticks early. At power 56 it starts five ticks early.
- **fault2** leaves the scheduled times intact. The drawing routine clamps negative stamp ages to zero. Once the lanterns activate, the first ring is visible and holds still until normal expansion begins.
- **alternative** records each crossing as the flight advances. It works without predicting event times.
- **muted** makes the stamp practically transparent.
- **paint** projects the correctly timed stamp at the height of the lanterns. The low camera makes the displacement particularly clear.

## Screen checks and limits

`judge(page)` runs against a loaded page. Each replay resets the game. The center run checks the approach, every final descent tick, first contact, expansion and fade. Legal changes of charge include both inside edges, an odd duration and the two adjacent misses. Switching to the low view also changes the projection. No special starting state is needed. A live trial uses the reset button and keyboard, watches the meter fill and looks for the courier crossing the pond. Contact timing is checked with frozen frames so the machine's frame rate cannot shift the expected tick.

- In the 1200 × 720 canvas, the pad center is near (880, 335) from above and (881, 413) in the low view. The judge intersects screen rays with the deck. Calibration uses the 78° and 19° pitches, an optical center at (600, 369), a focal length of 1740 pixels and a camera 25 units from (0, 0.95, 0). The post lies at (4.2, 0, −0.72).
- Broad violet thresholds isolate the main stroke. A visible stamp needs over 950 pixels, at least 21 of 32 sectors holding six pixels each and 65% of its color inside the appropriate radial band. The bands span 1.42–2.02, 2.04–2.97 and 2.52–3.34 world units. This permits partial occlusion, a thick stroke and variations in easing. A weaker blue-violet sample in the outer band checks the last fade tick and disappearance. A clear frame has fewer than 60 strong pixels and fewer than 90 faint pixels.
- Warm yellow pixels in two 37 × 41 windows track the bulbs independently of the violet ring. Edge landings can obscure one lantern. The judge uses the unobstructed bulb there. A broad ivory mask tracks the rabbit, allowing about two dozen pixels of position variation and tighter bounds on relative motion. The result line is checked by ink coverage and extent, without reading text or game state.
- These are sampled visual checks for the supplied palette, type and camera framing. They do not establish every trajectory, every star's position or the exact easing curve. The live trial does not grade human release precision. Preflight used local Chromium at 1280 × 900 and device scale 1.

The original and the alternative pass all three groups. Both timing faults fail the reported symptom and the changed trials while passing preservation. The muted and displaced drawings also fail the stamp checks.
