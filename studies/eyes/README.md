# Could you answer without seeing the stitch?

[Observer research](observers.md) · [Selection and first test](plan.md) · [Reversal](edge-plan.md) · [Replay and data](replay.md)

In [The night loom](../shuttle/), which peg does the point pass first? **Always answer “round” and you get every pass right.** The leftmost peg in the opening still gives the same answer. The question is useful for explaining the animation. It cannot show that anyone followed the shuttle.

So we tried to design a question that forces a second look. Flash a tiny diagonal stitch on the moving nose twice, eight frames apart. Was its slant the same both times? We tested the information in possible frames. **No one took this test.** The existing demo displays the ordinary inlay, without the flashes.

![The same three-by-three area in the frame before a flash and for two possible slants. Bayer gives identical patterns, twill gives 7 or 5 white dots, opaque strokes over Bayer change 1 or 3 dots, and the solid band changes 3 in both cases.](stitch.svg)

These are enlarged source pixels. The two flashes at frames 4 and 12 give the same example. Use the flat pass at speed 4, move the grid with the pan, use the default tile origin and raise the stitch above the front peg. The middle columns show the two possibilities for **one** flash. Compare each with the previous frame at those screen coordinates.

## Three ways a test can mislead us

1. **The alternatives can disappear.** The first row asks for different diagonals, but the printer draws the same dots. In the second row, counting white dots alone distinguishes the alternatives. At the displayed origin, the [original placement](summary.tsv) across both tiles loses a distinction in 108 of 216 settings. In the other 108 a lookup using the two white counts can answer perfectly. Raising the stitch alone leaves 106 losses and 110 count solutions.
2. **Equal brightness can still give away the answer.** Black strokes on white pass the original tests across all 3,456 settings per placement. But in the third row, one alternative changes a single dot and the other changes three. On [a denser schedule](edge-summary.tsv), the counts of changes into and out of each raised flash suffice in 318 of 864 settings at the displayed origin. The usable times also differ by rule. Half of the twelve combinations of view, speed and tile have [no shared first frame](matched.tsv) across all three rules.
3. **A balanced binary answer can hide a partial solution.** [After seeing those results](selection.md), we chose four shared starts in one turning shot. All three rules give a count-only lookup eight correct same-or-different answers out of sixteen. Ask for the two slants in order and the same information can identify eight ordered pairs under two rules, only five under the third. The counts can reveal one slant even where the pair comparison is balanced.

These are exact lookup scores with the setting known and all four sequences equally weighted. They say nothing about whether a reader would notice or use those cues. [How the grouping works](replay.md)

## Which version to test next?

Use a **permanent white band** for a first test of reading the marks. The upper half of the moving inlay stays white except for the flashes. This removes the measured count advantage across all 13,824 settings in the enlarged schedule. It sacrifices half the moving texture, gives a persistent landmark and may make the task too easy.

Below are [the best possible scores](scores.tsv) from counts of changes at the two flash boundaries, with the rule and first frame known. Each entry uses the [same 16 slant sequences and times](protocol.tsv) per rule at speed 5, turning with the twill pattern and the default origin. The printed version adds black strokes on an opaque white square only during each flash.

| Grid rule | Printed · same or different | Printed · both slants | Band · same or different | Band · both slants |
| --- | ---: | ---: | ---: | ---: |
| A · Screen | 8/16 | 8/16 | 8/16 | 4/16 |
| B · With the pan | 8/16 | 8/16 | 8/16 | 4/16 |
| C · Separate shift on the shuttle | 8/16 | 5/16 | 8/16 | 4/16 |

The modified art supports a narrower question. Can someone read this mark on its plain backing as the surrounding pattern moves? If the production choice concerns the original printed inlay, **keep that art** and ask directly about the visible changes. For example, show two otherwise matched passes in counterbalanced order and ask which inlay seemed to shimmer more, allowing a tie. Include identical pairs and collect preference separately. A good stitch score cannot establish a preference for a grid.

## A proposed pilot, still unrun

- Present the 48 band clips in [the trial list](protocol.tsv), in a new shuffled order per person, with breaks and no correctness feedback. Hide controls, condition names and enlarged crops. Counterbalance response positions. Offer a motion-free explanation and separate practice. Use a local display at a recorded distance and integer scale. Check the projected size in millimetres and viewing angle. Record the output intervals independently of the requested five frames/s. The 41-frame pass would last 8.2 s, so the 48 clips alone would take about 6½ minutes. Keep the demo's reduced-motion option. Treat slower playback as a separate condition.
- Request the first and second slants after each pass, in order, with a way to say either was missed. Preserve each answer, omission, serial position, decision time and whether both were correct. Primary comparison is joint correctness across **all assigned clips** by rule within each person. Report display failures separately, retain their counts, and check sensitivity to limiting analysis to correctly delivered clips. Count people as repeated-measures units. Profile each onset separately since the delay from the second mark to the prompt varies.
- For a binary comparison use a separate group or session with fresh clips. Directly comparing the arrangements can answer “same” without identifying either. In the full schedule, registration of the two patches alone gives zero or four changed pixels whenever both sample every cell exactly once. Preserve “missed” responses. The table above assumes compulsory guesses and supplies a design check only.
- Add a single-flash orientation control at the same size, plus an enlarged still for checking instructions. If the still fails, revisit the wording or response method. If the native single flash fails, revisit size and exposure before attributing a miss to memory. If all rules reach ceiling or floor, revise the task before comparing rules. Reserve a fresh onset and a new scene before committing to a larger test. Define a meaningful within-person difference and precision target using that pilot. Neither the 48 clips nor the thousands of rendering settings determine how many people are needed.

## What changes in the game guides?

The [observer review](observers.md) explains why we separated these answers. Add an inexpensive step to a [playtest](../../skills/realism-lab/references/playtest.md) before timing people. See how well someone could answer using a constant, one frame, the cue's area or a count of changes. Then try to defeat the most plausible shortcut without losing the art decision.

- **Motion.** Distinguish finding a target from identifying it. Keep the missed trials when reporting success.
- **Registration.** Separate noticing a shift from judging its direction and correcting it. Include aligned trials.
- **Pose.** Ask about the action, person and view independently. Test a new heading.
- **Oblique views.** Keep time and signed error. Check what remains visible before interpreting either.

[Search queries](routes.tsv) · [Inspection and exclusions](opportunities.tsv) · [Open primary reports with methods](observers.md) · [Offline replay](replay.md)

Original code [MIT](../../LICENSE). Original illustration, observations and writing [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Realism Lab. External publications retain their own terms.
