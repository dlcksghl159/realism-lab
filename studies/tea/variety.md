# What do a million table numbers teach?

[Try table 145](https://dlcksghl159.github.io/realism-lab/tea/?table=145) · [Use the method in a different game](../../skills/realism-lab/references/variety.md) · [Generator](../../web/tea/orders.mjs) · [Counts](tables.json) · [Shortcut tests](draws.json)

A friend sends you a table number. Six customers, six portions. The number is an address for a puzzle. To measure the variety of the puzzles we have to decide which changes matter to a player.

| What counts as a change? | Distinct results |
| --- | ---: |
| Different number in the address | 999,999 |
| Different sequence of customers and their requests | 781,703 |
| Different sequence of requests, keeping garnish names | 2,940 |
| Different sequence after trying all six permutations of the garnish names | 490 |
| Different opening request or different collection of remaining requests up to renaming | 16 |
| Different collection up to renaming, even if the first ticket moves | 12 |

The first ticket has two acceptable options. Exactly one allows everyone to be served. There are two of each garnish, guests take one unit each, stock never expires and **all six requests are visible**. The order of later requests cannot change which opening can win. We can take a complete assignment, permute the last five guests and hand the same people the same ingredients. This is why we can use 16 groups to study the opening. Changing the first guest can change the answer. Twelve groups would erase part of the question.

In the [generator](../../web/tea/orders.mjs), each pair has twice the draw weight of each single. The game accepts queues with at least four flexible requests, at most four successful continuations including the opening, at least one solution and only one winning opening choice. It tries up to 500 times before a known fallback. We checked the actual result of **every number**, including any fallback, against the 90 permutations of AABBCC. Separately we took all 46,656 ordered six-ticket strings over A, B, C, AB, AC and BC. Exactly 2,940 meet the same conditions, so the numbered tables cover all of them. The largest observed solution count is three.

## What changes in practice?

In Choose a day, a random table samples a number. Practice chooses an unseen opening group, then a uniformly selected distinct queue in that group. Each queue uses its first recorded number, so the same queue in practice always brings the same six guests in the same order. The wider numbered set is still available. Only accepted practice starts advance the cycle. At a boundary the last group of one set cannot be the first group of the next. With saved history unavailable the cycle restarts on reload.

| Accepted tables from a fresh cycle | 4 | 8 | 12 | 16 |
| --- | ---: | ---: | ---: | ---: |
| Independent uniform numbers, expected groups seen | 3.59 | 6.27 | 8.29 | 9.84 |
| Practice, groups seen | 4 | 8 | 12 | 16 |

The first line sums `1 − (1 − p)^n` over groups, using the fraction `p` of all numbers in each. The chance of an immediate repeat on two independent random numbers is 7.23%. The second line follows from drawing without replacement. We [checked 256 full cycles](../../tests/variety.mjs), including their boundaries, plus history round trips and invalid histories. Any window **across** a boundary can still contain repeats.

There is a cost. Some patterns with many routes become more common.

| Per table, averaged across a set | 1 solution | 2 solutions | 3 solutions |
| --- | ---: | ---: | ---: |
| Uniform number | 36.90% | 26.28% | 36.82% |
| Uniform distinct queue | 42.86% | 30.61% | 26.53% |
| Practice | 37.50% | 18.75% | 43.75% |

Avoid translating the number of solutions directly into difficulty. A plan can be obvious, or buried under several tempting alternatives. To check that distinction we tried playing with simple rules.

## A shortcut that gets every opening right

Start with one guess. Spend whichever of the customer's options will have more left over. Subtract future demand in three different ways. Count one unit per **single** ticket and ignore flexible requests, count a full unit for every **mention**, or **split** demand equally between the choices on a ticket. The last two are deliberate estimates. We do not reassign fractions when a bin is empty.

For every distinct ordered queue we tried each estimate against an independent enumeration of all winning assignments. A tie here means that one winning and one losing choice get the same top score. A failure means the rule strictly prefers a losing move.

| First pour | Only winners on top | Mixed ties | Prefers a loss |
| --- | ---: | ---: | ---: |
| Singles | 2,100 | 720 | 120 |
| Mentions | 2,700 | 180 | 60 |
| Split | 2,940 | 0 | 0 |

On [table 88](https://dlcksghl159.github.io/realism-lab/tea/?table=88), saving everything requested by singles points the wrong way. On [table 54](https://dlcksghl159.github.io/realism-lab/tea/?table=54), counting every mention costs the game. The split rule survived both.

**Follow it for the whole service.** Recompute at each guest. Choose the first listed available garnish on ties, in A, B, C order. The split rule finished 2,853 of 2,940 queues. The first irreversible mistake came at guest two in 54 cases, guest three in 27 and guest four in six. All 87 happened on ties. These are ties in the shortcut. A player reading the whole order book can still see the difference.

### The problem with table 145

You have two yuja (A), two blooms (B) and two mint (C). The order is AC · BC · AB · A · AB · A. Start with mint. At the next guest, the stock is 2/2/1. Future orders use three A and one B by our half-share estimate. That leaves an estimated one B and one C, a tie. Spend B and the remaining four guests can draw only from three units of A and B. The first mistake has already happened. To serve them all, give the second guest C as well.

[Play it](https://dlcksghl159.github.io/realism-lab/tea/?table=145) and compare the last guest's experience with the moment you committed to the choice. Use the hint before pouring to check a shortage. Undo to try the other branch.

## Change one portion and one guest

We explored these rules on the numbered set, then looked for counterexamples in the broader space. This is an exploratory check. For the same six-ticket alphabet keep all solvable queues with a forced two-option opening, even if only the first ticket is flexible or more than four solutions exist.

| Stock | All strings | Forced openings | Split wins first | Mixed tie | Strict error |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2/2/2 | 46,656 | 7,890 | 7,530 | 360 | 0 |
| 3/2/2 | 279,936 | 42,622 | 40,852 | 1,530 | 240 |

Try **AB · B · C · C · AC · AC · AC** with 3/2/2. Split projects 1.5 A and 1 B left after the last six orders. It recommends A. The two guests who insist on C leave no C at all for the three flexible AC tickets. Save all three A and give the first guest B. No tie breaker can fix the strict error here.

A level generator can supply many layouts that reward a single skill. That can be useful practice. If you want transfer to a different skill, try a counterexample like this, with the information needed to notice it. Check whether a player can explain the difference. These counts describe rules and generated cases. We have no player measurements.

## Repeat the audit

From the repository root with Node 22. No network or npm setup is needed.

```sh
node studies/tea/tables.mjs
node tests/variety.mjs
node studies/tea/draws.mjs
```

[Enumerate the addresses](tables.mjs) · [Inspect the shortcut](draws.mjs) · [Practice selection](../../web/tea/practice.mjs) · [Audit other action scores](../../skills/realism-lab/scripts/variety.mjs) · [Change the display](README.md)
