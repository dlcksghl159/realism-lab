# Which object gets the tap?

Start with a decision the player can see. Pick one map pin, equip an item or select a unit on a tilted board. Ask what should happen on the gap between two items **before** increasing the hit area. In a tactics game the gap might mean move. In a shop it might mean close. On a preview screen, it might do nothing.

## Fix the layout before adding help

| Watch for | Try first | Keep an eye on |
| --- | --- | --- |
| A thumb hides the item | Lift a preview above the contact and mark the original position. Test near the top edge. | A detached cursor can be harder to steer. Offer a direct route. |
| A small target is hard to land on | Enlarge the visible surface. Change the spacing, tilt or zoom at the same screen size. | A row may wrap. Check navigation, duration and a second crowded scene. |
| Two targets merge at play distance | Separate the silhouettes or open a named list of the nearby options. | Do not auto-commit to the first entry. Preserve focus when closing. |
| A tap on the locked slot activates its neighbour | Keep the disabled face in the hit test. Give it no game command. | Drawing a lock on a click-through panel can still leak input. |
| A selection changes after sorting | Trace item identity, container revision and viewport from press to release. | An array index can now represent a different purchase. |

Try the actual grip, reach and resolution. Measure what is visible around the thumb. Record accurate hits, wrong items, blanks and recoveries separately. Try a pad or keyboard with the same actions through the [focus graph](menus.md#check-the-graph). A drag can have a “choose item, choose destination” alternative. For a costly action use a preview, explicit commitment and recovery.

## Work in one coordinate system

1. Log the viewport, the visible content rectangle, the input source and the displayed pose. Exclude letterbox bars. In split screen, choose the view under the pointer before converting. Invert the layout transform, scroll and scale once. A rotated or warped surface needs its inverse mapping.
2. Project **visible parts** into that same space. Test a clipped icon, a cutout, an opening in the geometry and an item behind the HUD. A broad bounding box just finds candidates. For occlusion and moving cameras use [visible IDs](visible.md).
3. Resolve the first direct hit in draw order. Keep blockers. Resolve separate pieces with the same stable ID as one candidate. Only look into nearby gaps when the action allows help. Require a finite reach. If the nearest boundary fails to beat a second candidate by a useful margin, leave the action undecided. Check the second even when it falls just outside reach.
4. Never turn an ambiguous or blocked result into a move on the ground. Return the reason to the caller. An explicit “clear selection” control can make this distinction easier to learn.

### Probe a gap

The example uses display units and simple shapes. [selection.mjs](../scripts/selection.mjs) takes a front-to-back list. A disk uses centre and radius. A rounded box uses left, top, right, bottom and optional radius. A polygon is one simple contour with an implicit closing edge. Do not repeat the first vertex. Clip hidden regions first. Rebuild on a change of projection or layout. This is a linear scan for small lists.

```js
import { makePicker, resolvePick } from './scripts/selection.mjs'
const at = makePicker([
  { id: null, box: [0, 0, 8, 50, 2] },
  { id: 0, disk: [20, 20, 8] },
  { id: 0, disk: [21, 40, 5] },
  { id: 'B', polygon: [[38, 12], [53, 15], [50, 35], [38, 30]] }
])
const sample = at(32, 20)
console.assert(sample.distance === 4 && sample.next === 6)
console.assert(resolvePick(sample, 5, 1) === 0)
console.assert(resolvePick(sample, 5, 2) === null)
console.assert(resolvePick(at(5, 20), 64) === null)
console.assert(resolvePick(at(39, 20)) === 'B')
```

Here `0` is a valid action. A null ID with distance zero is a direct blocker. Null distance means the list was empty. A nonzero distance means the point is in a gap. If `resolvePick` returns null, look at the sample before deciding what the background may do. For example, leave a close contest uncommitted and reserve distant blank space for ground movement. This helper only resolves direct or nearest-boundary policy. It does not consume an engine event.

### A floating stick misses blank space

Mark the intended region, any holes for buttons and the visible drawing separately. Start at the drawing, a blank corner, an overlay and the neighboring action. A floating base should land on the initial contact and start neutral. In [one layout](https://github.com/dlcksghl159/realism-lab/tree/main/studies/touch-start/), expanding the first listener caught every intended start and stole all 16 sampled action taps.

Repeat equal left and right camera drags near each edge and at the center. Record raw displacement, capture owner, signed value before mapping and turn **during** the drag. Check the inversion setting. If the missing direction swaps edges, inspect repeated hit tests. If the same sign disappears across the middle, inspect the mapping. Try both faults together. Hold movement while the other finger taps twice, then reverse immediately with the original contact.

### Own a press until it ends

For taps that can safely wait, show focus on press and commit once on release. Change the revision when an item, binding, view or game state changes the proposed action. Do not advance it for every harmless animation frame. Use a distinct monotonically increasing revision if an item can disappear and return to the same slot. The release must still resolve to the same available action.

```js
import { Tap } from './scripts/selection.mjs'
const tap = new Tap(6)
console.assert(tap.begin(12, 'arm', 45, 80, 40))
console.assert(!tap.begin(7, 'sell', 45, 81, 40))
console.assert(tap.finish(12, 'arm', 46, 80, 40) === null)
tap.begin(12, 'arm', 46, 80, 40)
tap.move(12, 130, 40)
console.assert(tap.finish(12, 'arm', 46, 80, 40) === null)
tap.begin(12, 'arm', 46, 80, 40)
console.assert(tap.finish(12, 'arm', 46, 83, 42) === 'arm')
console.assert(tap.finish(12, 'arm', 46, 83, 42) === null)
```

This recognizer owns one pointer. Feed all delivered motion samples, including coalesced points if available. A trip beyond the travel limit disarms the press. The owner stays reserved until release or cancellation. Call `cancel(pointer)` on capture loss or cancellation and `cancel()` on blur, mode change or suspension. For a timed jump or shot use the intended [action edge](controls.md#carry-a-short-press-to-a-fixed-tick) instead. Separate simultaneous movement, camera and attack ownership on multi-touch devices.

| Adapter | Probe |
| --- | --- |
| Web | Set [touch action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action) on the interaction surface. Capture on the final element after reparenting. Handle [cancellation](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event), loss of capture, and release outside. Avoid committing on both pointer release and click. Keep native activation for ordinary buttons. |
| Godot | Inspect the [local drop coordinates](https://docs.godotengine.org/en/4.6/classes/class_control.html) after scrolling. Ask eligibility without changing the item. Check [drag success](https://docs.godotengine.org/en/stable/classes/class_viewport.html) before removing an original. |
| Unity | Check [pointer, device and touch identity](https://docs.unity3d.com/ja/Packages/com.unity.inputsystem%401.4/api/UnityEngine.InputSystem.UI.ExtendedPointerEventData.html) on the package version in the project. Repeat with a second finger when a menu opens. |
| Unreal | Exercise [OnDrop](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/UMG/UUserWidget/OnDrop?lang=en-US) and [cancellation](https://dev.epicgames.com/documentation/unreal-engine/BlueprintAPI/Widget/DragAndDrop/CancelDragDrop) on different paths. Confirm that only a validated destination changes the model. |

### Keep the point that was grabbed

Open [Spool offline](../scripts/spool.html) and **Try a quarter turn**. In [this 3D example](https://dlcksghl159.github.io/realism-lab/spool/#en/3d/center/turn), switching from Center to Grip brings the gold dot back under the crosshair. Raise the lift to 20 mm to see the table stop. In the [overhead view](https://dlcksghl159.github.io/realism-lab/spool/#en/2d/grip/turn) turn off both shadows and change only the height. If the picture cannot show a lift, check the actual state before changing the light.

Pick up a small off-center detail. Keep the finger still. Lift and turn the item. The item's center may need to move. If you constrain only the center, the paper under the finger can slip. Repeating the hit test each frame can pick a different face. Keep the original local point until the gesture ends.

```js
import { localGrip, pin } from './scripts/pin.mjs'

// On press, use the world hit and the exact pose on screen.
const grip = localGrip(hit, pose)
// On each move, resize or final release, after updating the viewport.
const next = pin(project, grip, { u, v }, { h: 12, yaw: Math.PI / 2 })
```

The helper fits an upright prop to one perspective or parallel view. World Y points up. Use millimetres, yaw in radians from +X toward −Z and a base pose `{x,z,h,yaw}`. For other units, pass `{maxX,maxZ,maxH}` as the fifth argument. The defaults let the center move ±57 in X, ±26 in Z and 0 to 20 in height. `project(x,y,z)` returns continuous `{u,v}` or `null`. Map the pointer to the same pixels. Use one camera through the solve and draw. Perspective corners must lie in front of the camera. Use the geometry that actually turns.

- On success draw `next.x, next.z, next.h, next.yaw`. Compare `next.u, next.v` to the requested pixel and show the real landing area if `next.limited`. The returned `error` is the final pixel gap after independently clamping the two center coordinates. This is a physical stop. Other designs can minimize the gap along the projected boundary.
- On `null` keep the last valid pose or cancel. Try an unreachable location, a lens change and contact hidden by another surface. A precise projection can point to a spot the player cannot see.
- Evaluate the target with the actual footprint at release. Keep the intended input and the displayed footprint separately if the drawing trails the pointer. Check one valid placement at the edge and a second press immediately afterward.

In a [3D spool test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/pin/), a perfect projection still let a new pick return a point over 1 mm away in 237 of 1,040 samples. The same projected point can lie on both sides of the object.

### Does easing move the drop?

Carry the point beyond the rim. Reverse once and release exactly on the edge. Repeat just outside it. Compare the last held mark, the proposed foot, the commit and the next grab. If the grip should follow the hand, try lag on a loose ornament. For an intentionally heavy tool show which end governs contact.

Feed `followLine(value, previous, current, seconds, halfLife)` from [follow.mjs](../scripts/follow.mjs) one **linear** segment at a time in the same coordinates. Start at the pickup and split at each recorded turn. Replay at two rates first keeping all turns, then dropping those between updates. [One reversal](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/lag/) made a 5 ms half-life miss a valid edge and a 10 ms half-life accept an invalid one. A correct exponential cannot infer a missing turn.

### Could the player take it back?

Drag onto the stand and hold still. Branch from the same moment. On one pass release. On another pull away and cancel. The pictures before the branch must agree. Now compare the last **held** picture with an actual placement, under a fingertip and uncovered. If it already looks finished, try reserving some lift or keeping a visible handle until release.

Test the proposed seated position first. Drive any descent from that result, then solve the grip at the new height. Let the drop rule see the original proposal. Watch the biggest step over the whole approach, including the first tick in range. A height tied to distance can move the jump to arrival. A clock can keep moving after the hand stops. Try an edge that the game first sees on release.

In [four landings](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/settle/), keeping the last 3 mm for release worked with either rule in the two cameras. The fast edge tied all four. Full descent matched the picture of a completed move in 12 of 36 held frames. Ask about support, permission to move and preference separately.

### Try one more tap

After a rejected drag, tap the empty destination. Does the item jump? Put it back again, then try two deliberate taps with a little motion. A control that always clears the selection can fail the second test.

Use [`Pickup`](../scripts/pickup.mjs) for one selected or dragged item. Name the object in `item` and the visible tap target in `site`. A drag can test the fit of the whole footprint separately in `drop`. Omit a target or use `null` when it cannot receive the item.

~~~js
import { Pickup } from './scripts/pickup.mjs'
const hand = new Pickup({ method: 'both', travel: 6 })
const first = { pointer: 7, revision: 14, x: 80, y: 40, item: 'spool' }
const seat = { pointer: 7, revision: 14, x: 170, y: 40, site: 'east' }
hand.begin(first)
hand.move(7, 126, 40)
console.assert(hand.finish({ ...first, x: 82 }).action === 'cancel')
console.assert(!hand.begin(seat))

hand.begin(first)
console.assert(hand.finish({ ...first, x: 82 }).action === 'select')
hand.begin(seat)
console.assert(hand.finish(seat).method === 'tap')
~~~

- Capture on a successful `begin`. Feed all samples. On a fast release `finish` can start **and end** a drag, so pass the final `drop` even if no move arrived. A `drop` result is a proposal. Recheck the target and revision before applying it once.
- Show `selected` and `dragging` separately. Check IDs against `null`. Ignore release of a different pointer. Call `cancel(id)` on lost capture, `cancel()` to clear the whole interaction on escape, suspension or a new layout. Increase the revision when the action changes.
- Try `method: 'tap'` and `method: 'drag'` separately. The same motion can mean [a click or an abandoned drag](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/grip/). For labeled paths, `travelWindow([{ method, points: [[x0, y0], [x1, y1]] }])` returns the widest tap, shortest drag and a possible threshold. Include all the points. A null sample means these movements need another way to separate them.

### Is the smallest move in the test?

**[Try the pin offline](../scripts/travel.html)** or [open it online](https://dlcksghl159.github.io/realism-lab/travel/). In Return, switch between the farthest point and release only. Watch the pin and the color. Set the limit to 9, then try the Nudge that first moves on release. Keep your own action small and try it with a finger near a screen edge. A press cue, the first travel beyond the limit and the first frame that actually moves can have three different times.

Before choosing a drag limit, try the shortest deliberate adjustment, a return to the start and a small slip on a tap. Repeat on each device. Give a prompt press response, then measure **the first visible change** and the first point beyond the limit, including whether that point arrives only on release. Count wrong actions separately from waiting. If the two intended actions can follow the same path, give them separate handles or modes.

In [82,194 published attempts](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/paths/), almost every drag ended more than 128 recorded units from its start. Waiting for 48 units looked good on the touch task. A nine-unit adjustment can never start at that setting. Six hypothetical short returns changed the best limit in each group. Check your own coordinates, sampling and task mix.

A loop can end on its starting point. Hold, go out and come back, then repeat with a lost contact. Write the expected outcome for each action in advance. Keep the pressed ID, whether the path ever crossed the limit, the current hover and the reason for release separate. A winding mechanic may also need the ordered path around a peg. In a [swipe typing archive](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/returns/), 25 of 38 paths prompted to return crossed half a key pitch and finished inside the ring. The release alone hid the trip. That record cannot decide whether a player meant to commit or cancel.

## Choose with the cost of a mistake

[Try the four rules](https://dlcksghl159.github.io/realism-lab/pick/) on one point. Then reverse the candidate order. If the answer changes when independent objects swap list positions, check direct priority and tie handling.

In a [controlled comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/choice) on nine new layouts, checking centres within reach answered 24,683 of 29,808 target requests correctly. It also took 15,809 of 16,214 deliberate blank requests. Requiring a clear lead at the boundary answered 21,971 correctly and took 9,881 blanks. On the densest map, direct only beat both assists under one of our cost assumptions. These are synthetic challenges with a fixed distribution of offsets. Do not import the numbers as target sizes or player rates.

## Does the target match the decision?

When a whole row performs one action, test the row first. A [train puzzle](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/controls.md) lets a player take only the first wagon or pair. In 1,150,954 synthetic requests the large track captured 1,068,907 correct actions and 15,933 different actions. A clear lead on the small proxies gave 979,025 correct and 5,577 different. If pressing on empty rail should clear an action, the row now steals the whole gap. Check the player's expectation before changing what the empty area does.

Test the cost assumption on a fresh layout. In a second run on 288 other legal moves, widening the gap cut unintended actions but lost enough good presses to fail the four-miss cost rule. At sixteen misses per wrong action, the same change won. A short, reversible turn and a permanent purchase deserve different evidence. Keep a visible way to cancel and let the player check the result.

For the real project, repeat the task at the actual scale with the same content, change one thing and keep examples where the candidate loses. Measure time to the intended outcome, retries, unintended actions, canceled drops and recovery time. Include a fresh scene and a new player. See [Shift](https://projects.csail.mit.edu/hci-reading/papers/chi2007-vogel.pdf#page=2), [Bubble Cursor](https://www.dgp.toronto.edu/papers/tgrossman_CHI2005.pdf#page=2), [alternatives to drag](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements) and [Xbox guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107) for distinct ways of approaching the problem.

## When a hit list fills up

A button behind glass is visible. Decoration lets a tap continue. A metal band must stop it. Keep the screen address fixed as you add more decoration and change only the order of query results. Put a genuine button closer than the band as a positive control.

1. Give each candidate an interaction role and a stable owner. Check whether the engine guarantees the nearest hit, all hits, distance order or just whatever fit in a buffer. More than one triangle or collider may represent the same object.
2. Keep the full set from an independent reference for this small scene. Save the subset the action really saw **before** sorting. A full unordered buffer can agree exactly with the list from a view in which the band does not exist. Sorting cannot recover the band.
3. If the remaining records could change the action, retry with enough space or use a query that guarantees the nearest decisive surface. Filter transparent decoration only when it never owns input. When the result is still incomplete, show the unresolved state or follow the project’s specified fallback. Never silently pass a consequential action through a blocker.
4. Count intended actions, blank presses and actions through the band separately. Repeat the same address in a flat view and from an oblique camera. Compare [visible IDs](visible.md) with physics candidates at the same time.

In a [synthetic cabinet](https://github.com/dlcksghl159/realism-lab/tree/main/studies/parallax-search/cabinet.md), saving two records raised correct results from 55.79% to 69.52% and raised activations through a blocker from 17.39% to 27.39% of blocked taps. The calculation gives every delivery order the same weight. Check the actual engine, version and overflow contract before using this diagnosis.

If focus changes the material, [repeat a stationary pick through the redraw](visible.md#repeat-a-pick-after-its-own-highlight). An accurate initial ID can still oscillate on the next two frames.

## Cycle through every choice

Try this for a targeting reticle, stacked map pins or overlapping text labels. Write down what the player may learn before an inspection. Hold the public scene still and vary one hidden trait. Keep default selection, order of traversal and details after inspection as separate decisions.

- Start with every visible ID in turn. Compare the ordered IDs reached with Next and Previous until the loop closes. Include the **second press**. Totals pooled over all starts can hide swaps.
- Force a tie in the actual ranking key. Project two objects into the same column, or round two distances to the same displayed value. A stable sort can preserve a previous priority that the UI was meant to conceal. Break the tie with an intentional public order. Review labels, focus speech and animation at the same time.
- Pan between presses. If the player needs to visit every option once, try preserving the list during one cycle and handling new or missing targets explicitly. If they expect the current spatial neighbour, test a new order on each move. Check for skips and repeated visits in both cases.

In our [original scanner](https://github.com/dlcksghl159/realism-lab/tree/main/studies/patch-notes/drill.md), the same four choices and default gave different routes in 432 of 1,539 paired views. Try both [a frozen and a moving camera](https://github.com/dlcksghl159/realism-lab/tree/main/studies/patch-notes/drill.md#when-the-camera-moves) before choosing the rule.
