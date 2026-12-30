# Trace a route switch

Start with [the two lookalike traces](README.md). This test estimates a change in a path between declared endpoints. The sound path can include software, device buffers, propagation and detector lag. Keep the endpoint definitions in the report.

## Pick one target and one response

**2D rhythm strip.** In `watch` mode send a single mark across a fixed line at a scheduled time. Check its attack and the first lit pixel on that line. In `tap` mode use the same patch and attack for a fresh input with no advance notice. Keep target times and input judgment fixed.

**3D impact.** Use a fixed view of a tool hitting a plate. Log the shared contact cue and the first visible buckle in the receiving surface. Check a nearby optical marker at the same screen height against the actual drawing. Keep distance, camera, pose, attack and authored delay fixed. A swing before contact belongs in the measured game wait. If a replay has no fresh press, use the planned contact time in a separate watch series.

## Mark five instants

Use one monotonic game clock and one continuous recorder clock. Match isolated events by ID. Preserve a missed sound as missing even if the next sound is nearby.

| CSV field | Clock | Boundary |
| --- | --- | --- |
| `contact` P | recorder | Independently detected physical contact |
| `receipt` E | game | First instruction of the input callback |
| `cue` C | game | Committed event read by both outputs, or intended crossing in watch mode |
| `light` V | recorder | First defined optical response in the chosen region |
| `sound` A | recorder | First defined attack at the chosen listening position |

[Schmid and Wimmer, section 3](https://epub.uni-regensburg.de/45570/1/yet-another-latency-measuring-device.pdf#page=3) measured from an electrical mouse contact to a light sensor. A touchscreen needs its own contact reference. [OboeTester's tap test](https://github.com/google/oboe/wiki/OboeTester_TapToTone/d6a540f310afba2cbc94fbdc6ded71f9f8f54369) uses the *sound* of a tap. If that is your proxy, label it and include uncertainty about when it occurs. Without a contact reference, leave P missing.

Capture P, V and A together using a contact reference, a light sensor on the patch and a microphone at the listening position. Check channel skew and detector delay, isolate each channel and repeat at another detection threshold. Keep position and gain fixed across routes, or include their effect in the measured change. See [output checks](../cues/field.md#measure-the-outputs).

Keep OS occurrence times separate from receipt. For example, [Android MotionEvent](https://developer.android.com/reference/android/view/MotionEvent#getEventTime%28%29) reports the event time on an uptime clock. After a switch, [AudioTrack](https://developer.android.com/reference/android/media/AudioTrack#getTimestamp%28android.media.AudioTimestamp%29) advises checking that timestamped frame positions advance or establishing that the route lacks timestamps. Keep cold starts separate from settled playback. The [Brazilian Portuguese NDK guide](https://developer.android.com/ndk/guides/audio/audio-latency?hl=pt_br) distinguishes warmup, touch and output latency and cautions that nominal audio rates can hide clock differences.

## Challenge the clocks

Where possible send a separate timing request from the game. The recorder stamps it on the sensor clock **after receiving it and before replying**. Save that reading as `link_rec`. Its game time lies between the logged send and reply. For `link_game` use the midpoint with half that span as the radius, enlarged for timestamp error. This interval allows unequal travel times. [WALT's timing notes](https://github.com/google/walt/blob/master/android/WALT/app/src/main/jni/README.md) use causal bounds in both directions. [NIST's network timing experiment](https://tf.nist.gov/general/pdf/2776.pdf#page=1) illustrates how asymmetry can persist even on a local link.

Use one such pair near each event and inspect extra markers around transitions. A flash or sound through the path being tested would confound this check. If a clock restarts or the recorder switches time bases, start a new series. A segment label alone cannot detect a hidden discontinuity.

## Fill the [CSV](sample.csv)

* Assign one `series` to three distinct `event` IDs. Set `step` to `before`, `middle` and `after`. Use a single `mode` and a single uninterrupted `segment`. Enter the actual `route` each time. First and last must match. Three identical routes form a control.
* Enter decimal milliseconds. `1000~0.25` covers 999.75 through 1000.25. Plain numbers treat the timestamp as exact. Use `-` for a missing observation and for both P and E in watch mode. Leave both `link_game` and `link_rec` missing if no independent marker exists. Separate events enough to keep each column ordered with disjoint bounds.
* Repeat with the routes reversed, then with no switch. Match display mode, warmup, workload and input cadence. Preserve each triplet and count losses. If the control varies as much as the proposed effect, investigate timing variability before changing compensation.

## Read the changes

For game anchors x and readings y, compare the middle observation with the line through the endpoints.

```text
w       = (x1 − x0) / (x2 − x0)
D(x,y)  = y1 − (1 − w) y0 − w y2

contact to receipt    −D(E,P)    recorder ms
receipt to cue         D(E,C)    game ms
cue to light           D(C,V)    recorder ms
cue to sound           D(C,A)    recorder ms
```

If a simultaneous recorder reading is `f(x) = a x + b`, then `D(x,f(x)) = 0`. Input delay is `f(E) − P`, which explains its sign. Sound delay is `A − f(C)`. Without a clock link, adding a small constant to b increases every inferred input delay and decreases both output delays by the same amount. Absolute stage delays remain ambiguous. The return estimates a route effect only if each reference delay would have stayed steady or followed that line.

The helper compares contact gaps at E and the sound minus light gap at C. These use same-recorder differences directly. Keep them even when the clock check fails. The stages can have different weights and units, so read each separately.

For the sample `sound` series, subtracting C from A gives 531.7988, 527.7988 and 483.7988 ms. They include the unknown clock offset. The middle cue is a quarter of the way through. Its interpolated reference is 519.7988, leaving +8 ms.

## What survives uncertainty?

The weight rises with the middle anchor and falls with either endpoint. The [helper](compare.py) evaluates both extreme weights against the worst allowed readings and rounds outward to 0.001 ms. The [check](check.py) independently enumerates all 64 corners for each stage. These bounds cover declared timestamp errors. They say nothing about the frequency of faults.

As a sensitivity test, `--bend-ms B` allows the simultaneous clock reading at each middle anchor to miss its endpoint line by up to B recorder ms. The default is zero. Expand each cross-clock result by ±B. Withhold those results if the independent marker interval misses [−B, B]. A compatible marker gives no guarantee between samples. The helper never estimates B from that marker. When no bound is defensible, keep the same-clock gaps and game wait and leave the split open.

## Choose the spacing

Suppose independent evidence bounds the difference between the two spans' mean clock rates. For spans u and v game ms and rates m and n recorder ms per game ms, substituting the two slopes gives

```text
D(x,f(x)) = (m − n) u v / (u + v)
```

Multiply the rate difference bound by `u v / (u + v)` to get B. Use upper bounds on each span and the largest B across receipt, cue and link.

In a follow-up the recorder goes from 100 parts per million slow to 100 fast at the middle cue. The rate difference is 0.0002. With exact timestamps and spans of 60 and 180 seconds, B is 9 ms. A true +8 ms sound change appears as −1 ms. Its interval [−10, +8] leaves the direction open. At 6 and 18 seconds, B falls to 0.9 ms and the interval becomes [+6.2, +8]. Shorten the trial only if the route can settle in time. The rates here are constructed.

## Where to put the next timestamp

If the range includes zero, leave the direction open. For a repeatable positive change, split that path again.

| Longer interval | Next check |
| --- | --- |
| Contact to receipt | Compare OS occurrence and callback entry after verifying their time bases. |
| Receipt to cue | Log the simulation tick that consumes the input and the pose that commits the cue. |
| Cue to light | Identify the first submitted frame carrying the visible response and check whether it reached the screen. |
| Cue to sound | Log the buffer containing the attack. Check the wait before enqueue and the path after it. [WALT's playback test](https://github.com/google/walt/blob/master/docs/AudioLatency.md) measures from enqueue to the wire and explicitly excludes the earlier wait. |
