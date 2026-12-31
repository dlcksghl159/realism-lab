# Match a photograph, scan or tag to one frame

A player frames a moving target and presses the shutter. The saved file shows a sharp eye, yet the game says the target blinked. First compare the identities of the frames used for the file and the decision. A better score threshold cannot repair a time mismatch.

## Name the moment

| Player expectation | Candidate state | A useful failure to stage |
| --- | --- | --- |
| Keep this picture | Last completed application draw, including its crop and resolved color | Change the lens and scrub through a blink before the next draw. |
| Take the next high resolution photograph | Committed state at release, rendered again with declared photo settings | A hidden animation, exposure history or screen effect moves during the re-render. |
| Scan until a lock completes | Valid samples sustained over a declared interval | One long frame spans a fully hidden interval. See [detection](detection.md). |
| Activate a moving object | Target shown at input and an action still legal when committed | The visible object moves away, is destroyed or changes ownership. See [selection](selection.md). |

For aiming at the latest simulation tick or for a networked action, follow the game's authority and reconciliation rules. Keep the displayed pose and simulation tick distinct in a trace. The last submitted draw can differ from the frame on a particular monitor. Describe what you can instrument.

## Capture once

1. Assign an immutable number when the frame is ready. Keep camera matrices, viewport, render size, world transforms, animation state, marker locations, pose-dependent masks, time and active assignment together. Include temporal jitter, crop, lens distortion and the right eye or subview where applicable. Preserve what matters for the result, including any visibility frustum the draw used.
2. On release, claim that draw once. Submit the image copy and any matching [ID pass](visible.md) **before** mutating the camera or actor again. The player's next [zoom or pan](look.md) can already be waiting. Draw optional guides, captions and trigger hints outside the exported image. Keep important overlays that are intentionally part of it.
3. Reuse the same depth blockers, cutouts, wind, pose and clipping. Handle a blend such as reeds across the face explicitly. Keep IDs discrete. Store a separate opacity or visibility value for a soft occluder. Check translucent effects, motion blur, depth of field and post-projection distortion against the final displayed pixels.
4. Tag every copy, visibility result, selected goal and file write with a **release** number too. Two presses can share one draw. Reserve independent memory until completion. Apply discrete actions in release order, even when encoding finishes in reverse. Keep an explicit failure state for a missing copy. Never score a blank photo or replace a lost frame with the next draw.
5. Bound the number of outstanding shots. At 1,920 × 1,080 one RGBA8 copy is 8,294,400 bytes before compression. Budget color, metadata, masks, staging copies and queued work. Signal a full queue. Check tab switches, lost access, device loss, low storage and deletion while work is in progress. Decide which data may persist and tell the player.

## Test the feature the player cares about

A projected point can sit inside the frame while a branch covers the eye. Project a short feature radius to buffer pixels. Use the active projection, including its true aspect. For a small front-facing feature of radius `r` at positive axial depth `d` in a symmetric pinhole camera, a vertical scale estimate is `r * height / (2 * d * tan(verticalFov / 2))`. Use radians. For a large or oblique feature project its shape. Reject invalid depths and use a separate crop rule.

[shutter.mjs](../scripts/shutter.mjs) reads a disk from a resolved RGBA8 pass. Red carries a part ID from 1 through 255. Green stores blocked opacity from 0 through 255. Supply `stride` in **bytes** for padded rows and `bottomUp: true` for a lower-left read. Coordinates start at the top left and samples sit at half integers. The result exposes three different signals.

- `pixels` counts matching samples before soft occlusion. A one-pixel success can disappear with a tiny zoom change.
- `clear` measures mean transmission over matching samples. A nearly invisible sliver can have perfect clarity.
- `fraction` divides the transmitted matching area by the number of in-bounds sample centers in the disk. The disk shrinks at an edge. Check framing and minimum size independently. For a projected center outside the frame the result is empty. A stale frame returns `null`.

```js
import { patch } from './scripts/shutter.mjs'

const bytes = new Uint8Array([
  5, 0, 0, 255,    5, 255, 0, 255,
  0, 0, 0, 255,    9,   0, 0, 255,
])
const plane = { bytes, frame: 7, width: 2, height: 2 }
const sample = patch(plane, 7, 1, 1, 1, 5)
console.assert(sample.cells === 4 && sample.pixels === 2)
console.assert(sample.clear === .5 && sample.fraction === .25)
console.assert(patch(plane, 8, 1, 1, 1, 5) === null)
```

Tune on examples the player can inspect. Try a readable silhouette, a clipped feature, a hidden feature and one the size of a pixel at two view distances. Separate the action rule from aesthetics. If an entry needs a landing, check both foot contact and the remaining wing extension. A long landing animation may include a second of ordinary standing.

## Step through a boundary from both directions

Use one timebase for scrubbing, labels and scoring. On a timeline marked in milliseconds, step an integer cursor, wrap it as an integer, then convert once to the time the animation expects. Keep normal playback at its own precision. Compare direct seek, repeated forward steps, repeated reverse steps and a step across the loop seam. For a rational frame rate, step the frame index and use the declared rate.

In Reedlight, `9.69` plus five additions of `0.01` gave `9.739999999999998` seconds. The display rounded it to 9.740 s, but the feet had yet to land at that instant. Setting the cursor to 9,740 ms directly produced a different verdict. A single conversion from integer ticks made the two paths agree. Extending the hit window would have changed the rule for every other approach.

### When the player rewinds a clip

A game can show a replay, cutscene gallery or photo editor inside the same view as a live animation. Identify the source frame, requested time, decoded presentation timestamp, last submitted picture and visible frame number separately. Define whether the first UI number is 0 or 1. For variable frame durations, keep the timestamp table. Multiplying seconds by an average frame rate can pick a neighbor.

- For browser playback, log [presented frame times](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback) alongside the playhead across two loops. Check the picture the player sees after [a seek](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeked_event). The event alone cannot prove which pixels arrived on a second canvas.
- Step one frame forward and backward. Then jump across keyframes. For a constant-rate clip, a stride coprime to the frame count visits every address once before repeating. Try both a fast change and a hold where several frames look alike. Verify the requested address and the pixels separately.
- If a replay needs exact cuts, use a deterministic engine sample or small groups of indexed stills for paused inspection. Keep playback synchronized by reading both halves of a comparison from one decoded picture. On a slow connection skip superseded requests and keep the last good image. Mark a pending change. Attach a shared link or export to a definite exposure. Time and budget the extra images on the target device.

The [wing and lighting test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/run.md#compare-individual-frames) includes a 144-frame motion pass and a 120-frame lamp swing with only 61 distinct source images. See [controls that change range](menus.md#changing-the-range-while-a-control-has-focus).

### Does the video still fill the crop?

Recheck natural size after playback begins, after resize and on switching streams. Clear the destination, then verify the corners of the copied image. At one size a Windows WebKit build reported 1920 pixels at metadata and 960 after play. A row we sampled at y = 540 was **outside** the copy. Give `drawImage` explicit destination bounds when the intention is to fill those bounds. Preserve the crop and aspect ratio. For pixel inspection match the source size and verify it.

Seek halfway through a known frame at a moving edge. Log the requested time, settled time, video callback time and the visible marker. In [the same tour](https://github.com/dlcksghl159/realism-lab/blob/main/studies/web-film/second/browser.md), two engines could show the same handle and report different callback times. Test a near-cut position as well. If a locator reports “absent”, inspect the shot and the measurement window before using any coordinates.

## Locate the wait

Measure submission, GPU completion, CPU transfer, processing, encoding, storage and feedback separately. Time the first request as well as a warm burst. In a browser, [canvas PNG encoding](https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-toblob-dev) can complete later even when the initial copy is costly. Test a [bitmap](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap) handed to a worker with [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob). A following synchronous ID read can still stall that same thread. Try [a deferred read](https://threejs.org/docs/pages/WebGLRenderer.html#readRenderTargetPixelsAsync) or a staging buffer and a completion fence. Include the cost of retrieving its bytes later.

Reproduce a press immediately before and after a pending crop, seek, resize and turn. Decode the actual export. Compare dimensions and pixels against the intended frame with a declared color conversion. Verify the score, target and metadata. Force completions out of order, reload, then check both the first accepted entry and the latest image. Test a second engine and a slower device. See the [Reedlight measurements](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/shutter.md) for a working example.
