# Keep the lamplighter on the step

I repacked the lamplighter's walk cycle after we added the long coat. Now the boot slides sideways between cels and on a left-facing stride the wick can land well outside its glow. Some left-facing cels on the rotated page even look upside down. The old centered idle cels still look good.

Please fix `placeCel` in `game.mjs`. Keep the artist's pin at the actor's position and the lamp glow on the marked wick. Cutting away clear borders or storing the tile turned in the atlas must have no effect on where the remaining art lands. Looking left mirrors the whole drawing and the wick about the pin in the drawing's own axes. Stretch in those axes, then apply the screen roll.

The batcher uses the supplied four corners as a triangle fan with culling disabled. Either winding and any starting corner are fine. Send only the actual tile, use its exact edges and keep fractional positions. No edits to the atlas data, the pose or the batcher.
