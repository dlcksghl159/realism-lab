# How much does the pennant’s reference matter?

[Pause Wake at 3.483 s](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=90&cross=60&hz=60&t=3.483333). The solid tip, B, sits **33.83 mm** from the small cross. We kept both pennants fixed and recomputed the reference offline. The gap to an independently integrated spring tip is **120.51 mm**. B remains closer than A.

Those numbers describe one pose. [Open the whole-loop readout](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&rms=1&s=90&cross=60&hz=60&t=3.483333). Now B is **12.55 mm** from the reference by root mean square (RMS) distance. Against the springs it is **25.12 mm**. A choice between solvers and a limit on tip error can give different answers.

![The two pennant paths, two reference tips and whole-loop distances. B is under a 14.4 mm allowance only against the displayed reference.](readout.svg)

The side view shows the [tick with the largest B-to-spring gap](pose.tsv), chosen after measuring the [480 poses](pilot.tsv) at 90% steepness, 60° crossing waves and 60 Hz. The distances include depth. Wake draws a ribbon around six links attached to a moving mast. Its simulation has no fabric surface, collisions, bending, aerodynamic feedback or mass for the fork.

## What the cross measures

A advances once and makes six passes over the lengths per tick. B advances six times with one pass each. Both visit each length six times. B also integrates motion more often. We made no timing comparison.

- **R** is Wake’s 36 × 2 reference, with 36 substeps and two passes each. A separate replay matched the [deck](../../../web/wake/deck.mjs) within 0.00001 mm for all 50 planned settings.
- **F** uses the [same solver](../../../skills/realism-lab/scripts/strand.mjs) at 144 × 4. An internal review had already seen the reference move by 16.05 mm RMS in this case, more than B’s 12.55 mm score. Our [replay](panel.tsv) confirmed both.
- **T** uses [spring forces](springs.md) with the same moving pin and held wind. It provides a separate numerical comparison. None of the three has been calibrated against a real pennant.

## Which decision holds up?

At the default 65%, crossing off and 30 Hz, B’s score moved from 16.18 mm against R to 16.92 mm against T. The two references differed by 1.37 mm RMS there, compared with 16.02 mm in the pilot.

| Decision | Result |
| --- | --- |
| Which is closer over eight seconds? | B in all [910 settings](grid.tsv) against R. B also wins against F and T in all [50 settings tested with those alternatives](scores.tsv). |
| Is B within 14.4 mm RMS? | 20 of 50 against R. Only 16 against F or T. We chose this example allowance, 2% of the resting length, knowing the pilot. |
| Which is closer right now? | [A can be closer](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=88&cross=60&hz=60&t=6.458333). In the panel, changing R to T switched the answer at three ticks. |
| Does a perfect attachment ensure the tip is right? | [A common translation](display.md) removes pin drift and preserves every A/B/R gap. It can raise or lower world-space tip error. |

## Apply this to a scarf or a cable

1. Decide whether the artist needs a particular silhouette, a limit on stretch, or a tip that clears a prop at a specific instant. Record that quantity and the worst relevant pose.
2. Save the [attachment and force samples](inputs.md). Hold their timing and interpolation fixed while refining the solver. Change each input separately afterward.
3. [Measure how far the reference could move before the choice changes](reference.md). Check any absolute allowance separately. If the allowance changes sides, report that sensitivity before choosing a setting.
4. Inspect the final drawing between ticks. In 2D measure the projected outline if that is the deliverable. In 3D keep the depth coordinate for world clearance. Retain the creator’s chosen motion when a numerical match would remove an intended accent.

## Reproduce

Read the [initial plan](plan.md), [follow-up](follow-up.md) and [display plan](display-plan.md). From the repository root, each command runs offline and reads existing files.

```sh
python -B -S studies/wake/limit/check.py
node studies/wake/limit/audit.mjs
```

Python 3.10+ checks the tables, diagrams, controls and an independent replay of the difficult case. Node 22 replays the full study against Wake. See the [data and verification guide](data.md) for smaller runs and limits.

Original writing, measurements and diagrams by Realism Lab contributors under [CC BY 4.0](../../../ATTRIBUTION.md). [Code under MIT](../../../LICENSE).
