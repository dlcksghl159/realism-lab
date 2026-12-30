# Choose a visible object through a moving camera

A player clicks through a fence. The triangle hits the frame even though the texture has a hole. A different failure happens when a read from the previous frame arrives after the camera moves. Preserve a frame and point that expose each problem.

## Decide what can be selected

- **Collision or line of sight.** Project the input from the correct viewport and camera. Trace near to far, including opaque noninteractive blockers. For orthographic cameras the origin also varies across the view. Inspect collision masks, back faces, triggers and the treatment of thin glass. A collision result can intentionally differ from the display.
- **Visible surface.** Reproduce the visible pose in an ID buffer, or intersect and validate the actual material coverage. Match projection, culling, skinning, wind, displacement, depth, clipping and alpha test. Draw opaque noninteractive surfaces too. Write an explicit blocker ID. If the HUD consumes an input, keep it out of world selection.
- **Selection through obstacles.** Make that mode legible to the player. Show the candidate before commitment. A tactical overlay may care about a hidden unit, while a door handle usually requires reach and line of sight. Recheck the action in the simulation.
- **Mixed coverage.** Declare a rule for foliage, glass, thin features and pixels covered by multiple objects. Avoid averaging object IDs in a multisample resolve. A single centre sample is one convention. It may differ from the blended appearance. Test several camera offsets and the postprocessed view.

With a ray, compare the intersection against the visible surface. With an ID pass, use integer IDs or exact byte encoding. Avoid blending, colour transforms, antialiasing filters and display postprocessing on IDs. A scaled buffer can lose narrow features. Draw at the required sampling density, or test the cheaper one against a full pass.

## Repeat a pick after its own highlight

Park the pointer over a stripe in a map bridge, a floating card or a cutout button. Capture the target ID and highlight state before and after each redraw. Query the **same position** at least three times. Start both from idle and already highlighted. A shader that replaces an opaque patch with a transparent stripe can make an alpha-based pick alternate indefinitely.

Decide whether the gap belongs to the artwork or to the interaction surface. For paint on a continuous deck, a stable interaction mask can outlive the highlight. For a real opening with a selectable object behind it, keep the hole in the interaction mask. [These two maps](https://github.com/dlcksghl159/realism-lab/tree/main/studies/traces/) look identical when highlighted. Check the parked pointer again with a tilted camera, another control underneath and a changed draw order.

## Check the mapping with four corners

Put a different known ID in each corner and another behind a cutout at the centre. Record the displayed frame, viewport, input position and returned ID. For a top-left input `p`, a display rectangle starting at `origin` and a buffer of size `N`, use this rule per axis after inverting any presentation transform.

```text
u = (p - origin) / display_size
outside if u < 0 or u >= 1
cell = floor(u * N)
```

For [WebGL readPixels](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/readPixels) use the lower-left origin of the read rectangle. With a top-left row `j` and a patch of `h` rows, start at `height - j - h`. Reverse the patch rows when decoding. Use the actual target size. Add subviewport offsets in the correct convention. Do not scale the pointer twice on a high-density display.

## Match a read to its request

1. Tag the input with a request number, the target **displayed pose**, viewport, action revision and coordinate. Capture the mapping from compact IDs to stable handles and their generations. A freed slot might already belong to a different item when the result arrives.
2. Read a matching pass. With deferred readback, keep the allocation alive until completion. A timeout is pending. Treat an error as unavailable. If the exact pose was never retained, use a declared fallback, such as a ray against a stored display snapshot. Do not silently borrow a newer camera.
3. On completion, match the token to the original request. Check that the request is still wanted. For hover, a newer request may supersede it. For a discrete tap, preserve the original order even if a later hover arrived first. Validate the action, identity, revision, reach and ownership before committing. An expired request cannot activate a background command.
4. Measure request age, sync stalls, bytes copied, discarded replies and successful actions separately. A read can arrive late and still answer the right frame. Requiring every result to match the **latest** camera can starve input during a pan.

## Inspect a small ID patch

The four helpers below run on decoded integer samples. They do not allocate an engine render target. Pass the array, width, height, row pitch in samples, column, row, reach, minimum lead, pass token and requested pose token. C++ also takes the array length. Width excludes padding. Coordinates count sample centres from the top left. Supply at least `pitch × height` samples and keep any edge padding out of the width. To crop, retain a border of `reach + lead` samples on every available side and adjust the local origin.

Input IDs are positive handles. Use zero for a live background and negatives for inert surfaces. Convert zero-based object indices before encoding. This convention differs from the [shape picker](selection.md#probe-a-gap). Use nonnegative tokens in the safe integer range common to your languages.

| Return value | Meaning | What the caller may do |
| --- | --- | --- |
| Positive | A candidate item | Validate the handle and action before dispatch. |
| 0 | Gap with nothing in reach | Apply a deliberate background action if the mode allows. |
| −1 | A blocker won | Consume the input. |
| −2 | No clear lead | Withhold the action or offer a choice. |
| −3 | Invalid request or stale pass | Keep separate from an intentional miss. |

A direct sample wins. At a blank sample the helper compares distances to the nearest visible sample centre of each distinct ID. A candidate must be in reach and beat the runner-up by **more than** the lead. This includes blockers and competitors just outside reach. A tie returns −2. Both limits are integer sample counts from 0 to 64 for this small patch implementation. Zero reach disables help. One unit names one sample step, not a physical distance. Convert the intended size at the current resolution. Test stretched or nonsquare sampling separately.

### JavaScript

The row contains five samples and one padding value. Item 5 is one step away. Item 7 is two steps away, outside reach but close enough to break a strict lead of one.

```js
import { visibleID, AMBIGUOUS, UNAVAILABLE } from './scripts/visible.mjs'
const ids = new Int32Array([0, 5, 0, 0, 7, 999])
const pick = (lead, request) => visibleID(ids, 5, 1, 6, 2, 0, 1, lead, 41, request)
console.assert(pick(0, 41) === 5)
console.assert(pick(1, 41) === AMBIGUOUS)
console.assert(pick(0, 42) === UNAVAILABLE)
```

### Godot

After copying [visible_id.gd](../scripts/visible_id.gd) to the corresponding path, test the same case. For a [viewport capture](https://docs.godotengine.org/en/stable/tutorials/rendering/viewports.html) inspect the completed draw. For a physics decision compare the projected [ray origin and direction](https://docs.godotengine.org/en/4.4/tutorials/physics/ray-casting.html) against that capture.

```gdscript
extends RefCounted
const Visible = preload("res://scripts/visible_id.gd")

func check_pick() -> void:
    var ids := PackedInt32Array([0, 5, 0, 0, 7, 999])
    assert(Visible.pick(ids, 5, 1, 6, 2, 0, 1, 0, 41, 41) == 5)
    assert(Visible.pick(ids, 5, 1, 6, 2, 0, 1, 1, 41, 41) == Visible.AMBIGUOUS)
    assert(Visible.pick(ids, 5, 1, 6, 2, 0, 1, 0, 41, 42) == Visible.UNAVAILABLE)
```

### C#

Compile with [VisibleId.cs](../scripts/VisibleId.cs). When adapting to Unity, verify [request status and data lifetime](https://docs.unity3d.com/ja/current/ScriptReference/Rendering.AsyncGPUReadbackRequest.html). Protect the destination of a pending [read into a native array](https://docs.unity3d.com/jp/current/ScriptReference/Rendering.AsyncGPUReadback.RequestIntoNativeArray.html).

```csharp
using RealismLab;
class Example {
    static int Main() {
        int[] ids = {0, 5, 0, 0, 7, 999};
        if (VisibleId.Pick(ids, 5, 1, 6, 2, 0, 1, 0, 41, 41) != 5) return 1;
        if (VisibleId.Pick(ids, 5, 1, 6, 2, 0, 1, 1, 41, 41) != VisibleId.Ambiguous) return 2;
        if (VisibleId.Pick(ids, 5, 1, 6, 2, 0, 1, 0, 41, 42) != VisibleId.Unavailable) return 3;
        return 0;
    }
}
```

### C++17

Include [visible_id.hpp](../scripts/visible_id.hpp). For an Unreal adapter, inspect the returned row pitch, pixel format, height and lock lifetime of [the readback](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/RHI/FRHIGPUTextureReadback?application_version=5.8). Decode into the expected signed samples before querying.

```cpp
#include "scripts/visible_id.hpp"
int main() {
    namespace v = realism_lab::visible_id;
    std::int32_t ids[] = {0, 5, 0, 0, 7, 999};
    if (v::pick(ids, 6, 5, 1, 6, 2, 0, 1, 0, 41, 41) != 5) return 1;
    if (v::pick(ids, 6, 5, 1, 6, 2, 0, 1, 1, 41, 41) != v::ambiguous) return 2;
    if (v::pick(ids, 6, 5, 1, 6, 2, 0, 1, 0, 41, 42) != v::unavailable) return 3;
}
```

For a photograph, compare the exported image and coverage at several landmarks in the [same frame](shutter.md). Test the jaw of a tool, an open eye or the end of a wing through partial occlusion.

## Check an adversarial view

In our [shutter experiment](https://github.com/dlcksghl159/realism-lab/tree/main/studies/window), checking direct hits first still let a completely hidden item win 118 blank requests when we expanded the uncut rectangles. Querying the visible samples avoided those hidden hits, but selected an item on 46,164 of 284,516 blank points in that group. Treating every empty point as a request for help would harm a board that uses empty space.

The helpers have been tested on identical synthetic rows in JavaScript, Godot, C# and C++17. Engine-specific readback, platform formats, timing and focus changes still need validation in the game.
