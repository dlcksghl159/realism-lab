# The attachment can be exact while the tip moves

[Back to the pennant](README.md) · [Plan](display-plan.md) · [Replay](display.mjs) · [Measurements](display.tsv)

Suppose the neck of an animated character follows a curve between physics ticks. Interpolating a scarf in world coordinates puts the root on a straight chord. [Wake’s drawing code](../../../web/wake/motion.mjs) moves every point by the difference d between the live mast and that chord. The root lands on the mast. All interpolated lengths stay unchanged. Any difference between tips receiving the same d stays unchanged too.

A world-space target can give a different answer. Let e be the free, uncorrected tip position minus the target. Average over the same observation times.

```text
corrected tip RMS² − free tip RMS² = mean(‖d‖²) + 2 mean(e · d)
```

The correction helps when e points sufficiently against d. If all points translate rigidly with the root, e = −d and it removes the entire error. If the true tip stays still and the free drawing is exact, it introduces the whole displacement. These two controls and a fixed pin run in [the code](display.mjs).

## Start with exact tick samples

Take the [CV spring path](inputs.md), which receives the live mast and varying wind. Sample **that very path** at each tick. Reconstruct its motion and compare with the original at 2,880 samples per second. The sample at a tick is exact by construction. Include the wrap to the first recorded pose.

At 90% steepness with 60° crossing waves and 15 Hz ticks, the tip responded as follows. Length discrepancy is RMS over the six individual lengths at all times, each compared with its simultaneous CV length. All entries are mm.

| Drawing policy | Root RMS | Tip RMS | Largest sampled tip gap | Length discrepancy |
| --- | ---: | ---: | ---: | ---: |
| Free world interpolation | 9.07 | 8.78 | 68.17 | 3.32 |
| Add d everywhere | 0 | 11.83 | 65.21 | 3.32 |
| Add (1 − j/6)d at node j | 0 | 8.78 | 68.17 | 3.23 |

The free root missed by as much as **54.32 mm**. With a uniform correction the tip’s RMS rose even as its peak fell. The cross term alone is insufficient. Its value including the factor of two was −19.37 mm², while the added mean squared displacement was 82.29 mm².

The uniform correction raised tip RMS in five of the six settings. At 90% without crossing waves and 60 Hz it **lowered** RMS from 1.019 to 1.002 mm and peak from 6.45 to 5.96 mm. A taper changes lengths. At the default it raised length discrepancy from 0.060 to 0.095 mm.

## Compare the actual drawing

Replaying the same test on A, B and R includes simulation and input differences too. In the 15 Hz example B’s world-tip RMS against CV changed from 90.19 to 90.63 mm. B stayed closer than A under each policy in all six settings. The [readout](reference.md) compares **two drawings with each other** and cannot detect the common displacement.

We checked all nodes against the deck at quarter ticks. Halving the observation rate changed tip RMS by less than 0.00011 mm and peaks by less than 0.054 mm. Halving the spring integration rate from 11,520 to 5,760 per second changed the target tip by less than 0.00017 mm RMS and 0.0012 mm peak. Peaks remain sampled values.

For a drawn scarf, decide whether preserving the interpolated outline or holding a world-space tip matters more. A taper is only a comparison. Check the attachment, silhouette and any required clearances at intermediate poses before changing the display policy.
