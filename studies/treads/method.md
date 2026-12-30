# What the yard measures

[Comparison and findings](README.md) · [Evidence](evidence.md) · [Plan written before the runs](plan.md)

## Place the marks

The whole experiment uses a fixed overhead drawing. Set road position `x = 0` at the clay edge and stop at `x = 7 m`. The axle carries two aligned tires 1.2 m apart. Each tire rolls without slip, with circumference 2 m, radius `1/π m` and ten equally spaced blocks. The artist draws 160 pixels per metre on the source canvas. Lane 0 is above lane 1.

Each block crosses the road once every two metres. Road row `i` has centre `(i + 0.5) × 0.2 m`, belongs to block `i mod 10` and occupies a 20 cm cell. Block 7 has a chip in its print. The drawing keeps a transparent margin around each stamp. A 5.9 m centre earns the 6 m cell edge. It need not paint the exact edge pixel.

| Route | Prescribed axle positions and times |
| --- | --- |
| steady | 7 m at 3.5 s |
| slow | 7 m at 7 s |
| wait | 1.6 m at 0.8 s, still there at 2.8 s, 7 m at 5.5 s |
| reverse | 2 m at 1 s, 1 m at 1.5 s, 7 m at 4.5 s |

A straight leg crosses a centre at the fraction of the leg's duration given by its distance from the start divided by the leg length. This also works in reverse. Every crossing here lands on an exact 50 ms tick. A stop has no crossings. The turnarounds are at cell edges. Picking a point directly under a stationary block or allowing wheelspin would require a contact rule of its own.

## Decide whether a crossing prints

The entry turn precedes the replay. Full clay charges every block on both tires, dry charges none. The reserved wet patch occupies the last 60 cm under lane 0. The centres at −0.5, −0.3 and −0.1 m charge blocks 7, 8 and 9. Every whole-tire rule loads that tire on any wet contact. A print on this road never reloads another block.

Let `k` be 1, 2 or 3, `d` the sum of absolute leg distances so far and `t` the elapsed seconds. No rule prints on a tire without pickup.

| Code | Requirement at a centre | Life in seconds |
| --- | --- | ---: |
| life | d < 2 m | 4k |
| timer | t < k seconds | 4 |
| travel | d < 2k m | 4 |
| both | d < 2k m | 4k |
| position | x < 2k m | 4 |
| lugs | Spend one of this block's k transfers on each visit while any remain | 4 |

The comparisons keep the initial pigment and pattern for a given block fixed. The timer can expire during a halt. On a steady forward run at 2 m/s, the clock and travel inequalities coincide for every crossing. On reversing, a block contacts the same road cells in the opposite order. Three visits between 1 and 2 m consume the entire three-transfer allowance of blocks 5 through 9. These blocks pass dry over 3 to 4 m. Blocks 0 through 4 still print on their third visit from 4 to 5 m.

## Decide what survives

All marks with the same road key `(lane, row)` share a shape and orientation. Draw only the latest retained mark in that cell, with its alpha multiplier clamped to `[0,1]` from `(birth + life − now) / 1 s`. Half counts. A visible entry reaches zero at birth plus life unless removed earlier. For the full straight load at 2 m/s the first mark reaches zero at 4.05 s with four-second life or 12.05 s with twelve-second life. At 1 m/s these times are 4.10 and 12.10 s. The minimum-life calculation in the [findings](README.md) follows directly from this expression at half opacity.

The main store retires by age. The storage test fixes life at 12 s and k at 3. **Open** keeps all entries. **FIFO** drops the oldest entry on overflow at 40 records. **Cells** first refreshes an existing key, making it newest, then applies the same cap. Both tires share that space. Entries arrive in upper then lower order. In the reverse travel case the queue drops its first entry at 2.05 s. A longer fade cannot buy that slot back. A refresh scheme needs a location lookup. Neither cost model predicts frame time, and coalescing entries would discard information for accumulating pigment or different crossing angles.

## Read the records

| Phase | Per-tire results | Every candidate crossing |
| --- | --- | --- |
| Full approaches and dry controls | [yard.tsv](yard.tsv) | [yard-events.tsv](yard-events.tsv) |
| Storage at a fixed life | [space.tsv](space.tsv) | [space-events.tsv](space-events.tsv) |
| One-wheel reserve run last | [strip.tsv](strip.tsv) | [strip-events.tsv](strip-events.tsv) |

Each shot key gives route, rule, multiplier, entry and store. Distances in tables use cm. Timings use 20 ticks per second. A dash means unavailable or outside that commission.

- **Events.** `left` is permission remaining at the crossing, clipped at zero, before spending a transfer. It counts ticks for the timer, transfers for blocks and cm for the other rules. `born` records the decision. `out_tick` and `cause` give removal or scheduled expiry. Older duplicates in the queue may already be covered.
- **Creation.** `loaded` counts blocks touching wet clay. `births` includes repeated visits, `cells` counts distinct locations. Last centre is chronological, edge is the farthest cell boundary reached. `unbroken_cm` ends at the first missing cell, and `gaps` counts missing cells before the farthest edge.
- **Cut.** `alpha_positive` counts retained locations with positive opacity. The `seen` fields use the half threshold and report boundaries, before the cart is drawn. `lost_to_limit` and `rewritten` count retired records. `first_zero_tick` is natural expiry and `first_out_tick` includes earlier eviction or replacement of the first entry. Peak records and paired rows refer to both lanes together.
- **Score.** On full forward runs, `source_ok` requires exactly the requested cells to have printed. `shot_ok` requires that same set at half opacity at the cut. Assess dry runs, returns, storage and reserve separately. The viewer allows extra combinations for exploration.

## Independent checks and limits

[Python](yard.py) solves crossings from leg endpoints. [The checker](check.py) builds the store forward and rebuilds the cut newest first. [JavaScript](track.js) advances the axle tick by tick. [Optional browser verification](verify.mjs) compares events and all 9,762 frames through the 102 recorded cuts, then compares every rendered road cell with a version of the same cut without ink. All 2,516 positive cells changed pixels and all other cells stayed unchanged. This pixel comparison checks for a difference, regardless of size. The threshold concerns model opacity, before shading or display scaling.

The browser check also exercises the controls and checks page and text overflow in nine languages across eight comparisons at widths 320, 375, 768, 1024 and 1400 CSS pixels with root text at 100% and 200%. Use `--capture` only to regenerate the optional [illustration](kiln.webp). No human observers took part.

Changing steering, slip, pickup phase, wetness, continuous contact, lighting or material mixing could change the decision. For a turning vehicle, integrate each wheel's own path and keep its phase. For sliding contact, distinguish surface travel from wheel rotation before choosing which consumes clay.
