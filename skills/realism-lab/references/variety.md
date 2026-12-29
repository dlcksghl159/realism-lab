# Count different decisions in a generator

A seed is useful for replay. To estimate what a player gets to practice, pick a decision and state which differences could affect it. A new sky matters to an artist. A new shortcut matters to a speedrunner. A room reflected left to right may still ask for the same plan, unless the character can only wall-jump to one side.

## Compare at several resolutions

1. **Record the actual offer.** Generate from the same distribution the shipped game uses. Keep rejects, retries, fallbacks, accepted results and weights. Count full outputs, including any art or narrative changes that a player might notice.
2. **Fix the rules.** Strip only labels with no mechanical role. If an item has a rarity, a different cost, a quest consequence, a different reach or an unreadable icon, keep that difference for questions it can affect.
3. **Name the decision.** Preserve the position of every request revealed in order. With full information and one irreversible opening spend, it can be valid to preserve the first request and treat later ones as a multiset. This fails when later income, deadlines or new information can change the choice.
4. **Test the equivalence.** For tiny examples solve both deals independently. Under the same renaming they should have the same legal and winning first moves. Try breaking a symmetry deliberately. Unexpected merges can hide the interesting part of the game.
5. **Sample the repeat experience.** For independent draws with family probabilities `p`, the chance of two consecutive draws from the same family is `sum(p²)`. The expected number seen after `n` draws is `sum(1 − (1 − p)^n)`. A history-based selector has a different distribution. Test its actual sequence, save boundary and behavior when the catalog changes.

### Try a small allocation puzzle

`scripts/variety.mjs` accepts one to five resource bins. Each ticket consumes one available unit from one of its listed alternatives. Names can be permuted **along with their stocks**. Within a ticket the order of alternatives does not matter. Keep all ticket positions by default. The last argument is how many leading positions stay fixed. Later rows retain their multiplicity.

```js
import { allocationKey, drawFamily } from './scripts/variety.mjs'
const stock = [2,1,1]
const a = [[0,1],[0],[2],[1,2]]
const b = [[1,0],[2],[0],[1,2]]
const c = [[0,1],[0],[2],[0,2]]
console.assert(allocationKey(stock,a) !== allocationKey(stock,b))
console.assert(allocationKey(stock,a,1) === allocationKey(stock,b,1))
console.assert(allocationKey(stock,a,1) !== allocationKey(stock,c,1))

const deck = ['bridge','pantry','stairs']
const first = drawFamily(deck, [], 0.3)
const second = drawFamily(deck, first.history, 0.3)
console.assert(first.key !== second.key)
const next = drawFamily(deck, deck, 0.999)
console.assert(next.key !== 'stairs')
```

The helper tries all bin permutations. Cache by distinct queue outside the frame loop. Do not scale factorial search to production-sized worlds. For specific problems, use authored equivalence rules or domain-specific invariants and verify possible collisions against a solver. Keep [stock feasibility](inventory.md) separate from variety and [what a player can infer](economy.md).

## See what a simple rule can solve

Write down a shortcut a player might discover. Always take the shortest route, hit the nearest enemy, keep one of each item, sell to the highest bidder. Give the shortcut **only visible inputs**. Separately establish which actions permit success, with a solver, authored solutions checked in the engine or an exhaustive replay for this small case. Keep unknown outcomes separate.

```js
import { auditPreference } from './scripts/variety.mjs'
// A delivery game. The two closest bridges tie. Only one carries a loaded truck.
const bridges = [
  { id: 'stone', score: -6, wins: true },
  { id: 'rope', score: -6, wins: false },
  { id: 'ford', score: -9, wins: true },
]
console.assert(auditPreference(bridges).verdict === 'tie')
const shorter = bridges.map(b => b.id === 'rope' ? {...b, score: -5} : b)
console.assert(auditPreference(shorter).verdict === 'fail')
```

Give every legal action one unique string or safe integer ID, a finite score with **higher preferred** and a Boolean outcome. Quantize the score exactly as the rule does. `pass` means every top action can win. A mixed `tie` leaves good and bad moves at the top. For `fail` another action can win and all preferred moves lose. If nothing works, inspect the `unsolvable` world separately. A tie in one rule can coexist with a perfectly clear display. To test the display, compare the feasible moves across [indistinguishable worlds](economy.md).

Replay the actual tie breaker through a whole encounter. Mark the **first irreversible mistake**, the first warning and when the failure becomes visible. Count these separately. Change a cost, encounter length or resource limit and look for a strict reversal. If a shortcut works everywhere, decide whether to teach it, mix in counterexamples with visible warnings, or keep it as a reward for prior learning. A scripted solution cannot tell you how players will discover it.

### Practice and discovery have different goals

- For a practice set, draw from unseen families first, then choose a variant inside the selected family. Save the new history only after the player accepts the start. Avoid a repeat across cycle boundaries when another family exists. `drawFamily` takes a distinct ordered catalog of strings, the accepted history in the current cycle and a number in [0, 1). It returns a new key and history. Supply the random source yourself.
- For a campaign, a deliberate repeat can reinforce learning. Keep a rest encounter, a harder transfer and a return to a familiar choice. A uniform distribution across families can make rare or hard patterns much more frequent. Check difficulty, payout and narrative pacing again after changing the selector.
- For a shared challenge, preserve the generation version and content revision with the seed. Direct links and retries should have a clear policy about advancing practice. If the rules change, migrate the prior deck or start a new one explicitly.

In the [numbered tea tables](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/variety.md), 999,999 numbers give 2,940 ordered queues and 16 opening structures under the stated equivalence. Independent uniform numbers give about 9.84 distinct opening structures in 16 draws. Practice visits all 16 in a cycle. This does not predict how many will feel distinct or enjoyable. For that, ask players to describe a plan before the first action and compare [later attempts](playtest.md).
