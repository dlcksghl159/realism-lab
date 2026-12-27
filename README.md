# Realism Lab

**One agent skill for more believable 3D games.** Find the visual cue that breaks a shot, change one thing and see what survives movement.

[**Open the comparison lab ↗**](https://dlcksghl159.github.io/realism-lab/) · [Watch 18 seconds](https://dlcksghl159.github.io/realism-lab/media/realism-lab.mp4) · [한국어](README.ko.md) · [Get the skill](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip)

[![A camera, a forest floor and a wet street change under matched lighting. Click to move the divider yourself.](docs/media/preview.webp)](https://dlcksghl159.github.io/realism-lab/)

**Try the grip on the camera.** Switch off its normal map. The leather almost disappears, although its outline stays the same. On the fern, the first fix was a separate alpha file. On the pavement, water sits in the dips. Three plausible surfaces needed three different interventions.

[First contact](https://dlcksghl159.github.io/realism-lab/ground.html) · [12 matched comparisons](https://dlcksghl159.github.io/realism-lab/#compare) · [Live 3D](https://dlcksghl159.github.io/realism-lab/#live) · [Motion player](https://dlcksghl159.github.io/realism-lab/#motion) · [53 measured materials](https://dlcksghl159.github.io/realism-lab/#materials) · [Brush direction](https://dlcksghl159.github.io/realism-lab/?study=direction#materials) · [300 field notes](https://dlcksghl159.github.io/realism-lab/#library)

## Install one skill

Paste this into [Codex](https://developers.openai.com/codex/skills/).

```text
$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/main/skills/realism-lab
```

Or inspect [the source](skills/realism-lab/SKILL.md) and extract the [release ZIP](https://github.com/dlcksghl159/realism-lab/releases/latest/download/realism-lab.zip) into `~/.agents/skills/`. You should have one `realism-lab/SKILL.md`. Pick one installation method. If the new skill is missing, restart Codex.

Open your project and try a specific request.

```text
$realism-lab The camera looks like plastic when I walk past it.
Find the cause, make a reversible fix and compare the same moving shot.
Keep the frame budget at 16.67 ms. Tell me where the fix fails.
```

For a new scene, ask for a small playable route with a scale reference, a grounded prop, a moving highlight and an interaction. For an existing scene, pass the asset, capture, project or replay path that shows the failure. The skill works through the tools available in your project. Access to the engine is needed to edit or run it.

The portable folder contains instructions, eight reference pages, seven local command-line tools and a small JavaScript module. You can use the guidance without downloading scenes or installing a renderer. Python 3.10+ runs the scripts. Image comparisons need Pillow. Alpha and sequence tests also need NumPy. Rigid placement needs NumPy, with SciPy optional for reducing support points. The scripts read local files without uploading them.

## See what changed

| If the failure looks like… | Start with… | Direct evidence |
| --- | --- | --- |
| A toy-sized, floating object | Real units, lens, contact and shadow origin | [Build a slice](skills/realism-lab/references/build.md) · [Light and space](skills/realism-lab/references/space.md) |
| Painted-on leather or flat brass | Separate the normal, roughness and metalness inputs | [Camera test](https://dlcksghl159.github.io/realism-lab/?scene=desk&pair=no-normal_mapped#compare) |
| A square reflection on brushed metal | Compare two widths, then rotate only the tangent | [Direction test](studies/direction) · [glTF width check](skills/realism-lab/references/surface.md#when-the-reflection-stretches-along-a-surface) |
| Thick, square or vanishing leaves | Trace opacity, then isolate transmission and distance filtering | [Fern test](https://dlcksghl159.github.io/realism-lab/?scene=grove#compare) · [Mask study](studies/foliage) |
| An evenly glossy road | Separate damp stone, water height and surface normals | [Street test](https://dlcksghl159.github.io/realism-lab/?scene=street#compare) |
| Shimmer, trails or hitching | Check the moving light, history rejection, and time between frames | [Motion checks](skills/realism-lab/references/temporal.md) · [GPU test](studies/runtime) |
| Skating feet on a moving lift | Measure a planted point relative to its support | [Contacts and timing](skills/realism-lab/references/contact.md) |

The stills and film are Blender Cycles renders of original layouts with [credited CC0 assets](ATTRIBUTION.md). Some controls deliberately remove information. Use the single-input comparisons before assigning cause. The interactive camera is a smaller Three.js scene. Its lighting and renderer differ. No offline render is presented as gameplay footage.

## Why does the wheel float?

[![At the same angle a wheel can hang above the floor or stay in contact. Click for frame controls.](docs/media/ground/turn.webp)](https://dlcksghl159.github.io/realism-lab/ground.html)

**Scrub to frame 22.** An empty corner of the rotating box holds the tire **124.25 mm** above the floor. At frame 45 both methods agree. On this particular rigid tire even a fixed radius kept the gap below 0.35 mm over all 91 sampled poses.

A broader test covered **378 static models and 19,098 poses**. A convex hull preserved the lowest projection within numerical tolerance. Two approximate caches missed the targets we set in advance. A prepared hull query took a median 0.33 ms for the whole set on one Ryzen 5 7500F, compared with 3.47 ms for all unique positions. This excludes hull construction and rendering. Use the skill to measure your own model, write a placed copy or export support points to use in a game.

[18-second film](https://dlcksghl159.github.io/realism-lab/media/ground/first-contact.mp4) · [Toggle the shadow](https://dlcksghl159.github.io/realism-lab/ground.html#shadow) · [Try the shapes](https://dlcksghl159.github.io/realism-lab/ground.html#explore) · [glTF and JavaScript recipe](skills/realism-lab/references/evidence.md#rigid-support) · [Methods and data](studies/ground)

## Follow a blade through a wire guard

[![An enamel desk fan turns on a sunlit workbench. Watch the matched tests.](docs/media/motion/cover.webp)](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.mp4)

**When should a pixel forget its past?** First, watch a blade leave a trail. Then stop the entire scene. A depth check still throws away 21% of old samples where the wires partly cover a pixel. We tried shortening the memory at speed and relaxing checks at rest.

On the two remaining paths, the rule reduced full-frame color error by **30.43%** with just the rotor moving and **23.52%** with just the camera moving. Frame-to-frame change error fell by **1.00%** and **3.68%**. Look closer at the guard. Its change error rose **22.73%** with rotor motion alone and **3.49%** with both moving. This was a controlled reconstruction of one rendered scene. The scores measure distance to a nine-sample reference.

[Watch the film](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.mp4) · [Orbit the fan](https://dlcksghl159.github.io/realism-lab/?model=fan#motion) · [Get the animated GLB](studies/motion#reuse-the-prop) · [See the failure](https://dlcksghl159.github.io/realism-lab/?motion=spin&area=guard&methodA=object_both&methodB=joint#motion) · [Run the 18-frame example](studies/motion#try-the-skill-on-real-frames) · [Inspect the design and results](studies/motion)

## One floor changed the result

We tried a common idea for tiny specular highlights. Raise roughness when neighboring normals diverge. Across 64 new material pairs, the **mean error dropped 72.84%**, but **35 materials got worse**. A single parquet accounted for 88.36% of the original error. Remove it and the apparent benefit disappears.

[Remove the floor yourself](https://dlcksghl159.github.io/realism-lab/#findings) · [Inspect the 2,944 measurements](studies/filter/snapshot/measurements.csv) · [Read the assumptions](studies/filter)

## One more camera angle didn't solve it

![Four fits of a real green wrap. The fourth retains the darker color lost in the middle two.](docs/media/probes/cc_green_malachite.webp)

Left to right, the spheres use **processed measured RGB**, a one-angle fit, a three-angle fit and a three-angle fit with side lighting. Each fitted material gets 24 observations. Moving half the lights outside the viewing plane reduced off-plane scaled error for 50 of 53 materials. On the original plane just 26 improved. Try brushed aluminium to see a streak the simplified model still misses.

[Explore the four-way comparison](https://dlcksghl159.github.io/realism-lab/#materials) · [Recalculate the fits](studies/reflect) · [EPFL RGL database](https://rgl.epfl.ch/pages/lab/material-database)

## Turn just the surface direction

[![Brushed aluminium. Measured reference, equal widths, fitted direction, and a 90-degree rotation under identical lighting.](docs/media/direction/aniso_brushed_aluminium_1-48.webp)](https://dlcksghl159.github.io/realism-lab/?study=direction#materials)

The measured highlight stretches horizontally. One roughness leaves a square. Two widths recover much of the shape. Turn the tangent by 90° and the streak flips. Fitting both widths and an angle improved shape **and** scaled response on 5 of 8 labeled materials at 48 samples. At 24, only 3 improved on both. Limiting the orientation to two known axes helped on 6 of 8 at that lower budget.

[Switch the fitting budget](https://dlcksghl159.github.io/realism-lab/?study=direction#materials) · [See the copper failure](https://dlcksghl159.github.io/realism-lab/?study=direction&brush=aniso_copper_sheet&budget=24&score=scaled#materials) · [Design and results](studies/direction)

**v0.2 correction** — repeated evaluation of the original RGB inputs varied on our setup. We changed the numerical reader, reran the fits and documented the [changed values](studies/reflect/README.md#correction-in-v02). The original one-view vs three-view result is now 41/53. The side-light counts above held.

## Reproduce and challenge the results

From a clone, replay the saved studies offline. The standard-library checks do not download assets. Optional image tests run when their libraries are installed.

```sh
python tools/check.py
python tools/package_skill.py
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

Open [localhost](http://127.0.0.1:4178/). The web demo is already built. The [study index](studies/README.md) separates source acquisition, controlled renders, analytic tests, measured references and hardware timings. The [contribution guide](CONTRIBUTING.md) explains how to report a result that disagrees.

The bilingual field notes contain original test ideas. Labels distinguish caption segments, article or book excerpts, talk descriptions, technical notes and abstracts. Separately, a [literature discovery study](studies/discovery) screened 3,735 distinct DOI records by title and abstract patterns. A screen, a reading note, a rendered comparison and a validated performance result support different conclusions.

[MIT software and instructions](LICENSE) · [CC BY 4.0 research and comparisons](https://creativecommons.org/licenses/by/4.0/) · [Asset, data, font and library credits](ATTRIBUTION.md)
