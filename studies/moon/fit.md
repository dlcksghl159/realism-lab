# The missing middle frame

The legs clear the shell when the beetle is closed. They also clear it when the beetle is open. In between, a gold knee comes straight through the lacquer.

[Watch the 7.2 s comparison](https://dlcksghl159.github.io/realism-lab/media/moon/hinge.mp4) · [Text track](../../docs/media/moon/hinge.vtt). The gold span marks the leg crossings on the high budget model. The moving pointer follows the source timeline through a pause and a reverse. See the [source edition and the lighter download](../web-film/second/), including [what can happen when seeking](../web-film/second/browser.md).

| Swing | Lift and swing |
| --- | --- |
| ![Right rear knee coming out through the green cover.](../../docs/media/moon/caught.webp) | ![The same knee passes below the lifted cover.](../../docs/media/moon/clear.webp) |
| The upper leg disappears inside the lid. | Follow the full link to its socket. |

Blender Cycles, frame 32 on a 60 fps timeline, same camera and lights. The right model also has a shorter front trim and a narrower body plate. The first test below isolates the rise. These are close inspection renders. There is no walking during the test.

## 1. Find a pose that fails

We saw a crossing in the first side render. We kept the leg lengths and moved the hip sockets and feet outwards. That fixed the closed pose. It made the **number** of poses that crossed a leg slightly worse.

[Plan](hinge-plan.md) · [Intersections](hinge.py) · [Observations](hinge-runs.json) · [Score](hinge.json)

Count one pose if either cover intersects a leg on its own side. Each row samples 61 poses from closed to open. The three columns are the same design in increasing detail. The figures count samples on a path, not seconds of play or independent trials.

| Sockets and path | Low | Medium | High | First and last pose on high |
| --- | ---: | ---: | ---: | --- |
| Recessed, swing | 43 | 44 | 44 | Crossed / clear |
| Recessed, rise 7.2 mm then swing | 16 | 17 | 17 | Crossed / clear |
| Recessed, rise 11.5 mm then swing | 10 | 11 | 11 | Crossed / clear |
| Wide, swing | 45 | 46 | 46 | Clear / clear |
| Wide, rise 7.2 mm then swing | 0 | 0 | 0 | Clear / clear |
| Wide, rise 11.5 mm then swing | 0 | 0 | 0 | Clear / clear |

Both changes mattered. On the wide rig without a rise the fine mesh first crossed a leg at sample 8 of 0–60 and last crossed one at 53. The smallest successful rise we tested was 7.2 mm. It needs that much extra headroom and takes the first 36% of the path. We added a telescoping post. A designer could also recess the leg or change its pose.

## 2. Widen the list of parts

Lifting solved the specific leg problem, but the covers still went through **each other**. These are new questions prompted by inspecting the result. The [second plan](yoke-plan.md) records which measurements we had seen. We added the body, internal wheels, watch hands and the intended overlap with the moving post. These tests used the wide sockets and 7.2 mm of lift.

| High detail, 61 poses | Lid through lid | Lid through fixed body | Lost coupling |
| --- | ---: | ---: | ---: |
| Original trim | 38 | 13 | 0 |
| Shift each lid 0.55 mm outwards | 0 | 11 | 0 |
| Cut back the front trim | 0 | 2 | 0 |
| Both | 0 | 1 | 0 |

All twelve [combinations](yoke.json) across the three budgets failed at least once. The right lid's remaining contact at rest was near the first abdominal plate. The [third test](taper-plan.md) kept the shorter trim, removed lateral travel and doubled the sampling density. Narrowing that plate by 1.68 mm on each side changed the body crossings from **1, 2, 3** to **0, 0, 0** out of 121 poses. Both posts still intersected their respective mount. [Plate results](taper.json)

## 3. Make the exported animation fail on purpose

[Import plan](roundtrip-plan.md) · [Exporter](clips.py) · [Consumer](imported.py) · [Recorded overlaps](imported.json.gz) · [Scoring](import_score.py)

Export nine binary glTF files. Each contains one second of motion, 31 keys, 29 separate mesh objects and 26 materials. Verify with [glTF Validator](https://github.com/KhronosGroup/glTF-Validator). All nine had zero reported errors or warnings. Then import in Blender 4.5.11 and test the evaluated triangles at 241 instants including both endpoints. Check the two pivots and two off-axis markers at both ends. The largest recorded discrepancy against the intended marker positions was below 0.00001 mm. This is a check of transforms on the same model.

| Imported clip | 33,524 triangles | 102,516 triangles | 199,752 triangles |
| --- | ---: | ---: | ---: |
| Sweep, wide sockets only | 180 | 184 | 185 |
| Open, fitted shell with two stages | 0 | 0 | 0 |
| Ease, same fit and eased stages | 0 | 0 | 0 |

These numbers count samples with **a leg crossing**. The defective clip deliberately retains other faults. All six fitted files also cleared the opposite lid, fixed body, hands and wheels without losing a post in any sampled pose. [All pair groups](imported.json)

A valid file can play a broken animation. Start a regression check with a known collision. If the tool misses it, investigate the clip, transform order, units, sample times and node selection first. Check motion again after any engine-side compression or interpolation change.

## What the probes cannot see

The first three studies cast finite edges against triangles from both directions with Embree. The Blender test instead asks two evaluated surface trees for overlaps. Edge counts and face counts are different quantities. We compare the presence of a hit in a pose. Neither probe proves clearance between samples or inside a solid. Touching, coplanar faces and nearly coincident points depend on numerical tolerance. An overlap at the mounting post is an intentional visual connection in this model. To inspect a real bearing measure clearances directly.

The fixture does not move the legs, wheels or dial hands during the swing. Environment contact, arm-to-arm contact and correct gear meshing are outside its scope. [Use the probe in a different scene](../../skills/realism-lab/references/clearance.md) or [rebuild these runs](README.md#rebuild-the-lid-study).
