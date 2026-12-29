# How much of the queue should we show?

Before implementing a solver or looking at the rates, fix one small service game. A guest takes one of three garnishes. A request accepts one kind or either of two kinds. Give one accepted item, then meet the next guest. Stock never replenishes. The objective is to serve everyone. A play may be retried, but this measurement uses the first attempt with no undo. Decorations, guests' favorite options and optional goals can come later.

**Prediction.** Discarding impossible queues during level generation still leaves first-time players with unavoidable guesses. One extra guest in view should help. A count of the people who will accept only a particular item might do better and still fail on a group of flexible orders. A receipt listing the remaining request types and how many of each should suffice. A perfect computer strategy establishes what the interface makes possible. It says nothing about whether someone can find or enjoy that strategy.

## Cases

Use the six equally weighted symbols A, B, C, AB, AC and BC. Enumerate every ordered string. Count each distinct order once even if two tickets are identical. Keep all strings for a feasibility denominator. For a second denominator keep only the ones with a complete assignment under full information. This is a generator that rejects unwinnable draws. A player in the model knows that rule.

| Set | Guests | Stock A, B, C | Role |
| --- | ---: | --- | --- |
| Counter | 4 | 2, 1, 1 | Work out the implementation and inspect a small failure |
| Afternoon | 5 | 2, 2, 1 | Test a longer service with one scarce kind |
| Evening | 6 | 2, 2, 2 | Test a longer service with symmetry |
| Spare | 5 | 2, 2, 2 | Repeat Afternoon with one extra C |

For each queue, prepare these displays with the same underlying tickets. Show current request and stock, length, and service history on all turns. A player may remember everything the display previously showed.

- **Now** shows no other guests.
- **Next** shows the following request, if present.
- **Singles** shows how many later single-choice requests need each kind.
- **Next + singles** shows both pieces. The next request is included in the counts if it has one option.
- **Ledger** shows how many of each of the six ticket types are left after this guest, in fixed type order.
- **Full** gives the ordered remainder and serves as the upper bound.

## Measurement

Group indistinguishable histories. Within a group choose one legal action for every compatible world. Recurse on the next observations, maximizing the number of successful worlds under the uniform prior. Keep counts as integers. A sum across possible observations follows the action choice. Swapping that order would let the player see the future. Include every loss with no legal action. Also score a simple policy that always spends the most abundant acceptable item, using A then B then C for ties.

Report the number of feasible deals and the best win count under each display. Give one pair of indistinguishable cases requiring different answers. Check the full-information answer by another method, verify that revealing extra information cannot hurt, and confirm small cases with a separate implementation. Hold out the other stock settings until Counter works. If counts disagree, keep the discrepancy and explain the repair. Publish the rule ranges, code and compact output.

Use the outcome to choose which information to make available before the player pours. Retain ambiguity where it serves a deliberate design goal. Later handcrafted services, character preferences, display layout, controller focus and player tests need their own checks.
