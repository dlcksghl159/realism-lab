# The comparison, before reading titles or scenes

Set on 30 December 2026 after [scope](scope.md) and only directory and release metadata. This is a working record, without independent registration.

## Draw

Use Mapbox GL JS v1.13.0. The [published package record](https://registry.npmjs.org/mapbox-gl/1.13.0) supplies revision `f87090b70b8a6fbde1a779c44933ce32bffc5d2c`. The [tag](https://api.github.com/repos/mapbox/mapbox-gl-js/contents/test/integration/render-tests/regressions?ref=v1.13.0) and [revision](https://api.github.com/repos/mapbox/mapbox-gl-js/contents/test/integration/render-tests/regressions?ref=f87090b70b8a6fbde1a779c44933ce32bffc5d2c) indexes agree on directory names and tree identifiers here. Keep [only tracker and identifier](frame.tsv).

There are 115 directories. Remove 31 native and one shaders reference to stay with one tracker. Of 83 JS entries keep the 82 matching `mapbox-gl-js#[0-9]+` in full. Exclude `5911a` while retaining `5911`. Sort numerically and draw the midpoint rank in each of twelve equal parts. The zero-based index is `floor((2j + 1) × 82 / 24)` for `j = 0…11`.

Keep 2533, 3010, 3612, 3723, 4146, 4573, 4928, 5576, 5947, 6548, 7032 and 8273. No replacements. Twelve limits manual review while spanning the range. Issue order need not be chronological, and evenly spaced ranks can miss clusters.

## Would I add the same test?

Imagine a designer with a working flat map preparing extra regression checks for a game map or an angled view. Record which of these concrete changes a source names. Keep the list narrow so that saving coordinates, sizes and zoom levels with every scene cannot win by itself.

| Code in priority order | Change from a simple still |
| --- | --- |
| tilt | View at nonzero pitch. |
| turn | Rotate the map by a nonzero bearing. |
| fraction | Use a specifically non-integer zoom level. |
| density | Change display pixel ratio from one. |
| offset | Give a line, symbol or layer a nonzero style offset or translation. |
| spin | Rotate an individual symbol by a nonzero style angle. |
| fade | Set a layer or mark to partial opacity. |
| crowd | Explicitly override overlap, placement blocking or edge avoidance for symbols. |
| path | Lay symbols along a line. |
| history | Change state within the test, including a camera move, data update or layer edit. |

For prose, require an explicit condition, including a named operation. For instance, zooming qualifies for history. It says nothing about fraction by itself. A symptom such as a displaced label does not license a style offset. For the scene, use direct literal values, including ones in testing operations. Check nonzero vector components, partial numeric opacity or literal color alpha, a true placement override and line placement. Exclude opaque expressions, alignment alone, source data outside the file, waits, and operations that only inspect. A configured value need not affect the picture. Keep all other clues in prose, outside these scores.

1. Read GitHub issue or pull request titles only, via a field filter. Freeze an original short observation and the set per identifier before reading any body. Preserve pull requests as a distinct group.
2. Read only each pinned `style.json` as data. No running, images, linked assets or tests. Freeze observations and sets. Exclude unavailable pairs from contrasts and log each failure. Keep poor matches and empty sets. Record any clear identifier mismatch separately.
3. Read [release lines](https://github.com/mapbox/mapbox-gl-js/blob/f87090b70b8a6fbde1a779c44933ce32bffc5d2c/CHANGELOG.md) containing the exact reference `#N` or `/issues/N` or `/pull/N` with a number boundary. Add explicit controls as a sensitivity check. A missing cross-reference says nothing about coverage under another issue number.
4. Withhold the original opening descriptions until now. For each condition found only in the scene after step 3, check for an explicit tie to the example, procedure or failure in the opener. Record support, absence or unreadability. A bare parameter in a pasted setup or a link alone is insufficient. No replies, linked demonstrations or descendants. This is corroboration within a record, with possible later edits. It gives no independent proof of cause.

Report paired differences in both directions, intersections, empty pairs and loss at each step. Compare the total number of common codes against every nonidentity cyclic shift of the second list as a mismatch check. A high score for mismatched records weakens the evidence for identity. No p-values or claims about the population. One reviewer sees the routes in this order, with unequal source lengths and no blinding.

## Choice and stopping rule

I expect fixtures to suggest view conditions while a title can preserve a movement missing from a still. Both expectations can fail. For one original game probe, take the first scene-only condition after step 3 with explicit support under step 4, by ascending numeric identifier then table order. If none qualify, say so. Try the first scene-only candidate as an exploratory hypothesis. If none remain, reverse the search direction, then use an uncoded clue as a last resort and label the change. Retain misses either way.

Write down the probe's rival predictions, independent negative control and a changed, held-out challenge before computing it. Compare a flat and a perspective case. A transfer failure is a result. Do not revisit the sample to improve the outcome.
