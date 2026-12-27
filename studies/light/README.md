# Morning Shift · where the approximation breaks

[Watch in the browser](https://dlcksghl159.github.io/realism-lab/light.html) · [Run a shader](https://dlcksghl159.github.io/realism-lab/flow.html#transport) · [Source of the skill](../../skills/realism-lab)

[![The counter in the morning](../../docs/media/light/light.jpg)](https://dlcksghl159.github.io/realism-lab/light.html)

A single camera move can expose an air gap, a frozen texture and a missing light path at once. We took an original espresso machine apart one failure at a time. The [21-second film](../../docs/media/light/morning-shift.mp4) is an offline example. The interactive tests use matched rendered images, numerical data and a live WebGL 2 or CPU scalar experiment. The three answer different questions.

## Pick a failure

| In your shot | Check first | Worked example |
|---|---|---|
| Changing the light gives two shadows | Compare one held state, the four-state blend and a current shadow. Include a low-budget full render. | [Photos, a window and 36 new light directions](photos.md) |
| A clear lens turns the clock black | Inspect visibility of the key light on the face. Keep a separate rim error. | [From a dark dial to the delivery cut](dial.md) |
| A label seems printed twice | Trace the gap underneath its back. Test triangle interiors as well as the vertices. | [Thirty raised marks](dial.md#4--a-second-outline-from-an-air-gap) |
| A liquid looks frozen | Render two unmistakable textures in an A/B/A loop within the same session. | [Generated pixels](dye.md#first-make-sure-the-texture-changes) |
| A sharper pattern breaks at the source | Measure the return map and the error inside the wake. Test a nearly stationary negative offset. | [Transport and GPU checks](dye.md) |
| You want to inspect or change the construction | Render one frame and inspect the settings beside it. | [Bar 05 build recipe](bar/README.md) |

**What carried through.** On 540 bounce-light targets from one building, blending from paired probe measurements reduced the median of view-level errors by 24.02%. The same strategy had 134 individual regressions. A thin shadow proxy lost to refractive paths on the isolated bench, then gave the more stable opening close-up. A bounded three-pass correction won 72/72 fresh synthetic fields and failed the impact region in the film. We kept these reversals. A method earns another test when the context changes.

## Replay without a renderer

From the repository root, run these with Python 3.10 or later. The base checks work without third-party packages, external files or network access. They run on the published ledgers, sampled arrays and image crops. They do not regenerate the original lighting, execute the GPU or observe a new room.

```sh
python -S studies/light/replay.py
python -S studies/light/window_scores.py
python -S studies/light/bounce_scores.py
python -S studies/light/precision.py
python -S studies/light/energy.py
python -S studies/light/transfer.py
python -S studies/light/mount_scores.py
python -S studies/light/inverse.py
python -S studies/light/crema_image.py
python -S studies/light/offsets.py
```

For every study, including earlier releases, use `python -S tools/check.py`. Some scripts print extensive tables. Redirect output in a terminal if needed. [Tests](../../tests/test_light.py) also cover deliberate errors. To inspect the visual controls locally use `python -m http.server 4178 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:4178/light.html` or `http://127.0.0.1:4178/flow.html`.

### What is in the archive?

- The [snapshot](snapshot) contains original selection scores, identifiers and per-view outcomes for the photographs. The [input table](snapshot/inputs.csv) and [reader audit](snapshot/readers.json) cover the decode. To rescore from pixels, obtain the authors' archive as described in the [photo protocol](photos.md#reproduce).
- Window and shadow archives contain half-float block means, with float probe descriptors for the window test. The `.zip` files carry data needed for a full independent choice and recombination on the reduced grids. The [instrument example](snapshot/probe-example.zip) omits the room images.
- Dial and temporal checks include [lossless images](../../docs/media/light), per-frame settings or reduced linear blocks, CSV tables and GPU timings. The visual web previews can differ in resolution or encoding. Read the named scorer before sampling a screen capture.
- The film's decoded-frame ledger records image error and temporal diagnostics. A hash and a ledger replay verify the published version. Comparing a new encode to the original full-size frames requires rendering the sequence again.
- The [web export](../../web/light_data.py) reduces these reports for the browser. Changes to a derived web number should start at the source ledger. Generated fields, scratch EXRs and full PNG sequences are excluded from the repository.

## Rebuild or extend

Run in a spare checkout. Regeneration commands can overwrite committed derivatives. The measured environment used Blender 4.5.11 LTS with Cycles OptiX on an NVIDIA GeForce RTX 4060, Python 3.10.10, NumPy 1.26.4, Pillow 9.5.0, OpenCV 4.10.0, OpenEXR 3.5.2, FFmpeg 7, Node 22.17 and Playwright 1.58.2. Separate measurement machines or library builds can change timing, encoding and sampling. Recheck the decision as well as the file digest.

1. Follow [the scene recipe](bar/README.md). Use a small preview before a full render. Input file hashes and author links are in [the lock](../assets.lock.json) and [credits](../../ATTRIBUTION.md).
2. Use [photos](photos.md#reproduce), [glass](dial.md#regenerate) or [dye](dye.md#reproduction) for the applicable source pass. Plans record what was known before each new test. The camera and geometry were art-directed before measurement.
3. For the web checks run `npm ci`, then `npx playwright install chromium`. Once source reports and movie are current, rebuild the web data and verify pixels and interactions.

```sh
python studies/light/cover.py
python web/light_data.py --write
python studies/light/verify_media.py --write --decode
npm run test:light
```

## Design record

| Question | Planned comparisons | Reports |
|---|---|---|
| Can probes choose between photographed states? | [Primary](design.md) · [Decode follow-up](reader-check.md) | [Photo result](snapshot/summary.json) · [Second reader](snapshot/readers.json) |
| Does selection survive a moving shadow? | [Window](window-plan.md) · [Current visibility](bounce-plan.md) | [Sharp](snapshot/bounce-sharp.json) · [Broad](snapshot/bounce-broad.json) |
| Is the plate underneath glass lit? | [Bench](gauge-plan.md) · [Noise](gauge-precision.md) | [First](snapshot/dial.json) · [Precision](snapshot/precision.json) |
| Does the bench travel? | [Window key](sun-plan.md) · [Normal flag](smooth-plan.md) · [Linear](energy-plan.md) · [Edit](transfer.md) | [Display](snapshot/sun.json) · [Normals](snapshot/smooth.json) · [Energy](snapshot/energy.json) · [Edit](snapshot/edit.json) |
| Is the print attached? | [Mount](mount-plan.md) | [Signed-distance checks](snapshot/mount.json) |
| Can correction preserve a moving field? | [Two pass](transport-plan.md) · [Three pass](correction-plan.md) · [GPU](transport-gpu-plan.md) | [Synthetic](snapshot/correction.json) · [Analytic GPU](snapshot/gpu-stats.json) |
| Does it work in the cup? | [Pour](crema-plan.md) · [Reverse map](inverse-plan.md) | [Field](snapshot/crema.json) · [Refinement](snapshot/inverse.json) · [RGB](snapshot/crema-image.json) |
| Can the shader implement the same step? | [Sampled grid](inverse-gpu-plan.md) · [Coordinates](offset-plan.md) | [Displacements](snapshot/offsets-stats.json) · [Hardware](snapshot/advect-stats.json) |

These are engineering tests on limited data. None converts a pixel count into a vote for realism. When applying them to a game, choose a player action and a second environment before tuning, then check time and image quality in the target build.
