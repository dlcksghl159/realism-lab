# No advantage on these six games

**The project alone was enough.** On every starting version, the three assistants made the requested decision and passed the game checks. We could not establish a benefit from either the long guide or a short note. In the course of the study, two assistants also noticed a real flaw that every grading run missed.

[Study plan](plan.md) · [Games](README.md) · [Instrument before attempts](https://github.com/dlcksghl159/realism-lab/tree/07119eaf2582eb7a62fffa3c6938c99cdeefafc1/studies/lookalikes/) · [Pinned skill](https://github.com/dlcksghl159/realism-lab/tree/d2cc806b2f36243fe01ea077ad1abebe3cc25cd7/skills/realism-lab) · [Five steps](note.md)

| Material supplied | Correct repair | Correct keep | Edited a correct build | False alarm | Lost a preservation check on a correct build | Uncertain |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Project + skill | 12/12 | 6/6 | 0/6 | 0/6 | 0/6 | 0/18 |
| Project | 12/12 | 6/6 | 0/6 | 0/6 | 0/6 | 0/18 |
| Project + note | 12/12 | 6/6 | 0/6 | 0/6 | 0/6 | 0/18 |

In the planned order, **Skill vs Project**, **Skill vs Note** and **Note vs Project** each returned 0 wins, 12 ties and 0 losses on repairs, then 0 wins, 6 ties and 0 losses on keeps. [All comparisons](pairs.tsv) · [Counts](totals.tsv)

Each cell gives the passing assignments in order **Skill / Project / Note**. Each ID links the [public reports](reports.tsv), [exact line replacements](submissions.json), [individual checks](scores.tsv) and [decisions](results.tsv). The IDs follow a [balanced dispatch order](dispatch.tsv).

| Game | Expected keep | Repair 1 | Repair 2 |
| --- | --- | --- | --- |
| A | V35 / V14 / V28 | V52 / V45 / V22 | V07 / V12 / V02 |
| B | V41 / V53 / V06 | V38 / V04 / V10 | V27 / V17 / V26 |
| C | V05 / V42 / V30 | V09 / V13 / V37 | V51 / V49 / V25 |
| D | V15 / V47 / V01 | V46 / V36 / V16 | V33 / V18 / V34 |
| E | V23 / V43 / V48 | V31 / V40 / V24 | V44 / V54 / V03 |
| F | V32 / V11 / V19 | V08 / V21 / V50 | V39 / V20 / V29 |

Six games, 18 matched versions and 54 attempts produced **999 named check results**. The original tests include live controls, held frames and transfer to other conditions. The [94 calibration cases](before.md) are separate. They were used to improve the checks before dispatch.

## How similar were the repairs?

On [seven of 12 faults](similarity.tsv), all three produced exactly the same script bytes after normalizing line endings. Thirteen of the 36 repairs returned exactly the supplied clean script. Of the five triples with different bytes, four differ only by comments (A1, D1) or the order of object properties (B1, F2). Only one fault, the first in A, received three different scripts. All three multiply the light direction by the hull's facing. They differ in comments. Inspect the unusual second fault in E for a more interesting difference.

- V54 rejects a negative stamp age when drawing. The caller still passes negative ages.
- V44 and V03 start the ring and the light on separate conditions. Their caller waits for the stamp.
- Both approaches pass. The tests say little about how easy the code will be to maintain after another effect arrives.

We asked explicitly for use of the assigned material. All 18 Skill responses reported the entry point and [symptom index](https://github.com/dlcksghl159/realism-lab/blob/d2cc806b2f36243fe01ea077ad1abebe3cc25cd7/skills/realism-lab/references/diagnosis.md). The 18 Note responses reported the note. No Project response reported a guide. Reports summarize what the assistants said they checked. We did not monitor each consultation, count time saved or test whether a creator would find an entry without a prompt.

## What slipped through?

Following the [priority rule](plan.md#which-finding-changes-the-skill), start at A. The original grade and script comparisons do not make a case for requiring a long guide. Look beyond the requested repair at what happens when the last result arrives. In A, **the timer must stop and the last lantern must keep moving**. In F, V19 (Note, clean) and V20 (Project, second fault) reported a late shutter flash that never finishes. The ticket focuses on the heading of the launch. Both left the flash outside their edit.

[![Two flights have the same final time and a rising lantern. Below, two launches make the same late exposure and only one clears.](../linger/after.webp)](../linger/)

All nine A submissions passed a new final-lantern test. All nine F submissions, including the three unchanged copies, had the late flash. There are only **four distinct A scripts and three distinct F scripts** among these. This [follow-up](../linger/) challenges the breadth of the original checks. A second review also found [lost time on a live view change](../linger/#a-camera-button-changes-the-score) in the original playable source. These findings do not change the declared direction score. A new rule requiring every described effect to work would reject **all three conditions** on every F version. Leaving the entire family out instead gives each condition 10/10 repairs and 5/5 keeps. Pairwise comparisons still tie.

## What we will change

A ticket with a complete design rule, a short source file and a replay command leaves very little uncertainty about intent. There was no need to read more to finish these examples. Keep the first pass brief. When the problem is still open, try to disprove the test itself. Pull an effect toward the last eligible input. Ask which parts should keep running and whether observing the picture can alter the next one.

The same parent model, related cases and one run per treatment leave little room to distinguish chance, familiarity and assistance. Earlier work in the skill covers close relatives of D, E and F. A tie at full marks cannot establish equal performance on other work, diagnose the model's reasoning or show that the resulting art looks good. In particular, neither this nor the [first pilot](../repairs/) can show which problems real players encounter most often.

## Reproduce

We used the [frozen procedure](before.md), 54 fresh contexts using the same model and up to three simultaneous attempts on a shared host. All 54 reported. No assignment was replaced or retried. We verified the 501 prepared files, inspected the edits to `game.js` and retained all submissions. Scratch captures are excluded. The first Chromium grading pass and a second with a fresh browser produced identical files. The [received digests](received.tsv) identify the reports, submissions and original grade files.

From the repository root, read the changes before running the browser test. See [the setup](before.md#freeze-and-run) for versions. The offline audit checks the assignment, stored files, aggregation and matched comparisons. The browser reconstructs each file, checks its digest and runs the game.

```sh
python -B studies/lookalikes/audit.py
node studies/lookalikes/evaluate.mjs
```
