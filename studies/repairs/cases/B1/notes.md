# Lamplighter checks

The example only shows a right-facing change of crop. Try a full cel with its pin left of center, face left and rotate the actor. A UV swap within a fixed rectangle reflects about the center of that rectangle. The wick and the pin can both miss their targets even with no packing rotation or trim. A second trap is that the horizontal direction of the drawing runs down a clockwise tile.

- The symptom checks exercise independent shifts on either axis, a flipped stride with a custom pin and the apparently inverted packed idle.
- Transfer changes the location of the pin relative to the crop, the page shape and borders, and the scale or roll. These are supported inputs to the same batcher.
- Preservation covers centered idle in both directions, a correctly packed right-facing drawing, and the working custom pin on full art. Every check verifies the glow as well as the tile.

The checks take each emitted corner back into drawing space through the screen transform and through its page coordinates. Those points must coincide. A cyclic visit to all four tile corners prevents a crossed fan. With linear interpolation this fixes every sample of the drawing, including the art at the wick. A repair can reflect the geometry, or reposition the rectangle and change the UV order. Both windings work.

This checks geometric registration. It cannot detect painted inconsistencies between cels, texture bleeding from filtering or how bright the glow appears.

## Preflight

The preflight moved the left trim of the page-edge stride from 3 to 4, bringing the wick back inside the visible drawing. Each call now compares the input records before and after placement. A correct first picture cannot excuse editing the atlas used for the next one.
