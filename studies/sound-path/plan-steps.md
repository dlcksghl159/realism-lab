# How far may I move before choosing?

This addition follows the [developer readings](from-guides.md) and player accounts. It precedes any replay. [SightlessKombat's account of optional items](https://www.sightlesskombat.com/the-last-of-us-part-i-accessibility-review/) describes approaching likely spots to get results and the risk of missing a return. [A player in Famitsu](https://www.famitsu.com/article/202510/55150) describes navigating a small horizontal space and hearing when a person can be addressed. That suggests a control more generous than the stationary test. Give the existing cue a chance to work simply by moving. Preserve the [original comparison and reserve](plan.md).

## Commands and information

The player starts facing north at the centre of a straight east–west landing. At x = 0, choose the west chute, east chute or neither. The question concerns a public mail sign **on the boarding floor**. Returning to the decision point is part of success. Both side signs always exist. An unmarked alternative reads as freight. Vary the closer service sign's label between tickets and repairs independently. For the separate boarding control, mirror the route guide between north and south. Read that direction on request.

- A command requests a reading, turns one quarter left or right, or steps one unit to either side along the landing without turning. No side choice is made for the player. A local request returns the nearest sign inside an inclusive range. A directional request restricts the same choice to a horizontal sector extending 45° to either side of the heading. An empty response is explicit.
- Compare cycling a local list, getting the whole list in one request, and filtering for the desired kind first. Filtering returns the nearest matching sign, leaving a choice of whether to go there. The service query accepts either service label. No method can detect a sign outside its range.
- Give each reply its exact public label, a stable distinct handle, exact horizontal direction and range. Assume perfect recall. Sort by distance, breaking ties by handle, west before east. Successive requests to cycle continue through this list. Stepping restarts it. Only the floor variant explicitly identifies the level.

## Comparisons to retain

Start with a stationary range of 5. Test a range of 4 and vary the reversible landing from zero to three steps each way at both ranges. At 5 the signs are at the edge of detection. At 4 the player must approach. Count commands to information **and return**. Record requests, quarter turns, steps and signs reported on a representative longest branch. The sole optimization target is minimum worst-case total commands over all adaptive strategies. A multi-sign reply may be expensive even when the command is cheap.

Run the stacked reserve only after the flat results. Give the upper signs the same two possible labels independently of each other and the lower ones. On each side exchange the handles between floors independently, yielding all four possible tie orders. Retain the stationary range of 5. Also try one reversible step each way and check whether the order or coverage changes. Include the horizontal sector with a strict level filter as a rival to adding a spoken floor. Record any lost access to the upper signs.

A deterministic impossibility requires two worlds with different answers and indistinguishable replies throughout the allowed search. For a solvable case give a strategy and a lower bound. Stop or report a bound if exhaustive verification is impractical. Keep this an information and action count exercise. Leave timing, motor difficulty, perception, preference and user testing open.

## Keep the unsuccessful try and the return

As a separate flat trace, give all three signs a proximity radius of two units, including equality. Signal each entry automatically. Walk three steps west from the junction, return, and if mail was absent there try the eastern side and return. Include the case with no mail and a run where only two reversible steps fit. Compare playing each entry with suppressing a sign after its first report, and record contact with the service sign **on the way back**. This is inspired by [Ross Minor's discussion of previously opened doors](https://rossminor.com/2023/06/08/diablo-iv-blind-accessibility-review/). Do not deduct rediscovery failures from the original choice score. Remembering exact steps could already be enough.
