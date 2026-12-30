# Spending a geometry budget

Use this when a mesh must fit a smaller budget, an object pops at distance or a level of detail (LOD) switch changes a contact. Start with the player's regular route and one awkward turn. For a cutscene, include the cut and the first moving frames. For holes, blank patches and layers showing through each other, [identify the visible surfaces](layers.md).

## First isolate the limit

- Freeze the camera and record triangles **after import**, vertex count after seam splits, draw calls, GPU time by pass, CPU submission, memory and streaming stalls. Compare with the same route at lower resolution and with simpler materials. If geometry changes leave the bottleneck in shading, address shading first.
- Keep a scaled reference. Check the silhouette in the final framing, then hands on tools, soles on stairs, button travel, foliage coverage, thin fabric and cast shadows. Recheck collision, shadow meshes and picking proxies separately. Pin critical pieces to their source if a test cannot see them.
- For a quick screen-space estimate, a transverse shift of `d` metres at view depth `z` projects to roughly `d × H / (2 z tan(vertical_FOV / 2))` pixels at height `H`. Use the actual projection and eye for asymmetric, oblique or stereo views. A depth error along a camera ray has a different meaning. A foreground edge can also expose the whole background.
- Prefer the engine's LOD path. In [Godot](https://docs.godotengine.org/en/stable/tutorials/3d/mesh_lod.html) compare wireframe with mesh LOD off and on. Use [visibility ranges](https://docs.godotengine.org/en/stable/tutorials/3d/visibility_ranges.html) for a manually grouped replacement. In [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/class-LODGroup.html) inspect group bounds and the screen height fraction at the switch. In [Unreal](https://dev.epicgames.com/documentation/unreal-engine/nanite-technical-details) inspect actual triangles and overdraw under Nanite, plus any non-Nanite paths the product needs. In an offline asset pass, test [attribute-aware simplification](https://github.com/zeux/meshoptimizer#simplification) for UV, normal and color seams. Verify against the installed engine version.
- Walk through each switch in both directions. Stop exactly at the boundary and oscillate. Add hysteresis if tiers flap. A cross-fade can double draws, shimmer or expose flat normals. Repeat with jitter, shadows, reflections and the actual temporal filter. Profile during the transition.

## A small step disappears far from home

Translate the entire setup, including the camera. Keep the same **local** movement and gap in every shot. Check one step of motion, two close points, a true contact and a large separation. Count stalls, jumps and changed events separately.

Log the intended local coordinates, the stored endpoints, the camera origin, the projection and the edges after [screen layout](hud.md#when-a-display-reports-a-contact). Test two calculations. In the first, subtract a nearby reference in the original high-precision representation before packing positions. In the second, pack absolute positions first. Once two values become identical, subtracting the same origin cannot recover their difference.

In an [orthographic Godot trial](https://github.com/dlcksghl159/realism-lab/tree/main/studies/distant/) a moving marker repeated on 29 of 60 steps at 20 km without ever reporting a closed switch. At 40 km the two tips collapsed together on 29 of 61 samples. These distances depend on units, precision and the detail the shot must show. Repeat on the project’s coordinates and target build.

## A row of trees changes shape

Mark one crown. Cross the transition both ways at walking and travel speeds. Compare with the same poses at full detail. Subtract ordinary growth as you approach. Record the worst single width step, the sum of absolute steps along the row, the visible canopy mask and peak cost.

In [Copper Pass](https://dlcksghl159.github.io/realism-lab/crowns/), staggered switches helped the row and worsened one tree. Fitting the widths still left gaps high in the crown. Move vertices vertically at several heights and compare coverage again. [Repeat with a stall](https://github.com/dlcksghl159/realism-lab/tree/main/studies/crowns/). Check whether the engine uses distance along the view axis, distance from the eye or a projected size. A tree beside the track can finish its transition late.

## Trace an upload

Before removing detail, follow one asset from file to draw. Record the decoded vertex count **after** splitting seams, byte stride, offset, index width, normalized flags, dynamic updates and lifetime of the actual buffers. A shared source block can be uploaded more than once if its typed views have separate renderer identities. In a capture, pair the source range with the destination and distinguish allocation from later updates. Check deleted or replaced buffers. File compression, GPU store size and memory bandwidth are separate measurements.

Group attributes that are read or updated together. A position-only shadow pass, changing cloth normals and a static UV set may have different needs. On a skinned mesh the depth pass needs enough information to reproduce deformation. Preserve reserved index values, winding, joint IDs, normal signs and normalized weight precision when repacking. Inspect the graphics back end for alignment conversions. Check every retained attribute and index, then compare the same pixels on the same device. Record decode cost as well as warmed timing. See [vertex stream splitting](https://developer.android.com/games/optimize/vertex-data-management) and [one measured Three.js case](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/streams.md).

## A small mesh for a moving shadow

A helmet can keep its profile and lose all the trim that tells players which way the head turns. Separate the jobs before spending the budget.

1. Record a cost table for the main view, depth or shadow, reflection and any per-eye repeats. Keep collision, movement and other simulation state independent. Test the lower mesh on a character in motion and deformed at the elbow. Check each material, UV island, primary joint and the blend between joints. Pay special attention to tiny disconnected parts.
2. Lock critical contact surfaces. At minimum check the attachment transform, bind pose, vertex attributes and oriented triangles **after import**. Also render the visible weapon, hands and body into independent coverage masks. A different shoulder can cover a preserved weapon. Inspect coverage changes and local contrast over the whole attack, including where the original surface disappears.
3. If the silhouette holds but painted details collapse, test a lower mesh for the shadow only. When it uses an unchanged subset of the original vertices, a second index list may suffice. Regenerate it after any vertex reorder. Keep alpha cutouts, corrective shapes, wind, pose and transforms consistent. A back-facing light, grazing self-shadow, narrow contact and photo zoom can expose the shortcut.
4. Compare depth, colour and frame-to-frame change as separate measurements. Inspect a worst patch, even with a good average. Include a different camera and the last phase of the action in a fresh run. Measure real draw time, stalls and extra downloads before shipping the variant. If a switch causes a visible jump, preload at a transition or expose a fixed quality choice.

[Seven reductions of a moving guard](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/lod.md) include an example where preserving every sword triangle still changed its coverage. For a luma check on a moving patch use the [sequence script](temporal.md).

## Fit an image to a moving view

Before replacing geometry with a flat image, keep a zoom and a turn about the same eye as controls. Both can look exact at the wrong depth. Slide the eye sideways in both directions without turning. Track a feature the artist needs to stay put, the worst moving edge and **newly revealed paint** separately. An exact depth for every visible texel still cannot supply a hidden layer.

For parallel pinhole views, a point at positive forward depth `d` shifts by `f × |travel| / d` pixels. Use one length unit throughout and focal length `f` in output pixels. A single front-facing plane shifts every point by the same amount. Give each feature its own allowed drift. If their acceptable shifts have no common value, keep more geometry, split the layers or narrow the camera move. Recheck the join, shadows, alpha edges and missing patches on the target device.

```js
import { fitPlane } from './scripts/viewcard.mjs'
const marks = [
  { depth: 605.87, pixels: 0.5 }, // painted flower
  { depth: 602.12, pixels: 3 },   // near paper
  { depth: 711.15, pixels: 3 },   // far paper
]
const { interval, pair, factor } = fitPlane(960, 16, marks)
```

Here `interval` is null. Entries 0 and 2 conflict. Even the best depth uses about 1.07 times the allowance. A nonempty interval gives camera distances, bounded by positive depths. For one depth across an animation, pass the marks from all frames in one call. [Try a second bud or a lower eye](https://github.com/dlcksghl159/realism-lab/tree/main/studies/viewline). A pass covers these rays only. For a dolly, lens distortion or an off-axis turn, project the real camera matrices.

## A distant ridge or city skyline

Protect the edge against the sky and inspect the surfaces behind it independently. For a background seen from a bounded play area, cast a fan of rays from its centre. Try a few candidate radii around each existing vertex and favour high elevation angles. Keep neighbouring intervals ordered to avoid folds. Compare against an equal-triangle regular mesh and a dense reference. Hold back corners, a high jump and a lateral pan for the check. A taller sample can hide a valley, raise the average surface or break a crossing seen from a new angle.

Measure median and worst-view p95 outline error in the target camera, signed height bias and surface error between the rays. Protect gameplay terrain, cover and navigation separately. Check the imported mesh after quantization and engine LOD. In the [basin test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/ridge.md), sampling near crests kept the silhouette much closer but increased p95 slope height error by about 41%. Use a dedicated visual shell for that case.

## Choose one mesh per group

For a single scene variant or memory tier, offer several actual triangle counts per group. Skipping a part needs an explicit zero-cost option with its measured loss. The score must be **additive across groups** and lower is better. A shared material or batch cost needs separate modeling. The following tiny example uses arbitrary penalties to illustrate the file format.

```json
{
  "budget": 720,
  "groups": [
    {"name": "wheel", "tiers": [
      {"key": "low", "triangles": 100, "loss": 98},
      {"key": "high", "triangles": 460, "loss": 3}
    ]},
    {"name": "arm", "tiers": [
      {"key": "low", "triangles": 220, "loss": 60},
      {"key": "high", "triangles": 530, "loss": 5}
    ]}
  ]
}
```

Run `python scripts/allocate.py choices.json` here, or pipe JSON to `python scripts/allocate.py -`. It selects the high wheel and the low arm, spending 680. The script returns JSON and never edits a model.

- Default mode buys upgrades by marginal loss saved per triangle along each group's lower convex hull. A fractional lower bound allows blending tiers. The additive gap bounds potential improvement in this **input table**. Even with slack left, an unaffordable upgrade may hide a useful intermediate tier.
- Add `--exact` to search the discrete choices, including useful intermediate tiers off the hull. It stops with an error above one million candidate transitions by default. Increase `--max-steps` only if memory permits. The optimal flag applies to the parsed cost table. A positive gap can remain between an optimal integer solution and its fractional lower bound.
- Look at the selected parts, then assemble and remeasure. Changing the foreground can reveal errors in another object. A lower total predicted loss can make the assembled scene worse. Sample several new cameras and reserve a separate stress route. For a single bad zone, try one swap in place and check what the forgone triangles would have bought elsewhere.

## Measure from captures

Use `scripts/visibility.py` with NumPy when you can render ID and metric depth passes. A direct comparison needs the source and one candidate. A tier table needs the source plus several **whole-scene** alternatives with stable group IDs. Keep every candidate on the same animation sample, camera, transform, crop, projection, visibility rules, culling and sample positions. Avoid antialiasing, temporal blending, display transforms and filtered IDs. For a scene where transparent layers matter, run an additional test that sees them.

Give each pass a distinct stem, for example `full.npz` with `full.json` and `low.npz` with `low.json`. Each JSON sidecar has matching controls. Record a list of camera records with complete view and projection information for your pipeline. The labels `mode` and `label` may vary. List group names in ID order.

```json
{
  "scene": "test stand at rest",
  "engine": "offline v1",
  "camera": [{"eye":[0,1,3],"target":[0,1,0],"up":[0,1,0],"verticalFov":50}],
  "width": 640,
  "height": 360,
  "depth": "ray_m",
  "groups": ["wheel","arm"]
}
```

Export each file with `np.savez("full.npz", id=ids, depth=distances, triangles=counts)`. The only arrays are below.

| Array | Layout | Meaning |
| --- | --- | --- |
| `id` | Integer [views, height, width] | 0 for background, 1 through N for stable object/material groups |
| `depth` | Float [views, height, width] | Positive metres to hits along the normalized ray (`ray_m`) or forward axis (`axial_m`). Convert the hardware depth buffer first. Use one convention throughout. |
| `triangles` | Integer [N] | Actual counts in each variant, with no entry for the background |

```sh
python scripts/visibility.py full.npz low.npz --mm 0.5
python scripts/visibility.py full.npz low.npz mid.npz --mm 0.5 --budget 720 --table-out plan.json
python scripts/allocate.py plan.json
```

The first command reports changed IDs and depth misses per view. A foreground-to-foreground switch counts once. A matching hit counts if the absolute change exceeds the tolerance. Background depths are ignored. Choose the tolerance in metres or millimetres before evaluating candidates, then pass **millimetres** to the script.

To price a tier, a group loses one unit for a switch away or a depth miss, and half a unit for a switch into it. Background has no cost. A switch can therefore have a different weight in the table and in a count of changed pixels. Tiers use the corresponding file stem. Use repeated `--lock "group name"` options to require source geometry. Use a fresh path for each `--table-out`. Metadata equality cannot catch a dishonest export. Compare a few picked IDs against known surfaces in the engine.

### Practice kit

The optional [example archive](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/visibility-example.zip) contains three camera grids at 192 × 108 with four versions of a café. If you already have the kit, put the extracted `example` folder in your working directory and set the paths to the installed scripts.

```sh
python scripts/visibility.py example/source.npz example/tier-2.npz example/tier-5.npz example/tier-8.npz --lock "Crystal / Clear glass" --budget 365261 --table-out cafe.json
python scripts/allocate.py cafe.json
```

Expect 365,259 triangles and a predicted loss of 81.5. These coarse practice grids differ from the [full study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/geometry.md). To learn from the comparison without a renderer, try removing one tier, locking the cloth, or changing the tolerance. Then explain **which part** gained triangles and how you would check it in play.
