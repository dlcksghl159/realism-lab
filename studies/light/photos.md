# A sphere can predict the room and still miss the shadow

[Explore 750 targets](https://dlcksghl159.github.io/realism-lab/light.html#archive) · [Move a shadow](https://dlcksghl159.github.io/realism-lab/light.html#window) · [All experiments](README.md)

A lighting artist has a few captures of the same room and a new reading on two spheres. Which existing states should the artist reuse? Start with a four-state blend for indirect light. **Test the edge of a shadow separately.** With a hard key, even our best-looking aggregate improvement picked four different places for a single shadow.

## Try the selector

This [103 kB example](snapshot/probe-example.zip) contains 16 pairs of simulated readings and a query from the counter. From the repository root, using Python 3.10+ and NumPy, run

```sh
python -m zipfile -e studies/light/snapshot/probe-example.zip .local/probes
python skills/realism-lab/scripts/light_match.py .local/probes/example
```

The query is the center of the lighting grid, state 20 with a narrow key. It returns states **11, 14, 05, 09** with weights about **0.363, 0.288, 0.183, 0.166**. Each sphere sees only the light reaching its position. The weighting loses absolute intensity. The local tool selects candidates. The test below also has the luxury of comparing their predictions against an image held out of the library.

## 1 · Real rooms

**Scope.** We used the entire mip-2 HDR test archive from Murmann, Gharbi, Aittala and Durand's [Multi-Illumination Dataset](https://projects.csail.mit.edu/illumination/) ([paper](https://arxiv.org/abs/1910.08131), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). We measured a single building, Everett. Its 30 views have tags lobby × 15, kitchen × 11, dining × 2 and living × 2. Each has 25 illuminations, with one scene and two sphere crops each. The authors' work on capture and normalization is part of the measurement pipeline. This repository distributes derived comparisons and identifiers. The original 2,250 EXRs stay with the provider.

**Hide the image.** For a bounce target, give the selector its gray and chrome crops and the other 17 bounce states at the same camera. For direct-flash targets, keep all 18 bounce states and withhold every direct state, following the [authors' split](https://github.com/lmurmann/multi_illumination/blob/a85aa9253065ff836ea97ba1a04b14259a06b3e0/multilum.py#L61-L64). Library images enter the prediction only after selection. The target scene image enters only the score. There is no camera reconstruction here.

**Measure.** Clamp negative RGB to zero. Average each sphere on a 16 × 16 grid in linear light. Keep centers within 90% of the disk radius, divide by that sphere's total, then take square roots. Combine the two descriptors with equal energy. Use Euclidean distance. Compare selecting the nearest pair with blending the four nearest scene images in linear RGB using normalized weights proportional to `1 / max(distance², 10⁻⁸)`. Include equal weights, one sphere at a time and a global average.

Score all columns of the upper 576 rows of each 1500 × 1000 capture. The probes lie below the crop. A 6 × 6 box average gives 250 × 96 samples. For the mean training RGB component R in the current fold, use

```text
f(c) = log₂(1 + c / (0.05 R))
error = mean absolute difference of f(prediction) and f(target)
reduction = 100 × (1 − error of blend / error of nearest)
```

This stabilized log score weights changes in darker regions more heavily than raw RGB. It has no perceptual calibration. For each view **average errors before computing the ratio**, then report the median across views. The bright diagnostic scores the 240 brightest target blocks. Linear error divides the mean absolute RGB difference by R. The [plan](design.md) required 23 view wins, 10% median log reduction and a guard against losing highlights.

| Target light | Individual wins | View wins | Median log reduction | Linear reduction | Bright reduction |
|---|---:|---:|---:|---:|---:|
| Bounce | 406 / 540 | 30 / 30 | 24.02% | 26.45% | 16.31% |
| Direct with only bounce in the library | 129 / 210 | 24 / 30 | 3.41% | 0.69% | 1.06% |

**Keep the narrow conclusion.** The bounce check passed. Removing one room tag at a time gave 20.15–27.16% reductions. Even then, individual shots regressed 134 times. In `everett_kitchen2` under light 18, the nearest state (6) was also the best possible single. Adding three neighbors took log error from 0.257 to 0.567, **120.76% worse**. Conversely, a blend beat even a single chosen with access to the hidden image on 330/540 bounce and only 10/210 direct targets. The latter stress result argues for including the type of source that matters in play.

**Does the second instrument help?** Chrome alone beat gray alone on 381/540 bounce targets. Adding gray to chrome improved 231/540 and 10/30 view means. These are different physical positions as well as different materials. Do not attribute the difference to finish alone. [Predictions](snapshot/scores.csv) · [Single-state scores](snapshot/singles.csv) · [Per-view scores](snapshot/views.csv) · [Probe distances](snapshot/probe_pairs.csv) · [Summary](snapshot/summary.json).

### When the readers disagree

An independent [arithmetic pass](check_sources.py) on the original decode covered 9,000 probe pairs, 4,500 predictions and 12,960 single-state comparisons. The largest absolute error difference was below 2 × 10⁻¹³. We changed memory layout, distance calculation and the expression for log differences. [Audit](snapshot/independent.json).

The first attempt with a different decoder stopped on the count of negative components. We froze a [second protocol](reader-check.md). OpenCV 4.10.0 with OpenEXR 2.3.0 and OpenEXR 3.5.2 disagreed on 869,674 of 3,375,000,000 scene components, plus 32,820 gray and 33,626 chrome components. All headers identify DWAB. The [file format](https://openexr.com/en/latest/TechnicalIntroduction.html) allows loss here. We did not establish which implementation detail explains the difference. There were no target-winner or best-single changes, and the bounce medians were 24.022652% and 24.022654%. [Decode audit](snapshot/readers.json).

## 2 · Put both spheres in the same place

We then used the original Bar 05 scene. Render the two virtual instruments one at a time from the same position. Remove both for each scene exposure. Keep the camera fixed. Use a four-by-four azimuth/elevation grid and hold out each cell center. Render a **1°** and a deliberately **32°** distant source separately. The broad source is a stress condition. The [plan](window-plan.md) defines all 168 renders and the three-part decision.

This changes the source setup, room, spatial resolution, registration and rendering model all at once from the photographs. Use the comparison **within** each size. The new inputs are linear 4 × 4 means, 288 × 162, stored as half floats. Bright uses 467 blocks. Edge measures the discrepancy between horizontal and vertical first differences of channel-averaged log values. A second seed at each target estimates repeat variation. We flag a difference as unresolved if its absolute log advantage is no larger than this repeat error.

| Four nearest vs nearest | Log wins | Median log reduction | Edge reduction | Unresolved |
|---|---:|---:|---:|---:|
| [1°](snapshot/window-sharp.json) | 8 / 9 | 13.45% | 10.63% | 3 |
| [32°](snapshot/window-broad.json) | 9 / 9 | 59.39% | 44.10% | 0 |

Both passed the specified numerical checks. With the narrow key, simple interpolation from the **known source angles** beat the probe blend at all nine centers. The four-state probe blend at 20 cut log error 28.7% against the nearest and still showed multiple shadow outlines. A spatial mean can hide a structural defect. Try the window wipe before choosing a production mode.

## 3 · Refresh the blocker

For each source diameter add 18 directions away from the old centers. Let C be a seven-bounce training render and D a zero-maximum-bounce render. Store C − D at each library angle. With the four known cell weights w, predict

```text
full blend  = Σ wᵢ Cᵢ
update      = D₁₆(current) + Σ wᵢ (Cᵢ − Dᵢ)
```

The subscript gives samples per pixel. Compute the signed residual before clamping the final prediction. Zero bounces still has first-hit response. Denoising and sampling make the residual an imperfect proxy for indirect light. Four further controls use 4 samples for D, D alone, a fixed mean residual, or **a full 16-sample render**. Each target also has two full 96-sample frames. [Protocol and seeds](bounce-plan.md).

| Update against full blend | Fresh log wins | Log reduction | Edge reduction | Within repeat | Decision |
|---|---:|---:|---:|---:|---|
| [1°](snapshot/bounce-sharp.json) | 18 / 18 | 71.31% | 42.46% | 0 | Pass |
| [32°](snapshot/bounce-broad.json) | 18 / 18 | 28.29% | **−20.73%** | 13 | Reject |

Broad-source edges lost in 17/18 cases. With the sharp key, the full 16-sample alternative beat the update in all 18 cases, with the update's median error **111.68% higher**. With the broad key, full won 12/18 and all 18 gaps were within repeat. Moving the current contribution to 4 samples also left all 36 differences against the update within repeat. Sample counts do not settle runtime. These 266 additional renders justify checking the current shadow and **including a cheap full render**. They do not establish an economic win for a cache.

A practical analogue is [baked indirect lighting with dynamic direct shadows](https://docs.unity.cn/6000.0/Documentation/Manual/LightMode-Mixed-BakedIndirect.html). The present test combines fixed-view images. Moving a prop or the camera would invalidate that cache. A game would need a surface, volume or directional representation that follows its receivers, along with visibility and refresh rules.

## Reproduce

Use the [root commands](README.md#replay-without-a-renderer) for archived data. To start from the photos, allow about 1.65 GB for the source archive plus scratch space. Check the URL and digest first. Use the stated OpenCV and NumPy builds to reproduce that decode. Add OpenEXR 3.5.2 for the independent reader.

```sh
python studies/light/data.py
python studies/light/data.py --download
python studies/light/data.py --check
python studies/light/extract.py
python studies/light/score.py
python studies/light/replay.py --live-cache
python studies/light/check_sources.py --live-cache
python studies/light/second_reader.py
python studies/light/compare_readers.py --live-cache
```

For the synthetic tests prepare the [counter](bar/README.md) first. Run in a disposable checkout for regeneration. The packers and `--write` commands replace derived files. The Blender invocations assume the executable is on PATH.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/window.py -- --device OPTIX
python studies/light/window_inputs.py
python studies/light/window_scores.py --write
python studies/light/window_check.py --live-cache
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/bounce.py -- --device OPTIX
python studies/light/bounce_inputs.py
python studies/light/bounce_scores.py --write
python studies/light/bounce_check.py --live-cache
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/gallery.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/residual.py
```

The gallery uses the full images and the display transform. All scores use the reduced linear inputs. Inspect the [window scorer](window_scores.py) and [residual scorer](bounce_scores.py) for the exact units and comparison order.
