# Which part of the report survives in a test?

Read on 30 December 2026. Mapbox GL JS v1.13.0 supplies the frozen [directory](https://github.com/mapbox/mapbox-gl-js/tree/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions) and release text. Issue pages can change. The [scope](scope.md) came before the index. The [sampling and scoring plan](plan.md) came before titles and scene contents. We needed no fallback repository.

We took twelve rank midpoints from [82 eligible JS identifiers](frame.tsv). All twelve resolved to issues and all twelve had a readable scene. We obtained [title observations](titles.tsv) from a field-filtered GitHub API read, set aside [ambiguous readings](title-notes.md), then inspected [scene settings](scenes.tsv) in the pinned JSON. No assets, linked examples or upstream programs entered the experiment.

## The pairs

Each issue number links to its report. Scene cells link to the exact test. A dash or *none* means no match to the [ten changes](plan.md#would-i-add-the-same-test). For release lines a dash means no direct numeric cross-reference. A file can contain a useful test outside that list.

| Issue | Title | Scene | What the test configures | Direct release line |
| --- | --- | --- | --- | --- |
| [2533](https://github.com/mapbox/mapbox-gl-js/issues/2533) | — | [history](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%232533/style.json) | Apply a pattern to an existing filled layer during the test. | — |
| [3010](https://github.com/mapbox/mapbox-gl-js/issues/3010) | history | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%233010/style.json) | Hold the image view at zoom 20. | [1569](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/CHANGELOG.md?plain=1#L1569) |
| [3612](https://github.com/mapbox/mapbox-gl-js/issues/3612) | — | [fade, crowd](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%233612/style.json) | Fill with alpha 0.8 and permit text overlap and pass-through. | — |
| [3723](https://github.com/mapbox/mapbox-gl-js/issues/3723) | — | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%233723/style.json) | Lift the raster brightness floor to 0.5. No literal partial opacity. | [1382](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/CHANGELOG.md?plain=1#L1382) |
| [4146](https://github.com/mapbox/mapbox-gl-js/issues/4146) | — | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%234146/style.json) | Feed text to a numeric interval lookup with and without an explicit fallback. | — |
| [4573](https://github.com/mapbox/mapbox-gl-js/issues/4573) | — | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%234573/style.json) | Place opposite image edges at latitudes of magnitude 85.05113. | — |
| [4928](https://github.com/mapbox/mapbox-gl-js/issues/4928) | — | [density, history](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%234928/style.json) | Set pixel ratio to 1.1 and install an image and symbol layer during the test. | — |
| [5576](https://github.com/mapbox/mapbox-gl-js/issues/5576) | — | [crowd](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%235576/style.json) | Try an invalid anchor alongside valid ones while allowing icon overlap and pass-through. | — |
| [5947](https://github.com/mapbox/mapbox-gl-js/issues/5947) | — | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%235947/style.json) | Choose color by testing a numeric zero against zero. | [841](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/CHANGELOG.md?plain=1#L841) |
| [6548](https://github.com/mapbox/mapbox-gl-js/issues/6548) | — | [none](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%236548/style.json) | Repeat a point label in two matching layouts with ordinary collision policy. | [741](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/CHANGELOG.md?plain=1#L741) |
| [7032](https://github.com/mapbox/mapbox-gl-js/issues/7032) | crowd | [crowd](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%237032/style.json) | Permit icon overlap and require text with overlap disabled in that layer. Check before placement. | — |
| [8273](https://github.com/mapbox/mapbox-gl-js/issues/8273) | history | [history](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%238273/style.json) | Change the line pattern after setup. | — |

Only [four release lines](notes.tsv) name a sampled number. Their controls already occur in the titles. The 6548 line links through a pull request path, although the tracker entry is an issue. We kept the numeric match as specified. Other changes may have appeared under a different number.

## Which extra settings survived review?

Six extra scene conditions came from four reports. We then compared each with the **opening description** in that report. We required the same operation or condition. We excluded replies and did not follow example links.

| Report | What supports or weakens a new test |
| --- | --- |
| [2533](https://github.com/mapbox/mapbox-gl-js/issues/2533) | **Keep history.** The procedure starts with an existing fill and applies the pattern later. It calls for continued interaction. |
| [3612](https://github.com/mapbox/mapbox-gl-js/issues/3612) | The wording gives no degree of transparency and no text collision policy. Neither the partial fill nor the placement override cleared that test. |
| [4928](https://github.com/mapbox/mapbox-gl-js/issues/4928) | Browser zoom of 110% is a plausible lead for the ratio of 1.1. The steps also mention 90% and a reload. They neither measure pixel ratio nor specify an in-place image and layer addition. |
| [5576](https://github.com/mapbox/mapbox-gl-js/issues/5576) | A validity check for a computed option gives no reason to vary icon overlap. The extra setting could simply help expose several examples. |

Absence in [this audit](audit.tsv) is weak evidence. It cannot tell whether a setting is essential. Even the one positive match might owe everything to our strict reading of the verb for applying a pattern.

## Could the choice reverse?

Count one match for each condition shared by a title and its scene at the same identifier. Then shift the scene list by `k` places, so title `i` meets scene `(i+k) mod 12`. These are deliberately wrong pairings. Adding the matched release lines leaves the scores unchanged.

| Reading | Matched | Eleven different shifts in order | Only in prose | Only in scene | Both empty |
| --- | ---: | --- | ---: | ---: | ---: |
| Strict | 2 | 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1 | 1 | 6 | 5 |
| Permissive | 5 | 2, 0, 0, 1, 2, 1, 1, 0, 1, 2, 3 | 3 | 3 | 3 |

The strict pairing clears the best mismatch by one. Giving titles the [five more generous readings](title-notes.md) removes 2533 from the scene-only list. None of the three remaining scene-only controls has explicit support in the opening description. The first exploratory candidate would be the collision settings in 3612. **Whether the scene suggests an additional test depends on what the reader infers from a short title.**

We did not compare equally long descriptions. A single reviewer saw the titles before the fixtures. The checklist favors explicit settings and misses distinctions. In [7032](https://github.com/mapbox/mapbox-gl-js/issues/7032) both sources mention placement overrides. The [scene](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/test/integration/render-tests/regressions/mapbox-gl-js%237032/style.json) changes one overlap policy and inspects an early moment before placement. Our shared code hides those differences. The records come from a selected test directory in one project. No prevalence estimate or prediction of future failures follows.

[Back to the game test](README.md)
