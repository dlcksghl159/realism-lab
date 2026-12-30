# Before running the searches

One artist has time for four short notes. Their brief is **check the game camera**. Which intervention gets a prototype? Compare the same note IDs under different word choices. Then inspect cases where a change of wording offers a genuinely different test.

This is an internal design record. We wrote the split, rubric, terms, scoring and stopping rule before coding the held-out exercises or scoring that slice. The author had worked on the Chinese editions. The split holds out IDs from query development in this experiment. It cannot make the lab unfamiliar with its own work. There is no external registration or independent relevance panel.

## What stays fixed

Use all 1,000 IDs in the [English catalog](../../docs/notebook.json), joined in order to the eight [edition tables](../../docs/library/text/). Hash the UTF-8 string `parallax-search-1|split|ID` with SHA-256, sort by ascending hexadecimal digest and use the first 500 for development. The last 500 supply every evaluation pool. The unit is an ID. Proposals can share a source or a design. The editions are rewrites of the same proposals and include work by the same authors, without independent native-speaker validation.

The [earlier search](../discovery/) varied the way we collected papers. The [heading map](../horizon/design.md) varied the stream and topic rule. We hold the proposed tests fixed. Camera work spans steering, alignment and appearance, and produces a visible counterexample we can check without a particular controller. We passed over illumination for this pass. In development, English `light` picked up `highlight`, both a material cue and a way to mark a choice. A second literal probe for `lighting` would add no hits.

Use exactly [these terms](queries.tsv). The first asks for a camera in a game, the second for a view. These are editorial approximations. During development we examined English examples and edition counts. In the two Chinese editions, 镜头 and 鏡頭 returned 34 and 29 development notes. The technical alternatives 摄像机 and 攝影機 returned 0 and 14. Keep the first pair as the main terms and report both alternatives, plus 相机 and 相機, separately.

Compare one literal substring per edition to English. Also hold English `camera` fixed, add exactly one word in one edition and take the union by ID. The main comparison uses Japanese カメラ because the [earlier map](../horizon/) explicitly paired English and Japanese. Compare it with spending that second query on English `view`. Report the full grid, including every second-edition view and the duplicate English camera. No winner selected after seeing the counts.

Normalize each field and term with Unicode NFKC and case folding. Keep letters, numbers and combining marks, collapsing other runs to one space. Look inside title and test separately. Do not stem, drop accents, index creators, mix in keywords or borrow an English fallback. This is a screen of the descriptions. The [public search](../../docs/library/edition.js) also uses aliases, ranking and original fields.

## Code the action first

Read **only the English exercise** for each held-out ID in hash order, leaving out its title and metadata. Before scoring, record one primary action, an optional borderline action or a pass. Record short reasons for positives and borderline decisions. Read the test as written, without assuming that every change in object pose requires moving the camera.

An eligible test actively changes the game view or its control, explicitly checks a mapping between world and view, or requires a defined stress angle such as a grazing view. A distance change, deliberate sweep or comparison between views qualifies. Merely fixing a camera, reviewing one normal play view, a motionless distance specification, a source photograph or a narrative point of view does not. When the exercise leaves that distinction unresolved, code the plausible family in lowercase and exclude it from primary results. In mixed cases classify by the quantity being judged. Break remaining ties in this order.

| Code | What the proposed trial checks |
| --- | --- |
| P | Projection or registration. Compare a ray, projected offset, parallax, viewpoint-dependent aim, world-to-screen alignment or a projected selection with its intended location. |
| R | Camera rig or control. Change follow, lens, shake, view steering or camera assistance and inspect the camera response or its effect on play. |
| M | View-dependent material or light. Inspect shading, gloss, refraction, a reflection or another optical cue while changing viewpoint or at an explicit stress angle. |
| D | Detail and visibility. Check shape, layer order, obstruction, legibility, motion artifacts or image stability under the change of view. |
| C | Cost. Stress timing, streaming or memory by moving the view when this is the primary measurement. |

A dash rejects the item for this question. A miss is relative to this editorial coding. No label establishes that the original source contains a result.

## Decide under a fixed reading budget

For every pool, report IDs added and lost against English camera, eligible counts by family and the exact expected number of families seen in four distinct draws without replacement. Treat orders as equally likely to remove any advantage from storage order. This estimates a specified lottery over our own shelf. It says nothing about a real reader’s order or satisfaction.

For each draw of up to four, advance the unique family with the most eligible notes only if it has at least two. Defer on a tie, a single example or an empty list. Ineligible notes consume slots. Enumerate multiplicities exactly with combinations. Report the most likely outcome **including deferral**, and the leading family among decisions. Report ties. Repeat at two and eight reads. The rule is one hypothetical way to ration attention. Two mentions may describe the same technique.

Keep negative findings. An unchanged leading family is a null for that comparison. A high deferral probability or a gain in IDs accompanied by lower expected breadth is evidence against spending that budget on the extra query. A new branch in the full union can still be worth examining.

## Challenge the result

- Suppress titles. Then count lowercase judgments as eligible in a separate pass. Check the English expansion with a word start required for `view` so that an embedded match such as `review` cannot count. This last change is a sensitivity check for English alone.
- Duplicate the English query. It must add zero. Now deliberately break alignment. Within each original topic, rotate the donor hit flags through every nonzero shift in hash order. Report the expected added eligible IDs outside the original English pool, adding expectations across topics. A duplicate can appear to discover something after this error. The rotation retains topic and hit counts. It supplies a diagnostic with no random-language or significance claim.
- Check an empty pool, a tie, a single eligible draw and an exhaustive small example against the counting code. Check that the ID join rejects a swapped row.

## Which lead earns a second test?

First inspect eligible IDs absent from **both** English terms that a camera term elsewhere retrieves. Then try the other editions’ view terms. If neither gives a feasible new case, relax the English exclusion to camera alone and label the change. In each tier prefer P, then M, D, R and C, breaking ties by the digest with `read` in place of `split`. Start with projection because one exact construction can often expose the same error in a flat scene and in perspective.

Read both versions and verify the action. Keep false friends and real misses in the record. For the follow-up require a specific intervention, a counterexample, a way to check both 2D and 3D and a relevant primary source in its original language. Skip a case if an existing study already tested that intervention and boundary, if it needs unavailable human or device data, or if it duplicates the parallel work on XR, point rendering, practice, weather or timed signals. Log skipped predecessors. If none qualifies, report that. Do not expand the vocabulary to force a follow-up.

Write the technical comparison before running it. Keep the editorial screen separate from all new measurements.
