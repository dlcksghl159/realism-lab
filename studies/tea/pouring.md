# Move the spout until the player can see the impact

[Inspect a pour](https://dlcksghl159.github.io/realism-lab/tea/?inspect) · [Use the model](../../skills/realism-lab/references/pouring.md) · [Source trajectory](../../web/tea/ritual.mjs) · [Mesh checks](flow.mjs) · [Test the exported version](kit.md)

Press **Pour**, pause and drag the time slider. Look for an uninterrupted line from the lip to the cup. Then look for the first bubble. This motion takes just over three seconds. The stream itself lasts much less.

## Put water in three places

Start with the actual inner profile of the cup. Integrate the circular area between successive heights. The liquid rises from 72.38 to 83.68 mm with about **56.61 mL** added. A fill height linear in time would ignore both the taper and the changing release rate. Use the cumulative volume function to answer a different question at every sample.

- What has left the pot?
- What has reached the rising surface?
- What is still between them?

At 0.935 s the fixed spout starts emitting. The model launches parcels at 538 mm/s across and 411 mm/s down, then adds gravitational acceleration. The leading edge needs about 106 ms to arrive. It would look wrong for the surface to rise, the splash to sound and the stream to leave the pot on the same frame. Emission lasts 1.21 s. A 0.863 s return brings the pot home.

The [solver](../../skills/realism-lab/scripts/pour.mjs) works in continuous time and can be evaluated backwards while scrubbing. The visible stream follows the flight paths. Its radius depends on flow at release and speed at the sampled location. The cup, garnish, wave envelope and synthesized sound use the same time origin. The game commits exactly one garnish on acceptance. Skipping a presentation does not pay again.

## Where to aim

Changing the collision-free landing point can change the experience more than a finer mesh. We explored a coarse ring of 104 spout positions and a local grid of 299. Each candidate was checked against the static service and all three garnish variants. We checked three cameras at 101 instants each, including first and last arrival. A position fails the visibility test when any of these surfaces blocks the segment between a camera and the calculated impact. This deliberately includes garnish variants that cannot all appear at once.

| Camera in mm | Occluded at the first placement | Occluded with revised placement |
| --- | ---: | ---: |
| 46, 466, 594 | 101 / 101 | 0 / 101 |
| 0, 428, 394 | 78 / 101 | 0 / 101 |
| −48, 301, 553 | 101 / 101 | 0 / 101 |

The old release point projected to (−48.3, 3.57) on the table. We moved it to **(−50.1, 171, −58.8)** in world coordinates, with Y vertical. We tested the chosen trajectory again at higher sampling density. The gap estimate is the distance from the center of each sampled cross section to the nearest triangle, minus the modeled stream radius. There were **24,339 sections**. Minimum sampled gaps were 3.123 mm to the service, 3.522 mm to citrus, 6.767 mm to chrysanthemum and 9.348 mm to mint.

[The test](flow.mjs) decodes the shipped geometry. Across 362 pot poses it recorded no triangle crossing with the service and no vertex below the table. The sampled distance from the reference lip to the jet origin during emission reached 3.787 mm. The stream deliberately overlaps the lip and water at its terminal rings. [The solver tests](../../tests/pour.mjs) cover early transport, arrival, conservation, endpoint behavior and resampling.

## Repeat

After `npm ci` run `node tests/pour.mjs` and `node studies/tea/flow.mjs`. Explore the two searches with `--scan` and `--scan --refine`. Rebuild the [web assets](kit.md) only to change the model itself.

These are sampled visibility and clearance estimates. They omit the moving pot in the sight test, bubbles, refraction, fine ripples and the changing screen size of the stream. They cannot prove continuous collision freedom or that someone noticed the impact. The model does not solve moving liquid inside the pot, displacement around garnish, breakup, viscosity, wetting, splashes or slosh. For an unsteady hand or a player-controlled vessel, start with a trajectory for each release pose and test the miss as carefully as the successful pour.
