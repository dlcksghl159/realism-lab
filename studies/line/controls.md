# Should I aim at the wagon or the track?

[Play on the diagram](https://dlcksghl159.github.io/realism-lab/line/?map) · [Try the 3D yard](https://dlcksghl159.github.io/realism-lab/line/?3d) · [Use the selection guide](../../skills/realism-lab/references/selection.md)

The first order needs apples before milk. You can touch a red apple, the letter B or the empty rails between them. Each means “take the wagon at the left end of B.” That choice about **what the player can ask for** gives us more room to lay out a button.

This works because none of those apples can be selected independently. A box in an inventory, a seat on a train or a single unit in a squad may need its own target. Try the [overlap study](../choice/README.md) before merging such choices.

## Play exactly the same moves

[Plan before measurement](target-plan.md) · [Implementation](targets.mjs) · [Output with counterexamples](targets.json)

We replayed 61 transfers over 12 jobs. Each source and destination was tested in 14 fields, in perspective and on the diagram. A small alternative wraps a rectangular proxy around the cargo or the slot where the cargo would go. The shipped control covers a track. The requests have artificial offsets out to 48 CSS pixels. We excluded 371 pairs for crossing the viewport edge. Nothing here estimates a player's miss rate.

| Target rule | Correct | Other action | No action |
| --- | ---: | ---: | ---: |
| Small proxies | 631,714 | 220 | 519,020 |
| First proxy within 16 px | 979,069 | 5,996 | 165,889 |
| Nearest edge within 16 px with a lead over 8 px | 979,025 | 5,577 | 166,352 |
| Whole track, no extension | 1,068,907 | 15,933 | 66,114 |

One example cuts both ways. On a 266 × 242 perspective board, the first request for apples at (212.85, 89.29) picked A by mistake on the whole track. All three proxy policies refused. On job two at (141.37, 153.23), a request to send the pair to C hit no track. The lead rule found C.

There are **two kinds of blank space**. No rule fired at any of 54,656 deliberate points just outside the controls. If empty rail *inside* a track were supposed to dismiss a popup, the track would swallow all 8,400 of those requests. None of the smaller options would. Reversing the proxy list changed zero decisions here. The earlier study found thousands on crowded, overlapping maps.

Suppose a miss costs one tap and an incorrect action costs four. Under these weights the cost is 129,846 for the full track and 188,660 for the clear lead rule. At 16 units per wrong action the advantage reverses, 321,042 against 255,584. A tap on a disabled row counts as a non-action. Tapping the original track while aiming for the destination cancels the selection and counts as an incorrect action.

## Could we keep the width and increase the gap?

[Follow-up plan](separation-plan.md) · [Implementation](separation.mjs) · [Output](separation.json)

Before another run we chose one narrower height, a 16 px gap where space permits, and a rule for shipping it. We used 288 different legal transfers, fresh field sizes, different angles and distances, and an extra group shifted down by 6 px. Aiming at the track letter was included this time. The table reports one pair of counts per view and offset group. The last column charges four misses per wrong action.

| View | Requests | Wrong, original → wider gap | Misses, original → wider gap | Cost, original → wider gap |
| --- | ---: | ---: | ---: | ---: |
| Diagram | 2,599,212 | 19,753 → 4,076 | 156,207 → 253,796 | 235,219 → 270,100 |
| Diagram, shifted | 2,598,018 | 26,322 → 10,381 | 168,104 → 273,317 | 273,392 → 314,841 |
| Perspective | 2,599,212 | 24,015 → 8,127 | 226,492 → 354,917 | 322,552 → 387,425 |
| Perspective, shifted | 2,598,018 | 34,148 → 13,845 | 235,253 → 350,265 | 371,845 → 405,645 |

**We kept the first height.** The candidate increased the four-unit cost in all groups. At 16 units it wins in all four. Decide how expensive a wrong action is in *your* game. Try timing a real undo and watching for mistakes that go unnoticed. Having an undo button by itself tells you little about its cost.

## The locomotive vanished on a phone

A stationary close view made it easy to read the cargo. During the trip, the same crop cut the moving cargo out of the scene. We kept the camera still while the empty engine comes and goes. When the consist is loaded, the camera interpolates between the yard and bridge by the same distance along the track as the engine. The movement ramps down to zero at a coupling and an uncoupling. A player can choose a fixed camera or instant transfers. Quick transfers use the fixed view.

[Follow the camera](follow.mjs) samples 150 transfers at 120 Hz on the loaded legs and at handoffs. Its independent Three.js projection agrees with the placement function to within 1e-8 CSS pixels at 11,592 points. Results below use a **centre** outside the field for at least one loaded wagon. The separate envelope check includes the engine and oriented boxes around the cars. It excludes the steam, HUD and scenery.

| Framing | Samples | Fixed view | Follow | Lowest envelope clearance with Follow |
| --- | ---: | ---: | ---: | ---: |
| Close diagram | 455,740 | 236,704 | 0 | 17.76 px |
| Close perspective | 455,740 | 243,474 | 0 | 14.85 px |
| Wide diagram | 182,296 | 0 | 0 | 66.71 px |
| Wide perspective | 182,296 | 0 | 0 | 52.81 px |

These are bounding calculations at sampled times. A centre on screen can still be occluded by a building. The [moving camera test](earth.md) deals with that separate risk. Run the [human handoff](handoff.md) to look for motion discomfort, slow interpretation, confusion over the left end and accidental branch changes.

```sh
node studies/line/targets.mjs
node studies/line/separation.mjs
node studies/line/follow.mjs
```

The first two compare regenerated results with committed records. Use `--write` only to record an intentional change. The tests use the original jobs, the published application geometry and a second calculation for rounded track containment.
