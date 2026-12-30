# Would you watch the right moment?

You have one replay slot per play session. Which interval would lead you to a player reporting frustration? We tried nine rules written by AI assistants and a few simple alternatives on [COLTAG](https://tvoldenitu.itch.io/coltag), a prototype whose designer wants some confusion.

**All three groups averaged nine reports in 39 selections.** Giving assistants this skill showed no advantage here over the project brief alone or a short note. A simple count of failures in the final ten seconds had a higher expected score than any proposal. That count tied so often that a developer taking the first tied interval would find 10 reports and one taking the last would find 14.

![Counting failures across a whole interval gives between 5 and 13 reports depending on ties. The last ten seconds gives 7 to 16. Each group of proposed rules averages 9.](picks.svg)

## Give the simple rule the same budget

The [plan](https://github.com/dlcksghl159/realism-lab/blob/39d26daff6a29b1c165e4709abb0ad76cd2988a6/studies/next-report/plan.md) names the comparison we would read first. We then [published all nine rules](https://github.com/dlcksghl159/realism-lab/tree/c153de27a20c9e47b0788c4d7755d76c52e54e48/studies/next-report) before scoring them. Each author worked in a fresh context with the same model. They saw neither the game name nor example records. We knew the kind of game and had seen a pilot, which we excluded. This is an exploratory analysis of an existing dataset.

**Primary comparison.** The mean of the three Skill rules found a frustration report **23.08%** of the time, versus **20.80%** for the most failures over a whole interval. The difference was **+2.27 percentage points** before rounding. Skill had the higher score in 6 sessions, the same in 28 and a lower score in 5. Leaving one session out at a time put the difference between +0.58 and +4.09 points. The other two groups achieved the same overall mean. No causal effect of reading a guide can be separated from these nine proposals.

| What to watch | Reports out of 39, expected | Share | Sessions with tied choices | Of those, ties that change the outcome |
| --- | ---: | ---: | ---: | ---: |
| Uniform eligible interval | 7.19 | 18.45% | 39 | 25 |
| Most failed interactions or plans | 8.11 | 20.80% | 14 | 8 |
| Most failures in the last 10 seconds | 11.16 | 28.61% | 23 | 9 |
| Project brief, R1 / R5 / R9 | 9 / 9 / 9 | 23.08% mean | 0 each | 0 |
| Five-step note, R2 / R6 / R7 | 8 / 8 / 11 | 23.08% mean | 0 each | 0 |
| Skill, R3 / R4 / R8 | 9 / 8 / 10 | 23.08% mean | 0 each | 0 |

One interval gets one vote per session. A tie between four intervals with one frustration response earns ¼. For a group, average its three votes. The [scores](scores.tsv) count a group as having multiple options where its members pick different intervals. No individual proposal tied. [All paired contrasts](contrasts.tsv) · [Rule descriptions](received.tsv)

## Two ways to fool ourselves

**Break ties after looking at the answer.** Even without knowing the reports, file order matters. Taking the first or last interval tied for the most failures finds 6 or 10 reports. Choosing selectively among those same ties can produce any total from 5 to 13. The corresponding span for the last ten seconds is 7 to 16. Neither span is a confidence interval.

As an extra check, imagine drawing independently and uniformly among the last-ten-second ties in each session. Even with an expected score above 11, the fraction of draws that beat 11 outright is **3,501/8,800**, about 40%. We obtained the [full distribution](ties.tsv) by splitting each running total between a hit and a miss using the session's exact tied share. This describes repeated selection on fixed logs.

**Count nine proposals as nine independent discoveries.** All nine [picked the same interval](agreement.tsv) in 20 sessions and agreed on the binary outcome in 34. In 14 sessions no eligible report mentioned frustration. Even an observer with the answers could find at most 25. Different descriptions of a retry can lead straight back to the same moment.

## What did the report actually say?

The questionnaire allowed two responses. In 39 selections the Skill group averaged 21.67 reports of confusion, 16 of engagement and 9 of frustration. Confusion appeared with engagement 5.33 times and with frustration 1.33 times on average. These categories overlap. Asking whether the puzzle should become easier would be a different study.

| Expected counts out of 39 | Skill | Whole interval failures | Last 10 seconds |
| --- | ---: | ---: | ---: |
| Intervention minute may overlap through submission | 11.33 | 15.24 | 13.21 |
| Frustration with no such overlap | 5.00 | 4.13 | 5.54 |
| Successful plan before next prompt | 6.67 | 4.27 | 3.59 |
| Follow-up present, no successful plan logged | 27.67 | 31.10 | 33.22 |
| No next prompt | 4.67 | 3.63 | 2.19 |
| Success without a logged intervention minute in the follow-up | 3.33 | 2.13 | 2.51 |

Intervention timestamps have minute precision. We flag any possible overlap during the selected interval through submission and, separately, between submission and the next prompt. A clear log cannot establish that someone worked alone. Success is a specific event in the game. It may miss a useful experiment. [All outcomes including uncertain follow-ups](contexts.tsv) use the same 39-session denominator.

## What we would investigate next

Start with a recent failed action and keep a comparison picked independently of the failure count. Save what the player could see before choosing, what changed immediately after and how they described it. Compare a deliberate wrong attempt that taught them something with an attempt that appeared to do nothing. Ask what they expected. **Would the creator want to preserve both?** That is the piece an event count cannot supply.

A clock near a questionnaire may predict what is fresh in memory. We have no evidence for a universal ten-second window, a live frustration detector or a particular repair. Quiet thinking is especially easy to miss here. [Use the guide on your own observations](../../skills/realism-lab/references/visits.md) · [Choosing one place](../forks/)

## Audit and reproduce

The [data](https://zenodo.org/records/17723526) contain 747 matched reports across 40 sessions. We excluded the entire pilot session with its 37 reports before comparison. Only two distinct values occur in the user field. We cannot establish independent participants. Use **sessions** as the unit.

- Of 710 remaining intervals, 617 contain a logged interaction or plan and 117 of those end in a frustration report in either response field. The other 93 intervals have no eligible event. Allowing them in the uniform draw gives 17.77%. Equal session weight differs from pooling all reports.
- Order by recorded second and use file order for ties. Start from session start or previous submission. Stop before the next survey appears. The [audit](coverage.tsv) counts 2,118 candidate events, 11 events during a survey and 127 after the final submission. We retain 58 events in the prompt second when they precede the prompt. The recency test includes ages 0 through 10 seconds. Rules see only event kind, result, seconds to prompt and locally recoded actions and targets.
- [Version checks](strata.tsv) cover just 3 sessions in one version and 36 in the other. All nine proposals score zero in the smaller set. An extra sensitivity check omitting events from the prompt second leaves the Skill mean unchanged and moves the last-ten-second rate to 29/99. This cannot establish a version effect.

From the repository root with Python 3.10 or newer, the first command checks the [proposal freeze](before.md), aggregate comparisons and a small invented example. To recompute from source, save the unchanged raw `events.csv`, `surveys.csv`, `sessions.csv` and `interventions.csv` from the [v1 data directory](https://github.com/TVolden/coltag-data/tree/v1/data) together locally. The second command checks file digests and all seven tables.

```sh
python -B studies/next-report/check.py
python -B studies/next-report/choose.py path/to/data
```

Aggregates and figure adapted from Thomas Volden, [Self-reported player experience of game prototype containing novel game mechanics, v1](https://doi.org/10.5281/zenodo.17723526), 26 November 2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We paired events and reports, excluded one session, applied selection rules and produced new summaries and artwork. Original scripts are MIT. We include no individual reports or session traces.
