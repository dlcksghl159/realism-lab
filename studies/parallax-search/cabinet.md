# Can a bigger hit list let more taps through a lock?

A parcel is behind a locked band. A button in front can release the latch. Artwork on the glass lets a tap continue. In our perspective test, keeping two hits instead of one made **69.52%** of responses correct, up from **55.79%**. It also let the player take the parcel through the band more often.

The missing condition was **which two hits**. Sorting the saved list by distance cannot restore a discarded blocker.

![The action at each sample in a flat and a perspective cabinet. The highlighted address allows Take in 2D and hits the band in 3D. Two plots show exact answers and activations through the band by list size.](cabinet.svg)

At the marked point, four pixels above center, both views reach the same spot on the shelf. In 2D the pointer lies one unit above center at every layer. In perspective it passes the band at 0.75 units. The band extends to 0.8.

[Why we tried this](audit.md#look-at-the-disagreements) · [Geometry fixed before the run](cabinet-plan.md) · [All counts](cabinet.tsv) · [Code](cabinet.py)

## Check what the query promises

The [lead about decoration](https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html?note=p429#results) points to [Three.js Raycaster](https://threejs.org/docs/pages/Raycaster.html). Its intersection lists are ordered by distance. Its documentation also warns that a shared triangle edge can report two intersections at one point. One hit need not mean one object.

Looking up the distinction in Chinese revealed two more decisions. In [Cocos Creator 3.8’s 2D physics manual](https://docs.cocos.com/creator/3.8/manual/zh/physics-2d/physics-2d-system.html), the Box2D mode `All` can give several hits for one collider in unspecified order. `AllClosest` reduces them to the closest hit per collider. In the [3D manual](https://docs.cocos.com/creator/3.8/manual/zh/physics/physics-raycast.html), `raycastClosest` returns the nearest intersected collider. Which parts share an input role matters as much as the method name.

A separate [Unity 6000.0 contract for Physics.RaycastNonAlloc](https://docs.unity.com/en-us/engine/6000.0/script-reference/unityengine/physics/raycastnonalloc) leaves order unspecified. A full array can omit nearer hits. That condition suggested the following model. The measurements are from our own geometry. We did not run these engines or assume a particular traversal order.

## An exact failure at the center

Both center rays hit four pieces of decoration, the band and the shelf. They miss the release button. Suppose a query delivers a glint, a painted detail and the shelf, filling three slots. A scene without the band can return exactly the same three records. One answer must be Block and the other Take. No sort or tie breaker on those three records can distinguish the scenes.

For the locked scene, enumerate all delivery orders. Keep the first k records, sort them, skip decoration and act on the first decisive hit. The shelf must be present and the band absent for Take to win.

```text
Share of orders leaking = (k / 6) × ((6 − k) / 5)
```

The first factor includes the shelf. The second leaves the band out given that inclusion. At one slot, one sixth of orders leak. At three slots, six of twenty possible subsets leak. Meanwhile the share correctly returning Block rises from one sixth to one half. The other outcomes return Blank. More correct answers can coexist with more harmful errors.

## Repeat away from the center

Pair a 2D board with a perspective cabinet at three offsets. The same 1,683 addresses per view include 213 blocked taps on the board and 309 in perspective. Give every address equal weight and every order at that address equal weight. The last column averages over blocked addresses alone.

| View | Slots | Exact on all taps | Take through the band |
| --- | ---: | ---: | ---: |
| Board | 1 | 69.59% | 19.86% |
| Board | 2 | 87.83% | 29.53% |
| Board | 3 | 93.87% | 29.01% |
| Perspective | 1 | 55.79% | 17.39% |
| Perspective | 2 | 69.52% | 27.39% |
| Perspective | 3 | 82.47% | 30.00% |

With three slots **every blocked address** admitted at least one leaking order. These shares quantify the constructed order space. A real traversal might always choose a safe order, always leak at one location, or change after rebuilding the scene.

- **Require nearest first.** A guaranteed near-to-far prefix never leaked. Three slots still lost 74.62% of valid perspective actions because decorative parts filled the list.
- **Withhold every full result.** Four slots withheld 497 of 666 valid perspective actions. In 410 of those cases exactly four hits existed. With only a count and a full buffer, a caller may need a retry against the same state.
- **Reduce by owner.** Group the click-through glint and the band as one frame. Keeping the closest part per owner *before* role filtering lost the band at all 522 blocked addresses. Giving the band its own owner restored every answer. Grouping is safe here when each owner has one uniform role.
- **Keep the closest decisive hit.** On a complete stream, discard decorative parts and retain the highest-priority remaining record. This agreed with all 3,366 reference answers in every order checked. Only one record needs storage. Every relevant intersection must still be considered.

## Try it in a game

Give the decoration, the panel and the button separate input policies. First log the complete list with the owner, part, role, priority and depth. Then reverse delivery, split the panel off its owner and test saturation just below, at and above the capacity. Count a blocked action, an empty spot and an unavailable result separately. A blank may itself place a move.

In 2D, use the intended stacking rule. Check gesture dispatch separately. [Cocos node events](https://docs.cocos.com/creator/3.8/manual/zh/engine/event/event-node.html) require a passing touch start for a passing touch end. In a physics query that supports callbacks, [Box2D’s ray-cast rules](https://box2d.org/documentation/md_simulation.html) let a callback ignore a shape or shorten the remaining cast. Clip only after a decisive hit and account for equal-depth priorities.

Our sample has distinct depths and sharp rectangular regions. A frontmost decal can intentionally consume input. A tie needs a rule. Filtering, moving cameras and stale replies add separate problems covered by the [visible selection guide](../../skills/realism-lab/references/visible.md).

[Run the checks](README.md#replay) · [Original research decision](README.md)
