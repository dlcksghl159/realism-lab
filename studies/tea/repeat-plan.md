# Will the same pixel change again?

The first 30 frames of the [four-way comparison](optics-plan.md) left a problem. On the 960 by 540 service camera, suppressing the small bubbles beside the slice changed the three-pixel band by 5.30 and 5.50 codes on average. Changing only the seed between complete treatments gave 6.01. Comparing these magnitudes mixes two different experiments. A matched render pair shares random numbers. A comparison between two controls with different seeds does not.

## Follow-up

Freeze those 30 frames. Capture another 30 with seeds 4039 and 6101. Use the same program, 96 samples, no other changes. Require identical projection points for each camera. Use the previous band and water masks so this test is comparable. The masks are projected footprints. In the two low views the nominal bowl center can be hidden by the vessel itself.

For each setting, call one paired difference the RGB values of the full treatment minus the version with one omission, evaluated at the same seed. Across each pair of seeds record:

- How many pixels have at least one **same channel** that changes by more than eight codes in the same direction twice?
- What is the average product of corresponding signed channel differences? Under independent seed draws and identical settings, the expected product is the square of the mean signed effect for that channel. Keep negative sample estimates. Treat this as a repeatability check on the rendered images, including any denoising bias.
- How much of the average squared change is shared? Divide the product sum by half the sum of both squared differences. The ratio is between minus one and one. A zero denominator is undefined. Also record the unnormalized difference magnitudes because a tiny effect can repeat perfectly.

Measure with the original seed pair and report the **new pair separately**. Also form one control by comparing seed 113 against 991 and 4039 against 6101 within the full treatment. These independent differences measure chance repeats in noisier, unmatched comparisons. They do not have the same noise distribution as paired differences. This is a diagnostic with one fresh pair, no significance test and no evidence of player preference.

An effect with a consistent spatial signal should repeat on the fresh pair. If the fresh pair disagrees or the signal is confined to a few pixels, inspect the crop before allocating a separate gameplay draw. Test motion and actual performance in the browser before a shipping decision.
