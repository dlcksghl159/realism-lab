# What the point sample missed

[Study](README.md) · [First scan](raster.tsv) · [Follow-up plan](follow-up.md) · [Wider scan](phase.tsv)

Take a vertical stripe of width 1 px in the **original chart** on the near layer. Move its center by 0.25 px per step. Keep the lower edge and exclude the upper one. In the displayed picture, solve for both edges of every interval that reads the stripe. Sum their lengths. This gives the exact geometric quantity up to numerical root tolerance. Then count output samples whose chart coordinates lie inside that stripe.

![The same stripe covers about 0.667 px under both sample grids. A half-pixel shift places the nearest centers on either side of it. A cumulative graph shows that a crop of ±80 px hides 11 misses in the wide cubic scan.](phase.svg)

## One missing stripe, two causes

At the center the hard cut has no coverage at all. With the 72 px cubic ramp there is one continuous interval about 0.667 px wide. An integer sample at zero hits it. A grid shifted by half a pixel samples at −0.5 and +0.5 and misses. Integrating the part of each pixel covered by the stripe gives about 0.333 px in each of those two pixels. These are lengths along a horizontal line.

The original sweep covered ±80 px. The cut missed **192** positions and the wide cubic missed **181**. That suggested a modest improvement. But the 72 px half-width is in output coordinates. On this near layer the edge of that strip reads the chart at **72 + 24 = 96 px**. The measurement ended inside the region that changed.

## Complete the crossing

After seeing the first scan we [planned a second](follow-up.md). We extended the sweep to ±160 px, or 1,281 chart positions. Samples lie at i + p for integer i. Use eight phases p from 0 through 7/8, spaced 1/8 px apart. Keep the same phase for an entire sweep. Then repeat with two reads at offsets ±0.25 px from each sample.

| Method | No coverage | Missed per phase, one sample | Missed in at least one phase | Missed in all eight | Missed per phase, two samples |
| --- | ---: | ---: | ---: | ---: | ---: |
| A or B alone | 0 | 0 | 0 | 0 | 0 |
| Cut | 189 | 192 | 195 | 189 | 190 |
| Linear 30 | 0 | 192 | 434 | 0 | 0 |
| Linear 48 | 0 | 192 | 578 | 0 | 0 |
| Cubic 30 | 0 | 192 | 425 | 0 | 13 |
| Cubic 72 | 0 | 192 | 725 | 0 | 0 |

The per-phase counts happen to be the same for all eight grids at this stripe width. The positions that fail depend strongly on the phase. Relative to the cut, the cubic 72 px join spreads the possible losses across more of the chart. It removes the region where coverage itself is gone. Neither change reduces the **total** number of misses per grid over this full crossing.

### Why 192 keeps coming back

1. On the near layer the backward map expands distances along the scan or leaves them unchanged. The cut adds a forward jump of 48 px. Two unit-spaced samples cannot read inside the same half-open 1 px stripe.
2. A single chart read y detects centers in the interval (y − 0.5, y + 0.5]. Exactly four points of the quarter-pixel grid lie in that interval, before clipping to the sweep. The covered sets for different unit-spaced output samples are disjoint.
3. At both ends of the wide sweep the joins have reached their endpoint projections. The chart reads at the ends are shifted outward by 24 px. Compared with an unshifted image, 24 fewer samples fit on each side. The shift is an integer, so the partially clipped groups of centers at the very edges retain their original counts.

That removes **2 × 24 × 4 = 192** detected positions. The argument works for any fixed phase here. Integrating over one pixel of phase visits the entire output line once and gives the summed covered length of **1,089 px** over the scan. The same total can describe a complete hole in one region or many slightly compressed stripes.

This reasoning needs a unit stripe, a complete sweep, disjoint read intervals and the specified grid and endpoint shifts. It does not predict a count for arbitrary depths, rotations, occlusion or stripe widths.

## Can the samples be made sufficient?

Under our derivative budget, the backward map reads at most 1.5 chart pixels per output pixel. In the continuous monotone case a stripe of chart width W must therefore span at least W / 1.5 output pixels. A half-open interval at least as long as the regular sample spacing contains a sample for any phase.

- With W = 1, spacing 0.5 suffices. Both bounded ramps reached every position with the pair of reads. At 30 px the cubic exceeds the derivative budget and still lost 13 positions per phase.
- With W = 1.5, unit spacing suffices for the bounded ramps. At W = 1.49 the linear lost between 0 and 96 positions depending on phase. The cubic lost between 0 and 10. A single favorable phase would miss the boundary.
- A hit alone gives no guarantee of an accurate coverage estimate. Treat each hit of a pair as half a pixel. On the bounded cubic at W = 1 the largest absolute error in **summed width for one stripe** was still about 0.500 px. Use the [interval lengths](raster.py) as a reference when deciding how to filter the rendered signal.

For a screen-space marker intended to keep a fixed size, solve for its [final center](math.md#place-the-pin) and test its footprint in display pixels there. For art intended to deform with the layer, include the layer's compression when testing the filter. This experiment evaluates the chart twice for the paired measurements. [Microsoft's rasterization rules](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules) distinguish multisampled geometry coverage from shared pixel shader output. Enabling a multisample target alone need not evaluate a procedural stripe twice.

[Sampling code](raster.py) · [Phase and width comparisons](follow.py) · [Every measured summary](phase.tsv). All counts use synthetic one-dimensional masks. The test includes no texture mip chain, motion blur, temporal filtering, threshold for visibility or hardware sample pattern.
