# Which details survive a serving camera?

The first stills showed a dark drink, a citrus slice with a hard boundary, and a radial stretch at the bottom of a glazed cup. Revising the glaze coordinates, light transport, surface contact and small bubbles together produced a more useful art direction. Those pilot stills cannot separate the effects. Keep the revised cup as the shared starting point and isolate four choices.

## Cases

Use the new procedural fruit and celadon, with no table decorations or moving lights. The fixed camera views are **macro** (the slice), **glaze** (one vessel) and **service** (the surrounding set). Give them the same rectangular key at 18 degrees, the same soft fill, environment, window panels, seed, color transform and exposure. Render at 960 by 540. Use two fixed seeds, at least 48 samples each. Record the exact Blender version, device and settings.

The reference here is the complete art treatment. It is a control for measuring what changes, with no claim to physical ground truth.

1. Replace the two-dimensional interior unwrap with the exterior mapping that stretches at the pole. Keep the image data, outer material, geometry and sampling fixed.
2. Omit the shadow-ray transmission approximation in the absorbing liquid. Retain the same disabled caustic settings, absorption and scattering. Expect a difference in the region seen through the liquid. This test cannot establish which option is physically accurate.
3. Remove the small rise of tea around the floating fruit. Keep the same surface topology, displaced fruit, wall meniscus and foam.
4. Omit only the small bubbles at the edge of the slice. Keep the rim bubbles. Look for visible differences at the outside edge of the fruit.

## Readouts

Save a mask by projecting the fruit circumference through the actual camera at the nominal waterline. Record a narrow band around that projection, the remaining water footprint, the center of the cup interior and the full image. A two-dimensional footprint can include occluders, especially at shallow angles. Keep an overlay to check the registration. Do not interpret it as a material ID.

For each view and region record absolute channel differences and counts of pixels changing by more than eight display codes in any channel. Measure the same values between the two complete controls as a noise comparison. Denoising, indirect light and random path divergence may move other pixels. Save a crop and inspect at 1:1. Report weak or inconsistent signals. These measures alone say nothing about preference or detection by a player.

Use the results to decide which details warrant a separate real-time test. Distinguish an optical effect from an input or performance finding. The browser needs its own comparison because it uses different light transport and surface geometry.
