# Does leaving the wall restore a discarded impulse?

Using only terminal planes cleared the residual velocity test but changed a base-speed path by up to 37.10 mm. A curved corner can be gone from the contact list by the end of the same tick. Keeping the full original velocity then restores its inward component. Does a combined rule preserve both exit and tangency?

## Rules and controls

After the joint-plane position solve compare History and Terminal as [previously defined](velocity-plan.md). For a third option remove the inward component at each impact in time order, then project the surviving vector against all final contact planes. Use the same requested velocity and acceleration. Do not change any position rule.

First run the 952 blocked directions in the two-wall escape test. Count the same lost steps. Repeat the flat-wall test. On a solitary round corner, start exactly one unit from the upper right corner of a box with both components of the normal positive. Sweep angles from 15° to 75° in 5° steps. Use speed 12, 60 or 240 Hz, and aim 10°, 25°, 40°, 55° or 70° into the obstacle from either tangent. Keep only cases where a hit occurred and no final contact remains. The desired frictionless result is the incoming tangential component with the inward component removed. Count deviations in velocity over 0.001. Report movement distance as well.

Finally try seeds 577–768 in the corner room. Repeat both speed sets, all three rates. Count inward residuals against terminal planes and travel above the requested speed cap. Compare the median, 95th percentile and largest path change from History for both alternatives. Check for failed recoveries and exhausted moves. Prefer the rule that passes both exit controls, the solitary corner and the residual test, then recheck altered cases in the full actor.
