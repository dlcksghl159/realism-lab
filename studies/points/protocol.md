# Reconstruct the lamp test

[Results](README.md) · [Design](plan.md) · [Background](reading.md) · [Source](rack.py)

## Freeze one scene

Nine pairs sit in a 3 × 3 grid. Their midpoints are 0.48 m apart horizontally and 0.25 m vertically. The middle pair is centered at the origin. Coordinates are positive to the right and down. [The construction table](rack.py) gives the additional depth, Gaussian standard deviation, center separation in millimeters and two linear intensities for each pair in row order.

The center sockets lie 56 mm apart. Each has an 8 mm standard deviation on both axes. Each adds 0.12 to a 0.03 background at its peak. Activating one adds a further 0.74. No light is sent to the other socket. The eight other pairs are static. There is no bloom, saturation, shading or inferred geometry.

### Move the viewer

Use a 128 × 72 crop, focal length 128 pixels. For frame `t` in 0 through 192, let

```text
z  = 3 + 9 min(48, t, 192 - t) / 48
tx = clamp(t - 96, -48, 48) / 100
ty = (min(t, 192 - t) - 48) / 1000
cx = 64 + j / 8
cy = 36 + ((3j) mod 8) / 8
```

The path moves from 3 to 12 m, tracks sideways, then returns to 3 m. Each of eight runs uses a fixed subpixel shift `j` from 0 to 7. On the board, project a point at `(x, y)` to `(cx, cy) + k (x - tx, y - ty)` with `k = 128/z`. In perspective use `k = 128/(z + dz)` with each pair's depth adjustment in meters. The planes stay parallel to the screen, so this projection scales each Gaussian exactly.

The board mask spans `cx ± 1` pixels. The camera's opaque post sits 2 m in front of the center pair and covers world x from −0.05 to 0.05 m, projected at scale `128/(z - 2)`. Both cover the full height and have intensity 0.012. The two masks represent different foregrounds. Compare each with its own clear pass. At frame 96, the post covers ±60 mm on the control plane. Each socket extends at most 52 mm from the midpoint, so both are completely hidden. The post still covers both through frame 100.

We cross 193 frames with eight shifts, two projections and two mask settings for **6,176 poses**. These are correlated samples of a designed route. The frames with reduced budgets are 16 through 176 inclusive, or 161 × 8 = 1,288 per condition. Outside that interval all rules use the fine representation.

## Project, clip and integrate

For projected center `(u,v)` and standard deviations `(sx,sy)` in pixels, a unit-peak point adds

```text
exp( -0.5 ((x - u)/sx)^2 - 0.5 ((y - v)/sy)^2 )
```

inside a rectangle of three standard deviations on either side of each axis. It contributes zero elsewhere. Intersect with the pixel and remove any portion under the post. For each remaining rectangle, multiply two one-dimensional integrals. With endpoints expressed in standard deviations the integral on one axis is

```text
s sqrt(pi/2) [erf(b / sqrt(2)) - erf(a / sqrt(2))]
```

The background mixes by exact covered area. The lights add in linear units. This lets two nonoverlapping subpixel supports contribute to one display pixel. We round rectangle endpoints to 12 decimal places **only** when counting touched pixels, to avoid an extra empty column at an exact edge. The code checks two independent midpoint quadratures against the integral and tests that all footprints stay on screen.

For gray intensity `Y`, use `12.92 Y` up to 0.0031308 and `1.055 Y^(1/2.4) - 0.055` above it. Multiply by 255 and round half up. Perform this after integration. A change of one code is a numerical threshold, with no claim about perception or a specific display.

For an end-to-end spot check, trace a 512 × 512 grid of sample centers back into the scene from one clear pixel at frame 16 and one pixel cut by the post at frame 105. Evaluate both original Gaussian profiles and the obstruction at each sample, without the integral routine. The off, A and B averages must each agree with the exact calculation to within 0.0003 linear units. This tolerance applies to those two pixel checks alone.

### Combine two points

Use equal spatial weights for the two children. For projected separation `d` and common standard deviation `s`, the parent stays at the midpoint and has widths

```text
sx = sqrt(s^2 + (d/2)^2)
sy = s
```

This matches the second moments of the untruncated, equally weighted spatial kernels. The weights do not track the live brightness. No claim of an exact moment match survives truncation. A child with peak intensity `a` adds `a s/sx` to the parent's peak. The common three-sigma cutoff makes integrated volume proportional to `sx sy`, so this preserves each child's total contribution on an unmasked image. The script checks that equality for both control responses on every clear pose.

Either lamp drives the **same** parent profile. Exchanging equal increments therefore leaves the image unchanged even before encoding. The profile's half-width is about 87 mm on the control plane, wider than the 52 mm extent of the fine pair. A foreground post can cover both children while leaving part of the parent visible. This accounts for a leak even when the depth rule is obeyed.

## Select the splits

For each pair, compute the sum of squared linear errors of its merged version against the two original points, averaging over A and B. A split removes exactly that error. The code checks at every pose that different pairs have disjoint **pixel sets**, including all candidate parent rectangles. There are no cross terms between pairs. Sorting by descending error and taking the first available splits minimizes total squared error among these choices. Break ties by earlier table row. Keep uses the same solution with one mandatory split. Span ranks projected separation alone.

At three poses we also render dense images for all 36 ways to split two pairs and all 84 ways to split six. We compare the measured full-frame errors with the independent sums and verify both minima, with and without the mandatory split. With overlapping pixels, interacting alpha or temporal filtering, this argument would need to be redone.

The RMS denominator sums, once per pose, the number of pixels in the union of all candidate rectangles before masking. We average squared errors over both live states, sum over poses, divide by this common area and take one square root. The least-error selection is also optimal for the complete frame here. The untouched background is identical across choices. For workload, each point contributes the number of pixels in its own bounding rectangle before masking. Count these even when another point visits the same pixel. Divide visits across both states by twice the pose count. These measures exclude hierarchy selection, reference production, fetching, sorting and GPU parallelism.

### Match the rectangle work too

**Follow-up after seeing the first results.** Fewer points sometimes produced more rectangle visits. Revisit every clear-view loss by Image. For that pose use its exact point count and its own visits as a ceiling. Test Keep first. Then enumerate all legal cuts that reserve the center and fill the same number of slots, trying every choice of the remaining decorative splits. The middle three columns partition the lost poses. Both RMS columns use only poses with at least one feasible repair, with the best repair chosen by squared error.

| View | Points | Lost | Keep fits | Another cut fits | None fit | Image RMS × 1,000 | Repair RMS × 1,000 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Board | 11 | 1019 | 600 | 207 | 212 | 9.67 | 12.99 |
| Board | 15 | 57 | 29 | 23 | 5 | 1.79 | 3.56 |
| Camera | 11 | 1027 | 571 | 246 | 210 | 9.57 | 13.19 |
| Camera | 15 | 75 | 49 | 12 | 14 | 2.71 | 3.41 |

For example, at 11 points in perspective, the ordinary reservation met the visit ceiling on 571 of the lost poses. Another 246 could be repaired by changing which decoration stayed detailed. This uses knowledge of the full outputs and all candidate costs. It is an offline way to identify what to revisit in the art, with no allowance for selecting those alternatives in the game.

## Change the reference cutoff

Require the full reference to differ by at least the indicated number of display codes somewhere. Among those poses count exact ties under Image. Keep the candidate cutoff at zero throughout. The numerator tests complete erasure, so smaller yet nonzero changes do not count as losses here.

| View | Mask | Points | 1 code | 4 codes | 8 codes | 16 codes | 32 codes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Board | Clear | 11 | 1019/1278 | 845/1104 | 740/999 | 531/783 | 172/191 |
| Board | Clear | 15 | 57/1278 | 34/1104 | 17/999 | 4/783 | 1/191 |
| Board | Post | 11 | 921/1206 | 775/1060 | 679/964 | 487/766 | 135/191 |
| Board | Post | 15 | 40/1206 | 19/1060 | 4/964 | 0/766 | 0/191 |
| Camera | Clear | 11 | 1027/1278 | 853/1104 | 748/999 | 540/783 | 180/191 |
| Camera | Clear | 15 | 75/1278 | 57/1104 | 27/999 | 9/783 | 4/191 |
| Camera | Post | 11 | 1069/1178 | 973/1082 | 905/1014 | 696/804 | 185/195 |
| Camera | Post | 15 | 155/1178 | 78/1082 | 39/1014 | 9/804 | 4/195 |

A loss run ends when the candidate shows a difference or the reference itself has none. At the frame-96 switch, compare the switched path with one holding A at the **same camera pose**. Record the first differing output even when it precedes the reference. This can reveal a leak. An emitter counts as fully hidden if its fine activation contributes less than 10⁻¹² linear units summed over the image. Check its candidate against the candidate's own off state.

In the [detailed table](results.tsv), `mask` is 1 for the covered route. `visits2` sums both live draws. `peak1` counts reference poses with at least one differing code. `lost1` counts the subset lost completely. `hidden` and `leaks` count individual emitter activations. The last field gives switch delays for phases 0 through 7.

### One code on the other side of rounding

The one-point fallback emits only the extra 0.74 at the active location. Without the two dim bases, its background changes. At camera frame 88, phase 1, pixel (64, 35), the two fine values are approximately 0.021774 and 0.021247. They encode to 41 and 40. The proxy gives 0.021688 and 0.021162, both encoding to 40. The signed difference before encoding is about 0.000526 in both. All three lost distinctions in the masked perspective run had a one-code reference difference.

## What if the original already fails?

At fixed depth move the control midpoint from x = 64 in 64 steps of 1/64 px, ending at 64 + 63/64. Keep y = 36.5. Try equal light increments and a half-strength B. The first count marks phases where the reference responses cannot be reliably separated by the two-column fit below. The final three count identical A and B codes out of 64.

| Distance (m) | B/A | Singular reference | Fine ties | Parent ties | Point ties |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1.0 | 0 | 0 | 64 | 0 |
| 8 | 0.5 | 0 | 0 | 0 | 0 |
| 16 | 1.0 | 11 | 17 | 64 | 11 |
| 16 | 0.5 | 11 | 0 | 0 | 0 |

At 16 m the half-extent of the entire pair is 0.416 px. For phases 27 through 37, both are contained in one pixel. No amount of preserving their point records can separate equal integrated increments in this display. Six more fine ties occur after encoding. Halving B eliminates the ties here, yet leaves eleven poses with only one spatial response available.

### Smooth the change of detail

At 8 m and horizontal phase zero, compare a hard cut with an image blend from full detail to the parent in eight equal linear-light steps. Hold A lit and record the biggest code step at any pixel. At each blend weight separately compare the matched A and B images.

| Method | Largest step | Initial A/B peak | Halfway | Final A/B peak |
| --- | ---: | ---: | ---: | ---: |
| Single cut | 21 | 38 | - | 0 |
| Eight steps | 3 | 38 | 18 | 0 |

If the parent is independent of the switch, the signed linear change under a blend of weight `w` is exactly `(1 - w)` times the original. A smoother handoff can still finish with no evidence. This test needs both images during the transition. Its cost is outside the point-budget comparison.

## Try the probe on your own capture

[cue_pair.py](../../skills/realism-lab/scripts/cue_pair.py) accepts six equal-length vectors of finite linear samples, flattened in the same order. Keep the crop registered and choose a scale where signal exceeds capture noise. Supply separate off, A and B images for the original and the test. The tiny input below can run from `skills/realism-lab/scripts/` with no packages.

```python
from cue_pair import compare

reference = [(0, 0, 0), (1, 0, 0), (0, 1, 0)]
test = [(0, 0, 0), (1, 0, 1), (0, 1, 1)]
print(compare(reference, test))
```

The first two samples are the lamps. A third region brightens under either action in the test. The signed gain is 1 and both fitted locations are correct. The **residual is about 0.707** because the additional response cannot be explained by either original lamp. Looking only at A minus B would hide that change.

Let the reference columns be `u = A - off` and `v = B - off`. Call the test columns `p` and `q`. Fit each of `p,q` to `[u v]` by ordinary least squares. The four coefficients are unconstrained and need not sum to one. Residual is the Euclidean norm of the two columns' combined fit error divided by the norm of the two test columns. Signed gain is the dot product of `p - q` with `u - v` divided by the squared norm of `u - v`.

The probe returns `None` for an undefined measurement. It declines the two-column fit when either squared reference norm is at most 10⁻²⁴ or the Gram determinant is at most 10⁻¹⁰ times the product of the squared norms. These are numerical guards. They cannot separate noise from a genuine weak response. Repeat identical inputs to obtain a noise floor and inspect the raw difference images.

Finally, force both commands together if the game permits that state. The single point used here prioritizes A. It produces precisely its A-only image on that request. The full pair adds B as well. A successful isolated response test cannot certify joint operation.
