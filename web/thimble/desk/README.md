# Thimble’s workbench

A small Canvas 2D stage for the [Run](../../../studies/thimble/mooring/Run.png) and [Rest](../../../studies/thimble/mooring/Rest.png) strips. The [renderer](desk.mjs) takes decoded images and draws one pose at a time. It has no imports, timers or file requests. The caller owns movement, action changes, the clock, overlays and CSS sizing.

## Open the wide room

```js
import { createDesk } from './desk.mjs'

// Use the two decoded 1152 × 48 images, or two canvases of that size.
const desk = createDesk(canvas, { Run, Rest })
const wide = {
  width: 960, height: 540, zoom: 8/15,
  background: 'cells', snap: true
}
const pose = desk.draw({ ...wide, action: 'Rest', phase: 0 })
const first = desk.diamond(0)
const next = desk.diamond(1)
```

At this size, 160 × 90 source cells fill the frame. Each cell spans 6 × 6 drawing-buffer pixels. At a level desk, the right-facing mouse’s 48 × 48 drawing begins in column 56, row 21. The desk origin lands at (495.75, 375.75) in the output. A mouse at either −108 or +108 mm fits in this view. For a crisp integer enlargement keep the level view, use whole multiples of 160 × 90 at this zoom and avoid a second fractional resize in CSS.

For a closer look, `zoom: 1` shows 128 mm vertically. A 768 × 432 buffer gives nine pixels per source cell there. `desk.dispose()` releases the strip and frame buffers for that instance. The module shares its painted scenery between desks.

## Set the pose

| Draw options | Meaning |
| --- | --- |
| `width`, `height` | Positive integer buffer dimensions. Default to the current canvas size. |
| `action`, `phase` | `'Run'` or `'Rest'`. The default is Run at 0. For a signed cycle count, take `floor(24 * phase)` modulo 24. Phase `1` selects the opening again. |
| `x`, `y`, `z` | Mouse origin in mm along, above and across the support before tilt. All default to zero. Include the current carrier displacement in `x`. |
| `table`, `tilt` | Board travel in mm and degrees around world +Z. Positive tilt raises the right end. Both default to zero. |
| `facing` | +1 by default, −1 reflects the profile horizontally. Frame order and motion are independent. |
| `pan`, `panY`, `focus`, `zoom` | Side camera in world axes. Defaults are 0, 0, 47 and 1. |
| `snap`, `nudgeX`, `nudgeY` | Default false, 0, 0. Nudge the whole drawing in source cells, right and down on the untilted grid. With snap enabled, round its upper left with `floor(value + 0.5)` and then apply the slope. |
| `background`, `shadows` | Default `'native'` and true. Choose `'cells'` to match the actor’s grid. Use `shadows: false` to remove the silhouette and sole shading for a direct source-composite check. |

For idle playback at a 60 Hz simulation rate, advance `phase` by one full cycle per 96 ticks. Each drawing holds for four ticks. At its original speed Run advances one drawing per tick, 2.25 mm per drawing, 54 mm per cycle. This example keeps the camera on a mouse travelling left up a rising path. The carrier moves right.

```js
function climb(tick) {
  const facing = -1, tilt = -12
  const table = tick/4
  const travel = facing * 2.25 * tick
  const x = table + travel
  const a = tilt * Math.PI/180
  return desk.draw({
    ...wide, action: 'Run', phase: tick/24, facing,
    table, tilt, x, pan: x*Math.cos(a), panY: x*Math.sin(a)
  })
}
```

The camera follows the world body. For this run the near sole should stay at −9 mm relative to the desk during drawings 0–8. The far sole stays at −36 mm during 12–20. Subtract another 54 mm per completed cycle. An independent animation fault can move the visual origin away from that body. To replay a programmed case, pass the `draw` fields from [the fixtures](../../../studies/thimble/mooring/fixtures.mjs) last and measure `pose.origin` against the separately supplied `body` with [anchorGap](../../../skills/realism-lab/scripts/mooring.mjs). Supply the body and pose for the same instant.

## Read the anchors

- `draw` returns `action`, `frame`, `facing`, `pivot` and ten points. `origin` is the ground point between the boots. `joint`, `head` and `tip` mark the hips, head and nose. `near` and `far` mark the sole centers of the boots nearer to and farther from the camera. `nearToward` and `farToward` lie on the nose side of each sole. `nearBack` and `farBack` lie on the tail side.
- Each point has world `x,y,z` in mm, ideal buffer coordinates `u,v` from the top left and displayed `drawU,drawV` after placement. The nine animated points use the whole drawings from [keys.tsv](../../../studies/thimble/mooring/keys.tsv), quarters 0, 4, …, 92. The pose holds between drawings. The caller can still move the origin every tick. `desk.model.frameOf(phase)` returns the drawing index without rendering.
- Right-facing source art has its ground pivot at (26.625, 41.625) from the cell corner. A left-facing drawing uses (21.375, 41.625). Reflect the local X component of every landmark before adding the origin and rotating about +Z. The nearer boot remains in the positive Z lane under reflection. The far boot keeps its negative Z offset. A 3D half turn swaps those lanes. See [the turn check](../../../studies/thimble/bearing/).
- `pivot.sourceX,sourceY` give that source point. `pivot.left,top` locate the drawing on the untilted camera grid in cells. `pivot.cell` is pixels per cell. `pivot.u,v` give the placed ground point. Add `pivot.du,dv` to an ideal projection to follow the displayed sprite. The world landmarks remain independent of snapping.
- After a draw, `desk.project(X,Y,Z)` takes world coordinates. `desk.board(x,y,z)` first adds `table` to its board-local X, then applies the slope. `desk.diamond(n)` uses `board(54*n, -7.32, 68)`. Negative indices work. The scale is `height * zoom / 128` pixels per mm. The image center is at world `(pan - 7, panY + focus)`. Z remains available to measurements and has no effect on a side projection.

## Keep the boots legible

For gameplay I recommend `background: 'cells'` with shadows enabled. The room uses fixed 2 × 2 groups of art pixels, so thread and fabric details stay together during camera pans. The wall stays upright as the board tilts. For the wide illustration, `'native'` keeps two art pixels along each source-cell edge. Both use the same walnut, teal and brass palette. The cool panel behind the warm fur and the dark silhouette help separate the tail and boots from the tools.

On the level Run opening at five stops from −108 to +108 mm, the cells view gave mean linear sRGB luminance 0.311 in the head region and 0.148 immediately outside. With shadows those means were 0.310 and 0.088. The check samples rows 6–19, using alpha ≥192 for the head and clear cells sharing an edge with alpha ≥48 for the surround. These values describe one drawing and backdrop. They provide no visibility threshold.

The gold top seam marks support height zero. The ruler uses projected millimetres at either background resolution because one 54 mm interval spans **20¼ cells**. Whole-cell placement can shift a boot relative to a tick, and rotating a grid produces steps. Use `snap: false` to inspect continuous placement and `desk.diamond(n)` to place overlays. The scenery repeats horizontally every 576 mm. Its joint repeat with the ruler is 1,728 mm. Outside the painted vertical range the edge rows extend. The composition is designed for 16∶9, ±108 mm travel and slopes up to 12° either way.

## Check offline

Use the project’s Playwright installation and the corresponding browsers. Run from the repository root.

```sh
node web/thimble/desk/check.mjs chrome
node web/thimble/desk/check.mjs firefox
node web/thimble/desk/check.mjs webkit
```

The [check](check.mjs) keeps the images and comparisons in memory. It blocks network requests. It independently reconstructs projected poses and blends browser-decoded source cells over a blank-strip rendering. Both readbacks use the CPU hint because GPU unpremultiplication can differ by a byte. The exact comparison is within each browser.

It covers 12,025,944 output pixels, both facings and backgrounds, the 42 sampled inlay centers, signed slopes, five idle loops, a hidden depth offset, horizontal wrap and 360 whole-drawing stance contacts. It reproduces the [hip correction](../../../studies/thimble/mooring/method.md) appearing on Rest drawings 14–16 at a 7/32-cell nudge. Add `--time` for median and 95th-percentile draw-call times in ms over 80 warm samples at 960 × 540, first fixed and then following the body. Timing measures submission to the canvas. It cannot establish which frames reached a display.
