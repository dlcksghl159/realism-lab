# What the examples establish

The [plan](plan.md) preceded the first [camera](angles.tsv) and [door](seats.tsv) tables. The [later challenges](stress.py) include the planned rim sweep and interruptions. The rotated readings, zoom checks and exhaustive history checks are further tests chosen after seeing the initial results.

## Sweeping the camera

[Each sample](run.py) is a rate request in fifths of full input. Each tick adds that pair in fifths of a degree after applying the control policy. The first sample on Aim counts. Positive yaw is right and positive pitch is up. The error columns in the short trials give the larger absolute yaw or pitch difference in the marker order in the plan. The peak is the largest such excursion from the start. These are camera coordinates.

Every [rim path](rim.tsv) visits eight opposite-paired samples for five ticks each. The input sums to zero. For each axis, end displacement therefore equals **minus the sum of the initial movements that the gate rejected**. The verifier checks this result separately from the stepper for all eight starts in both directions. It also compares the plotted vertices with the path every five ticks.

As a sensitivity check we rotated each vector using cosine 39999/40001 and sine 400/40001. The code keeps a common denominator implicit for the zero tests. The radius stays fixed. Each vector moves by less than one hundredth of that radius. A whole-stick dead zone can leave small nonzero components near the rim. Separate component dead zones can change this outcome. Measure the mapped input on the target.

For the projection check, face a stationary point. Turn through yaw about world up and pitch about local right. Its vertical offset in pixels from the picture center is

```text
−360 × tan(pitch) / tan(vertical field of view / 2)
```

The script projects both coordinates into a 1280 × 720 pinhole view and counts the 40 tick endpoints outside its bounds. The zooms deliberately bracket the observed excursions.

| Vertical field of view | Use held direction | Wait for center | Wait per axis |
| --- | ---: | ---: | ---: |
| 16° | 8 | 0 | 16 |
| 20° | 0 | 0 | 12 |
| 60° | 0 | 0 | 0 |

At 60° the per-axis path still finishes with the marker 98.76 pixels above center. A simulation tick may never be displayed. Check the rendered frames in a real build.

## Assigning the doors

In [seats.tsv](seats.tsv), `BA` means B returns first. `21` means the first pulse goes to seat 2 and the second to seat 1. `?` marks a withheld input. Each returning source first reports a held direction and button. Only the fresh commands after release count. Each seat choice is one supplied decision, irrespective of physical gestures or elapsed time.

For any fixed return order, keeping and exchanging pads give exactly the same device history and opposite requested seats. Even a stable hardware identifier reveals only which order occurred. With no other evidence, a pulse routed to a seat is right in one case and wrong in its partner. The checker enumerates all seven partial or complete distinct-seat assignments and all 49 ways to condition those decisions on the pad order. The balance comes from the constructed pairs.

Two correct, separate claims are sufficient here. Swapping both claims also passes the uniqueness check and misroutes both pulses. If both claim one seat, this example defers both for review. An explicit decision about sharing is still needed.

## Checking the guard

Two state fields each have three values. Movement is centered, deflected or unavailable. Use is up, down or unavailable. The checker tries all 9⁴ histories of four samples after assignment. Movement needs a valid center at least once. A fresh press requires the immediately preceding sampled state to be up. An unavailable button disarms it. Replaying a consumed packet does nothing. These checks assume ordered readings and reliable session boundaries. If a delayed sample is labelled with the new assignment, our [guard](handoff.py) accepts it after rearming.

[Field procedure](field.md) · [Return to the two questions](README.md)
