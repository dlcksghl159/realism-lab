# A joint looks fine at both ends

A glove should hold a lever and miss its guard. A visor should turn past the cheek plates while staying on its hinge. Ask two questions separately. Which parts must stay apart? Which attachment must survive?

## Check the actual movement

1. Pick a neutral pose and a contact pose. Identify the smallest relevant features, the source units and the final screen size. Decide whether the issue is a physics hit, a mesh crossing, a visible gap, or some combination.
2. Write a short table of pairs. Include the part on the other side, the frame that houses the joint and anything it carries. Include the remaining gap to the environment. Group a hinge pin separately from a panel that must clear the case. For two independently moving parts, vary their relative timing.
3. Record the engine's final pose after animation, constraints, interpolation, parent motion and any runtime correction. Sample between keys. Include maximum extension, overshoot, reversals, low frame rates, interruptions, held inputs, and a fast camera cut that can swap geometry levels. A nonmoving capture needs a positive control. Check that an off-axis marker moved as expected.
4. Screen broad bounds first. Use actual evaluated triangles just for plausible pairs, including smaller budgets that may fill gaps. For a required gap use a distance query with a margin in world units. A collision mesh can miss a visible part. A mesh crossing can also be an intentional weld.
5. Scrub the first failing interval and refine around it. Try pivot placement, trim, reach, or sequencing one at a time. Rotating a lid after it rises can cost time and headroom. Move the hand or release the grip with the new path. Retest the attachment and the closest alternative obstacle.
6. Check the exported result after reimport and inside the game. Keep the visual and gameplay clocks consistent. Verify the time the opening becomes traversable, the sound, and any change to cover or visibility.

For two [hands sharing a handle](animation.md#pass-a-handle-between-two-characters), include poses before and after the overlap. A feasible grip at each instant can require one hand to slide across the handle.

### When the wrist reaches and the cuff catches

Start with a marker near the actual grip. Subtract its **rotated offset** from the target to find the wrist. For two links of length `u` and `v`, let `d` be the shoulder-to-wrist distance. Check `|u−v| < d < u+v` before choosing a bend. The elbow lies on a circle centered `x = (u²−v²+d²)/(2d)` from the shoulder along the reach. Its radius is `sqrt(u²−x²)`. Pick a [stable direction](animation.md#when-the-elbow-flips) in that plane.

Hold the grip through the whole test. Try changing the bend first. Check the obstacle above the arm as well as the one below it. In [the sewing shot](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/seam/#what-the-toy-is-touching), lifting the sleeve to clear the work put it through the face. Changing the bench, shoulder rest and scarf made space for the original action. For a fixed work surface, try a footstool, a step or a different reach. Retest where the player stands and what the camera can see.

### Keep the wrist and turn the elbow

Use [`elbow.mjs`](../scripts/elbow.mjs) to find **candidate** bends. Approximate the arm with two capsules and the obstacles with balls. Pass `elbowArcs` one object with `shoulder`, `wrist` and a stable `guide` direction as XYZ triples, `upper` and `lower` lengths, `upperRadius`, `lowerRadius` and `balls` of `{center, radius}`. Stay in one right-handed space and one length unit. Tangency counts as clear. Supply a positive `margin` for a required gap.

With `state === 'clear'` try the middle of each returned `[lo, hi]` interval using `elbowPoint(result, (lo + hi) / 2)`. Radians run about shoulder → wrist from the projected guide. Treat ±π as one pose. For continuity try the previous bend inside the new intervals first. Check for a jump in the guide itself. For `blocked` inspect the fixed ends and the fit of the proxies before changing the grip. Check reach or the guide for other states.

Test the chosen bend against the actual surfaces through motion and transitions. A centerline without thickness can pass through a narrow gap. A generous bound can reject every useful angle. In [the repair](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/elbows/) three bends passed the surface checks in four poses. One snagged the scarf for **three drawings** elsewhere.

## Turn through an opening

Find one command that clips a post and another that almost does. Keep the center path and vary only the start of rotation. At each instant intersect the object's **current edges** with the opening plane. Measure only those intersections against the posts, then repeat across the wall thickness. Also track initial overlap. A wide silhouette can be outside the wall when it reaches maximum width.

Try [Glasshouse offline](../scripts/glass.html) in **Clearance**. At 37 and 38 ticks of lead the full paths disagree. An outer box rejects both. The sample grid through zero accepts both. Slide the observation grid half a step without changing the motion. For a disputed tick, draw what the engine actually swept. Inspect orientation, rounding, margins and both ends of the query's safe and unsafe interval.

Save which feature produced the minimum and draw it. Check a control on the other side of the opening and a turn that reaches its minimum **after** crossing the center. A correct scalar gap can still put the marker on the wrong post.

If the game scores on a line, draw the line and the actual trim at the same scale. Freeze the closest pose and check which corners are inside solid material. Then minimize over time for **each** rim and the interior. With uniform forward speed `v` and rotation driven by time since the command, a slice displaced by `d` along travel maps to the center slice by subtracting `d/v` from **both** times. Recheck the full path if speed or the rotation law changes. The [brass example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/threshold/metal/) clears the center by 0.040 mm while overlapping the front by 0.040 mm. Preserve the creator's choice of scoring rule.

A finite set of clear slices can miss contact. For a proof use a continuous test or bound how far any point can travel between observations. Preserve the real collision response in a separate run. [Derivation and working casts](https://github.com/dlcksghl159/realism-lab/tree/main/studies/threshold/).

## Sample surfaces in Blender

Use the optional `scripts/clearance.py` from a separate **background** Blender process. Tested in Blender 4.5.11. No Python package installation. Use trusted local assets. The following commands run from the skill folder. Choose your own names and clip range. The asset path loads the importer’s active animation, with 60 frames per second unless you set `--fps`. Confirm the action before drawing conclusions. A single-clip export is convenient.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/clearance.py -- --asset lid.glb --list
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/clearance.py -- --asset lid.glb --a Lid --b Case Handle --frames 0 60 --samples 241 --out sweep.json
```

For the current action in a saved Blender scene, use `blender -b --disable-autoexec model.blend --python-exit-code 1 --python scripts/clearance.py -- --list`, then supply the same selection flags without `--asset`. Work on a copy. Disabled scripts can change custom drivers. Check that the evaluated movement still matches.

For multiple groups pass `--pairs pairs.json` in place of `--a … --b …`. Use mesh object names from `--list`. Explicitly name the moving children. Empty nodes, unlisted descendants, instanced copies and shader displacement are outside the comparison.

```json
[
  {"label":"must clear","a":["Lid"],"b":["Case","Handle"]},
  {"label":"weld","a":["Pin"],"b":["Lid"]}
]
```

The output lists each tested object pair, other combinations within the selection, and meshes left out. The sample grid includes both ends. Each nonempty hit entry contains the two object names, number of overlapping face pairs and one example face index on each **evaluated** object. Indices may change across poses. Use a new report filename, or `--replace` when overwriting your own report. The optional `--rigid` cache assumes vertex positions cannot change in object space. Leave it off for deformation.

Blender's BVH tests surface overlap. A small object entirely inside a larger one can have zero surface overlap. A fitted pin may sit in a bore without any intersection. For containment use an appropriate solid query. For a mechanical fit measure pivot separation, radial gap and angle. For high speeds use swept collision in the engine. Dense sampling can still skip narrow events.

In the [clockwork study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/fit.md), a readable wide stance cleared the legs at both endpoints, but the lid passed through a knee in between. Changing the path exposed two more problem pairs.

For an exported walk, hand attachment or other constrained motion, [check between animation keys](keys.md) in the actual reader. A pair can remain connected but drift away from its support.

## Nested rigid parts

A planet in a ring, a visor on a ball joint or a turret inside an annular guard may have infinitely many possible orientations. **First check the center of rotation.** Every measured point must keep its distance to that center. Bake any initial scale into the common space. Transform skinning, root travel, moving pivots, shear, squash and displacement break this shortcut unless you bound their effects separately.

For two sets of triangles sharing a pivot, try a radial separation test. Supply flattened XYZ coordinates, a triangle index array, the pivot in the same coordinates and an error allowance in the same units. Use each part after import. A positive result gives a lower bound on the gap, even if the parts turn independently. Zero or negative is inconclusive. Subdivide the limiting faces or run a separate collision test. Check the excluded pairs around every intentional shaft or weld.

```js
import { radialBounds, radialGap } from './scripts/shells.mjs'

// Example data in metres. Use an allowance suited to the asset and precision.
const allowance = 0.0001
const pivot = [0, 0, 0]
// One triangle per part for the example. Supply all faces from each real mesh.
const ball = { xyz: [0.01,0,0, 0,0.01,0, 0,0,0.01], indices: [0,1,2] }
const guard = { xyz: [0.02,0,0, 0.02,0.01,0, 0.02,0,0.01], indices: [0,1,2] }
const inside = radialBounds(ball.xyz, ball.indices, pivot, allowance)
const outside = radialBounds(guard.xyz, guard.indices, pivot, allowance)
console.assert(Math.abs(radialGap(inside, outside) - 0.0098) < 1e-10)
```

A vertex-only test can miss a face cutting through the ball. The script bounds the **whole** face using its box and its projections onto a common direction. Optional last argument `(face, a, b, c) => boolean` skips a triangle by its face number or vertex indices. Inspect `omitted` and `kept`. A closed solid occupying the center may still contain an inner object without a surface crossing. Check that the empty space really is hollow.

When gears have **different** pivots, inspect phase and pitch first. For two external wheels with `a` and `b` teeth, derive both angles from a single clock. If the first advances by `t`, the second advances by `-t * a / b`. Check a tooth against a gap and keep an intentionally wrong phase as a control. Compare changing the mesh at fixed spacing against changing the spacing at fixed mesh. After compression the teeth may lose exact symmetry. A full indexed repeat takes `lcm(a, b)` tooth pitches. Score overlap **and** unattractive daylight, then check the surrounding mechanism. See the [clock sweep and a failed first bound](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/mesh.md).

## Stack props on a curved surface

A low point against a plane works for a mug on a flat desk. A coin in a saucer may touch the curved wall first. Keep the chosen orientation and lower the coin from above. Find where the **first** surface pair would meet, then translate the whole coin together.

Use `scripts/seat.py` with NumPy on a trusted local, rigid, uncompressed triangle GLB at rest. Identify the node indices in the active scene. Each selection includes descendants. Here node 5 is a dish and 8 is one garnish. The file stays unchanged.

```sh
python scripts/seat.py service.glb --support 5 --prop 8 --clearance 0.00002
```

Read the signed `distance` along normalized `--up` (default Y) and the world-space `translation` vector in model units. A negative value lowers the piece. The two witness points refer to the original surfaces. Apply the translation in world space once. Convert through the parent transform for a local offset. Include only the intended supports. An overhanging lid would catch an object lowered from above. A null contact means no projected pair was found.

For a custom importer call `seat(support, prop, up, clearance)` on two arrays of world-space triangle corners with shape `(faces, 3, 3)`. In Blender use `(0, 0, 1)` for up and evaluate the actual loop triangles. Triangulating a twisted quad along the other diagonal changes the result. For a stack, append the moved piece to the supports before adding the next. Keep a small axial allowance through export. Check the imported triangles again and inspect a low side view.

The algorithm checks projected edge crossings as well as vertices inside triangles. The first contact can be far from the center of mass. Check the support polygon or run a rigid-body settle before claiming a stable stack. Axial clearance differs from shortest distance on a slope. Thin tangencies, extreme scales, deformed meshes and changing orientations need separate tests. See the [tea service and independent comparison](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/placement.md).
