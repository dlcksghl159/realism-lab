# A lesson can be skipped

[Play The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/) · [Plan](plan.md) · [Order cards](../../web/line/jobs.mjs) · [Counts and example routes](jobs.json)

Pick one wagon, or the first two together. Move them from the left end of one siding to the left end of another, preserving order. There are four spaces per siding. Match the entire requested row, left to right. There is no turn limit.

**Every job can be completed without moving a pair.** The second job is designed to reveal a pair that already has the order you need. Finishing the job still tells us nothing about whether you noticed that move. It takes three single moves or one pair move. We can offer a one-move target as an optional challenge. To test understanding, ask for a prediction in a later arrangement and observe the actual action, including how it is corrected.

## A small campaign

| Job | Destination | Legal openings | Shortest openings | Turns | Singles only | Distinct positions |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| First light | A | 6 | 1 | 1 | 1 | 60 |
| Two together | C | 8 | 1 | 1 | 3 | 360 |
| Return ticket | B | 8 | 1 | 2 | 3 | 360 |
| The ferry | C | 10 | 1 | 3 | 5 | 2,160 |
| Mill pond | B | 8 | 1 | 4 | 6 | 2,160 |
| In bloom | A | 6 | 1 | 5 | 10 | 13,680 |
| At noon | B | 10 | 1 | 2 | 5 | 2,160 |
| Hill farm | C | 7 | 1 | 6 | 8 | 90,720 |
| Market day | B | 8 | 1 | 7 | 13 | 604,800 |
| The long way | A | 4 | 1 | 8 | 12 | 604,800 |
| Harvest | B | 6 | 1 | 10 | 17 | 604,800 |
| Last light | A | 6 | **5** | 12 | 19 | 604,800 |

The last puzzle has the longest minimum route but rewards five of its six opening moves. The short break at noon has ten legal starts and just one on a shortest route. Path length, how many choices are visible, and the consequences of a guess measure different things. None measures fun.

## A tempting first move

In *The long way*, the engine is on the left. The order for A is Apples, Mail, Milk, Flowers. B starts with Flowers, Apples, Logs, Hay. C holds Coal, Mail, Cider, Milk. A is empty. Try getting the last wagon of the order into place first.

| First transfer | Correct wagons against the stop | More turns required | Total |
| --- | ---: | ---: | ---: |
| Flowers from B | 1 | 8 | 9 |
| Flowers and Apples from B | 0 | 8 | 9 |
| Coal from C | 0 | 9 | 10 |
| Coal and Mail from C | 0 | 7 | **8** |

The shortest route empties C into A in pairs, then rebuilds C with Mail and Milk together at the front. Only then does it put Flowers at the stop in A. The value of the empty track is invisible to a hint that always increases the number of correct wagons.

We counted a particular failure. At least one move must improve the number of correct wagons against the stop, and **every** move giving the largest immediate increase must miss the shortest route. Eight of 25,200 reduced positions meet that test for this order size and wagon count. Same-size jobs are permutations of that graph. Do not count their evidence as independent replications. This example was selected after searching the graph.

## Can we ignore an unrequested wagon?

For planning, replace each wagon outside the order with a dot. Keep its position. Moving any two wagons has the same effect on space, and a dot cannot match a named wagon. This substitution commutes with the move. Every legal move on the reduced board is also legal on every corresponding full board. The goal checks the same required letters and exact length. If a future design changes mass, coupling compatibility or value by cargo, redo this proof and the checks.

- [The game](../../web/line/solve.mjs) searches backwards from every goal using the [portable distance helper](../../skills/realism-lab/scripts/puzzle.mjs). Reversing a transfer preserves the same group order. This gives valid predecessors even in the singles-only version. We count each transfer once. The normal game stops on a win.
- [The JavaScript survey](jobs.mjs) checks 127,140 reduced positions and 830,772 directed moves, including their inverses. It also asks the directed analyzer to make goals terminal. No reachable position in these jobs prevents completion.
- [An independent Python implementation](verify_jobs.py) starts from all distinct solutions. It stores wagons from stop to locomotive and uses no substitution in the search. It checks the size of each full graph against the number of arrangements, then compares legal moves, minimum distances and **all** shortest first moves with the JavaScript tables for both rules. All 2,530,860 job-position pairs and their 16,267,572 legal actions agree. The same arrangement can occur in several jobs.
- This is exhaustive for the published jobs. A ninth wagon or a new capacity could invalidate reachability. In a three-track yard holding nine cars, each track must always hold at least one. Its wagon against the stop cannot be removed with this rule. A reduced solver that never saw an unreachable position might still appear to give good hints on easy tests.

## Reproduce

```sh
node tests/puzzle.mjs
node studies/line/explore.mjs --print
node studies/line/jobs.mjs
python -S studies/line/verify_jobs.py
```

Use `--short` on the Python check for the six jobs with at most five wagons. [The independent graph tests](../../tests/puzzle.mjs) also compare shortest solutions and skipped lessons with all-pairs distances on 2,048 tiny directed graphs. These tests exercise code, not human abilities.
