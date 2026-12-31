# A hidden surface covers the detail

Try this for a blank patch on a feathered wing, grass growing through a ground card, a double jacket or an opaque scalp showing through a hair groom. A backing can prevent holes, extend the silhouette or hide another surface. Decide which of those you want before fixing the draw order.

## Classify what would show through

1. Freeze the camera, pose, simulation tick, seed, view size, projection and sample locations. Leave clear space around the subject. Render it against a transparent field. Assign a separate positive integer ID to the suspect layer, the intended replacement and nearby body parts. Zero means empty. Keep the production skinning, wind, culling, depth and alpha discard rules. Inspect the [visible part IDs](visible.md) before counting.
2. Hide the suspect layer and repeat. Compare each previously visible sample to the replacement at the same location. A broad blank cheek replacing a hair card and a glint of an earring have different implications. Any change outside the visible layer calls for an explanation, such as a changed animation frame or unstable draw order.
3. Flood the empty area from the image bounds in the second draw. Pixels that touch that area are part of the exterior. An enclosed pocket may be a hole you need to close or useful space between the legs. Check whether a previously enclosed area now connects to the outside. Closed loops can open with a single missing sample.
4. Check a grazing side view, the most folded and extended poses and the view halfway through the movement. Repeat at another resolution or subpixel offset with the real low-detail mesh. Judge first at playing speed and then inspect stills. Check shadow, depth prepass, reflection, selection and export separately.

### One hole on the wrong side

For a cutout that identifies a token, draw a plain pair with left and right openings. Add the same grain and shrink both through the same offsets. Flood from outside. Mark each remaining pocket and ask whether it still overlaps the intended gap on the correct side. Repeat with the actual game background, outline and camera motion. Count opposite-side pockets separately from the total.

In [a test of engraved signs](https://github.com/dlcksghl159/realism-lab/tree/main/studies/outside/cut/), the intended hole joined the background while a groove on the far side closed. A count of one passed. Extra clearance sometimes restored the opening alongside new gaps. At eight pixels the plain pair matched exactly. Draw a small alternative before adjusting the filter again.

## Use the smallest repair that holds up

- If two surfaces occupy the same intended position, assign ownership of that area. Remove duplicate faces, change the overlap or anchor one surface to the same moving points. A high-resolution normal map cannot fix depth order.
- If the sheet is necessary only at the root, shorten it and rerun the comparison. Try one strip between moving anchors before adding another simulation. Check the silhouette at both endpoints and several in-between poses. Compare the cost with a version without the extra geometry.
- If an artistic depth offset helps, apply it only where intended. Reproject the adjusted view depth using the actual camera matrix and preserve the original projected footprint. Recheck each view and its near and far limits. A large offset can expose a torso through a sleeve, alter a shadow or pick an invisible target. It leaves collision geometry unchanged.
- For blended hair, smoke or glass, a single winning ID loses the contribution behind it. Measure transmittance and composited color as well. Check a dark and a bright background. Use sample-level labels when coverage comes from MSAA or stochastic transparency. Averaged ID colors create fictional parts.

## Run a tiny example

[Layer comparison](../scripts/layers.mjs) takes two flat integer grids and the grid width. Supply the ID that was removed. Keep both images in the same row order. In this example the sheet covers a little of the feather, one enclosed gap and a sliver at the edge.

```js
import { dropLayer } from './scripts/layers.mjs'

const ids = rows => Array.from(rows.join(''), Number)
const before = ids(['000000', '022200', '023330', '022200', '000000'])
const after  = ids(['000000', '022200', '020200', '022200', '000000'])
const view = dropLayer(before, after, 6, 3)
console.assert(view.visible === 3 && view.revealed.get(2) === 1)
console.assert(view.inner === 1 && view.outer === 1)
console.assert(view.elsewhere === 0 && !view.clipped)
```

`start` and `end` contain the number of enclosed pixels (`holes`), the number of pockets (`count`), the area of the largest and the classification of every pixel (`ext`). A zero marks a solid sample, 1 an exterior and 2 an enclosed gap. `opened` counts previously empty interior pixels newly connected to the outside. `clipped` flags an occupied border. Check padding and retake the shot if necessary.

```js
import { dropLayer } from './scripts/layers.mjs'

const a = Array.from('0000001110010100311000000', Number)
const b = a.map(id => id === 3 ? 0 : id)
console.assert(dropLayer(a, b, 5, 3).opened === 0)
console.assert(dropLayer(a, b, 5, 3, true).opened === 1)
```

The default flood uses four neighbors. Including diagonals reveals how sensitive a thin connection is to sampling. A different count should prompt an inspection. The helper allocates several bytes per pixel and is intended for captured frames.

## A result that changed the repair

In [Reedlight](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/shape.md), hiding an underwing sheet lost 9,442 occupied pixels over 174 open-wing views. A depth adjustment preserved all of them. Looking at the exterior then showed that 9,367 belonged to the outline, including two conspicuous triangular protrusions. Only 75 covered enclosed air. A new strip attached to feather shafts offered almost no extra coverage. We removed the sheet and checked contact and shadows separately. Use your own views to decide how much loss matters.

## When transparent layers reorder

Draw a frame twice, directly and after a later pose. Repeat with the same animation, matrices, camera jitter, background and history buffers. Record actual draw order. Change the first visible pose of the effect. Even with culling off, a renderer can use a cached bound to sort a moving cloud of instances. Recompute or explicitly invalidate a stale center. Render both sides of a sheet. A repeatable center can still put half the cloud on the wrong side.

Decide which layers should contribute. For a single shiny exterior over an opaque scene, keep the opaque color and depth, then draw only the depth of the moving surfaces and shade the nearest surviving fragments. Match skinning, displacement, per-instance transforms, alpha discard, depth conventions and sample coverage in the two passes. Keep that depth separate if later effects need to see through it. Check the mirror pass independently.

For smoke, hair or several surfaces of clear glass, hiding all deeper layers can destroy the intended effect. Compare sorted components or an order-independent approximation with a small sorted or peeled reference. Check color, coverage and cost over a contrasting moving background. [Reedlight's test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/film/order.md) distinguishes draw history from nearest-surface visibility and keeps both separate from appearance.

### A glow below the wrong pane

Orbit from one end of a long translucent span to the other. Put two lights above it and move a stone across each. Keep the stone in opaque depth. For a camera and lights above a flat sheet, try glass first and then lights, both testing opaque depth with transparent depth writes off. Compare each glow to a view without glass. Only the covered portion should disappear.

Lower a single light through the sheet. In [Firefly crossing](https://dlcksghl159.github.io/realism-lab/fireflies/) one disc has 26 samples above and 20 below. A single draw order must get at least 20 wrong. [Clip contributions](https://github.com/dlcksghl159/realism-lab/tree/main/studies/fireflies/) behind and in front of the glass at each sample. Test a camera that leaves the span and check both missing and excess light.

### An eye behind the fringe

Open [Night Shift offline](../scripts/blink.html) or [start with the shut eye](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/5/alarm/R/96/-/-/0/0). Switch from **Leak test** to **Duplicate**. The number of pixels that change when the pupil moves should fall from 18 to zero. The color gap at a hair edge may remain. Select **01** and try **Duplicate 2×** to remove the local tint. On **02** the same method leaves a gap of 24. Check both cases before accepting a fix.

Choose which surface may show through. Clip the iris to the eye opening, draw the lashes, then allow part of that finished eye through the specified lock of hair. Keep the hand opaque. When drawing another hair layer, limit it to the overlap. When using a group with premultiplied color, reduce color and coverage together.

Now change the pupil and glint **behind a closed lid**. Try the same action under a passing glove. An unchanged view is useful only if the open eye still changes. Check both turns at dialogue size and keep the parting on the same side. In [two portraits](https://github.com/dlcksghl159/realism-lab/tree/main/studies/blink/), grouping at native resolution passed the first turn and missed the other at 96 px. Composing the eye region at twice the width and height before reducing it worked in both. At 288 px the simpler duplicate hair layer passed at native size. Measure the cost on the target device.

## Fine detail slips over the surface

A tuft on a shoulder, a loose thread on a cuff or a fleck of paint on a moving panel needs a stable address. Pick a known triangle on the rest mesh and keep the same three vertex IDs and barycentric weights. Repeating a nearest-point search can switch to a different face, UV island or sleeve during a fold.

With [surface_points.py](../scripts/surface_points.py) and NumPy, pass point positions, vertex normals and heights in one coordinate system. The weights correspond to the corners in order. Give each corner a distinct ID at a seam when needed. The helper checks the arrays. Verify that the triple really is a face in the target mesh, including any replacement LOD.

```python
from surface_points import Binding, lift_limit

pin = Binding([[4, 11, 9]], [[0.22, 0.31, 0.47]], height=0.0003)
base = pin.interpolate(positions)
raised, direction = pin.sample(positions, normals)
```

- For a single point, or for a detail mesh with one row per vertex, `positions` and `normals` are shaped `(vertex, 3)` or `(pose, vertex, 3)`. Data from a rectangular patch with a fixed diagonal can use `grid(uv, columns, rows, height)` with cell counts. Check the diagonal. Never assume an arbitrary UV chart is a grid.
- If height is zero, interpolation is linear. Apply the same weights to the base and each additive morph direction when the vertices share the same rigid frame. If they have different bone weights, interpolate **after** skinning, or verify the error of any approximation. With a raised point, first normalize the vertex directions, interpolate them and normalize the result. The simple linear identity generally stops working there. Decide how to handle a vanishing direction.
- For a patch with triangle indices `faces`, try `limit = lift_limit(base, raised, faces, minimum=0.2)` across several poses. Each output limits one triangle's lift relative to its flat footprint. Use the smallest fraction over each connected piece to scale all its heights together. Otherwise two sides of an edge can separate. The limit checks the full linear ramp in height **at each pose supplied**. Movement between poses, changes to the base triangles and collisions with other patches need independent checks.
- Use close-ups, a held-out camera angle and a tiny rendering. Show one comparison where the detail is hidden. Try baking the color of overlapping pieces into a texture and measure size, light, shadow, silhouette and the actual transition on screen. A visible brightness jump can survive downsampling. Record the geometry and overdraw actually removed. A texture in unused space can still add download bytes and filtering artifacts.

In the [Reedlight study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/coverts.md), height changes judged on stored poses still allowed three reversals of the lifted faces between keys. An interval check and additional samples helped locate and bound the motion. The [original wing fit](carrier.md) has separate position and direction errors.

## When the third layer disappears

Try three dithered half-opacity sheets and a solid background. A passing sample wins over every surface behind it. Compare against ordinary source-over blending in depth order. On a fully overlapping flat patch the expected area shares are 1/2, 1/4, 1/8 and 1/8 from front to back.

Record the three binary masks at the **same samples before depth rejection**. Count all eight combinations. With the nearest mask first, `001` is the only way to see the third layer. For a minimal failure, alternate columns on the first sheet and rows on the second. Keep a rear pixel whenever exactly one of those masks passes. Every pair has 1/4 overlap. The rear never shows.

Pan by fractions of a pixel. Step through distance and tilt in 3D. Track coverage in the silhouette, a critical detail and a patch fixed to the art. A pattern fixed to the screen can improve the first measure and slide over the painting. Include multiple crop origins and inspect the final resolved picture after temporal filtering. For two models handing off the same solid surface, try complementary masks and require the backing to stay hidden.

In the [paper moth](https://github.com/dlcksghl159/realism-lab/tree/main/studies/print-screen/) a three-texel checker preserved the rear close up. Moving back until its squares spanned two display pixels erased it. [Count a captured stack](https://github.com/dlcksghl159/realism-lab/tree/main/studies/print-screen/method.md#check-a-capture) before tuning the pattern at a single scale.
