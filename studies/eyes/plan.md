# Before reading the experiments

This is a targeted methods review and a check on stimulus design for [the night loom](../shuttle/). No participants, recruitment or outside contact. Begin with the question the viewer must answer. The person who can tell that something moved may still lose its identity, misread a mark or miss a misalignment.

## Four decisions

1. **Small moving objects.** When can people keep track of a moving item and when do they lose it? Seek an active or game-like tracking task, plus a challenge involving speed, spacing, size or a second judgment.
2. **Registration.** Under what comparisons do people notice a change between intended and displayed motion or alignment? Seek a direct perceptual response and a case where a task score or interaction mode changes the conclusion.
3. **Pose and identity.** When do motion, body form and viewpoint let observers recognize an action, person or pose? Keep those response types separate.
4. **Oblique or cluttered views.** Which features of a slanted or crowded scene change judgments? Seek an interactive or visualization task and check the rival explanation of visibility or occlusion.

## Search and admission

Use live web search and follow promising primary links. Search by task verbs and observable failures, then deliberately look for nulls, costs, reversals and dependent replications. Try at least two languages in addition to English, including a Japanese or Korean route. Seek teams working in different regions. A paper's language, a lab affiliation and the population sampled are different facts.

Aim for one or two informative comparisons per decision. Prioritize an openly readable primary report with participants, stimulus and timing, manipulation, response, and a result tied to that response. Prefer a second independent group that challenges the first or changes what we would test. Stop after a usable comparison and a serious attempt to contradict it per decision, or after documenting a concrete coverage gap. A decision may remain open. This is a purposive sample. It cannot estimate prevalence or give an unbiased average effect.

Record selected search opportunities, terms, links, access and inspected portions, including consequential exclusions. Snippets and summaries can point toward a paper. They cannot support its detailed findings. Use legal open publisher or author copies. Distinguish paper text from a figure actually inspected, and full methods from partial access. Record sample exclusions where recoverable. Use quantitative findings only with the exact task, comparison, units and sufficient conditions to interpret them. Prefer a qualitative statement to guessing a graph value.

Trace shared authors, laboratories, tasks and reused data. Count a project page, paper, translation or conference version with the same data as one source of observations. Mark connected experiments as related even if responses were newly collected. Treat an insignificant difference as unresolved unless the design supports equivalence. Keep the strongest rival and what each comparison cannot tell us. Give a next test for the game guides even if an attractive analogy fails.

## A separate test of our questions

Use the openly inspectable [loom geometry](../shuttle/loom.py) and [two ink tiles](../shuttle/samples.py) read-only. Check physical information in candidate stimuli. No eye or player model.

- **Peg order.** For the original left-to-right pass, enumerate the answer across flat, turning and fixed views, both speeds (4 and 5), both tiles and all three grid rules. Check a constant reply and a reader using only the leftmost peg in the initial pose. Record the first sampled crossing separately.
- **Two flashes.** Add a three-cell diagonal stitch in the moving inlay. Ask whether it has the same slant twice. Cross both slants at both flashes equally, giving four sequences per setting. Use one frame per flash, eight frames apart, with first frames 4, 8, 12, 16, 20, 24 at the requested five frames per second. Keep every other frame identical for the four sequences. This tests a tiny mark and a memory judgment. It cannot isolate eye tracking.
- **Visibility controls.** Put a 3 × 3 square at local X from 48 to 51 and Y from −1 to 2 using half-open cells. Try a second location three units higher, clear of the front peg. In the original dither, lower the request along the selected diagonal from 11 to 5 white positions out of 16. Also try forcing black stitches and a white field at the same locations. Compare both interventions separately and in combination. Keep depth, projected size and occlusion. Enumerate all sixteen tile origins and keep the displayed origin separate. If neither repair works, report the failure before designing another one.
- **What can answer the question?** Group the four response labels by identical displayed information at the known setting. In each group take the larger label count. Divide their sum by four. Do this for one flash, the pair of visible images, and just their total white counts. A single flash should give one half. A collision at either flash makes the pair unanswerable above that level. Check both directions of the mark at both times. Count pairs admitting a brightness shortcut separately. Equal weights are a property of this counterbalancing scheme.
- **Decision.** Before timing people, require physical distinguishability at both flashes in every retained condition, no useful single-frame cue, and no solution from just the two white counts. Prefer keeping the original dither if it passes. Keep failing settings in the record. A viable protocol still needs reader testing for ceiling, floor, fatigue, framing and display scale. A failure here should change the proposed study before anyone is asked to try it.

Save machine-readable evidence, a small offline Python standard-library check and a plain-English decision. Later additions must say what was already known when they were chosen.
