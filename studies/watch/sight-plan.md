# Can nine sight checks stand in for a silhouette?

A chest ray can be clear while most of a figure is behind the wall. A grid can sample empty air beside the head. Test whether nine points chosen on the actual mesh estimate visible projected area better than nine regularly spaced checks. This plan precedes measurement.

## Why this quantity

[Steve Rabin on identification certainty](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf) separates identification from binary line of sight. [A Japanese development account](https://note.com/hamachi_software/n/n65c3ebcb7c17) adds posture and floor rules to distance and direction. [A production answer about partial exposure](https://gamedev.stackexchange.com/questions/179532/how-to-make-ai-detect-a-target-behind-a-wall-who-is-only-partially-exposed) motivates multiple points. [Sergei Grigorev's photography system](https://sergeigrigorev.com/pages/visibility-system.html) motivates measuring how much of an object is visible. [Stratified sampling](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Stratified_Sampler) suggests spreading samples over the projected area.

Our operational target is the fraction of the projected opaque surface that clears a mask. It is neither human recognition nor a claim that every part matters equally. Keep the head, a team colour or a telltale light as a separate gameplay signal if needed.

## Geometry and views

Use three existing original Farwater GLBs, Skipper at rest, Lifeboat and Battery. Treat triangles as opaque and two-sided, with no animation. Fit a perspective camera to the mesh bounding box centre. Let D be the object-space box diagonal. Define the crop by the projected extremes of all vertices. Normalize crop coordinates so bottom left is (0, 0), top right is (1, 1). For each cell centre in a 256 by 256 grid, trace the first mesh intersection. Count only pixels that hit. All cells in one projection subtend equal image-plane area. Recheck each test view at 512 by 512 for reference drift.

Build a bank of **24 views per mesh** at eight yaw angles spaced by 45 degrees from zero, elevations −15, 10 and 35 degrees and range 2.5 D. Freeze their sample locations before evaluating the other cameras. The test uses each bank yaw plus and minus 20 degrees, elevations −28, −2, 22 and 48 degrees and ranges 1.5 D and 4 D. This gives 128 unseen views per mesh, including angles beyond the bank. Use the nearest yaw and elevation independently. Do not change the bank after scoring.

## Masks and estimators

Put a foreground screen perpendicular to the view halfway to the centre. The screen lies ahead of the whole target. Use normalized projected coordinates `u,v`. For each family pass samples for which the expression is less than `q`. Increase `q` through the forty midpoints of equal bins in [0, 1].

| Family | Expression |
| --- | --- |
| Door | `u` |
| Rising edge | `v` |
| Slant | `0.6 u + 0.4 v` |
| Centre slit | `abs(2 u − 1)` |
| Rails | `fract(4 u + 0.137)` |
| Lattice | `max(fract(4 u + 0.137), fract(3 v + 0.37))` |

Count the fraction of visible samples. The foreground screen alone decides visibility. All point choices use the same projection and screen.

- **Chest.** One local point, 68% up the box and centred horizontally and in depth.
- **Spine.** Nine evenly spaced cell centres along the same vertical box axis.
- **Grid.** Nine centres of a 3 by 3 grid inside the exact projected crop. Grant this control the tight crop even though a runtime might have only a loose proxy. It can sample empty space.
- **Front.** Split the occupied pixels from the bank's 0° yaw, 10° elevation view into three equal populations sorted by Y, then divide each into three equal populations sorted by X. Pick the pixel nearest each group's mean projected location, constrained to the group. Store its 3D surface position. Reproject these same nine locations in every view.
- **Bank.** The same nine-point construction using the nearest stored view. Store local 3D positions rather than percent coordinates.
- **Refit.** Refit nine locations in the actual 256-square test silhouette for every camera. This diagnostic has access to the reference. It is a measure of the sampler's residual error, not a proposed runtime.

## Decision

Primary comparison is bank versus grid on mean absolute error against the 256-square silhouette across all 384 unseen views. Weight families, mask settings and views equally. Show separate errors by object and family. Count views improved, tied and worse, and the worst regression. Report 95th-percentile and maximum error, signed bias, false alerts and misses at an illustrative threshold of 35% including equality. Compare drift of the 512-square reference separately. Report the bank-view results separately. If a method loses on lattice-like geometry, retain the failure.

This measures area approximation, not CPU time, temporal stability, bone tracking, lighting, latency or field-of-view clipping. The bank has a storage and lookup cost. A moving camera can switch stored sets abruptly. Test that separately before making a temporal recommendation.
