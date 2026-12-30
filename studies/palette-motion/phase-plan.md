# After seeing the synchronized changes

In the far bend the center method flips every tracked sample seven times. On frame 40 → 41 it flips all 1,398 links and the fixed pattern flips none. Test a repair on the half tone only. Keep the close pair and all masks. No new palette search.

* **Step.** Round the projected displacement of the sign center on each axis and advance the checker by that integer step.
* **Vote.** A 50% checker has two distinct phases. Starting from the screen pattern, toggle the next phase only when a strict majority of corresponding paint samples would otherwise change. For an authored shot this costs one phase bit per frame after offline analysis.

Compare both with fixed and rounded-center origins at both distances. Count tracked switches, peak switch fraction, stationary screen changes and the RMS step. Recheck the worst far transition directly from actual pixels. Both new policies depend on the preceding pose. Try taking every second and every third pose, starting from frame zero. Compare the saved phases with phases recomputed on those sparse sequences, including the final frame. Record disagreement even when there is no endpoint difference. The choice to test a repair came after looking at these shots.
