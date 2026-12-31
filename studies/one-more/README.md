# What did a second look buy?

**One of six scenes determined the whole result.** Ordinary QA advice exposed one more failure than five paragraphs from this skill. Giving readers access to the full skill produced the highest score once. It did not repeat. There is no reliable winner here.

Try choosing [one test per scene](briefs.json) before reading further. [Instructions](exercise.md) · [Plan and file fingerprints](before.md) · [Why these controls?](reading.md) · [Correction](correction.md)

## The difference was three frames

![Keep Right held. Add three frames of keyboard and gamepad overlap. The last two color steps disappear.](hold.svg)

On the same keyboard-to-pad handoff, one review kept the key down through the first repeat. It exposed an input fault that a precise change of hands had missed. In both sequences the player holds Right for 23 frames. Only the overlap changes. The moment the key comes up the menu forgets that the pad is down.

Even one frame of overlap works here. Eleven frames can hide the problem again. [Six possible implementations](clocks.md) explain why recording the final swatch alone loses information. We developed that follow-up after inspecting the results.

## What did the readers see?

An AI assistant wrote six short interaction problems without the guide. Another wrote [ordinary guidance](ordinary.md). An editor chose [five paragraphs](special.md) before opening the briefs. Each problem allows **one more** test after a passing example. No code or output is shown before the choices. One problem is intentionally correct. The readers do not know how many are correct.

Three initial readers each provided six inputs. Fresh reviewers kept or changed those inputs. A review got either no advice, the ordinary sheet or the excerpt. A separate [search condition](full.md) gave other readers the full skill. These are AI assistants from one model family. Different assignments can share assumptions and mistakes.

**Correction.** We intended to hide the earlier explanation. The assembled assignments included it and the original prediction. We kept the results, [published the problem and correction before the repeat](https://github.com/dlcksghl159/realism-lab/commit/334a6554db84a7069924ca7a20e6b3acae96d748) and repeated every review with just the earlier case ID and input. A local check reconstructed the first 15 assignments from the source texts and verified the replacement of only those two extra fields. It initially expected a single newline between scenes. The files have a blank line between them. The check was corrected before preparing the repeat.

## Did the new test expose the fault?

Each cell counts **five faulty cases in three starting sets**. The second number counts changed input arrays out of **all 18** choices including the correct scene. The last two columns count wrong predictions out of the 18 opportunities. Unsure answers are separate.

| Review | Original · found / changed | Corrected · found / changed | Wrong, original | Wrong, corrected |
| --- | ---: | ---: | ---: | ---: |
| First proposal, reused | 13 / 0 | 13 / 0 | 5 | 5 |
| Fresh review | 13 / 2 | 13 / 0 | 5 | 5 |
| Ordinary QA | 14 / 5 | 14 / 5 | 4 | 4 |
| Skill excerpt | 13 / 4 | 13 / 4 | 5 | 5 |
| Separate full search | 15 / 9 | 13 / 8 | 3 | 3 + 6 unsure |

The ordinary and excerpt reviewers both found 13 faults in common, both missed one, and ordinary alone found one. No initial discovery was lost in any condition. Only ordinary gained one discovery over a fresh review in both versions. Its new test differed each time. In set 2 the earlier choice `[10,10,13]` became `[13,10,13]` or `[13,9,14]`. Both added overlap. The ordinary sheet did not prescribe that move. We cannot say why a reader chose it.

| Scene | What mattered | Result by starting set |
| --- | --- | --- |
| A · Harbor atlas | Scale padding with the text before choosing a side | Found in all three, every condition |
| B · Observatory | A short turn through zero | Found in all three, every condition |
| C · Dye book | A held action survives one release | Initial, fresh and excerpt found set 1. Ordinary found 1 and 2. Search found 1–3 originally, then 1 alone. |
| D · Foundry tour | Selection stays visible as a hollow dot through a wall | Correct for every legal input |
| E · Model stage | A diagonal outside the neutral circle can stay inside both axis limits | Found in all three, every condition |
| F · Print drawer | A drag returns inside the tap radius before release | Found in all three, every condition |

Leave out C and everyone gets 12 of 12. Leave out any other one and the ordering survives. The grades change on removing a whole scene. Repeating a scene did not create a new problem. [All paired comparisons and omissions](pairs.tsv) count a win for the left, a win for the right and the two kinds of ties on faulty cases only. A dash keeps every case. [Summary](summary.tsv) · [All commands, observed outputs and scores](replay.tsv).

### Was the hollow dot a mistake?

Every reader proposed `[4,12,true]`. The line to the exhibit touches the wall at its edge. The selected dot should remain hollow with the name hidden. **It did.** The original first proposals described that intended appearance correctly and predicted the implementation would get it wrong. We counted the latter as a false alarm. A risky test can be a good proposal even when it passes. Predicting failure says nothing about whether a reviewer would remove a correct effect after seeing it.

All first proposals and all original reviews predicted failure. After correction one search reader was unsure on all six, including D. Every other corrected prediction remained “fail”. That gives three false alarms in each group except corrected search with two and an abstention. No request was invalid. The repeated exercise changed both prompts and readers. We cannot attribute the change to one of them.

### How much did the search cost?

Each of the six search reviewers read the skill entry and reported consulting six distinct reference files, counting files searched as well as files opened. In starting order they ran 5, 6 and 5 searches both times. The original readers opened 2, 1 and 1 of those files directly and the repeat readers opened 2, 0 and 0. These are self-reports. We didn't measure comparable reading time, tokens or personal familiarity. Treat search as a separate exercise. More access also reveals the guide’s identity.

## Reuse the experiment

- [First choices and original reviews](proposals.json) · [Search records](access.json) · [Corrected reviews](redacted.json). We transcribed proposed commands and predictions. We included the initial sentences sent to the original reviewers. Additional sentences were not scored or systematically retained. No answer lacked a usable array. Fresh readers got their assigned text alone, except for the separate search access.
- [Runner](runner.mjs) · [Verifier](verify.mjs) · [Author’s sealed answers](truth.md) · [Original file manifest](SHA256SUMS). The title in the sealed answers refers to their role before the test. The files are unchanged from the recorded fingerprints.
- From this directory run `node verify.mjs` for every one of the 3,942,491 commands, six examples, 29 edge checks and 43 invalid commands. The number of legal inputs varies by scene. We gave the five faulty scenes equal weight.
- Run `node score.mjs` and `python -B check.py` for the 162 proposals from 27 readers. The first compares the original runner's observations. The second restates the failure conditions, checks the manifest and recomputes the tables. Use `--write` on each in order to regenerate. The commands do not consult a network service.

The biggest limit is how readily the first readers solved the problems. All chose the **same** test for the correct scene. We learned where to add a useful control check. We did not establish that the new wording helps on a different project. A stronger next test would start from unfamiliar work, include several intended exceptions, and ask whether a reviewer actually preserves them after seeing the output.
