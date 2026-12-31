# Did the marker clear the line?

The courier has one fixed crossing. Suppose the landing tick and the peak height are right. Can the timing of the pose make the **picture** of clearance disagree with the game's answer? Does smoothing the speed of the pose fix that?

## Prior work

We have seen [the human ratings and our clock estimates](../) and a sheet of twelve drawings of our original jumper. We know independent rounding can change landing and that an earlier apex will move the drawn height at some times. We have not counted disagreements or measured the cost in peak playback speed here.

[Hsu and colleagues](https://people.csail.mit.edu/jovan/assets/papers/hsu-2007-gtw.pdf) discuss controlling timing in animation. The [Gregory and Delbourgo spline](https://arxiv.org/pdf/1906.04032#page=13) offers positive speeds and exact values at the joins. Our choices of poses, curve comparisons and decision marks are our own.

## Keep play fixed

Use the 55 even flight lengths from 12 through 120 ticks at 60 Hz. At tick t of n put u = t/n. Across a 960 × 540 picture the reference point goes from x = 260 to 700 at constant speed. Its height above the roof in pixels is H(u) = 584u(1−u). The game always uses u. It asks whether this point reaches at least a given height at one horizontal location. A tie clears. Keep both the test point and the landing tick fixed under every edit. The point is an invented rule. The head, boots and outline may cross separately.

Play the pose at phase F(u). Try a fixed root H(u) and a root following the pose at H(F(u)). Use the [published tick table](../ticks.tsv) at split 1/2 and label speeds for quicker rise U, quicker fall D and the unchanged control N. Place the apex on the saved locked tick. Use N with an exactly centered apex. Keep the total length fixed.

## Three timing curves

Map the endpoints and the apex to 0, ½ and 1. Within each interval compare linear interpolation, a cubic with endpoint speeds of 1 and a monotone rational quadratic with the same speeds. Speed here means dF/du in the full flight. The linear curve has a speed step. Measure both one-sided speeds at the turnaround and the departure from 1 at takeoff and landing. Find the fastest and slowest instantaneous speeds, including interiors. Check the analytic extremes independently. Also check equality for N, rise/fall reflection and positive speed.

A cubic with slopes of 1 need not stay monotone under extreme compression. As a separate stress test move the apex to every interior tick 1–59 of a 60-tick jump, with source landmarks at 10, 20 and 30. Mark every curve that reverses, stops or skips an anchor. The stress test does not select the default for the regular jump.

## The decision

At every interior tick place a horizontal mark at each integer height from 1 to 146. Count pictures that promise a clear the game denies, pictures that suggest a miss the game accepts, and all agreements. Each tick and threshold has equal weight within a flight. Give each duration equal weight in the main average. Also pool all probes. Include absolute height error, its maximum, and the number of exact boundary ties. Record the first example in each direction at 60 ticks. Check whether the ranking changes for marks 8 px apart starting at 4, and when excluding probes within 2 px of either height. At 60 ticks only, revisit the 59 horizontal locations with a draw arriving 0, ¼, ½ or ¾ tick **after** each one. Compare the displayed marker to a similarly delayed drawing of unchanged motion and separately to the original decision at the line.

Keep the original. To propose any retimed root under this rule, require zero changed answers in all aligned probes, correct endpoints and strictly forward time. A pose-only edit must meet the same criteria. For a retimed pose with a smooth transition to normal playback, require continuous speed and prefer the smaller worst departure from speed 1 across the regular lengths. Report ties. This comparison chooses what to show first. It cannot tell us which performance a player would prefer.
