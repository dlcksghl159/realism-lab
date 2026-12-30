# Make the next action readable

Start with the unassisted view. Identify the first target, threat, path or decision the player needs. Clear the silhouette and use the level's geometry, light or animation to direct attention. Add interface help at a point of uncertainty. For exploration, test whether the player can find the place again with guidance removed. [Wayfinding in blockouts](https://book.leveldesignbook.com/process/blockout/wayfinding) and [navigation assistance in 3D games](https://cjohanson.net/downloads/publications/2017%20-%20The%20Effects%20of%20Navigation%20Assistance%20on%20Spatial%20Learning%20and%20Performance%20in%20a%203D%20Game.pdf) suggest distinct checks for immediate progress and spatial learning.

For action prompts, [tap once and compare with waiting](playtest.md#should-this-prompt-still-be-on-screen). A readable prompt may stay up long after its command can help.

If labels must stay still during an action, try [separate camera margins for the actor and the moving part](camera.md#leave-different-space-for-different-parts). Check the screen again after the controls change size.

## Check the shot under the controls

Ask what the player needs to see to act. A clear menu can still cover a landing, a hand releasing an object or the last frame of an attack. Freeze the actual presented frame. Project a few landmarks through that camera. Include their visible radius. In top-left screen coordinates, use the same units for the view, disks and control rectangles.

### Keep the action and its target in one view

On a scrolling surface, find a position where the player can see the evidence and operate the control **at once**. For a fixed usable height `H` and document ranges `[aᵢ,bᵢ]` that must stay visible, the top of the viewport must be at least `max(bᵢ) − H` and at most `min(aᵢ)`. Intersect that interval with the allowed scroll range. Include space for a focus outline, a finger and the on-screen keyboard where relevant. Recompute after sticky bars move or the viewport changes.

Try both orientations, larger type and at least one intermediate size. Start the action and check the next label under a resting thumb. Move the command next to the evidence if the interval is empty. Keep instructions and keyboard order intelligible when reflowing the controls. Check a real device before claiming the result feels good. [Glasshouse layout test](https://github.com/dlcksghl159/realism-lab/blob/main/tests/glass-layout.mjs) · [Resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

### Compare two layouts with local screenshots

Open [HUD Check](../scripts/hud.html) in a browser, including offline. The language selector keeps the current measurements. Compare A and B on the landing and then on the wing. The same bar occupies both frames in each layout. The example uses the game's CSS measurements, with a diagram of the control on a clean capture.

1. Load up to eight equal-size PNG, JPEG or WebP frames. Prefer screenshots taken with the UI layer off. A control already painted into an image will stay there. For your own captures the unit is one source pixel.
2. Put a circle over the necessary detail on each frame. Enter the actual bounds for the control. X and Y are the left and top of the rectangle or the center of the circle. Optional artwork fills that rectangle, including transparent padding. Include a safety margin and try a corner, an extended pose and a repeated approach.
3. Compare two positions. The suggestion tries to keep the current size clear of every circle and its margin by reserving squares around the circles. It writes the proposed position to B. Check diagonal alternatives by hand when the squares leave too little space. Review other controls and the new reach distance in play.
4. Use PNG for the current view or the A/B sheet for every loaded frame. JSON stores the geometry and results without the images or filenames. To resume, choose the JSON in the image picker with the same frames in the same order. The tool checks dimensions, units and count. It cannot detect reordered images.

[See a worked example and the report format](https://github.com/dlcksghl159/realism-lab/tree/main/studies/hud).

### Run a check in code

**Check the rectangle format first.** In `measureHud` the view and every control are `[left, top, right, bottom]`. HUD Check exports named fields `x, y, width, height`. The Python contrast tool `hud.py` takes `[x, y, width, height]` in image pixels. Convert sizes into edges once. For measured browser elements use `getBoundingClientRect()` and put all coordinates in the same viewport. For a canvas drawing buffer apply its scale and offset to both the controls and the targets.

```js
import { hudEdges, measureHud } from './scripts/landmarks.mjs'
const layout = { x: 40, y: 20, width: 120, height: 32 } // a HUD Check report's layouts[0]
const rect = hudEdges(layout) // [40, 20, 160, 52]
const badge = [{ id: 'badge', x: 140, y: 35, radius: 5 }]
const gap = measureHud([0, 0, 400, 300], badge, [{ id: 'bar', rect }], 2)
console.assert(gap.blocked.length === 1 && gap.closest.gap === -20)
```

Passing the sizes straight through as edges would report **15.22 px clear** in that example. Both arrays pass the edge checks. Keep a known overlap as a test. When a line moves, inspect the closest corner too.

```js
import { measureHud } from './scripts/landmarks.mjs'
const view = [0, 0, 400, 300]
const foot = [{ id: 'heel', x: 220, y: 206, radius: 9 }]
const bar = [{ id: 'time', rect: [90, 210, 310, 248] }]
const check = measureHud(view, foot, bar, 2)
console.log(check.closest) // { target: 'heel', overlay: 'time', gap: -5 }
console.log(check.clipped) // []
```

Move the left edge of the bar to 240. The nearest point is now a corner. Rerun the check and inspect the shortest gap in the actual frame. Keep a way to reach the time control with the same input. A positive gap leaves space, zero touches and a negative gap gives the shortest translation out of the individual rectangle. The optional last argument sets a warning distance including tangency. `blocked` includes every landmark and control pair at or inside that distance. `closest` is null if no pair exists. `clipped` lists disks extending beyond the viewport, independently of the warning distance.

- Use a unique ID per landmark and a rectangle per control or visible line of text. Reuse the same overlay ID for multiple lines. The function retains the nearest line per landmark. A wide paragraph rectangle can flag empty space between lines. The visible part of each box is clipped to the viewport. Zero-area boxes are ignored.
- Repeat at the most difficult poses with and without the temporary controls, after a language switch, with fallback fonts and at larger text sizes. A text box can touch a disk while all glyphs miss. Inspect the pixels and the motion around the flagged frame before moving anything.
- Count each affected frame once. Record the pose, margins, display size, active font and whether controls were visible. Keep occlusion inside the scene, off-screen targets and coverage by the interface separate. A clear center does not ensure a readable silhouette.

[See four matched frames and the measured gaps in Reedlight](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/field). For animated edges or exact strokes, inspect [a pair of masks](clarity.md#measure-a-gap-on-screen).

## Place one world marker

Reserve the whole moving marker, including its arrow. For a disputed frame, compare [the actual shapes](clarity.md#measure-a-gap-on-screen) against the parcel, the face or the interaction target. Keep a separate count of frames with no guide.

1. Project the interaction point through the final camera into the relevant player's viewport. Account for split screen, camera cuts, zoom, display scaling, letterboxing and safe insets. Decide how an occluded target should behave. Avoid revealing hidden opponents through walls.
2. Check depth and facing before dividing by the projection's W. For a target behind the eye, derive direction in a stable player or camera basis. Preserve the last reliable side near the rear axis. Test straight behind, nearly vertical, exactly at the eye and across the frustum edge.
3. Reserve screen bounds for controls, objectives, captions, interaction prompts, focus rings, the player, carried items and any critical reticle. Include transient notices. For a box crossing the near plane, clip its edges in 3D or conservatively reserve the region. Projecting only the front corners can understate it.
4. Measure the finished label after the active language, icon and binding load. Include the arrow over its rotation and an outline in the half extents. Place in one coordinate space. Reserve positions for higher priority labels first.
5. Aim the arrow again after moving the label. Check its final rotated bounds. If the move would imply a wrong direction, prefer a compact cue or briefly suppress it. Leave a stable objective accessible elsewhere. Reset history when the target or viewport changes.

```js
import { slot } from './scripts/marker.mjs'
const view = [10,10,390,790]
const player = [120,370,280,600]
const point = slot(view, [200,400], [40,24], [player])
console.assert(point[0] === 200 && point[1] === 346)
console.assert(slot(view, [200,400], [40,24], [view]) === null)
```

The optional solver returns an integer center or `null`. Rectangles use left, top, right, bottom from a top-left origin. Touching an obstacle edge is legal. Inflate the footprint for a gap. Add `previousCenter` and a nonnegative `resistance` as the last two arguments to trade squared distance from the ideal against squared movement. Smoothing the answer afterward can put the label back inside an obstacle. Limit motion inside the feasible region instead. Check cost before using this single-label search for crowds. See [view management](https://blainebell.org/bell05_bookchapter.pdf) and [temporal stability](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-bobak-cag-tsbl-paper.pdf).

Measure overlap, screen exits, hidden frames, longest gap, large returns after a gap and movement between consecutive visible frames of the same target. Include hidden frames in the denominator. The [depot jump](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) shows the arrow clipping the parcel one frame before the plate.

| Engine | First check |
| --- | --- |
| Godot | Test [Camera3D.is_position_behind and unproject_position](https://docs.godotengine.org/en/stable/classes/class_camera3d.html) in the correct viewport. Include the Control's canvas transform. |
| Unity | [WorldToScreenPoint](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Camera.WorldToScreenPoint.html) returns screen pixels with a lower-left origin and a depth. Convert once to the correct canvas space. |
| Unreal | Check player-relative projection and DPI in the owning local viewport. Test [UMG safe zones](https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-safe-zones-in-unreal-engine) with device presets. |
| Web | Convert clip coordinates through the canvas rectangle in CSS pixels for DOM layout. Use drawing-buffer pixels for a screenshot. Test browser zoom, device scale, font fallback and landscape rotation. |

### Stop a waypoint flipping near the camera

Orbit past a target beside the lens. Log its signed forward depth, the raw screen anchor, whether the cue is clipped and its final centre. If the anchor itself crosses the entire screen for one frame, check the sign of the perspective divide **before tuning smoothing**.

In [Godot 4.8](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/camera_3d.cpp#L431-L435), `is_position_behind` includes points in front of the eye but inside the near distance. Flipping an already divided position for every such point reverses the direction there. For a symmetric perspective projection keep undivided clip X and Y, flip Y for top-left coordinates and scale each by its own half viewport. Divide by positive W for a visible anchor. For the edge cue, scale that undivided direction uniformly to the first inset edge. Use a predictable fallback for a zero vector. Verify camera offsets, frustum shifts, stereo and orthographic modes separately.

Copy `bearing.gd` and `waypoint.gd` into `res://scripts/`. In Godot 4.8 use one history value per player and target. Supply the final HUD size and an `Array[Rect2]` of blockers, all in the same local units.

```gdscript
const Bearing = preload("res://scripts/bearing.gd")
const Waypoint = preload("res://scripts/waypoint.gd")
var last := Vector2.INF

func locate(cam: Camera3D, goal: Vector3, size_ui: Vector2, blocked: Array[Rect2]) -> Vector2:
    var cue := Bearing.project(cam, goal, size_ui)
    var edge := not Vector2(cue.z, cue.w).is_zero_approx()
    last = Waypoint.place(size_ui, Vector2(cue.x, cue.y), edge, blocked, last)
    return last
```

Draw only a finite centre. Use `cue.zw` as the outward direction on an edge. Test `Waypoint.clear_link` before drawing a connector. If the connector crosses a blocker, point from the centre toward the anchor instead. Clear history after hiding, resizing, switching targets or changing controls. Adapt the 42-unit half extent, 45-unit offset, edge inset and resistance to the actual art. Include shadows, tip and focus border. Check movement at different refresh rates. The example weights by update, so retune for a time-based response if needed.

The [Farwater sweep](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/guide.md) checked projection against a second calculation at 77,760 new orientations and layouts. All 306 direction errors disappeared. Some legal placements still moved abruptly around buttons.

## When a display reports a contact

A tiny projected gap can disappear at two different stages. Keep the actor positions, projected edges, final rectangles and displayed state on the same tick. Compare the original camera with a translated copy. For each, repeat with and without snapping. Look for the first stage where the edges coincide.

An [inspection overlay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/distant/) had identical whole-pixel readings for the first 43 samples near the origin and 40 km away. Removing rounding helped at the origin. In the far shot the gap was already gone in the [stored vectors](geometry.md#a-small-step-disappears-far-from-home). For a game state such as “connected”, drive the indicator from the actual connection. Give it a distinct shape or label even when the view cannot show the gap.

## Move the viewer

A row of icons and a stack with the same pixel gaps can put different angles between neighboring centers near an edge. For a HUD or a projected tag, mark the target, one neighbor and a plausible look point in the final capture. Measure the displayed image width and viewing distance in millimeters. From the skill directory run this [calculator](../scripts/rays.py) for a flat, square-pixel image and an eye opposite the center.

```sh
python scripts/rays.py --panel 1280 720 640 --distance 480 --target 1192 360 --neighbor 1236 360 --look 997.719 360
```

Coordinates are pixels from the top left. Change `--look` to `1192 175.436`. Center spacing stays at 1.934°. The angle between the two directions from the target, one toward the chosen point and one toward the neighbor, goes from 180° to 90°. The calculator reports the acute angle to that axis, so it changes from 0° to 90°. Both look points are assumptions. Hold the production layout fixed first. To isolate spacing, check that one substitute spacing works for the entire shot after snapping. [All 61 frames](https://github.com/dlcksghl159/realism-lab/tree/main/studies/outside-view/) could be matched separately in one approach. Their allowed ranges had no common angle.

In play, ask separately whether the mark lit and which way it pointed. Include empty trials and keep steering errors. Geometry can rule out a proposed comparison. It cannot tell you where someone looked or what they recognized.

## Fit the return trip

Hold the selection still. Save visible rectangles on the same source grid after approaching from left, right, above and below. For a label fixed in that grid, the region common to all four has left and top equal to the largest starting coordinates and right and bottom equal to the smallest ending coordinates. A nonpositive dimension rules out any positive-area placement. Otherwise include the marker, label, safe margin and any required gap in the fit test. A sufficient area alone can hide a width failure.

Repeat with the player’s magnification tool and with their selection pinned while moving the pointer elsewhere. In a [modeled 2D and 3D inventory](https://github.com/dlcksghl159/realism-lab/tree/main/studies/adaptation/) pinning reversed which view kept more labels. Check the [return trip on the display](access.md#reach-the-same-control-from-both-sides).

## Check the background under the letters

For an initial spot check, [open two captures offline](direction.md#compare-screenshots-offline). Use the mask procedure below when you need to know where a whole label fails.

Capture the darkest and brightest views, particles, camera motion and the enlarged interface. For flat, solid text over scenes, keep the plate and remove only the glyphs. Export a background image and an 8-bit grayscale coverage mask at the same size. Alternatively make two more renders with all text forced to solid black and white, shadows off. Freeze time, history, exposure, dithering, resolution and animations. Keep different inks in non-overlapping mask regions or isolate a pass per ink.

Save this as `labels.json` beside the images. Use your own rectangle in capture pixels from the top left, in the order X, Y, width, height. For paired renders replace `"mask":"ink.png"` with `"black":"black.png","white":"white.png"`.

```json
{
  "frames": [{
    "name": "west gate",
    "background": "scene.png",
    "mask": "ink.png",
    "labels": [
      {"name":"action", "rect":[30,20,112,34], "ink":"#FAF6E8", "target":4.5}
    ]
  }]
}
```

Run `python scripts/hud.py path/to/labels.json --scrim` with NumPy and Pillow. Use flattened 8-bit sRGB PNGs. The tool compares the intended ink with each background pixel under the mask. It reports minimum, first percentile, median, failing pixel count and worst point. Change `--cutoff` from 0.25 to 0.5 and 0.75 to check sensitivity. `--strict` exits with status 1 on any miss. An empty mask is an input error.

For a frozen HTML game, [`captureLabels`](../scripts/mattes.mjs) can prepare the captures from a trusted local Playwright page. Wait for the app, camera, fonts and images. Stop simulation, scroll, hover changes and CSS motion. Use a separate local directory for each run. Store only captures you have permission to keep. The helper captures the **whole viewport** and visible strings even when `scope` selects a small part of it.

```text
const { captureLabels } = await import('./scripts/mattes.mjs')
const { writeFile, mkdir } = await import('node:fs/promises')
const output = 'hud-samples'
await mkdir(output)
const { frame, files, issues } = await captureLabels(page, {
  name: 'first-purchase', scope: 'main', target: 4.5
})
for (const [name, bytes] of Object.entries(files))
  await writeFile(output + '/' + name, bytes)
await writeFile(output + '/labels.json', JSON.stringify({frames: [frame]}))
console.log(issues)
```

Run this in a Node test with an existing `page`. Use `python scripts/hud.py hud-samples/labels.json --scrim`. Choose a scope matching one element. The optional `omit` selector defaults to `.sr,svg,script,style,noscript,template`. The helper walks ordinary DOM text runs, uses their clipping rectangles at device scale and changes only text fill. Check reported exclusions such as grouped opacity. Inspect for obscured, rotated, clipped or overlapping labels and content drawn by pseudo-elements, canvas, SVG or shadow DOM. These need a separate mask. A rejected capture needs a stable page. Identical first and last frames cannot rule out all changes in between. [See a matched comparison and a second test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/lettering.md).

For opaque ink, `scrim` estimates the opacity of a black or white plate to put every sampled background on the same side of the target. A null estimate means that endpoint cannot meet the target. Round up, render again and test another view. Optional label `opacity` assumes sRGB-space blending. For linear blending, HDR, gradient type or outlined text, sample the actual compositor separately.

Use [text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [Xbox text display guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101) to set targets appropriate to the product. A high ratio cannot establish legibility, comfort or compliance. Check line length, exposure time, apparent size at viewing distance and the ability to act before a prompt vanishes.

## Check the glyphs at display size

A crisp panel with fuzzy hints points to a different test from low contrast. Trace logical units, final transform, glyph atlas, viewport resolution and any scaling after composition. Compare the same crop at native zoom. If the entire panel is soft, check render resolution first. Keep UI out of a downsampled 3D pass when possible.

1. Freeze text, weight, language, baseline, position, hinting and target size. Render an isolated white-on-black mask for the current and proposed glyph settings. Include a small key badge and a dense string. Use the actual output framebuffer and keep margin on every side.
2. Make a reference by rendering the same outline at four times the linear resolution. Keep the layout fixed. Export the matching larger rectangle. Use grayscale 8-bit PNGs with ink at 255 and background at 0. Use `--ink black` to invert, or `--ink alpha` for independent transparent coverage. A thresholded screenshot loses subpixel coverage.
3. Run `python scripts/ink.py reference.png current.png trial.png`. It compares summed absolute differences to total reference ink after exact area reduction. Zero is a match. A value above one is possible. Inspect ink ratio (near one preserves total coverage) and the fraction of ink in pixels with 10–90% coverage. A jagged edge can have very little partial ink. Do not optimize that statistic alone.
4. Inspect the worst crop, the smallest display, a larger backing scale, a different script and a changed font. A displaced baseline can dominate the error. Verify position before changing raster quality. Check glyph cache pressure and first-use stalls separately.

For [Godot custom drawing](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html), test `draw_string` oversampling under the actual draw transform. In a [small WebGL fixture](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/type.md), a fixed 2 improved 44 of 48 held-out crops. All three labels at 1600 × 900 with device scale 2 got worse. Recheck at the desired size before changing the setting. A raster comparison cannot tell whether a player can read an instruction in time.

## Test overlapping messages

Put a danger warning, caption, interaction prompt and control hints on screen together. Repeat during a tutorial, retry, replay and recovery from a mistake. Reserve space for the player, reticle, touch stick and any held item. Stack variable-height messages in one region. At the smallest sizes, move less urgent hints to help and keep a way to review them. Never clear a critical signal to improve a collision count.

Record which roles should be present in each fixture. Verify those roles before measuring conflicts. Compare final boxes with viewport and safe area, then one another. Use shapes for round controls. Check reading order, dwell time and what the moving world hides separately. Distinguish a pinned objective from an available action even when they refer to different objects. [Example fixtures and limits](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/navigation.md#when-the-owl-hears-you)

## Finish with a device-only route

Navigate from title to settings, enter a subpanel, cancel a change, resume, lose, retry and return to the title. Test keyboard, controller and touch separately, then switch during a prompt. Check default focus, visible focus after scroll, wrap policy, focus restoration, no command behind a modal and a reliable back path. Check long translated strings, right-to-left text, localized numbers, reduced motion, color-independent cues, muted audio and large text. [Godot focus](https://docs.godotengine.org/en/stable/tutorials/ui/gui_navigation.html) · [Xbox UI navigation](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/112) · [Rebinding](controls.md) · [Focus and return paths](menus.md)
