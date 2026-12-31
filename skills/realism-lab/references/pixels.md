# Sprites, tiles and pixel cameras

Ask what should stay aligned. Is the character attached to a grid, is the camera following a runner, or is a screen-space icon floating over the runner? Check the original resolution and the actual display. A sharp still can hide a rather bumpy run.

## Find the first moving pixel

1. Freeze the stride. Keep a coloured point on the belt and another in the background. Move the camera at exactly the speed of the character. The belt should remain still. The other point should move. Capture the coordinates before and after each rounding operation.
2. Try a diagonal at an awkward speed such as 23.5 units per second. Include negative positions, a direction reversal and the camera limits. Match the physics and render timestamps. If the player is interpolated and the camera follows the last physics state, rounding either one can make a cadence error more visible.
3. Keep collision and movement continuous. Round when a sample reaches the pixel grid you chose. Run the same inputs once per treatment. Confirm the actor lands on the same tick. Trace the position at the first, last and most frequent mismatches.
4. Turn on animation, shadows, labels and attachments one at a time. Give a rigid weapon or scarf an integer offset from one rounded parent. Preserve the same pivot for every trimmed animation frame, including a horizontal flip. If an attachment truly moves, test the relative pose independently.

| Want | Start with | Watch out for |
| --- | --- | --- |
| A shared low-resolution grid · `view` | Project the difference `world − camera` onto the art grid, then scale. | Distant scenery hops an entire art pixel per step. |
| An actor held steady with smoother panning · `output` | Multiply the difference by the integer zoom, then round once per group in display pixels. | Different groups can land on different sub-grids. Check feet, decals and resting contacts. |
| A snapped actor and a separately snapped camera · `world` | Round each in art pixels before scaling. | Two objects moving together can round on different frames. |
| A fractional viewport over one large tile image · `remainder` | Draw beyond both sides, place the image using the display-scale camera remainder and crop. | A moving actor snapped into that image can now wobble even more. |
| [Smooth vector UI](hud.md#check-the-glyphs-at-display-size) over a pixel world | Lay out and hit-test in UI space. Project the world attachment once. | The eye may expect a marker attached to a hat to share its movement. Test both zooms. |

### A small calculation

Using [pixelgrid.mjs](../scripts/pixelgrid.mjs) from the installed skill folder, try four rules on one axis. The camera coordinate is the **left edge**. Y can use the same calculation with the top edge and a consistent axis direction. These calls use integer backing pixels. Convert pointer input to that space before asking which cell it covers.

```js
import { pixelFit, pixelGrid } from './scripts/pixelgrid.mjs'
const fit = pixelFit(1281, 731, 320, 180)
console.assert(fit?.scale === 4 && fit.left === 0 && fit.top === 5)
if (fit) {
  const row = pixelGrid(53.25, fit.scale, 'output')
  const belt = fit.left + row.project(160.625)
  const { first, end } = row.tiles(fit.width, 16)
  for (let i = first; i < end; i++) {
    const left = fit.left + row.project(16 * i)
    // Draw the entire tile at left with width 16 * fit.scale, clipped to the viewport.
  }
  const cell = fit.cell(12, 22)
  console.assert(belt === 430 && first === 2 && end === 25)
  console.assert(cell[0] === 3 && cell[1] === 4)
}
```

`pixelFit` returns `null` when the requested frame does not fit at 1×. Recompose for a smaller field, adjust the camera or choose a resampling method. Do not crop away the next platform. The returned cell is on the **fixed frame**. For a moving sprite on another grid, hit-test the actual drawn rectangle and [visible pixels](visible.md). Coordinates within one billionth of a half step are treated as ties toward the positive side. Rebase large coordinates before precision is lost.

Try a belt that stays 107.375 art pixels from the left of the camera. Move the camera from 53.25 to 54.25 in eighths and scale by four. Here are all four results in display pixels.

| Rule | Lowest x | Highest x |
| --- | ---: | ---: |
| `world` | 428 | 432 |
| `view` | 428 | 428 |
| `remainder` | 428 | 431 |
| `output` | 430 | 430 |

A second test catches a broken contact. Put a foot and a ledge at the same world x of 160. At camera 53.375, `output` gives 427 and `remainder` gives 426. At 53.5 both give 426. Check the frame between two matching poses. Use the same projection, origin and tie rule for parts that must touch.

### Which drawing earns its place?

Keep the same frame budget and contact drawings. Try one cut that favors the spread of a stride, another that keeps the feet crossing. Fix the body on screen. Run each cut both ways with the same frames and the same holds reversed. Separate **where the face points**, **which way the action plays** and **where the body actually goes**. A backpedal can have three correct answers.

Start anywhere. Compare the observed cues against every possible start in the opposite order. Repeat at the smallest grid, then at a quarter-pixel offset. In [one six-drawing cut](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/reading/method.md#which-extra-drawing), the two sole positions at 24 px could match the entire reversed loop at a different start. At 48 px they could not. Before adding frames, try protecting one boot's identity and checking the outline. Keep the planted foot still. A difference in the data only makes a distinction possible.

**Compare the finished boot.** At the smallest size, crop a region that the choice should change. Keep the edges, then add the colors. For [the same wide stride](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/windows/) the two dots missed seven changed cells in the bottom quarter of the outline. That quarter alone distinguished every full stride from every reverse. Even the whole picture could repeat for four ticks inside a long hold. Try another starting tick before redrawing the step. Keep the direction of travel fixed while reversing the drawings. In [Thimble’s step](https://dlcksghl159.github.io/realism-lab/step/), pick a four-tick window and move its start from 10 to 12. Try the hidden comparison with a genuine tie allowed. A forced choice on identical pictures tells you little about the step.

## On an isometric stair

Separate entry from drawing. Inset the gap between the solid posts by half the foot's width on each side. On the right floor, test whether the foot's movement crosses that opening in the intended direction. Brush the side, reverse partway and try a step wider than one tile. A route through the lower opening still needs a clear exit.

Freeze at the top. Pick a boot pixel that should cover the landing and a coat pixel the rail should hide. Swap the whole layer. If one order loses the boot and the other exposes the coat, separate or mask the near rail. Check the rear curb on the return. The [courier](https://github.com/dlcksghl159/realism-lab/tree/main/studies/landing-order/) needed both orders at 41 of 51 poses in one crossing.

## Why do the tiles shimmer?

- **Different widths.** Show a 16-column test strip and measure every output column. At 2.5× a regular nearest-neighbour resize has to distribute 40 display pixels across 16 columns. Use integer zoom with gutters, or change the visible world dimensions. Check browser scaling, display density, the final canvas location and the recorder.
- **A strip opens between tiles.** Project their common boundary once. Adjacent rectangles share that edge and own half-open intervals. Test a slow pan through negative coordinates and all four viewport corners. A tile behind the seam can be missing in the culling list.
- **A fringe takes the neighbour’s colour.** Put saturated opposites beside one another in the atlas. Inspect each mip by itself. Extrude edges for a clamped frame. Generate per-tile periodic mips for a repeating tile. Reserve separation at the coarsest mip you sample. Re-check the inner UV rectangle after adding padding. Blending toward transparent black can also make a dark edge. Verify the engine’s straight or premultiplied alpha convention.
- **A thin line blurs only while moving.** Inspect derivatives before and after repeating UVs. A jump at the wrap can drive a coarse mip choice. Where the API supports explicit gradients, use derivatives from the continuous coordinate with the correct atlas scale. Compare a texture array if the platform supports it.
- **A good tile looks wrong in the level.** Check inherited layer scroll, parallax origin, sorting pivot and collision offsets after export. Repeat with a flipped sprite and a light moving past it. Normal and specular maps have different jobs. Verify lighting on both sides.

### The right shape, the wrong tile

Track **which cell supplied the drawing** at the first reversal. Compare the map read, tileset, orientation, scheduled frame and final pixels for three neighbors at the same camera pose. In [a quay scene](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tile-swap/), the boot, ledge, three bolts and color totals all matched. A fish had moved one cell. A lookup error and a later exchange of artwork produced identical images. The map read separated them.

For repeated artwork, number the original inputs and run the same test with a matching numbered reference. A mark added after drawing only shows where you put it. Check an animated tile at matching times before reporting a swap.

## Keep two messages on one object

[Reduce this row to a quarter](../scripts/rowan.html#en/small). The fruit tells the player what is ready. The striped tag says which bush they chose. Toggle Keep both signs. The art has fewer pixels but every bush keeps its original hit target.

Compare otherwise identical frames with one state flipped. Move a foreground leaf, test every camera alignment through a pixel stride and repeat after outlines, lighting and scaling. Check the smallest surviving connected mark. Independently hide the state cue and measure which selection pixels it covered. If both compete, use separate space on the last grid or offer a larger view. In [this drawing](https://github.com/dlcksghl159/realism-lab/blob/main/studies/rowan/smaller.md) two small signs require twelve rows and the smallest view only has eight. Test ownership and meaning with a reader at play size.

## Which lamp should change?

After exporting an indexed sprite, make **one edit in the recipient’s file**. Light the leading lamp alone. Mark the exact pixels that changed against the intended region. Leave the glints, cutout, other lamp and a second vehicle on the screen. Repeat facing the other way, then repeat with the second lamp. Check the unedited background too.

In [Snowline](https://dlcksghl159.github.io/realism-lab/snowline/), both lamps start amber. Reusing one frame can move all 54 changed pixels to the other end while preserving every color count. A different palette mapping per direction recovers both controls. Renumbering a slot is fine if the intended edit still works. If the recipient just wants a preset of distinct visible colors, merging the ambers may be the entire job. [Try both briefs](https://github.com/dlcksghl159/realism-lab/tree/main/studies/palette-roles/).

## A palette that moves

When a checker crawls past a crisp HUD, watch a painted point through the turn and a fixed screen pixel. Measure **which palette entry switched**, the color jump and the average shade on a small patch. Try closer inks first. Then compare a fixed screen pattern, a surface pattern and one shifted by each frame's rounded projected displacement. Repeat farther away. Inspect the worst transition and the return after a seek. Give the HUD its own origin.

On the [32-color bend](https://github.com/dlcksghl159/realism-lab/tree/main/studies/palette-motion/) two ink choices switched equally often but the second cut the RMS code change from 30.24 to 10.95. For an authored half-tone checker one phase bit per frame can restore the pattern after a skip. For low-poly paint, check [texel shape](surface.md#when-only-one-wing-looks-blocky) before changing the sampler.

### Which layer owns the dots?

Decide which surface each two-ink pattern should follow. Stop the camera and move a bright inlay. Pan, then change the inlay speed by a single pixel. Compare dots at matching points on the moving object **and** the background. Also count the change in a fixed screen crop. Line up each detail by the same material point before judging either crop.

With a grid repeating every four pixels, a one-pixel pan to the left and five pixels of object travel to the right leave the object exactly one tile ahead on screen. A stationary grid can hold its paint. Move the grid with the camera and that paint now travels five pixels across the grid. Change the speed to four and the preference can reverse. [Step through The night loom](https://dlcksghl159.github.io/realism-lab/shuttle/).

Inspect several intervals and more than one tile origin. Try a turn, independent object rotation and a wider field of view. Rounding each plate’s center can still make its edge jump. Check local brightness separately from stability. The [loom and mill](https://github.com/dlcksghl159/realism-lab/tree/main/studies/shuttle/) measure dot changes. Whether people can follow the tip is a different question.

## Sources and reproduction

- [Moonflower Games](https://apples.moonflowergames.com/articles/pixel-art-smooth-camera-anti-aliasing/) explores the fractional viewport. [Saint11](https://saint11.art/blog/consistency/) discusses when interface elements belong on a second grid.
- [Tiled layers](https://docs.mapeditor.org/en/latest/manual/layers/) and [2D lighting in Godot](https://docs.godotengine.org/en/stable/tutorials/2d/2d_lights_and_shadows.html) give engine checks. Match the installed version.
- [0 FPS on wrapping and mipmaps](https://0fps.net/2013/07/09/texture-atlases-wrapping-and-mip-mapping/) and [Kyle Halladay on atlas padding](https://kylehalladay.com/blog/tutorial/2016/11/04/Texture-Atlassing-With-Mips.html) address two distinct failure modes.
- [Step through Rooftop Post](https://dlcksghl159.github.io/realism-lab/pixel/#study) or [read the measurements and counterexample](https://github.com/dlcksghl159/realism-lab/tree/main/studies/pixel). Use the [controls guide](controls.md) and [level tests](levels.md) for missed jumps.

## Separate an edge from its color

Draw a white pointer over white, then inspect coverage on its own. With ordinary source-over blending in the same working space, any darker rim needs an explanation. Follow transparent texels through filtering, mip generation, alpha representation and the blend factors. For premultiplied input, weight RGB by alpha **before** filtering and use source factor one and destination factor one minus source alpha. Exclude double multiplication. Check contrasting neighbors in the atlas too.

Repeat at several fractional-pixel positions, on the actual high-density display and on an oblique sign. A larger source can improve the front view while undersampling remains in the tilted direction. [Inspect raster and WebGL samples](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/icons/).

For a thin path, compare an open and a closed gap, including the fastest pan. Try widening only across the stroke while keeping the two facing ends fixed. Measure the **difference between states** after filtering and exposure. Thicker ends can erase that difference completely. [Test the gate](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/edges/).
