# Two good deals, one impossible decision

[Play Yuja House](https://dlcksghl159.github.io/realism-lab/tea/) · [Watch the 14-second film](https://dlcksghl159.github.io/realism-lab/teahouse/#film) · [Download or rebuild the model](kit.md)

**Inside the game** &nbsp; [Playing with one switch](switch.md) · [Reading over a 3D scene](lettering.md) · [Changing the practice deck](variety.md) · [First-use stalls](stalls.md) · [A visible pour](pouring.md)

[See what survives a change of camera](optics.md) · [Try the exercise in your own game](../../skills/realism-lab/references/economy.md) · [Plan written before the counts](plan.md) · [Results and counterexamples](results.json)

A café has **two A, one B and one C**. Each guest takes one garnish. AB means that either A or B will do.

| First | Second | Third | Last | What must you spend first? |
| --- | --- | --- | --- | --- |
| AB | A | C | AC | B. The last three people need both A and the only C. |
| AB | A | C | BC | A. Save B and C for the last two. |

Both queues pass a level generator that checks for a solution. Cover the last column of requests and someone has to guess. Even a list of how many people need a particular single ingredient is identical. A single person with flexible tastes can change which opening is viable.

## How many deals can the display support?

We counted all ordered sequences of A, B, C, AB, AC and BC for each [stock setting](plan.md). The generator rejects cases where even a player with every ticket in view would fail. The surviving deals have equal weight. Compare the **maximum number of first attempts won by one policy per column**. A policy can remember every earlier observation, knows the generator and can adapt as later information arrives. It cannot inspect a hidden ticket before deciding.

| Service | All | Solvable | Now | Next | Singles | Both | Ledger | Full |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Counter · 2/1/1 | 1,296 | 684 | 459 | 567 | 588 | 644 | 684 | 684 |
| Afternoon · 2/2/1 | 7,776 | 4,265 | 2,610 | 3,283 | 3,526 | 3,883 | 4,265 | 4,265 |
| Evening · 2/2/2 | 46,656 | 29,535 | 15,660 | 20,577 | 23,526 | 26,079 | 29,535 | 29,535 |
| Spare · 2/2/2 | 7,776 | 6,525 | 5,220 | 5,961 | 6,474 | 6,510 | 6,525 | 6,525 |

**Now** sees the active request, stock and service length. **Next** adds one guest. **Singles** adds the remaining number who will only take each ingredient. **Both** combines these hints. **Ledger** shows the remaining count of each of the six ticket types, without their order. **Full** shows all tickets in order. Each success uses one unit per guest. Even in Spare there is no skipping or undo.

On Evening the upper bound moved from 53.0% under Now to 88.3% under Both. There were still 3,456 avoidable losses if we could change the display. Adding the spare unit to Afternoon also helped, but changed the set of deals that made it through generation. Avoid treating the two rows as a paired test.

Two useful checks came out of this.

1. **A simple policy tied Now** in all four sets. Spend the most plentiful accepted item and choose A before B before C on a tie. That was enough to reach the best attainable total under this distribution. This small comparison gives no guarantee for a hand-authored deck, unequal frequencies or different payoffs.
2. **Ledger matched Full.** Each guest is an independent request. A complete assignment can be executed in any arrival order if the player follows it, reserving the assigned items. Expiring stock, a bonus for consecutive drinks or a moving delivery deadline can break that argument.

## How the search works

The [installed JavaScript module](../../skills/realism-lab/scripts/decisions.mjs) separates worlds by visible observation. For each group, try the same action across its members. Keep the largest number of downstream wins. Sum those maxima across distinguishable groups, along with any worlds that already succeeded. Recursing on each branch separately preserves what the player saw and did before. [This paper on partially observable planning](https://www.cs.cmu.edu/~sross1/publications/Ross-OnlinePOMDP-JAIR.pdf) provides background on using observation histories.

The [first pass](score.mjs) finds solvable deals by actually assigning ingredients. The [independent Python check](verify.py) counts how many requests can draw only from each subset of bins. No such group may exceed those bins' capacity. Splitting stock into individual tokens gives exactly the matching condition in [Misra's note on Hall's theorem](https://www.cs.utexas.edu/~misra/Hall-2021.pdf). Python then builds a tree of public ticket histories before applying stock transitions. This works because a choice never changes the next request in this experiment.

Both implementations reproduced the four-person pilot before the other three settings were evaluated. They agree on all 24 display totals. The tests also replay the pilot policies and compare the helper to exhaustive strategies on 64 small two-turn games. These are synthetic decisions with a known prior. They give no estimate of human play, effort, accessibility or enjoyment.

## Run it locally

From the repository root with Node 22 and Python 3.10 or later. No packages or network access are needed.

```sh
node tests/decisions.mjs
node studies/tea/score.mjs --counter
node studies/tea/score.mjs --check
python -S studies/tea/verify.py
```

The [case definitions](service.mjs) and [stored counts](results.json) are small enough to edit. Run `node studies/tea/score.mjs --json` to print a fresh report. Preserve this baseline before testing interventions.

## A hint that earns its place

Our [next plan](reserve-plan.md) asked whether a shortage can be explained without revealing a whole solution. After a proposed pour, count the remaining orders restricted to each set of ingredient types. If a group has more customers than portions, show which orders compete for that group. Keep this help optional. If it is possible to serve everyone, each bin gets a separate allowance. With one A, one B and an AB guest you can spend one A **or** one B. Spending both would leave the guest empty-handed.

The [stock tests](../../tests/stock.mjs) compared a direct assignment search with the grouped count across 50,688 states. We used every multiset of up to five tickets from the seven nonempty subsets of three bins, with 0 through 3 units per bin. There were 19,960 feasible states. In 6,269 of those, a nonempty bin had no individually spare unit because a group of at least two bins was fully committed, even though requests for that bin alone left room. We checked all 380,160 single-bin withdrawals including zero and rejected malformed inputs.

For each of Godot 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8 on Windows we compared [the native reader](../../tests/stock.gd) to JavaScript on every 43rd state starting at zero plus three boundary examples. All 1,182 reports per build matched, including the named groups. The engines under test are local desktop builds. We have no timings from player devices.

```sh
node tests/stock.mjs
node tests/stock.mjs /path/to/godot
```

See the [inventory guide](../../skills/realism-lab/references/inventory.md) for the copyable helper and the limits of this model.

## How can a garnish rest on a curved dish?

Try [first contact along one axis](placement.md) on a prop of your own. The worked scene uses two triangle budgets and checks the result independently.
