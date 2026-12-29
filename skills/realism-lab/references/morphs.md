# Compress a deforming prop without turning it inside out

Use this for a short, repeatable action with **the same vertices in the same order at every time**. A hose, a bellows or the surface of a stylized pour can fit this model. For a rigid lever, [fit its transform](keys.md). For skinning, [verify joint weights](skin.md). For a shattering mesh with changing connectivity, choose a representation that owns the topology changes.

## Start with a deformation budget

1. Capture the object in one local coordinate system, including the rest frame. Remove rigid travel into the parent track. For a turning part, [test a moving frame](carrier.md) before adding more targets. Verify vertex IDs, seams, winding, origin and units. A triangle reordering or a different seam split can look like a deformation.
2. Mark contacts, abrupt releases and silhouette changes. Capture both sides of each event. Keep **other** sample times for verification, including times between keys. Put a physical error budget on the lip, tip, hinge or contact line and a screen-space budget on the silhouette at the nearest allowed camera.
3. Try two reference fits. Keep regularly spaced poses, then spend the same number of poses by repeatedly adding the time with the worst visible error. Record position cost and animation cost separately. One extra weight key is usually much cheaper than one more full set of vertex deltas. Measure actual bytes and the cost of evaluating simultaneously active targets on the intended renderer.
4. If the motion spans a few recurring forms, try additive directions. A face blend, cloth crease or stream may use several at once. Independent weights between zero and one do **not** imply that their sum stays below one. Importers that normalize the weights as a set will change the animation.

## Try an additive fit

`scripts/morphs.mjs` takes finite XYZ rows, one row per sample. The example moves two points independently. The fit picks the largest remaining squared error across the entire object, removes the component explained by that direction, then repeats. It shifts and scales each coefficient range for storage in [0, 1]. The returned buffers use float32. Selection is greedy and can give most of the budget to an unimportant patch with many vertices. Compare against a simpler curve and check per-feature maxima.

```js
import { morphs, rebase } from './scripts/morphs.mjs'
const rows = [
  [0,0,0, 1,0,0],
  [0,1,0, 1,0,0],
  [0,0,0, 1,0,2],
  [0,1,0, 1,0,2]
]
const fit = morphs(rows, 2)
const open = rebase(fit, 3)
const position = (model, k, j) => model.targets.reduce(
  (v, delta, i) => v + delta[j] * model.weights[k][i],
  model.base[j]
)
console.assert(fit.targets.length === 2)
for (const model of [fit, open]) {
  for (const [t, row] of rows.entries()) {
    console.assert(row.every((v, j) => Math.abs(v - position(model,t,j)) < 1e-5))
  }
}
```

Interpolate the weights in the same clock as the object. For a linear track between adjacent samples the reconstructed position follows the line between their two fitted shapes. Evaluate that line against the true source at unseen times. An excellent fit at the training times gives no guarantee across a missed event.

## The bind shape matters even if it never plays

A position can arrive at the right place with the wrong lighting. Inspect the all-zero shape, the default weight vector and a fully active sample in each destination. Some tools derive shading from a base pose. A collapsed tube is a poor place to derive normals. Look for tiny areas, inverted triangles, seam splits and tangent orientation. The following change preserves the exact position algebra for a single target, apart from rounding.

```text
base + w × delta = (base + delta) + (1 − w) × (−delta)
```

`rebase(fit, k)` makes that substitution for each weight over one half at a representative open sample. It chooses a different corner of the fitted box. That corner may still be an implausible surface. Inspect it. Change the default weights, all clips, animation layers and runtime controls together. For a cubic curve also negate the corresponding weight tangents. Regenerate or consistently rebase other morphed attributes. The helper supplies only positions. Validate the actual normals, tangents, bounds, rest appearance and transitions in the target engine.

For a tube, compute the center of a noncollapsed ring from its vertices. For each normal, check the sign of its dot product against the outward radial direction. Exclude caps and intentional seams explicitly and inspect them separately. For cloth or nonradial shapes compare against oriented face normals and an independent reference. Test more than front faces. A two-sided material can hide bad winding from one view.

## An example with a counterexample

In the [Yuja House transfer](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/kit.md), eight position targets fit a 612-vertex stream. Uniform pose timing missed the body by 6.984 mm RMS. Fitted directions with denser weight tracks reached 0.148 mm on new times. In one Blender import 13,609 of 17,856 tested normals still pointed inward. After changing the base, none did. The maximum position change measured in that comparison was 0.000047 mm. This result is specific to the asset and reader. [Inspect the original glTF rules for morph targets and animations](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#morph-targets) and [test the destination](transfer.md).
