# What survives a scaled canvas?

At 390 × 844 CSS pixels, the first Godot build of Farwater looked soft on a portrait phone emulation. The 3D silhouette and the edges of the buttons looked sharp. Drawing the same text with an explicit font raster scale of 2 looked clearer at that size. We saw the same direction in a wide 844 × 390 menu. Those views are the pilot. No numerical comparison or size sweep has been run.

## One atlas decision

Hold the player-facing string, typeface, point of origin, ink, panel and logical font size fixed. Reuse Farwater's layout scale, Barlow Condensed heading, Instrument Sans detail line and keyboard badge. Draw the three samples on a uniform dark or light plate in the actual single-threaded Godot Web renderer. Do not include borders, icons or shadows inside the samples. Include the path from CSS viewport size through backing store to final pixels. Compare the engine default to an explicit fixed 2 and a display-matched scale (round the ratio of rendered pixels per UI unit upwards to the next quarter, minimum 1). Reference is the same type rendered into the same crop at four times each physical dimension and reduced by area in coverage space. Check one portrait and one desktop reference with a different scale. The reference is a choice of antialiasing, not a perceptual ground truth.

Use these unseen logical sizes in both directions at device pixel ratios 1 and 2. Use 360 × 800, 412 × 892, 768 × 1024 and 900 × 1600. Repeat the two pilot sizes separately at ratio 1. Record actual buffer dimensions and the font sizes in UI units, including the oversampling arguments. If rounding changes a crop boundary, match the reference to the same rectangle in physical pixels before scoring.

## Readouts

Recover coverage from grayscale code values between the two solid endpoints. Inspect absolute coverage error summed over each crop and divided by the reference ink area. Report the median across crops and the worst case. Also compare total rendered ink and the proportion of the ink in partially covered pixels with coverage from 0.1 to 0.9. Show actual crops. Preserve any string or resolution that gets worse. Measure atlas use separately if a reliable reading is available. Do not infer performance from area ratios.

Prefer an explicit scale only if it cuts the median normalized error by at least 15% on unseen portrait phone crops and keeps the pooled unseen median within 1.15 times the default. Choose the lower pooled median among eligible settings. If neither clears the bar, retain the default and document the pilot mismatch. Keep UI position, target size, contrast, translation and player legibility as separate checks.

See [Godot text oversampling](https://docs.godotengine.org/en/stable/classes/class_fontfile.html#class-fontfile-property-oversampling), [CanvasItem drawing](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html) and [font rasterization methods](https://docs.godotengine.org/en/stable/tutorials/ui/gui_using_fonts.html). The cutoffs above are local quality decisions.
