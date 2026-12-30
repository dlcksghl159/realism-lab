# Which cue works on the first try?

A courier has one chance to collect the parcel that matches a ticket. The artist can put the seal **above the moving parcel** (A) or **beside the fixed ticket** (B). A quick comparison tries both versions, reverses the order and pools the results.

**That comparison can reverse the first-use result even when practice saves exactly the same time on both versions.** In this constructed example A catches 4 of 6 matches on first exposure and B catches 3. Pool both positions and B leads 9 to 8 out of 12 opportunities each. Both collect one of four nonmatches on first exposure.

[![Six numbered input scripts on matching parcels. Each second command arrives two ticks earlier. A stays at four successes. B goes from three to six because three late commands cross the cutoff.](ticks.svg)](results.md#full-replay)

These are exact replays of ten invented **input scripts**, six matches and four nonmatches. The command times are inputs. No one played either version. The example tests a way of comparing builds and supplies no evidence for a particular placement, practice effect or reaction time.

[Use the worksheet](worksheet.md) · [Inspect all 20 assignments](results.md#one-order-per-match-script) · [Read the design](plan.md) · [Follow the outside search](selection.md)

## What the second pass changes

The gate accepts a fresh command before tick 10. A command on tick 10 is late. Follow scripts 4, 5 and 6 in the diagram. Their B commands at 10, 11 and 11 move to 8, 9 and 9 on the second pass. Both late A commands stay late. Even the mean time among successful first pickups favors B, at 4 ticks against 7.5 on A. That describes the speed of a different subset on each version.

| Comparison on matching parcels | A | B | What was compared |
| --- | ---: | ---: | --- |
| First exposure | 4/6 | 3/6 | Opening encounter |
| A then B | 4/6 | 6/6 | A first, B after A |
| B then A | 4/6 | 3/6 | A after B, B first |
| Both orders equally | 8/12 | 9/12 | Half first encounters, half after a switch |

Let `F(D)` be B's first-use acceptance rate minus A's, with closing tick `D`. If each scheduled command shifts earlier by `g` ticks and none precedes opening, the second rate difference is `F(D + g)`. A command at tick `t` now qualifies whenever `t − g < D`. Pooling equally gives

```text
(F(D) + F(D + g)) / 2 = (−1/6 + 1/3) / 2 = 1/12
```

This answers the question about an equal mixture. **Look just beyond the cutoff.** Only first commands in `[D, D + g)` can change a miss into a pickup under this shift. A has zero there and B has three. Half their difference adds 3/12 to B’s initial deficit of 2/12. If logging ends at the deadline the late times are unknown, so this calculation needs a separate diagnostic trace.

With a one-tick gain at the same deadline the mixture still favors A. With a closing tick of 12, first and pooled both favor B. See the [boundary sweep](results.md#boundary-sweep).

## Three decisions for a team

- **Choosing an opening cue.** Keep the first encounter in its own column. Compare matches and nonmatches separately. Pressing on everything catches all six matches and wrongly takes all four other parcels. A late command on a complete trace is a miss. An outcome lost to logging stays unknown.
- **Choosing a cue for repeat play.** Compare A after A with B after B. The two mixed orders cannot tell us whether B helps on a return to B. Give B the same gain after itself and it leads by 2/6 on repeat matches. Remove that gain only on B after B and A leads by 1/6. Every observation in the two mixed orders stays identical.
- **Diagnosing a small test.** Even the first column can mislead on a single split. We gave each match script one starting version, three per side. Of the 20 equally weighted allocations, 10 favor A, 6 tie and 4 favor B. Their mean difference recovers −1/6. These are properties of these six scripts. They provide neither a sample-size rule nor error rates for people.

For the first encounter here, keep A as the reference. Test B separately for repeat use. In a game, check the actual visible cue, intended action and device path before attributing a missed pickup to the art. A useful next observation is a person correctly naming the seal but missing the command. That directs attention to the control and deadline.

## Reproduce

From the repository root with Python 3.10 or newer, run the read-only check. The second command prints the full regenerated table. Replace `--report` with `--svg` for the diagram.

```sh
python -S studies/choice-of-test/check.py
python -S studies/choice-of-test/check.py --report
```

The [check](check.py) reads the [paired command ticks](plan.md#construction), enumerates the splits at 28 deadline and gain settings, verifies all eight completions of three missing outcomes, and checks the [counts reader](../../skills/realism-lab/scripts/first_try.py), [results](results.md) and [diagram](chart.py). For your own panel, copy [the blank tally](../../skills/realism-lab/scripts/first_try.tsv) and use the [field instructions](worksheet.md).
