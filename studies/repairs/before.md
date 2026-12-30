# Before sending out a repair

[Plan](plan.md) · [Writer instructions](writers.md) · [Initial independent inspection](inspection.md) · [Final checks](preflight.tsv) · [Files and SHA-256 with LF line endings](files.tsv)

Three AI writers with separate fresh contexts each prepared three small projects. A fourth fresh context reviewed them. The reviewer read the public material before the evaluation files. All worked offline without the skill, the search records or any attempts to solve these tasks. A2 and B2 both use the geometry of a short turn in space. The nine selections cannot be treated as nine independent kinds of reasoning. We kept them both.

The [inspection](inspection.md) refers to the first drafts. Every reference passed the original 123 checks. Every judge also let through a deliberately flawed alternative. One test put a wick 0.25 pixels outside the promised crop. We corrected that input, made the numerical assumptions explicit and exercised additional controls. The A writer revised the first three cases. The editor revised the others. No solver had received a case at that point.

- A1 now distinguishes an expired, released tap from a held key. A2 asks for less than a quarter turn. A3 combines lateral motion and growth, then checks the ordering of very close contacts and a split interval. The written brief defines what happens when the split actually separates a group.
- B1 checks that a patch leaves its inputs unchanged. B2 uses uneven rail stations independent of the supplied tangent and bounds the initial projection away from a singularity. B3 checks a pause inside a gap, a series of 500-gap legs with two visible flecks and an exact expiry.
- C1 overlaps two old positions. C2 selects between arrows on one bearing, including a separate axial fallback with rotated camera axes. Check exact fits on opposite edges. C3 splits what must follow a changed offer from what must cancel.
- The reference runs for A3, B3 and C2 exposed numerical issues near ties, the last fleck on a long leg, its exact expiry and zero or boundary bearings. The amended versions pass the additional checks. The revised A cases rejected the three original incorrect variations when replayed by the writer. [Run six more and two equivalent alternatives](variants.mjs).

All nine starters ran. They passed the 43 preservation assertions and failed the 37 symptom and 57 transfer assertions. The references passed **137 of 137**. Empty modules failed all checks. These counts describe the instruments. They say nothing about whether using the skill will help.

## Repeat the preparation

Run these commands from a complete clone using Node 22 and Python 3.10 or later. The first two repeat the inventory and variation checks. The last prepares clean folders without invoking any solver. A full clone including the earlier skill tree is necessary for that step.

```sh
node studies/repairs/evaluate.mjs
node studies/repairs/variants.mjs
python -B -S studies/repairs/setup.py .local/replication
```

[Setup](setup.py) constructs the common prompt and access difference. The local absolute folder name varies by machine. Each project contains only `request.md`, `example.mjs` and `game.mjs`. Guide access uses a copy from Git shared read-only by instruction. No solver receives this folder of study materials. The test is logically separated on a shared machine. A breach, unavailable attempt or post-freeze error needs its own entry alongside the results. A fresh rerun cannot assume that a publicly available task is still new to a model.
