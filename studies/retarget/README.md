# Leave room for the other glove

A crew member passes a signal lamp to a partner. We shorten both characters' arms and keep the lamp moving on the same track. **All 769 poses admit a grip. No pair of grips can stay put.**

The giveaway is a stripe on the handle. Fit each pose as close as possible to the original sockets and the stripe moves about 30 mm under each glove. Follow the lamp in this drawing. Positions are measured from its center.

![At the start the giver holds at about −38 mm. During the shared hold the hands move to −68 and +68. The receiver finishes near +38. Fixed grips can only be 75.956 mm apart and need 90.](pass.svg)

These are original rig calculations. The bands represent occupied lengths along a straight handle. A center on the handle tells us nothing about fingers curling around it.

## Pick a grip for the next action

The question came from an experiment with 17 pairs passing objects. Givers held a key by its handle in 84.3% of passes for placement and 5.9% when the receiver had to turn the key. Participants used the right hand, knew the task and were asked to minimize adjustments within the hand. Placement came first. [Cini and colleagues, 2019, Figure 6 and protocol](https://doi.org/10.1126/scirobotics.aau9757) motivated testing the next action. The lamp dimensions and timing are ours.

For a carry, the receiver can grip anywhere clear. For immediate use, the thumb switch restricts the receiver's palm center to +28 through +38 mm. Keep each center fixed from first contact until release. Each glove needs 84 mm and the design reserves another 6 mm between them. Our rigs also keep 5 mm in reserve at each arm's reach limits.

On the short rig, spend the same 8 mm of shoulder movement three ways. The numbers below are the **extra separation available** after reserving the full 90 mm. A negative value rules out a fixed pair.

| Shoulder lowered | Carry | Use the switch |
| --- | ---: | ---: |
| Neither, for comparison | −14.044 mm | −14.044 mm |
| Giver by 8 mm | +4.464 mm | +4.464 mm |
| Receiver by 8 mm | +4.464 mm | −14.022 mm |
| Both by 4 mm | +4.942 mm | −4.529 mm |

For the flat carry, the split keeps the largest socket edit to 20.529 mm. Either one-sided edit needs 30.022 mm. For the switch, **change the giver**. Lowering the receiver alone gains just 0.022 mm because the thumb has already reached the end of its allowed travel. [All three rigs](holds.tsv)

## Two ways the fix broke

**2D cutout.** On the split carry, the nearest valid fixed pair is about ±47.471 mm. Round to a 1 mm grid and ±47 fits. Round to a finer 0.5 mm grid and ±47.5 exceeds reach. The old ±47 still fits. Choose legal grid points before minimizing the edit. Of twelve flat cases, five already failed before rounding. On the other seven at three pitches, rounding failed 12 of 21 checks. Searching on the grid passed all 21. These small misses concern an authored reserve. [Sprite results](sprites.tsv)

**3D turn.** Turn the handle 78° into depth. A front view still approves the giver edit for the switch. The receiver cannot reach the rail at the catch within the arm's reserve. All three edits fail. Trying 17 allocations in half-millimetre steps found two that work. **Lower the giver by 6.5 mm and the receiver by 1.5 mm** to leave about 0.289 mm of independent adjustment at each center. A 6 and 2 split leaves only 0.008 mm. Wider gear can exhaust the budget entirely. [Turn sweep](turns.tsv) · [Bounds and counterexamples](method.md)

## Try it on a shot

1. Mark the handle, the intended palm centers and both inner glove edges. Name what the receiving hand has to do next. Save a take from the side as well as the play camera.
2. On the target rig, draw where the wrist can reach at pickup, shared contact and release. Include the turns in between. Express each strip in the prop's coordinates. Keep the intersection over **each hand's entire hold**, including its solo time.
3. Compare the widest possible pair with both half-widths plus the required gap. If the pair fails, move a shoulder or reblock the exchange. If a slide is intentional, animate the [smallest useful one](method.md#how-much-slide-is-unavoidable). Recheck [bend and twist](../../skills/realism-lab/references/animation.md), hand shape and approach.
4. Inspect [between imported keys](../../skills/realism-lab/references/keys.md). In the flat switch, the nearest pair missed at least one budget at every tested rate. At 48 key intervals per second it met the 0.5 mm center budget and fell just short of 6 mm clearance. Choosing a pair farther inside the limits raised the sampled minimum gap from 5.997 to 8.230 mm. Both gaps remained positive. [Playback measurements](playback.tsv)

## Reproduce

From the repository root with Python 3.10 or later, run the first command to check the geometry, build a GLB in memory and read back all 21 clips. The second also validates the GLB and plays it with Node and the project's installed Three.js and glTF validator. Both work offline.

```sh
python -B -S studies/retarget/check.py
python -B -S studies/retarget/check.py --reader
```

[Plan and follow-ups](plan.md) · [Calculation and evidence](method.md) · [Study index](../)
