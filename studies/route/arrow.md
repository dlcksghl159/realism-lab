# An arrow is smaller than its box

[Inspect the two pixels](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#loupe) · [Step through the jump](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) · [Use the test in a game](../../skills/realism-lab/references/clarity.md#measure-a-gap-on-screen) · [Plan](arrow-plan.md)

| Frame 130 | Frame 131 |
| --- | --- |
| ![Two placements of the guide as its original pointer reaches the package](../../docs/media/route/pairs/mark-130.webp) | ![The original guide now sits on the parcel. The revised one stays clear.](../../docs/media/route/pairs/mark-131.webp) |

The old account of this jump said the arrow reached the parcel a frame before the label. That was a claim about the artwork made from a measurement of **boxes**. We corrected [the account](wayfinding.md). Here is what was actually on screen.

## What happened on frame 130?

Freeze the 1248 × 702 keyboard jump. Project the parcel alone, without the cart or scenery in front. Its silhouette covers 14,113 sample centres. The old arrow’s box shares 24 of them. The ideal arrow polygon shares **zero**. The closest occupied centres are one pixel apart. The text plate is 15 pixels away by the same measure. The revised guide keeps 17 pixels to the nearest occupied centre of either part.

A browser draws softer edges. In the isolated green channel the two tip pixels above the parcel have values 96 and 64 out of 255. A cutoff of 32 includes both. A cutoff of 128 includes neither. These are measured channel values for this capture. They do not model perception.

On frame 131 the distinction becomes less important. At a cutoff of 128, the browser arrow shares 108 pixels with the cargo and the plate shares 925. Both come out clear after the change.

## Would we still reserve space for the arrow?

**Yes.** The original arrow crossed the parcel by itself on 47 frames under the centre rule. An enclosing box is useful for fast placement. Checking every pixel during play would add work. For a review, keep the box and the artwork separate.

Replay the [same jump, bridge and recovery](wayfinding.md) with ordinary, sweep and backward looks at six sizes. There were 12,564 requests for a guide at 30 Hz. Here we compare only the **11,268** frames with the parcel carried. Every parcel had a projected footprint. The old guide was always present. The revised guide was present in 10,971 frames and hidden in 297.

| Test on original guide | Plate | Arrow | Either | Arrow alone |
| --- | ---: | ---: | ---: | ---: |
| Ideal shape at sample centres | 979 | 415 | 1,026 | 47 |
| Browser value ≥ 32 | 983 | 420 | 1,034 | 51 |
| Browser value ≥ 128 | 982 | 413 | 1,029 | 47 |
| Browser value ≥ 224 | 979 | 399 | 1,026 | 47 |

There were **zero** overlaps on the 10,971 frames with the revised guide present. The original arrow’s bounding rectangle flagged 430 frames. On 15 of those its shape missed the parcel. On four of the 15, the plate itself crossed. These counts use the parcel silhouette. The 1,920 conflicts on the [layout page](wayfinding.md) include the courier’s full bounds and the rest of the route.

## What the captures cover

- Repeat every recorded path in the browser. Check the old and new DOM bounds against [the release log](markers-release.json.gz). The largest recorded drift was zero CSS pixels.
- Use [the same centre sampler as the duel](../court/view.md). Preserve the parcel’s triangles, transforms and camera. Sample both windings. Treat all parts as opaque. No scene depth test. Reconstruct the rounded plate and concave pointer from the live dimensions, CSS rotation and notch.
- Screen for possible intersections with the enclosing rectangle of the combined guide expanded by two pixels. This selected **1,120** original placements and zero revised ones. For each candidate restore the DOM, check both bounding rectangles to 0.01 pixels and capture the two opaque bodies on black. Use red for the plate, green for the arrow and screen blending. Omit words and shadows. Compare channel values with the *same projected parcel*. The other frames are geometric exclusions. They were not individually screenshot-tested.
- Chromium 145.0.7632.6, device scale one, English. In 66 separate crops with and without cargo near the guide, 189,304 plate pixels agreed as occupied at 128. Another 320 appeared only in the browser. For the arrow, 6,432 agreed and 220 appeared only in the ideal shape. This explains why the table separates the two methods. The cutoffs were an added sensitivity check after inspecting the frame at the tip.

A route average can hide a long disappearance. Keep the uninterrupted gaps, travel on return and task completion alongside this test. Geometry does not say whether anyone saw the arrow, lost the cargo or took a wrong turn. Check different language lengths, screen densities, shadows, thumbs and actual players before adopting the layout.

## Reproduce

```sh
python -S studies/route/arrow_score.py
node studies/route/arrow.mjs
node studies/route/arrow.mjs --test
```

The first command checks the [archive](arrow.json.gz) and the [two web crops](../../docs/media/route/loupe.json) offline. After [browser setup](README.md), serve `docs` on port 4178 or set `LAB_URL` to its root URL. The second command runs one jump. The third runs all 54 combinations and writes a separate file in `.local/route/probe`. Add `--write` to the full run to replace the archive or `--detail` to refresh the web crops. The two chosen frames have extra margin in the capture script to keep the crops registered.

In `samples` each row contains frame, original and revised. A missing guide is null. The seven values are parcel area, shared plate area, shared arrow area, shared arrow-box area, shared union area, then the nearest distances to plate and union. In `screen` each candidate identifies width, path, look, frame and side, followed by three rows of plate, arrow and union counts at increasing cutoffs.
