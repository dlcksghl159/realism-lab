# The quiet pearl · before taking readings

[The pairing](../origins/README.md#put-two-decisions-in-the-same-shot) brings a [maker’s incision](../origins/makers.md#m3--a-shallow-cut-under-celadon-glaze) together with an [artist’s tiny stud](../origins/artists.md#a2--how-small-a-stud-deserves-its-own-normal). We will make a lidded tea caddy with an original botanical ornament and a belt of tiny circular marks. Follow one mark as a strip light passes. Which layer should supply its color, which should turn the reflection and how small can it get before the answer becomes ambiguous?

The [moving-light sweep](../sweep/) already compares filters given surface maps. [Morning Shift](../light/dial.md) follows light paths around a real gap. [Citrus](../citrus/) checks geometry at different levels of detail. This experiment goes one decision earlier. Could the artist recover the right surface map from a perfect painting, or even from an entire sequence of small highlights?

## Reasons to separate the layers

- The [National Museum of Korea](https://www.museum.go.kr/ENG/contents/E0401000000.do?relicRecommendId=519685&schM=view) distinguishes glaze collecting in engraved lines from contrasting clay filling a motif. [AMACO’s celadon range](https://shop.amaco.com/glazes-underglazes/high-fire-glazes/c-celadon/) also uses pooling as a color effect. These accounts motivate a variable thickness.
- [Microscopy and color measurements of Longquan sherds](https://www.mdpi.com/2304-6740/14/6/151) link appearance to several variables, including chemistry and microstructure. [Mayco’s Riptide](https://www.maycocolors.com/product/sw-195-riptide/) is a different finish that can also change gloss where thick. A dark line alone cannot establish the slope of a shiny surface.
- [Keith Duke-Cox](https://www.gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i-) describes the difficulty of giving a one-pixel stud a direction. [Epic’s two-normal example](https://dev.epicgames.com/documentation/unreal-engine/using-dual-normals-with-clear-coat-in-unreal-engine) separates the outer coat from what lies beneath. [Fraunhofer IOSB](https://www.iosb.fraunhofer.de/en/projects-and-products/deflectometry-for-the-inspection-of-specular-surfaces.html) observes how a reflective surface distorts a known pattern. Try measuring two flanks of a mark in a close reference before painting normals across a whole class of marks.

## Lock the test section

The quantitative test is a horizontal section through the center of one circular ornament. Place the distant camera on the positive z side looking toward decreasing z. Use millimetres, a radius R of 56 and a half-width w of 1.2. Write u = x/w and p = max(0, 1 − u²)². The undetailed surface is b = √(R² − x²) − R.

Cut to depth D times p in the clay, then let the glaze fill part of the incision. The air interface is b − A p. For cuts, extra glaze thickness is (D − A)p above a base coat of 0.46 mm. Keep the coordinates, border, body color and all other ornament fixed. The following dimensions are invented. No archaeological surface has been measured for this study.

| Section | D | A | Color depth coefficient P | Use |
| --- | ---: | ---: | ---: | --- |
| Pool | 0.18 | 0.030 | 0.150 | First failure and calibration |
| Light fill | 0.18 | 0.135 | 0.045 | Same clay, less fill |
| Deeper cut | 0.285 | 0.135 | 0.150 | Reserved, identical painting |
| Inlay | 0.18 | 0 | 0.150 | Reserved, level clay filling with matching pigment |
| Satin | 0.18 | 0.030 | 0.150 | Reserved, varying gloss |

Use a linear RGB painting of (0.43, 0.665, 0.548) multiplied channel by channel by exp(−k P p), with k = (3.7, 1.15, 1.55) per mm. For the inlay use the matching painted color without extra depth. This effective attenuation is an authored approximation. Keep the moving reflection white and additive. Do not add cavity shadow. Compare the logarithm of green divided by red at the center, flanks and plain shoulder with the lamp off. Include a neutral shadow matched to the center’s luminance. Repeat with flat body color. Keeping the same color contribution in the normal comparisons isolates reflection.

## Compare before looking at the results

Use the direction of a reflected ray in the section, θ = −2 atan(dz/dx). At lamp angle L add

```
0.77 × s / q × exp(−(L − θ)² / (2 q²))
q² = s² + r²
```

Use degrees throughout the angular calculation after converting the reflected direction. The narrow and broad lights have s of 1.4° and 8°. The reflected blur r is 1.2°, except on the satin reference where it is 1.2° + 3°(1 − p). Keep the candidate blur fixed. This one-dimensional studio strip has an analytical convolution. It omits refraction, self-shadow and scattering and does not model a whole kiln process.

1. **Clay** copies D into the normal of the outside. Save it on the pooled mark even if it fails badly.
2. **Smooth** keeps only the sphere normal.
3. **Borrowed** gives every mark the residual depth inferred on Pool.
4. **Measured** estimates the residual separately for that finish. At x = ±w/2 take the two brightest lamp angles, sampling every 2° from −54° to 54° with the narrow source. Recover the slope using the reflected half-angle. Average the two signed estimates and constrain A to [0, D]. No retuning on the test sweep.
5. **Known** supplies the actual outer depth as a diagnostic. Include a separate varying-gloss check on Satin.

Render 64 held-out directions from −31.5° to 31.5° in 1° steps. Cover the diameter with 1, 3 or 9 pixels and include one neighboring pixel on either side. Shift the grid by 0, ¼, ½ and ¾ pixel. Compare shading once at the pixel center with averaging eight independently shaded subpixels. The reference averages 96 midpoint samples per pixel. Check convergence at 192. Match the underlying painting exactly across candidates. Keep the lamp-off image, a smooth patch outside the ornament and the two prescribed light widths.

Measure mean absolute linear intensity error and error in the signed change between neighboring light angles. Keep the largest erroneous step. Record reversals and missed contrast between the brightest and darkest sides of a mark using the pixel pair nearest the two half-widths. Exclude coincident pixels and ignore reference differences of 1/255 or less in linear units. This is a reporting convention. Prefer a method only when it improves both mean errors, inspect phase losses and keep the simpler version on ties. Compare the same sampling budgets before comparing different budgets. Count texture channels, marker observations and evaluations as implementation choices. Do not infer author time or hardware cost from them.

## A second way to be wrong

Reserve an opposite relief sign on a flat tangent patch. Use A = ±0.135 with the same painting, then restore curvature. Test a centered one-pixel aperture, a quarter-pixel shift and a resolved pair of flanks. Repeat with a second lamp on the opposite side at half strength. Compare the full brightness sequences. A symmetric footprint can lose the spatial order of slopes even if it measures their distribution perfectly.

Independently check the direction with reflected vectors from finite differences of the actual height. Compare selected pixel integrals with a separate quadrature. Report tolerances and failed checks. Save model rows and the first failing image. Use an original CPU-rendered vessel and a separate measured strip in the live page. The illustration can have a studio environment and hand-finished details. Keep those out of the test section. No imported meshes, scans or lighting maps. No automatic motion. Visual judgment and recognition by players remain unmeasured.
