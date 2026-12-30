# The quiet pearl · bench notes

[Back to the study](README.md) · [Plan fixed before the sweep](plan.md) · [Run the interactive](https://dlcksghl159.github.io/realism-lab/glaze/)

## Why the finish changes the decision

The starting points were [an incision under celadon](../origins/makers.md#m3--a-shallow-cut-under-celadon-glaze) and [the direction of a one-pixel stud](../origins/artists.md#a2--how-small-a-stud-deserves-its-own-normal). I looked for cases where a painted outline could disagree with the layer that reflects the room.

- The [National Museum of Korea’s curatorial account](https://www.museum.go.kr/ENG/contents/E0401000000.do?relicRecommendId=519685&schM=view) separates the color of glaze collecting in incisions from patterns made by filling cuts with contrasting clay. Its [conservation team’s CT study](https://oak.go.kr/central/journallist/journaldetail.do?article_seq=29532) examines internal construction and traces of glaze flow. Neither gives a depth field for our dot. The level inlay here is a limiting case.
- [AMACO’s celadon line](https://shop.amaco.com/glazes-underglazes/high-fire-glazes/c-celadon/) is a glossy transparent finish that pools on carved work. For [Mayco’s Riptide](https://www.maycocolors.com/product/sw-195-riptide/), the maker reports a satin-matte opaque body of color with gloss developing in thicker areas. A policy of varying only color when glaze gathers cannot cover both descriptions. The Satin test borrows one contrast from the second finish. It holds the painting fixed to isolate gloss.
- The [Longquan study, especially Figures 6–9](https://www.mdpi.com/2304-6740/14/6/151), reports glaze layers of about 424, 1346, 989 and 503 µm in four representative cross-sections. It considers chemistry and phase separation along with thickness in explaining color. These Chinese specimens differ from the Korean museum pieces and both commercial glazes. No dimension, color or roughness in our profiles was inferred from a sherd.
- [Keith Duke-Cox’s account of painting game normals](https://www.gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i-) explains the single direction available to a one-pixel stud. [Epic’s dual-normal example](https://dev.epicgames.com/documentation/unreal-engine/using-dual-normals-with-clear-coat-in-unreal-engine) puts different normals on the coat and underlying weave. [Filament’s material reference](https://google.github.io/filament/main/materials.html) likewise exposes a separate clear-coat normal. A second normal can separate layers. It gives no spatial order inside a fully integrated pixel.
- [Fraunhofer IOSB’s deflectometry apparatus](https://www.iosb.fraunhofer.de/en/projects-and-products/deflectometry-for-the-inspection-of-specular-surfaces.html) observes distortions of a known reflected pattern with cameras. Our two-flank inversion shares the idea of inspecting a reflection. It assumes the camera, body radius, shape family and light geometry are already known.

[Morning Shift](../light/dial.md) measures what light can pass through an opening. [Citrus](../citrus/) compares geometric detail. The [material sweep](../sweep/) starts with authored fields. This trial asks which field a polished ornament needs before choosing the filter.

## Recover a slope

Take a section through the center of a 2.4 mm dot on a sphere of radius 56 mm. Let w = 1.2 mm, p = max(0, 1 − (x/w)²)² and b = √(56² − x²) − 56. The air interface is z = b − A p. The clay cut has depth D. The extra fill in a groove is (D − A)p. The base coat is 0.46 mm. The inlay instead fills the clay cut flush before coating.

At x = ±w/2, the derivative of the outer surface is

```
s = −x / √(56² − x²) + sign(x) × 1.5 A / w
```

The reflected angle is −2 atan(s) for this head-on camera. The peak light direction L gives s = −tan(L/2). Invert each observation separately, average and constrain to the available cut depth. The calibration samples 55 narrow-light angles spaced 2° apart on each flank. At a tie the lower angle wins. The remaining sweep uses half-degree offsets, so no calibration angle repeats.

| Profile | D in mm | Actual A | Extra color coefficient in mm | Left and right peaks | Estimated A |
| --- | ---: | ---: | ---: | --- | ---: |
| Pooled | 0.180 | 0.030 | 0.150 | +4°, −4° | 0.036509 |
| Light fill | 0.180 | 0.135 | 0.045 | +18°, −18° | 0.135279 |
| Deep cut | 0.285 | 0.135 | 0.150 | +18°, −18° | 0.135279 |
| Inlay | 0.180 | 0 | 0.150 | −2°, +2° | 0 |
| Satin | 0.180 | 0.030 | 0.150 | +4°, −4° | 0.036509 |

[Calibration rows](calibration.tsv). With inlay, the coarse angular grid would yield a slightly negative depression. The constraint projects it to zero. It would suppress a genuine bead too. Opposite relief is tested independently below. “Measured” throughout means inferred from synthetic observations. We have no physical scan of a caddy.

## Paint and light controls

The [lamp-off table](colors.tsv) records linear RGB values, luminance and ln(green/red). Within this constructed family, the green/red log ratio increases by 2.55 P p, where P is the color coefficient above. At the pooled center, a neutral shadow and the layer both match luminance 0.48409. The neutral shadow preserves the plain ratio of 0.43600. The layer reaches 0.81850. At x = w and 2w the painting, shadow and plain controls coincide. The four equally colored finishes coincide everywhere in this painting. Different pigments or camera responses would change this test.

The controlled lamp adds a white reflection with angular return

```
I(L) = 0.77 s / q × exp(−(L − θ)² / (2q²))
q = √(s² + r²)
```

Here s is the source width, 1.4° or 8°, and θ is the reflected direction. Reflected blur r is 1.2° except in the satin target, where it increases by 3°(1 − p). The moving term alone determines the errors, so replacing every candidate and reference painting with the same flat RGB leaves those errors unchanged. The gloss field on Satin also changes the unmarked shoulder. A known-depth candidate with constant blur can fail there even where the profile is flat.

The [browser picture](index.html) uses a separate CPU illustration. It intersects a sphere and a set of turned profiles with orthographic rays. The carved lotus field is drawn on a cylindrical sheet and mapped to the curved body. Small variations in glaze, inclusions, cracks, a fixed reflected window, a wooden table and soft studio shadows make the scene legible. The slider changes the strip reflection on cached directions. Two close views use the same local detail and different surface choices. The isolated row and graph solve the equations above directly. Their scores omit the room, tone mapping and texture. The studio image is never sampled to produce a measurement.

## Score one decision at a time

The [sweep table](sweep.tsv) contains 1,224 rows. Read one row as a finish, dot width, grid shift in quarter pixels, beam, profile rule and samples per pixel. The candidate methods are sphere alone, clay depth, the first fit reused, a local fit and exact depth. “Variable” adds the known satin blur at eight samples.

A row with N pixels across the dot contains N + 2 pixels. Each is 2w/N wide. The four grids start with centers shifted 0, ¼, ½ or ¾ pixel toward positive x. For each pixel the reference averages 96 midpoint returns. Candidates shade once or at eight midpoints. For each light angle set e = candidate − reference. Mean error averages |e| over angles and pixels. Step error averages |e at next angle − e| and worst step keeps its largest value. Compare methods within a size because the two border pixels account for different fractions of each row.

For side tests, pick the pixels nearest x = ±w/2, breaking ties toward decreasing x. Compare right minus left reflection. Coincident pixels and reference differences of at most 1/255 do not count. An eligible comparison with candidate difference at most 1/255 in magnitude counts as lost. Otherwise a change of sign counts as reversed. These thresholds describe the calculation. They have no perceptual calibration.

The main table averages the eight per-condition means equally, takes the maximum step and pools side counts. The default scene is one of these eight conditions. At three pixels, zero shift, eight samples and a narrow beam, copying the clay gives 0.041833 mean and 0.012665 step error. Fitting gives 0.005948 and 0.003372. At one pixel with a centered broad beam and eight samples, smooth wins with 0.001502 and 0.000288 versus 0.001649 and 0.000313 fitted.

## What a pixel can forget

On the flat patch the cut and bead have heights −A p and +A p, with A = 0.135 mm. Since p is even, the cut slope at x equals the bead slope at −x. The same holds for any local shading response using only that slope, the light direction and shared even fields. In a centered aperture, substitute −x for x in the integral. Every response pairs with an identical one. Summing another distant beam preserves that equality.

The proof requires symmetric weights and a response independent of absolute position and height. A shifted aperture changes the weights. The sphere adds the same **odd** background slope to both profiles, which spoils the pairing under reflection. A finite emitter, parallax, masking, an asymmetric mark or asymmetric roughness can all change the question.

| Largest difference in the [opposite-relief sweep](ambiguity.tsv) | Narrow | Broad | Narrow plus half-strength beam |
| --- | ---: | ---: | ---: |
| Flat, centered | 0 | 0 | 0 |
| Flat, shifted 0.60 mm | 0.07082 | 0.15353 | 0.03541 |
| Flat, left 0.30 mm flank aperture | 0.51126 | 0.75594 | 0.25563 |
| Sphere, centered | 0.07250 | 0.07143 | 0.10875 |

The second light follows the opposite angle. On the shifted flat aperture, exchanging the sign of the light also exchanges the two responses. The second light halves their difference. At the centered spherical aperture each response is itself even in angle. Adding the second light increases their gap by a factor of 1.5.

## Budget the transfer

One fitted finish needs two peak directions. The full calibration sampled 110 observations per finish. A shared shape mask plus separate color and residual-depth scalars per finish can encode this particular family. A freely painted surface could instead use two independent scalar fields or a separate two-component tangent normal, with another scalar if gloss varies. Scale derivatives by the physical texel spacing. For an outward-facing height field, normalize (−∂z/∂x, −∂z/∂y, 1) in the local frame and use the engine’s tangent convention.

A center evaluation, eight independent evaluations and a 96-point reference count shading work. Timings remain unmeasured. The sampled row is one-dimensional. The square-pixel experiment below uses a separate shading model. The model neglects refraction, multiple scattering, occlusion, camera noise and view changes. The two-point fit cannot recover arbitrary asymmetric surfaces or infer relief sign under its nonnegative constraint.

## Square pixel under a point source

This [second plan](near-plan.md) was recorded after the section results and before the near-light readings. It changes the aperture, source and reflection model. Its own distant control distinguishes the effect of moving the source closer. Intensities across the two models have different normalizations.

Set the camera vector V = (0, 0, 1) and sample a 2.4 mm square centered on a flat patch. Use z = −A max(0, 1 − (x² + y²) / 1.44)² for A = ±0.135 mm. The surface point is P = (x, y, z). At angle φ the light sits at Q = d (sin φ, 0, cos φ). Hold the normal-incidence irradiance at the origin constant across radii by scaling source power with d².

- The moving direction L is the unit vector toward Q from P. Freezing it uses Q / d everywhere.
- The falloff factor E is d² / |Q − P|². Freezing it sets E to one.
- For the parallel control, both are frozen. For each finite radius we change only direction, only falloff or both.

Use a unit surface normal N and a unit half vector H along L + V. The return is the direct clear-coat term with a GGX distribution D, Kelemen visibility K and Schlick Fresnel F. [Filament’s clear-coat discussion](https://google.github.io/filament/main/filament.html) describes the visibility approximation and its physical limitations. Here α = 0.05 and F₀ = 0.04 are authored parameters.

```
D = α² / [π (1 + (α² − 1)(N·H)²)²]
K = 1 / [4 (L·H)²]
F = F₀ + (1 − F₀)(1 − L·H)⁵
I = E max(0, N·L) D K F / [F₀ / (4 π α²)]
```

The divisor sets a distant front-lit plane to one. The moving source has no angular size. The test omits diffuse color, transmission, multiple bounces, shadow and visibility changes. Only a direct game shading term is exercised. For the orthographic camera the area average uses projected x and y.

| Source and varying quantities | Largest gap | Mean absolute gap | Hollow minus bead at +0.5° | Largest gap by disk integration |
| --- | ---: | ---: | ---: | ---: |
| Parallel | 0 | 0 | 0 | 0 |
| 500 mm, falloff | 0.000084 | 0.000043 | −0.000012 | 0.000084 |
| 500 mm, direction | 0.004530 | 0.000896 | +0.004530 | 0.004519 |
| 500 mm, both | 0.004517 | 0.000885 | +0.004517 | 0.004506 |
| 56 mm, falloff | 0.000750 | 0.000387 | −0.000110 | 0.000750 |
| 56 mm, direction | 0.039394 | 0.007930 | +0.039394 | 0.039305 |
| 56 mm, both | 0.039267 | 0.007835 | +0.039267 | 0.039179 |
| 20 mm, falloff | 0.002095 | 0.001082 | −0.000309 | 0.002095 |
| 20 mm, direction | 0.094757 | 0.021077 | +0.094757 | 0.094654 |
| 20 mm, both | 0.094147 | 0.020823 | +0.094147 | 0.094045 |

The [96 × 96 sequences](near-traces.tsv) include the square corners beyond the circular dot. At 20 mm with both effects enabled the returns at +0.5° are 0.23423 for the hollow and 0.14008 for the bead. At +18.5° they are 0.03489 and 0.04171. The sign change is an observation from the curves after the planned summary.

The [second integration](near.py) recomputes normals in polar coordinates, constructs explicit half vectors and integrates the signed difference on the disk alone. The two surfaces coincide in the corners, so their contribution cancels. The radius uses 48 Gauss–Legendre nodes over six intervals and the azimuth uses 128 midpoint directions with reflection symmetry. Over the [30 summaries](near.tsv), the greatest absolute disagreement in contrast against this calculation is 0.000222 for a 48 × 48 grid and 0.00010241 at 96 × 96. For the weakest nonzero case, 500 mm with falloff alone, the 96 × 96 contrast differs by less than 0.000000017. No visibility threshold is implied.

An engine that computes one light vector and one attenuation per pixel, then shades several subpixel normals under that single light, reproduces the parallel control for this patch. To test a close inspection light, evaluate the vector at each sample position. The known height and shared camera make that possible here. An ordinary normal texture alone need not provide the sample heights.

## Replay

Run these from this directory with Python 3.10 or later. The checks are read-only and use only the standard library.

```sh
python -B -S check.py
python -B -S check.py --full
python -B -S check.py --report
```

The quick check verifies all schedules, color, calibration and opposite-relief rows, recomputes one phase per finish, size and beam, and runs a sampled optical audit. The full check recomputes every row and exercises all 64 angles in the audit. The report prints per-method aggregates. The quick check verifies the square-pixel sequence summaries and repeats the +0.5° sample. The full pass repeats both integrations for every angle using the stated symmetries. Use `python -B -S measure.py --save` to replace the five section tables and `python -B -S near.py --save` to replace the two follow-up tables.

- [Convergence](convergence.tsv) compares 96 and 192 midpoint samples. The largest individual change was 0.00025557 linear and the largest change in a step was 0.00016008.
- The [independent numerical audit](audit.py) estimates the local normal from two height samples 0.00002 mm apart and reflects a vector. The maximum angular discrepancy was 7.57 × 10⁻⁹ degrees. Directly integrating two angular functions differed by at most 6.70 × 10⁻¹⁰. Both checks require errors below 10⁻⁷.
- Splitting at the shoulders and integrating with eight-point Gauss–Legendre quadrature on intervals no wider than 0.06 mm gave largest discrepancies of 0.000336 at 96 samples and 0.0000804 at 192. The tolerance limits are 0.0005 and 0.0002. The full replay covers 608 distinct section pixels and 32 additional relief tests. These tolerances check numerical consistency. They give no bound on the fidelity of the invented model to real glaze.
- [The browser replay](verify.mjs) uses the repository’s Playwright installation. Run `node verify.mjs`, `node verify.mjs --firefox` or `node verify.mjs --webkit` with the corresponding browser installed. The script compares the 1,224 sweep rows, 32 sign tests, five calibrations and 640 square-pixel readings with the page. The largest difference in each engine was below 5.1 × 10⁻¹¹, including table rounding. It also exercises the guided comparisons, language changes, keyboard, controls, canvas fallback and layouts down to 320 CSS pixels with 200% root text. Chromium 145, Firefox 146 and WebKit 26 passed in local headless runs. A native screen reader and a physical phone were not tested.
- [The capture script](capture.mjs) renders the original scene locally. `node capture.mjs --save` replaces the three WebP plates. Browser rasterization and compression may vary. The interactive needs only `index.html`. It accepts `?lang=en`, `ko`, `ja`, `zh-Hans`, `zh-Hant`, `fr`, `de`, `pt-BR` and `es` as language choices.
