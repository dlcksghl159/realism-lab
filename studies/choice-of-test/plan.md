# The first parcel

A ticket shows a shape. A parcel passes a pickup post. Collect it if its seal matches the ticket. Let a different seal pass. The game already owns that rule and the time limit. Should the first comparison favor a seal above the moving parcel (A) or the same seal beside the fixed ticket (B)?

This is an original test situation. Neither version is a prediction about a real game. This design note precedes the executable check. The numbers are chosen to construct a reversal. There is no independent registration or blind holdout.

## What counts

For the introduction, ask which location supports **more accepted pickups on the first matching opportunity, with no increase in accepted pickups on nonmatches**. Make the first parcel either a match or a nonmatch. Each first exposure contributes once, to just one of these questions. Keep separate totals. Do not pool a practice attempt with a first attempt. For a returning player ask a separate question about the second encounter after the same version. Ask about recognition separately from both.

An opportunity opens at game tick 0. A fresh Collect command that reaches the game at integer tick `t` is effective when `0 ≤ t < D`. Equality is late. The script operates through tick 19 inclusive. It emits at most one command. A complete observation with no effective command counts as a miss on a match and a correct pass on a nonmatch. Record late and absent commands separately. An incomplete record without a known outcome is unresolved. The game may report other outcomes in a real project. Define those before the test.

## Construction

Use these ten fixed **input scripts**. Each row specifies two alternative times for the same script. There are no participants, sampled reaction times, device observations or image measurements. Assigning the times to different marker locations is a thought experiment about the comparison method.

| Script | Parcel | Tick on A first | Tick on B first |
| --- | --- | ---: | ---: |
| 1 | Match | 6 | 3 |
| 2 | Match | 7 | 4 |
| 3 | Match | 8 | 5 |
| 4 | Match | 9 | 10 |
| 5 | Match | 14 | 11 |
| 6 | Match | 16 | 11 |
| 7 | Nonmatch | — | — |
| 8 | Nonmatch | — | — |
| 9 | Nonmatch | — | — |
| 10 | Nonmatch | 6 | 6 |

Set `D = 10`. On the second encounter move every scheduled command exactly **two ticks earlier** in either version. Silence stays silent. This imposes the same improvement in raw time for every command. We expect more B commands to cross the deadline because of their position near the boundary. No tick length or human learning curve is assumed.

## Competing tests

1. Compare mean command times **only for successful first pickups**. Show their denominators. A fast successful subset could coexist with missed pickups.
2. Play A then B for each script. Compare B after A with A first. Reverse the order and report B first minus A after B. Then average the two contrasts equally. This attractive alternative controls for which script ran, gives each version both slots and costs little in a small test.
3. Compare A first with B first. The construction can run every script both ways and check the exact first-use difference. In a real comparison use separate first exposures. To stress this choice, assign three match scripts to B first and the other three to A first, enumerating all such splits with equal weight. Count A leads, ties and B leads for both the first-only and two-position comparisons. Keep the nonmatch check on its full set of scripts. The split exercise concerns pickup success alone.
4. Inspect a return to the same version. In a second construction keep both mixed orders unchanged and remove the two-tick benefit only for B after B. Can mixed orders tell which version has the better second encounter after itself?

## Ways this comparison can fail

- Sweep deadlines 8 through 14 and second-encounter gains 0 through 3 inclusive. Verify the two-position mean against the deadline argument for every combination. A zero gain must recover the full first-use contrast. Include ties and same-direction cases.
- On B first, hide the outcomes of the three match scripts at or beyond tick 10. Compare dropping those rows with the range over every possible completion. Keep known misses in the denominator of the complete example.
- Try a command at tick 1 on every parcel, then silence on every parcel. An always-active controller should fail the nonmatch check. Silence should fail the match check.
- A first-use lead permits a follow-up trial only for that task and configuration. Opposing results on nonmatches, an unobserved device path or an ordering that depends on unresolved records require another check. No score grants a release decision, measures reading comprehension or says which layout people prefer.

[How this question was selected](selection.md) · [Run the comparison](README.md)
