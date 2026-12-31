# Would a perfect answer help?

Imagine spending your last hour reviewing games for a handheld. In each, you can check whether the smallest text is readable or the button pictures match the active controller. Should a feature label or an award category guide that choice?

**Count disagreements before buying more evidence.** We tried this in three fields of real games. Every plan and assignment sheet went public before we opened the corresponding compatibility reports. Here a point means a reviewer warning in the selected field. We had no direct measurements of players.

| Field | What we learned from the choices alone | What we learned after opening reports |
| --- | --- | --- |
| [Independent Games Festival](../portable/) | The controller rule spends 26 slots on type and seven on symbols. | It found all four warnings in 29 fully observed games. Its lead over always checking type disappeared on removing one game. |
| [German Computer Game Awards](../preis/) | Only one of eleven choices differs from always checking type. A lead that survives losing any game is impossible. | All nine complete reports send us to type. A second question about sharing advice across juries still warranted a look. |
| [BitSummit](../kyoto/) | All 13 eligible games had full controller support. Two rival methods produced a single assignment. | After three reports, even the best three remaining answers could guarantee only a tie. We stopped with three calls unused and the choice unresolved. |

The first two use an award subject as a comparison with the controller label. The third makes a **new** prediction from the visual and sound sections. Eligibility rules also differ. A combined success rate would lose the question behind each comparison.

## Try a design with no answers

```sh
python -B skills/realism-lab/scripts/assignments.py skills/realism-lab/scripts/assignments.tsv --budget 3 --cases
```

The [invented example](../../../skills/realism-lab/scripts/assignments.tsv) has five screens. Two get symbol checks, three get type. Those two symbol screens belong to the same market. Ignore the market and the proposed rule ties always checking type on **every possible result**. Collecting another ten screens from that market cannot repair this test. Add an independent setting where the two decisions differ. Use the grouping that corresponds to what could fail together in your game.

See [file formats and interpretation](../../../skills/realism-lab/references/scouting.md#could-the-result-change-the-choice). The script reads only the plan unless you name a separate results file.

## A short calculation

For each alternative, subtract its result from the proposed choice's result. Each is zero or one. If both choose the same question, their difference is zero even if the answer is unknown.

1. For a lower bound give each unknown chosen answer zero and each other unknown answer one. Reverse these for the upper bound. Each case has a single proposed question, so these assignments achieve the extremes against all rivals at once.
2. Sum signed differences **within** a group. For the worst margin after dropping up to `d` groups, remove the largest `d` positive group sums, or all positive ones if fewer. The choice must beat every rival under every allowed omission. Each rival can therefore have a different most damaging omission.
3. Take the smallest remaining margin across the alternatives. The bounds remain attainable. Increasing the proposed score or reducing a rival's score can only increase or preserve every margin under every omission. This is also true of their minimum.
4. If we can learn all answers on a few more cases, consider each set in turn. Fill only its unknowns favorably, and leave every other blank at its adverse value. Compute the same worst margin. Which sets could still establish a strict lead?

The tool enumerates sets of the requested size or all remaining informative cases if fewer remain. The first tied set follows the plan. A case that appears in every top set is needed for that optimum at that size. A lower score can still suffice. The tool skips cases where no unknown can change any margin. A question about the number of failures, as distinct from the **difference** in failures, needs a separate sampling plan.

## Why six slots can be plenty or useless

![Possible margin and the best guarantee that could be reached. The guarantee fell from four to zero over the first three reports.](margin.svg)

At BitSummit the award rule differs from its alternatives on seven sound nominees. Six visual nominees contribute zero to the margin. Open three of each. Even if the sound choices each gain a point, four unknown sound choices can each cost one point. Dropping a favorable game then leaves **3 − 4 − 1 = −2**. A positive guarantee is out of reach.

Open six sound reports instead. Favorable answers could leave **6 − 1 − 1 = +4**. Five sound nominees and one visual nominee could leave +2. Only 133 of the 1,716 sets of six drawn from **all** nominees can settle it in the proposed rule’s favor. The tool first removes the six guaranteed ties. All seven ways of choosing six from the remaining seven can work. The actual sequence was two double passes and one warning on type alone. The best three remaining calls could then do no better than −1 + 3 − 1 − 1 = 0 in the worst case. The full margin could still range from −5 to +2 after omissions. This calculation concerns possible observations. It says nothing about the probability of receiving them.

## Repeat the checks

Run `python -B -S studies/horizon/budget/check.py` for the three assignment comparisons. Each linked study has a separate offline replay and a list of exclusions. For the small solver, `python -B -S -m unittest discover -s tests -p test_assignments.py` compares its answers to exhaustive completions, possible subsets of visible answers and omitted groups. The tool assumes two independent binary answers can both be true, both false or different. If answers are coupled by design, its ranges may include impossible outcomes.
