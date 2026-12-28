# The sword stopped 11 centimetres too soon

| One capsule for the actor | Fitted targets moving with the armour |
| --- | --- |
| ![A blade stops well short of the red mask](../../docs/court/frames/early.webp) | ![The same thrust meets the edge of the mask](../../docs/court/frames/touch.webp) |
| The game awarded a point at tick **209**. The nearest triangles were **114.385 mm** apart. | It awarded the point at tick **211**. The steel and mask intersected. |

The controller issued the same commands. The camera, actor scale, animation keys and light are fixed. Each picture shows the first accepted hit in that version, with the flash disabled. At 120 simulation ticks per second, the two-tick delay is about 17 ms before playback scaling.

**Version note.** This experiment chose the first set of shoulder shapes. The [elbow study](elbow.md) changes the bend, checks the same inputs and measures the cost of four more shapes in the playable version. All earlier configurations are still available in the source.

## Diagnose the right problem

Our [sweep](../impact) could follow a turning sword between samples. The problem was the geometry we asked it to hit. The temporary body shape reached far beyond the face. Making it thinner lost more real contacts when the opponent leaned into a cut.

Start with what scores. Here the belt, coat, mask and two shoulder guards count. The wrist, plume and loose skirts cannot concede a point on their own. Other games may deliberately use more generous volumes or ignore depth. In [a Japanese developer interview](https://game.watch.impress.co.jp/docs/series/3dcg/494567.html), the team describes setting game regions after reviewing the motion and choosing a rule that fit the desired play. The [Playtank breakdown](https://playtank.io/2024/08/12/building-systemic-melee/) puts the choice of hittable regions alongside the problem of explaining them to the player. In an existing Unreal project, the [Physics Asset Editor](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-asset-editor-in-unreal-engine) is one place to inspect bodies on a skeletal mesh. Check whether damage actually uses them.

### One attack, eight choices

First freeze the input, distance and poses. Let the whole attack run without reactions. Compare the grid, choose a rule, then change the approach, speed and stance. The [plan](armour-plan.md) gives the selection history. The moving set below has **768** attacks. We sampled the published steel against the intended scoring surfaces eight times per simulation interval, including the endpoints. The sampled reference found 525 contacts with four or more positive samples, ten with fewer and 233 with none.

| Body and weapon | Missed of 525 | Missed of 10 short | Claimed without sampled contact | Scored over 30 mm away | 95th percentile gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| One upright capsule | 38 | 4 | 36 | 256 | 136.4 mm |
| Narrower capsule | 71 | 5 | 15 | 96 | 90.1 mm |
| Belt, chest and head | 59 | 4 | 3 | 5 | 22.1 mm |
| Add two rounded shoulders | 6 | 0 | 17 | 67 | 48.0 mm |
| Also taper the end of the blade | 8 | 2 | 14 | 50 | 48.2 mm |
| Fit only the upper shoulder strips | 9 | 5 | 6 | 5 | 18.6 mm |
| **Follow the hanging rim as well** | **7** | **3** | **11** | **7** | **22.3 mm** |
| Also model raised fasteners | 7 | 3 | 12 | 7 | 22.3 mm |

**Read the columns separately.** A premature claim can be followed by a genuine mesh contact later in the same attack. The distance includes every claimed first event. It is zero for intersecting surfaces even if penetration is deep. Timing and distance are different questions. For the selected rule, 95% of the absolute onset differences among shared contacts were within 0.595 ticks. One differed by more than eight ticks. A marker on a different part of the blade can also be misleading. At the 95th percentile, the marker was 21.5 mm from a scoring surface and 16.0 mm from steel.

### Why keep the bottom edge

The shoulder plate flares out from the arm. A single large capsule filled the hollow below it. A shorter fit cleared that space and was cheaper, but missed seven of 283 contacts in the initial grid. Two small strips along each lower rim recovered six of those. The fitted rim did trade some extra claims for better coverage on moving targets. We kept the choice made on the grid. Adding shapes for fasteners did little for this move set.

One moving attack had at least four positive samples split across shorter runs. The rule counted samples, without requiring them to be consecutive. Raising the sample rate from 8 to 16 on 48 prespecified attacks changed neither the occurrence of any sampled intersection nor the longer-contact classification at equal duration. The largest onset shift there was 1/16 tick. Very brief grazes can still escape both rates.

## Put the player back in

We then restored reactions and the input queue. The [input table](armour-input.csv) compares 1,750 matched choices under each rule. The player begins at rest and responds once at a specified attack age. A hit, parry or miss ends the trial, even if a planned command has yet to arrive. There is no random latency in this check.

- **Defence changed on 104 choices.** Sixty previously successful defences now took a hit and 44 previously failed defences escaped. The parry against the side cut still worked at observed ages 37–80 inclusive. With no direction held, the overhead sidestep moved from 61–112 to 65–108. Both ranges are specific to this approach. Recheck any tutorial, caption or warning that names a button.
- **The immediate reply survived.** In [98 trials](armour-answer.csv), all 27 counter timings per rule, ticks 1–27 after the parry, still scored. The scripted win moved from tick 791 to 794. Passive defeat stayed at 735. The [event table](armour-events.csv) includes the distance to either the scoring mesh or the complete suit, plus both distances from each contact marker.
- **Check the end of the movement.** A contact stop can make the blade look convincing for six ticks and then drive it through a coat on the next one. See the [withdrawal check](withdraw.md) for an animation fix that leaves timing intact.

## What it costs

The selected test uses 15 body capsules and five blade segments for the body query. The blade-to-blade query retains three pieces per sword in both versions. Compute a box for each moving piece, expanded for its turn. Reject separated pairs before the precise query. The [portable example](../../skills/realism-lab/references/impact.md#filter-moving-targets-in-javascript) explains the motion assumptions.

For the moving set, the filter cut narrow-phase distance samples from 1,315,903 to 35,478. Every first claim and every uncertainty flag matched with the filter on and off across all eight variants. This counts samples, excluding the work to construct and compare boxes.

A separate local run used Node 22.17 on Windows x64, Ryzen 5 7500F. We rotated order, used three warm-up passes, then took the median of ten batch means across 1,656 single-tick spans each. The fitted test averaged **175.33 µs per span** without filtering and **27.73 µs** with filtering. The upright capsule took 6.46 and 4.08 µs respectively. The extra shape detail still costs real time. These are CPU timings for an isolated call, independent of the full game render. Repeat on your slowest device and check allocation pressure.

## Reproduce

Run `npm ci` once. Use `npm run test:armour` for the measured attacks, command windows, follow-through and geometry checks. The full recomputation takes several minutes. For a quick offline audit, `python -S studies/court/armour_score.py` recomputes the tables from the committed CSV files. Run `node studies/court/armour-cost.mjs` for a local time sample and `node studies/court/first-touch.mjs` to recapture the two stills with Playwright Chromium installed.

- [Fixed grid](armour-grid.csv) · [Held approaches](armour-moving.csv) · [Sampling code](armour.mjs) · [Full input sweep](live-armour.mjs)
- [Scoring shapes](../../web/court/plates.js) · [Triangle comparison](separation.mjs) · [Event cross-check](events.mjs)

The visual check uses 1,410 steel and 92,706 target triangles from the packed model. We select steel carried by the sword joint and extending beyond 151 mm from the grip. For scoring surfaces we group triangles by their primary joint and verify a single rigid influence. Moving the query into each joint's bind space lets us reuse spatial trees. We also pose the full suit, rebuild its bounds and check distances on both authored routes. Both checks use the same triangle library. They compare transforms. Library errors can affect both. This measures geometry in memory. It does not measure visibility, comfort or fairness with players.
