# Which triangles survive a close-up?

Can a small scene budget buy a cleaner espresso machine if the nearby controls get priority? The object inventory and original Cycles images are known. No candidate simplification or ray scores have been collected at this point.

## Contract

- Test the assembled Bar 05 scene in metres, with a licensed condensed typeface on all 30 seated stamps. Omit the moving jet and steam. Use the pool at rest. Keep the window plants and linen in this test. Use the same pose, geometry split, material boundaries and per-corner normals for every policy.
- Group by object and material. Use meshoptimizer 1.3.0 with attribute-aware edge collapse for normals and texture coordinates. Preserve folds. Do not delete objects by projected area or by hand. The result can miss the requested reduction if the topology resists it.
- Compare a **uniform** triangle fraction with **priority**. In priority, request 80% of the dial, switch gear and machine text, 38% of the other machine parts and cups on the unit, 19% of the breakfast setting and 9% of the room, including the outside and both layers of linen. The lens is present in both budgets. Adjust only the uniform fraction by bisection to match the achieved priority count as closely as possible using counts alone. Compare only within 1% of the achieved count. Record the actual figures.
- The main outcome is the **fraction of primary rays that switch object or material, miss differently or change depth by over 0.5 mm**. Score pixel centers on a 768 × 432 grid. For an object/material boundary, two identical-looking parts may register a penalty. Also record foreground mask disagreements for the whole unit, depth tails on unchanged groups and angle between interpolated shading normals on those matches. Report background and hero separately. Count both sides. Ignore the transparent dial crystal for visibility. Treat cutout leaves as solid geometry in this mesh-only test. No lighting, textures, motion blur, antialiasing or depth of field enter this decision.
- Use the eight views below. Compare each complete image separately before taking a median. Prefer priority only if it lowers the main error on at least six views and the median paired reduction reaches 15%. Report adverse views even if the rule passes. If it fails, use the result to design a separate follow-up. This test does not measure runtime or human preference.

## Views

Camera and target coordinates in **machine space** in metres. X points to the right as seen from the front, Y is up, Z points forward. Focal length is for a 36 mm horizontal gate. The left breakfast and the top-down cups check collateral damage.

|View|Eye|Aim|mm|
|---|---|---|---:|
|Counter|−.60, .54, 1.50|−.136, .166, .106|48|
|Front|0, .33, .91|0, .19, .047|51|
|Left|−.48, .36, .69|−.026, .208, .079|54|
|Right|.54, .407, .74|.018, .19, .071|50|
|Pressure|−.093, .343, .485|0, .295, .149|88|
|Cup|−.13, .244, .42|0, .102, .1|73|
|Warmer|.215, .769, .35|0, .346, .002|51|
|Breakfast|−.526, .396, .76|−.305, .049, .273|56|

The plan covers these eight designed views only. Do not generalize a per-pixel count into a confidence interval. Keep measurements on this source geometry separate from any later quantization, material or animation changes.
