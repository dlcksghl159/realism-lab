# Which repair would you investigate first?

A boat stops responding. You can inspect three moments from each run. **Choose the moments when the game owes a response.** Then take a second look at what that choice leaves out.

[Race the boats](https://dlcksghl159.github.io/realism-lab/rowing/) · [Reproduce this review](replay.md) · [Use your own trace](../../skills/realism-lab/references/visits.md#which-frames-should-i-open)

![A 24-step steering failure is hard to miss. A wrong launch at step 32 and a missing flag at step 18 are easy to skip.](three.svg)

In [15 recorded runs](../../skills/realism-lab/scripts/slices.tsv) we required a fresh press to start a burst. Count every faulty step and steering leads **28 to 3** over activation. Count the cases in which each goes wrong and **activation leads 3 to 2**. A steering failure persists. A single wrong decision about a press can affect a whole run.

Which problem belongs first depends on what you want to fix. Twenty-eight bad simulation steps at 50 ms cover 1.4 seconds across runs. That tells us something about time with wrong steering. Three activations scored at their decision points tell us nothing about how long their consequences lasted.

## Two ways to spend 45 checks

Each inspection opens game state and page measurements at one step. We know the controls and drawing schedule. We used the same recordings twice.

- At **10, 25 and 40**, we found one of six problems. Two checks caught the same boat with its steering blocked.
- At **14, 32 and the first new drawing from 10**, we found all six. The steering script reverses at 14. A burst becomes available at 32. Twelve runs draw at 10. Three keep the picture from 9 through 17, so check the response at 18 in those runs.

Both schedules inspect 42 fresh and three held drawings. In the second schedule, a held image at 14 still has a new steering sample. In one run the denial flag expires unseen. A later flag alone could not prove it appeared on the first possible drawing.

**All six is a retrospective result.** The shorter review still left 13 cases without a conclusive steering verdict, 12 without a conclusive activation verdict and a successful new press at 37 uninspected. A sample can expose an error. It cannot clear the rest of a run.

## What if the reviewer must pick the same three steps every time?

We tried all 4,495 combinations. Just **four** found all six issues. Each includes 18 and 32 and one of 14–17. Each skips the 11 ordinary first responses due at 10. All 11 happen to pass.

Checking every owed first response requires 10 and 18. With just one more common step we can catch the ignored reversal or the wrong launches. **No common triple can do both.** Basing the third check on the scheduled redraw allowed us to see both with three checks per case. The schedule itself has a cost. It requires knowing when the page was drawn.

[All single positions](singles.tsv) · [Counts by combination](choices.tsv) · [Review totals](totals.tsv)

## Does the same advice travel?

We [posted the choices](before.md) before this comparison, using earlier studies we already knew. Each number counts affected case–issue pairs. One case can fail in several ways. “Event” uses three positions picked from each task's design.

| What we inspected | All rows | First | Middle | Last | Spaced | Event |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Boat, fresh press | 6 | 1 | 1 | 0 | 1 | 6 |
| Boat, hold allowed | 10 | 1 | 1 | 0 | 1 | 10 |
| Pier, main | 10 | 8 | 5 | 2 | 10 | 10 |
| Pier, carrying a load | 1 | 1 | 1 | 0 | 1 | 1 |
| Sign, front | 10 | 2 | 10 | 10 | 10 | 10 |
| Sign, turned | 14 | 2 | 14 | 14 | 14 | 14 |

**The same boat can be right or wrong.** Try a continuous hold, then release exactly as the action becomes ready. Under hold-to-activate, one launch is expected and the other unwanted. For two recorded implementations, both launch at step 32. Their captured boat positions and flag readings agree on **all 56 steps**. You need the delivered transitions and the intended rule to distinguish them.

**A correct landing can turn away.** On [the pier](../landfall/), tick zero finds eight of ten affected pairs but misses an old aiming command writing on the next tick and a turn developing later. At the last tick only two remain. Both three-tick plans recover all ten. With the load, the only failure disappears by tick 15. A check there would miss it.

**A tie on counts can hide a useful distinction.** On [the moving sign](../caret/), all ten possible triples find all affected pairs. But only six include the movement before the text cursor changes. That is the only moment when a stale cached position fails and using the spelling end still works. On the turned sign the two methods using the spelling end and the interpolated line box fail at the same times. Check their actual coordinates.

## How we got this question

[A field study on automatic cameras and a disagreement about repeated sightings](sorting.md) led us to audit what an efficient review discards. In a film, taking just the middle frame looked perfect because every cut in our test was bracketed. The same choice caught one boat problem, five on the pier and all on the moving sign.

These are hand-built challenges. Their frequencies depend on which variants we wrote, how long we ran them and what counts as a case. They say nothing about the incidence of defects in other games. If the checks can run cheaply on every step, keep them all. For human inspection, save time by picking a promised response, keeping a successful control and sampling some of what was left out.

[Study plan](before.md) · [Input and scoring rules](replay.md) · [Original sources for the sampling question](sorting.md#why-keep-repeats)
