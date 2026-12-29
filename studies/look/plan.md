# When a camera feels different on a second machine

This is the plan for a deterministic comparison written before running the sweeps. The objects of study are the transfer function, the timing contract between input and simulation, and a pinhole lens. The scripts generate ideal inputs. No person or physical controller is represented.

## 1. Did a diagonal stay a diagonal?

Aiming and steering may need different curves. Keep the aim task circular. For a target that can travel along any bearing, compare four implementations.

1. Suppress each component whose absolute value falls below the inner radius. Leave the other component unchanged and cap the final vector length at one.
2. Apply a rescaled dead band to each signed component separately, then cap the length.
3. Remap the distance from the center once between two circular thresholds.
4. Feed the result of 3 through 3 again. This models applying a game filter to a stick that an input layer has already shaped.

Use a straight response and inner and outer radii of 0.18 and 0.94. Test radii 0.19, 0.25, 0.40, 0.70, 0.94 and 1, at every whole degree. Report silence above the inner radius, direction error among nonzero outputs and the output speed range at each radius. Also report the largest one-step change in speed on an outward sweep at 0, 25 and 45 degrees, 0.001 per step.

Try to break an apparent win. If a designer wants a character to run exactly along a ledge, score an intentional horizontal push at x = 0.65 with 41 equally spaced y offsets from −0.1 to 0.1. Count exact horizontal outputs. Test a second failure with a worn edge that reaches only 0.80 at one bearing and 1 along the opposite bearing. Compare a common threshold with an earlier cap. Count how much useful range is lost on the healthy side. Neither trace establishes a universal setting.

## 2. Which second did we just integrate?

Use a horizontal turn, positive right. The camera has no pitch limits, smoothing or collision in this test. Compare 30, 60, 90, 120, 144 and 240 Hz. Repeat with a gap in frame delivery from 400 to 550 ms. Keep all input readings for a replayable event stream. Separately restrict the observer to one stick sample per visible frame.

- **Displacement.** Deliver a 90-degree drag as 1,000 timestamped increments over a second. Compare consuming each increment once, multiplying the batch by frame time relative to 60 Hz, and retaining just the last increment in the batch.
- **Rate.** A constant input turns 90 degrees per second at its current magnitude. Compare true integration with 1.5 degrees per frame. Then turn at 180 degrees per second for 100 ms. Move the rising edge across every integer millisecond from 0 to 900 inclusive. Compare event timestamps, holding the previous gamepad reading to the next poll and assigning the latest reading to the preceding interval. Measure degrees at the end and at intermediate frame boundaries. Count completely missed turns. Include a poll-only pair that produces identical readings despite different motion.
- **Order.** Under a fourfold optical zoom, compare preserving event order with applying the entire drag at the final zoom. Exercise an in-frame change of direction and a shutter click between displacements. Report the exposed pose as well as the final pose. A correct endpoint can hide the wrong photograph.

Calculate the expected angles from the input definition. A delivery pause is a test of unavailable information. It does not imply that the game should move the entire missed distance on resume. Do not count focus loss as a long frame.

## 3. What does matching zoom mean?

Assume a symmetric rectilinear projection and a fixed viewport. The input starts at the center and moves toward one target on one axis with no pitch. Test horizontal fields of view of 55, 75, 95 and 115 degrees. Use optical magnifications of 1, 1.5, 2, 4 and 8. Target offsets are 0.01, 0.10, 0.25, 0.50, 0.75 and 1 times the distance from center to the right edge.

Use the input travel that centers the target in the wide view. At the new focal length, start with a target at the same screen fraction. Compare an unchanged angular gain, a gain scaled by the ratio of angles, a match at the center derivative, a match halfway to the edge and an edge match. Report the signed final yaw error and the absolute residual in half-widths, even if the target leaves the frame. The comparison concerns the same screen fraction at different zooms. If the designer wants the same physical world turn, measure angular gain separately. Also test converting the field of view for portrait and ultrawide before choosing a match.

## Predictions and limits

One radial mapping should preserve direction on the circular task. The axis filter should win on the ledge. Consuming increments once and integrating timestamped rates over their own intervals should preserve turning under regrouping. No poll-only method can recover an unseen pulse. Center matching should work locally, then lose to a finite match near its chosen distance.

Use an absolute tolerance of 1e-8 degrees on the unrounded timing sums and 1e-9 in normalized screen distance at exact finite matches. Independent recomputation should use different arithmetic where possible. Keep unanticipated follow-ups separate. None of these results ranks preferences, comfort, response latency or competitive performance.
