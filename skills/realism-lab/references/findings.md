# Prior evidence and boundaries

These are prior studies in [Realism Lab](https://github.com/dlcksghl159/realism-lab/tree/main/studies). Do not present them as measurements of the current project. Use them to choose a test or a stopping condition.

## A label can fail when the camera moves

In [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/), a heading crossed pale pottery. The minimum intended-ink contrast under its sampled strokes reached 2.96. A short shadow helped retain the ceramics. Changing the appearance of inactive commands and fading only the dish image also kept the counts readable. In [60 pairs of captures](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/lettering.md), 44 of 1,680 matched label occurrences initially missed the internal 4.5 target. None missed it after the changes. These [pixel checks](hud.md) say little about [whether someone can reach the next task](access.md).

## A smaller clip can keep the better motion

At 60 Hz in Godot 4.8, two edits of [the same locomotive](https://dlcksghl159.github.io/realism-lab/bench/?camera=piston) retained 311 or 618 keys. One opened a 1.253 mm gap. The second kept two event times and quarter turns on constant-speed wheels. Its ten joint offsets stayed under 0.006 mm in 737 samples. The intact clip had 854 keys. A four-interval wheel in the **source file** also passed a browser trial, yet missed the rim by 0.177 mm in Blender 4.5.11 LTS. [Check imported motion](transfer.md) at an off-axis point, using [separate tests for rotation](keys.md) and [linear position](linear.md).

## A frame can be right and still be too old

With a [shutter moving by four pixels](https://dlcksghl159.github.io/realism-lab/pick/#shutter), using the previous full-resolution image chose a hidden object at 15,701 of 203,094 blocked addresses. The [test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/window) uses opaque or cutout surfaces and a single sample per pixel. Verify [which image the player saw](visible.md), including the camera, before tuning [hit expansion](selection.md).

## A smooth background can make the hero shake

In a [locked sprite test](https://dlcksghl159.github.io/realism-lab/pixel/#study), keeping the camera remainder reduced stalls on a scenery landmark from 553,690 to 226,513 across 934,500 steps. The hero changed position 664,707 times. Rounding the final relative position on the display grid kept that landmark result and held the hero still. Check a [moving platform and nearby ledge](pixels.md) too. On a [small envelope](https://dlcksghl159.github.io/realism-lab/frame/), a one-pixel outline raised a local contrast ratio from 1.58 to 15.55. At half size one grid alignment merged both samples. [Inspect the final image](direction.md#compare-screenshots-offline).

## A short event can fall between frames

On [a miniature railway](https://dlcksghl159.github.io/realism-lab/line/), fast playback leaves about 45 ms to see the locomotive attach. At a 100 ms update interval the phase can pass entirely between observations. [Collect crossings](markers.md) and decide what to play after a seek or undo. Check [the wrap separately](temporal.md#close-a-loop). A mill wheel, a steam trail and a stream all return to the same view on different schedules.

## A faster test loses an actual hit

In [one turning attack](https://dlcksghl159.github.io/realism-lab/arc/) a seven-point test hits at 24 Hz and misses at 144 Hz. Shorter intervals reduce the error of a straight sweep between poses and leave a gap along the blade. The contact itself starts at 59.54 ms. [Test the inside and outside of the arc](impact.md). On [moving 3D targets](https://github.com/dlcksghl159/realism-lab/blob/main/studies/impact/space.md) an apparently small rounding change also shifted a shallow entry. Check the data that actually reaches the solver.

In a [separate rules test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/impact/windows.md), processing incoming overlaps in order changed 36,854 of 49,152 synthetic event traces when we reversed the incoming list. [Resolve by contact time](strike.md). At an exact guard opening, all 3,014 split geometric queries stayed undecided after refinement. Use an explicit tie policy and log its decisions. If the shape stays fixed, compare one confirmed contact directly to the opening.

## An alert never makes it to screen

In a [synthetic 60 Hz sequence](https://github.com/dlcksghl159/realism-lab/blob/main/studies/impact/cues.md), moving a single gap from recovery to warning onset erased a 25 ms warning at all 128 display offsets. The frame time distribution was identical. Holding until closure made the warning visible, but the next input could still arrive too late. [Test the cue and command separately](playtest.md#measure-the-opportunity). Exact poll ties were sensitive to clock rounding.

## The wrist moved with the blade

Across [190 pose pairs](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/reach.md), five key edits cut the number of interior poses needing arm correction from 534 to one. The last problem was a free hand **too close** to its shoulder. Blending the wrist offset changed one blade path by 99 mm. [Check both ends of reach](contact.md#a-grip-or-attached-prop-shifts) and the tip.

## The original animation already drifts

In [25 short walks](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/keys.md), keeping the measured change from the full-rate animation below 0.1 mm still let 24 clips exceed that limit relative to the floor. [Measure both differences](keys.md). Check a joint halfway between two keys even when both key poses match.

## A good plant and a bad step

In the [walk study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/gait.md), one reversal had no measurable stance drift and a 22.39 mm ankle jump during swing. Log speed and knee turn as well as contact. A longer history improved peak speed but could worsen reach. In a [controller test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/slide.md), a change that cleared all 952 wedge escape checks still gave the wrong exit velocity around 260 isolated corners. [Replay the next command](stride.md).

## Both endpoints look clear

In the [lid test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/fit.md), three budget levels cleared both leg endpoints and crossed a leg in 180 to 185 of 241 samples on import. Raising the shell before turning it cleared the legs, then the front trim and a body plate needed separate work. [List required and forbidden contacts](clearance.md) and check the moving pose on reimport.

## When the sound points the wrong way

In the [door study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/echo), adding two samples per face cut one path error from 53 to 16 cm and sent the arrival arrow 106° off course. Two routes on opposite sides were nearly tied. Inspect the best alternative, then move the emitter through the tie and close a door. In 528 equal-lateral front/back pairs the stereo samples matched while the eight-way captions differed in 432. [Review the cues](hearing.md) and test with listeners.

## Partial cover and a late alert

[Move the rails](https://dlcksghl159.github.io/realism-lab/sight.html). Nine surface samples reduced average area error in 349 of 384 views compared to a 3 × 3 grid, yet missed a 67% visible battery. Staggering the positions helped on new rails but increased alert changes in a turn. [One final confirmation](https://dlcksghl159.github.io/realism-lab/sight.html#timing) removed 7,053 detections at zero visible area in a simulation. Losses increased from 856 to 3,782. Refreshing on a world event recovered binary timing and introduced new partial-cover errors. Check the [signal and cost](detection.md).

## When a pursuit breaks

The [hidden paths](https://github.com/dlcksghl159/realism-lab/tree/main/studies/watch) exposed steering, aim and UI that depended on unsensed coordinates. The same check accepted a silent actor. Verify reactions independently. In [moving trials](https://github.com/dlcksghl159/realism-lab/blob/main/studies/watch/moving.md), a stale return moved the guard a median 7.44 m after 96 delayed resets. A request number prevented that. Changing the number for every new position then prevented movement in all 576 [continuous pursuit trials](https://github.com/dlcksghl159/realism-lab/blob/main/studies/watch/follow.md). A queue and a checked join reached all 576 on this flat floor. A 30 cm rule also reached all 192 one-tick deliveries with fewer overall queries. Keep the old engagement distinct from a new observation in this one.

## When a jump goes missing

In a [simulated delivery test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/route/handling.md), a 20 ms input delay left 3,810 of 28,800 intended jumps on the right tick when the game used receipt time. Original timestamps put 15,620 on target. The simulation had already committed some steps. 260 intended jumps still disappeared and 530 unintended ones fired. Trace both early and late edges before widening a timing window. These results describe clock ownership on a synthetic grid. Time the display and test with players separately.

## When a correct press sounds wrong

[Move Use through the landing](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing). The old rule rejected pending presses immediately. In 115 of 288 deliberately close attempts that same command later succeeded. Deferring rejection until expiry kept all 186 successful activation ticks and delayed all 102 genuine rejections by 200 ms. Vary the window and test with players before choosing a delay. Pause, target replacement and release are separate transitions.

## When a moving surface fools the player

An [edge transfer](https://github.com/dlcksghl159/realism-lab/blob/main/studies/landing/transfer.md) failed because one floor ray stopped hitting while the collision shape still had support. Check the last grounded tick before treating this as a jump-timing issue. Once the body is correct, [inspect a planted boot](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/gait.md). Straight strides already tracked the rigid test surface. In the changing paths, speed matching alone let the sole drift a median 18.45 mm. Compare in local support coordinates and check reach and lift-off.

## When a smooth floor hides a leak

On [three sun angles](https://github.com/dlcksghl159/realism-lab/blob/main/studies/route/lighting.md), smoothing reduced error on the concrete and increased mean error around occluded vertices about fourfold. Limiting diffusion across changes in visibility and brightness reduced the scene mean by about a third. On the east run almost 44% of vertices still got worse than the raw estimate. Check a contact crop, lettering and moving objects against an independent reference before choosing a filter.

## When the camera and guide compete

On a [depot route](https://dlcksghl159.github.io/realism-lab/dispatch.html#camera), an accurate cast still missed fixtures absent from the collision data. Supplementing the boxes removed near-plane hits on 456 frames in 144 paired test runs. During the pan, the extra pull-in averaged 2.76 cm and reached 1.90 m. Compare against decoded geometry and check how far the camera moves.

The [waypoint test](https://dlcksghl159.github.io/realism-lab/dispatch.html?mark=130#marker) counted an arrow as well as its label. Reserving the player and other controls avoided 1,920 overlaps with the player on 12,564 eligible frames. With the revised layout the guide hid on 300 frames. A fast pan produced a one-second gap. Check comprehension and time to reacquire with people.

In a [Godot crossing](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/guide.md), the target crossed the near distance just before the camera plane. A change in view direction sent the waypoint to the opposite corner. Correcting the projection removed 306 reversals in 77,760 new positions. There were still 295 large steps after placement. Separate projection, obstacle avoidance and a player's ability to reacquire the goal.

## A bright outlier can pick the wrong shader

**Empirical scope** — 64 previously unused material map pairs across eight categories from one provider. We held the candidate strength constant. A synthetic isotropic dielectric GGX test compared shaded mean normals to spatially averaged per-texel radiance for 23 view/light combinations and two footprints. The candidate used `min(1, meanRoughness^4 + 2 × (1 − length(meanNormal)))^0.25`. This is a heuristic inspired by filtering research. It ignores metallic response, visibility between texels, full lighting environments and temporal reconstruction.

**Observation** — the mean absolute error averaged over the full set dropped 72.84%. Yet the median material changed by +7.18% and 35 of 64 became worse. One highly reflective parquet accounted for 88.36% of baseline error. Excluding that one input produced about +0.385% mean error. Normal-view tests alone got 4.18% worse. Adding a constant 0.1 to roughness lost on 59 of 64. None of these results measures player preference.

**Use** — compare per material, include a grazing orbit and one nearly diffuse surface, track both pooled and typical error, then test motion on target. Never install this coefficient as a general correction. [Cells and reconstruction](https://github.com/dlcksghl159/realism-lab/tree/main/studies/filter).

## A more accurate sample can still miss a moving highlight

**Empirical scope** — on 48 new normal and roughness pairs from a second source, move the incident light from −65° to −25° at a 45° view. Score brightness and the signed difference between successive brightness samples. There is no display mapping or history here.

**Observation** — four independently shaded quadrant means beat the one-mean baseline on both errors for all 48 materials averaged over two axes and two scales. At 16×16 alone, only 38 won both. Against the previous length adjustment only 17 won both. The illumination paths and inputs changed between studies. [Plan, losses and data](https://github.com/dlcksghl159/realism-lab/tree/main/studies/sweep).

**Use** — test a finer footprint where a highlight matters. Include a roughness adjustment as a cheap challenger. Check both angular change and a real motion clip. Budget the additional fetches, shading work and sampling strategy in the target scene. [Isolated shader measurements](https://github.com/dlcksghl159/realism-lab/tree/main/studies/runtime).

## Test light directions the fit has not seen

**Empirical scope** — 53 processed RGB representations from the [EPFL RGL database](https://rgl.epfl.ch/pages/lab/material-database). We fit an isotropic GGX lobe and diffuse color with the same 24 samples per fit. The initial test averaged six different three-angle layouts per material. Test directions share the original processed reflectance representation. They are neither new photographs nor independent materials.

**Observation** — using three view angles instead of one reduced a scaled error on 41/53, yet the pooled linear absolute error rose 14.18%. A green felt looked wrong under a studio rig. In a subsequent exploration, we compared one fixed three-angle layout to a version with half the samples moved outside the viewing plane. Off-plane scaled error fell for 50/53 materials. Within the original plane just 26/53 improved. The geometry of the light changed in elevation as well as azimuth. The brushed-aluminium reference retains a stretched highlight that all three isotropic fits miss. [Four-way viewer](https://dlcksghl159.github.io/realism-lab/#materials) · [Methods](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reflect).

**Use** — leave a light direction and a different surrounding environment out of tuning. Move a strip light through the mirror direction, to the side, and behind. Score color away from the peak and the peak separately. Check elongated or split highlights before adding more model parameters.

## When direction matters

**Empirical scope** — a follow-up on those same 53 RGB models. Eight carry a directional label. The other 45 help reveal spurious fits. Each model was tested on 876 held-out rays clustered near the mirror direction. The shape error uses the second harmonic of intensity around rings. It does not measure perceived realism.

**Observation** — fitting separate GGX widths and a free angle on 48 rays beat equal widths on **both** scaled error and shape for 5/8. Rotating that fit by 90° made both measures worse on all eight. At 24 rays the free fit won both on 3/8 and picked unequal widths for 12/45 comparison materials without improving either measure there. Restricting the angle to two axes won both on 6/8 at 24. [Four-way comparison](https://dlcksghl159.github.io/realism-lab/?study=direction#materials) · [Design and outcomes](https://github.com/dlcksghl159/realism-lab/tree/main/studies/direction).

**Use** — if the streak follows the object, run the [tangent check](surface.md#when-the-reflection-stretches-along-a-surface). Compare against equal widths and a known direction. Stop if the held-out light reveals a worse trade-off. On Miro 7 the fitted shape improved as scaled error rose about 74%.

## A mask can pass the area test and fail locally

**Empirical scope** — 25 standalone plant masks, six levels, a linear box filter and a binary cutoff. Local error compares each output texel's 0/1 decision to the fraction of its full-resolution samples that passed.

**Observation** — fitting the cutoff to the whole image reduced mean area error from 0.898 to 0.022 percentage points. That is the fitted objective. Local error increased in 110/150 cells. When fitted on two quadrants and evaluated on the others, mean area error fell from 0.938 to 0.695 points but worsened in 57/150 cases. The split tests spatial transfer within each image, not new species.

**Use** — check near outline, individual stems, far density, actual trilinear sampling and motion. If area improves but a key branch disappears, change representation or use a local strategy. [Measurements](https://github.com/dlcksghl159/realism-lab/tree/main/studies/foliage).

## A missing channel can masquerade as poor geometry

**Empirical scope** — of 522 catalog entries, 521 had the selected 1k glTF variant. 95 descriptors triggered the JPEG/alpha signal. Metadata in 92 of those mentioned an opacity-related key. The signal can coexist with an intentional shader or a file in another format. No defect rate was measured.

**Observation** — in a controlled fern scene, separately supplied masks restored openings between fronds. Changing the cutout affects the geometry visible to camera, lights and shadows. Backlit transmission is a second experiment. See [intake](https://github.com/dlcksghl159/realism-lab/tree/main/studies/intake) and [render recipes](https://github.com/dlcksghl159/realism-lab/tree/main/studies/cycles).

**Use** — inspect variant, importer, material and rendered silhouette first. Check if the asset actually contains separate maps before spending on denser geometry.

## Motion through a wire guard

**Test.** A procedurally modeled fan splits camera and rotor motion into four paths. A 3 × 3 mean of a displayed Cycles render is the target. One changing sample supplies the input. In the [recorded design and results](https://github.com/dlcksghl159/realism-lab/tree/main/studies/motion), adding rigid motion at rotating edges reduced color and change error by 5.56% and 3.92% when both moved. After depth rejection and a neighborhood color clamp, color error **rose** 1.30% there. Thin wires and rotor transitions can overlap.

**Counterexample.** With everything stopped, a 0.5% depth gate rejected about 21% of old samples where wires only partly covered a pixel. We proposed reducing history at speed and softening checks at rest. Against the two-check baseline the rule lowered both full-frame errors on the two remaining paths. On the guard alone, change error **rose** 22.73% with only rotor motion and 3.49% on the combined path. All paths share a single scene, shutter model, speed and resolution. This is an internal check on reconstructed frames. No engine cost or perceptual improvement follows from it.

**Use.** Compare motion inputs with and without validation. Include the stopped interval, the moving feature and nearby static detail. Inspect the temporal error separately. Treat the speed rule as a candidate only after checking cut resets and lighting changes. [Explore the regression](https://dlcksghl159.github.io/realism-lab/?motion=spin&area=guard&methodA=object_both&methodB=joint#motion).

## An empty box corner can hold up a prop

On 165 rigid models a tight native box matched the upright support. For 15° tilts the median gap was 11.79 mm and p95 was 86.24 mm. On 213 other models the same angles gave 12.31 mm and 91.61 mm. These are differences under a geometric first-touch rule. The size, pivot, intended support and camera still matter. A fitted circular proxy for one rigid tire stayed within 0.35 mm over a sampled half-turn, while rotating its initial box produced gaps up to 124.25 mm.

Over 19,098 orientations with one shared rigid pose per model, hull and full-vertex minima agreed within 10⁻⁸ of each native diagonal. A 5 × 5 orientation cache could certify at least 22 of 24 shallow directions for only 87/165 models at a tolerance of diagonal/512. A 9 × 9 follow-up on other assets passed 175/213 on the fixed angles and 158/213 on 24 new directions, short of the 75% two-set target. Keep an exact fallback. The tolerance is an engineering choice. For the [design and results](https://github.com/dlcksghl159/realism-lab/tree/main/studies/ground), credit the Poly Haven models listed there.

For one plane across all 378 models on a Ryzen 5 7500F in Node.js 22, the warm median query batch took 5.004 ms on all referenced positions, 3.474 ms on unique coordinates and 0.330 ms on convex hull vertices. This omits preparation and rendering. Check the actual engine before choosing a cache. For a one-time placement a single scan avoids extra setup.

## One shadow can become four

On 540 bounce-light targets from 30 views of one building, four states selected with two sphere crops reduced median view-level log error 24.02% relative to nearest. Yet 134 individual targets became worse. In a synthetic counter scene a blend gave a hard shadow several edges. Refreshing the direct term reduced edge error by 42.46% at a 1° source, then increased it by 20.73% at 32°. A 16-sample full render won every narrow-source comparison against the update. No timing equivalence is implied.

Test a bright edge and a second visibility cell. Keep a current full evaluation in the comparison when practical. The measured image-space cache assumes a fixed camera and geometry. [Data and original photo sources](https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/photos.md).

## A clear cover and a raised word

A clear gauge nearly blocked the light with refractive caustics disabled. A shadow-only proxy recovered visibility. The ordinary path beat the proxy in nine bench cells with two 16,384-sample references. Under a harder light, display and scene-linear errors picked different candidates. Four short sequence checks favored the proxy for stability. Try both paths with your film settings before deciding.

A separate double outline was an air gap. A rigid move seated 22/30 extrusions. Splitting triangles at the folds of the curved labels and conforming the rest put all sampled points within the chosen limits. Check the visible fronts for buried relief. [Crops, shading controls and measurements](https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/dial.md).

## The moving center of a texture

A bounded three-pass correction beat bilinear on 72/72 fresh analytic flows, then increased median core error by 38.56% on a 512² cup field. Two iterations to refine the reverse characteristic reduced the core error by 95.89% against the original correction. Compare absolute errors and the rendered crop. Check shader precision on hardware. Absolute coordinates failed where a software renderer passed. Separately, an A/B/A pattern test found that a retained Cycles scene could reuse stale pixels despite an explicit update tag. [Study and shader evidence](https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/dye.md).

## Spend geometry where an error matters

In a static room, treating the controls as the most important geometry hurt five of eight early views. Spending triangles from matched depth and ID captures cut median paired mismatches 97.61% on 64 nearby poses at a similar budget. A more accurate solution of the independent loss table actually made 53 of 64 assembled shots worse against the earlier choice. Recast the finished scene, especially overlapping parts. [Technique](geometry.md) · [Counterexamples](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/geometry.md).

## Separate a better still from a steadier highlight

In ten new views of the same counter, local fill, reflection placement and occlusion together cut RGB error against Cycles by a median 28.25%. Surface detail made both spout views worse. On a moving grate one filter reduced color error by 37% yet increased change error by 15%. Record a camera move before accepting a still, keep the original when the decision rule fails, and time single frames separately from accumulation. [Ablations](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/rendering.md) · [Motion](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/highlights.md).

## Discovery bias

A seven-venue, four-period comparison of citation-ranked and seeded OpenAlex samples produced 3,735 distinct DOI records. The two routes shared 947. Only 20 of 28 matched strata had different sets. English title and abstract patterns surfaced 285 candidates unique to the sampled route and 271 unique to the ranked route. Neither list is a quality score. [Method and limitations](https://github.com/dlcksghl159/realism-lab/tree/main/studies/discovery).

For a new technique, trace a paper or standard to an implementation, a production constraint and a failure report. Record what each source actually supports, language, version and shared lineage. Translations and retellings of one algorithm are one line of evidence. Try one counterexample. Keep pilot fitting separate from evaluation. A stronger recommendation needs a new material or scene and a target-device run.

## Choose what to test

When the request leaves the direction open, start with a question a player can answer. *Which opening can I use while the camera pans?* Separate that from the creator’s decision about where to put the opening.

1. **Survey three routes independently.** Find a production constraint or bug report, a first-hand account from a player or operator, and a field that solves an analogous problem. Try a different language or platform. Mapmakers preserve gaps between strokes. Film crews expose a moving edge over time. Both change what to measure in a distant gate.
2. **Check what the search excluded.** Write selection criteria first. Record source, period, language, sampling rule, versions and whether you read an index, an abstract, an account or an implementation. Group repeats. Read some unselected entries by fixed stride or seeded sample as well as hits. Drop the biggest source and check which leads disappear. A high count can mean easy indexing. A low count can mean unfamiliar vocabulary.
3. **Look for an existing answer.** Search local notes by symptom and mechanism separately. Compare the affected player, failure, control and boundary. Reuse the exercise when these match. A new example earns a new test if it changes the decision under another condition. Preserve contradictory evidence.
4. **Pick a change you could reject.** Prefer a consequential breakdown the player can encounter, a plausible blind spot and a reversible test. Record an alternative and why you deferred it. Change one cause, keep the same view and input, and repeat on a condition you did not tune with. Measure the local loss, the overall result and the added cost. Identify which conclusions need player feedback.
5. **Return a small decision record.** State the question, outside lead, missing case, competing explanation, test, result, counterexample and what would reopen it. Label suggestions, simulations, captures and human judgments separately. Leave untested platform behavior open.

Before adding an exercise, ask **what would still look right if the answer were wrong?** Try a control outside the measurement. A [shared camera error](camera.md#check-an-anchor-outside-the-rig) can cancel in a projection. An [accurate average](clarity.md#did-the-right-light-change) can hide two switches that now look identical. A [balanced comparison](playtest.md#is-the-first-attempt-the-question) can reward practice when the first attempt is the one that matters.

[Our six-source comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/) found an icon problem outside every search group. [Korean art accounts](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/studios/) led to a shadow test the archive sample had missed. [Player reports](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/access/) changed the question from whether a label existed to which word a person could hear before an interruption. These examples show how to change the next test. They provide no estimate of the prevalence of any defect.

## Pick the next measurement

When several causes could explain one bad frame, list a clean replay and the alternatives before changing the game. Capture at the same moment, then deliberately change one input. A useful check can stay silent on most faults yet tell apart the last two explanations.

1. **Write what you can observe.** A screen coordinate, event ID or whether two lights still change separately will do. Define observations, resolution, cost and uncertainty before scoring. Reserve another device, camera path or recording for later.
2. **Try a control outside the failure.** Look through a fixed camera when testing a camera and target that can both be late. Park an object if either place or time could be wrong. Keep the direction of a miss when a leading and a trailing response are both plausible.
3. **Start from the [small example](../scripts/distinguish.tsv).** Save a private copy as UTF-8 tab-separated text. Keep `test`, `family` and `clean` as the first three column names. Give each alternative a column. One row is a check. Use short, discrete readings like `ahead`, `same` or `behind`. Use `?` when the observation is missing or unresolved. Group checks that could disappear together, for instance two readings from one camera.
4. **Choose the goal before the result.** Run the [panel comparison](../scripts/distinguish.py) from the skill folder with Python 3.10 or newer. Only compare similarly costly rows. The command enumerates all subsets of the requested size. Try `--count` first on large inputs, or narrow the active question. The output supports `--json`.

```sh
python -S scripts/distinguish.py scripts/distinguish.tsv --budget 4
```

| Goal | What the count means |
| --- | --- |
| `sum` | Total alarms across checks, counting repeated alarms on the same alternative |
| `alarms` | Distinct alternatives that differ from clean somewhere |
| `pairs` | Distinct pairs with a witnessed difference, including clean against each alternative |
| `surviving` | Fewest pairs still separated when one family of readings disappears |

Each comparison needs two known, different readings. Missing data can leave an alternative unresolved. The comparison uses exact text, so `0` and `0.0` differ. A family groups a shared failure route. It makes no claim of statistical independence. The tool shows each score’s range among ties and the first example in file order.

After choosing, **look for a reason to reject it**. Change the rate, input, scale and threshold independently. Recompute the clean replay. Try a plausible combination you left out. The same pattern can describe different problems across devices. Report ties and contradictions. If every row leaves two alternatives tied, add a different observation or say what is missing.

In [our buoy experiment](https://github.com/dlcksghl159/realism-lab/tree/main/studies/panels/), four broad checks detected all ten listed changes. They separated 44 of 55 pairs. Another four separated 53. A later set of five separated every listed pair on the first shot, then gave a wrong unique answer for an unlisted combination. Six other choices with the same initial score flagged the combination as unseen. A table can suggest an experiment. Verify the cause by changing it and checking the predicted result.

### When a cheap test chooses an expensive fix

List **acceptable actions** beside every plausible explanation. After a reading, intersect those lists across all remaining cases. Three cases can agree in every pair and have no action in common. Keep missing information explicit.

Price the setup, the work inside each capture and the worst case separately. Compare with a fixed order that stops at the first decisive answer. Then widen a mask, change the display or try an unseen blocker. In the [crane study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/price/) two sampled dots led to a blocked placement on 13 of 36 wider-cable replays. A direct check found 15 usable placements and left 21 unresolved. Inspect the actual edit when a wrong recommendation is costly.
