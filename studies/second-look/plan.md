# Which image would you ask for next?

A screenshot can rule out a correct build and still leave two repairs on the table. Suppose a tester can send a few more frames. Would you ask for the final score, a moment between two events, or a run at another station? What do we lose if every picture becomes a single **different from reference** flag?

Use the six [Lookalikes](../lookalikes/) games. For each we have a working game, a valid alternative and two known faults. Those files and their judgments were [fixed in advance](../lookalikes/before.md). We have read the tickets, implementation notes and grading examples, seen pictures and begun the separate assistant comparison. Some attempts have already reported findings. The samples below are **chosen with that knowledge**. We are recording this plan before running the new image comparison. Only the existing games and their known variations will be measured.

## Why these comparisons?

- [Shin, Yoo and Bae](https://dshin.info/assets/papers/d-mutation.pdf) study whether the sets of tests that expose individual mutations tell them apart. We use that idea with two handwritten defects per game. We compare a binary result with the information in the actual pictures, using the same captures for both.
- [Just and colleagues](https://homes.cs.washington.edu/~rjust/publ/state_infection_issta_2014.pdf) discuss how an internal change may fail to reach observable output and how different changes can have the same effect. Keep the two broken images in a direct comparison. One can record the two broken versions as failures while discarding the difference between them.
- [Wube's production account](https://www.factorio.com/blog/post/fff-188) discusses differences between two simulations of the same tick and asks for context alongside the report. We borrow the timing question. Repeat with adjacent tests, and intentionally compare pictures from neighboring moments on a working build.
- The [conformance testing chapter](https://www.cmi.ac.in/~madhavan/courses/verification-2011/holzmann-book-1991/ch9.pdf) distinguishes the ability to start from a known situation from the ability to tell states apart. Use reproducible resets. Make one test include a second starting station, with the same unit of movement.

This measures a small recorded set. It does not establish that an arbitrary program has a unique defect or that a player can see the difference.

## Eight opportunities in each game

Replay the initial script, valid alternative and two faults from [the fixed version](https://github.com/dlcksghl159/realism-lab/tree/07119eaf2582eb7a62fffa3c6938c99cdeefafc1/studies/lookalikes). Each sample starts from the game's documented replay. All time steps below are integers at 60 Hz. The bold sample stands for one likely picture attached to the report. We selected those pictures ourselves.

| Game | Hold these inputs constant | Candidate pictures in order |
| --- | --- | --- |
| A | Dawn, right 76, then left | Left for 0, 1, 7, 14, **30**, 36, 52, 68 ticks |
| B | East wind, F at 96 | Flight ticks 96, 150, 231, 233, 320, 352, 353, **400** |
| C | Idle 30, right for up to 130 ticks, then coast at rest | Total ticks 101, 102, 103, 115, 130, 160, 185, **215** |
| D | Select the station. Feed as far as it permits without exceeding the desired travel, then trim. No Ping. | Remaining 0.01 mm steps at Shelf **0**, 1, 4, 5. Then Trench 1, 4, 5, 8 |
| E | Charge 44 at the high camera | After release 62, 63, 67, **68**, 69, 71, 72, 92 ticks |
| F | Eastbound, Space at 0, no exposure | Ticks 50, 119, 120, 121, 150, **190**, 241, 290 |

For each candidate also take the next tick under the same input schedule. In D take **one more open step** instead. That changes travel, not time. Show D separately when counting neighboring images. When two slots give the same moment, keep both slots in their respective sets.

## Measurements to retain

Capture complete canvas pixels at native size in Chromium, 1280 × 900, device scale 1. Compare within the same browser and configuration only. Use two independent page loads and reverse order on the second. Compare all six build pairs per sample and compare each build with its own repeat. Set aside any family with unstable decisions before analysis. Record any inability to capture or discrepancies, including a change below the main threshold.

1. Count pixels with any different RGBA channel. Keep this exact test as a sensitivity check. Flag transparent output for review.
2. For the **primary** rule average RGB over disjoint 4 × 4 blocks anchored at top left. Keep partial blocks. Compare exact means in encoded 8-bit channel units. Call two pictures different when at least **16** blocks have a channel changing by at least **12**. Also report the result at **64** such blocks. These operational cutoffs suppress small differences. They have no perceptual calibration. Pairwise tolerance may fail transitivity. Never merge a chain of almost matches.
3. Use the clean and alternative as a control. An opportunity with a direct difference between the two is ineligible under that rule. For a robust comparison with a faulty build require both controls to differ from it. Distinguishing the two faulty pictures directly requires comparing those two pictures.

## Three tasks, three minimums

Evaluate all 256 subsets per family, including empty. Seek the smallest **number of requested images**, with a tie broken by the lexicographically first sequence of indices. Give the number of tied smallest sets. A full set can be insufficient. Treat the number of samples as cost. A second station may cost more in practice.

- **Detect** both defective builds. For each fault, at least one selected image must differ from both controls.
- **Identify from flags**. Also require at least one selected opportunity where only one fault differs from both controls. This gives three different binary response patterns. With a tolerance rule this is a comparison of labels, even where the faulty pictures might be close.
- **Identify from images**. Require detection and at least one selected opportunity where the two defective images differ directly. The goal is to retain a witness for each necessary pair. An observer is given the candidates and synchronized controls. One visible difference does not name a source line.

Report the outcome of the single nominated picture first. Then compare minimum sizes and failures. Shift every selected slot to the neighboring opportunity and keep the choices fixed. Also solve the selection problem afresh on those neighbors. As a warning about registration, count clean pictures that differ from their own neighbors. Handle D separately. Repeat using the other two rules.

Verify the subset results with a separate implementation. Repeat in at least one other browser using only comparisons within that browser. Keep the Chromium decisions even on disagreement. Explore a case where one image is insufficient and a contrasting success when available. If the binary and direct choices agree everywhere, show that finding and try a different moment or condition separately. Keep the reporting link back to the games and all the controls.
