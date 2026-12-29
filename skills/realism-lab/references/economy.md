# Is the best move one the player can know?

Use this for drafting, loadouts, shop stock, crafting, encounter budgets and resource puzzles. Choose one decision the player can explain. Record a run from the moment the price appears to the next useful opportunity to spend.

## Put a price on the action

1. Follow an item from its source to its last use. Count only the units created or destroyed. Moving a crate from a store to a caravan changes its location. Include it in the total once. Mark tools and prerequisites that survive a recipe. Test [cancellation and settlement](inventory.md).
2. Write the choice in the player's units. A potion can cost one inventory slot, a turn to use it and the option to survive the next fight. Change the shortage. If one option remains best in every reachable state, give the other a real situation, fold them together or make the upgrade explicit.
3. Find the first threshold. An extra point of damage may do nothing until it saves one attack. Show shots, trips, turns or days at the actual resource boundary. Test one below, on and one above. Replay after the first failure to see if falling behind removes every way to recover.
4. Include a greedy strategy, a cautious one, inaction and an expert strategy. Hold the map and initial stock fixed. Vary the starting kit, order and prior knowledge separately. Save the hardest disagreement. Try it at the normal camera with [the real HUD](hud.md).

## Separate the information from the difficulty

Find two deals that look identical at the decision but require opposite choices. Example with two A, one B and one C in stock. Each guest accepts exactly one letter from their ticket.

| Current | Next | Third | Last | Only winning first move |
| --- | --- | --- | --- | --- |
| AB | A | C | AC | B |
| AB | A | C | BC | A |

Both lines have the same count of people who accept only A and only C. The last guest can use two ingredients, yet there is no freedom left in that pair. A generator that solves each deal separately accepts both.

- If a loss is intended as a lesson, let the player see the missed clue and try the same situation again. Keep the seed stable and show what a retry resets.
- If uncertainty is the point, signal the gamble and let players manage its cost. Compare the odds of the dangerous run with the cost of playing safely.
- If the promise is a deduction puzzle, reveal enough to distinguish incompatible cases. Try an optional list of unfilled orders before adding arrows that give the answer. Look for a smaller display that preserves the choice.

## Check a small decision tree

Copy this example into an ES module beside `SKILL.md` and run with Node. The last card needs one resource. The first action must leave that resource available.

```js
import { auditChoices, readChoice } from './scripts/decisions.mjs'
const game = {
  worlds: ['orange', 'mint'].map(last => ({ last, done: null })),
  horizon: 1,
  observe: () => 'both in stock',
  actions: () => ['orange', 'mint'],
  advance: (s, spend) => ({ done: spend !== s.last }),
  outcome: s => s.done,
  policy: true,
}
const blind = auditChoices(game)
const visible = auditChoices({ ...game, observe: s => s.last })
console.assert(blind.wins === 1 && visible.wins === 2)
console.assert(readChoice(visible.tree, 'orange').action === 'mint')
```

Each world is one possible complete future. Include future draws and opponent responses in the world model. The transition must be deterministic given that world and the action. For an opponent that reacts, encode its response rule. The search maximizes the number of wins under equal weights. Repeat a world to increase its weight. This objective can sacrifice a rare case. Require `wins === count` if every included case must have an answer.

- `observe` returns a string containing what is distinguishable at this instant. Include the public turn, price, prior clues still on screen and any visible change in legal actions. Avoid hidden IDs. An animation or sound can also carry information. Rerun under mute and reduced motion where it matters.
- Return a fresh state from `advance`. Give matching observations the same ordered list of visible actions. If a hidden rule can refuse an action, model its consequence and the new clue. Use `true`, `false` or `null` for terminal success, terminal failure or continuing play. Empty actions lose. Resolve the final action before testing the horizon.
- Use `policy: true` on small examples. Inspect `scores` and follow `next` after taking the chosen action. Ties keep the first listed action. The search can remember earlier observations perfectly. Test a forgetful policy separately. The visit limit aborts the entire run. Shorten the trial if it grows too large.

The [helper](../scripts/decisions.mjs) searches a finite tree. The [tea room measurements](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tea) compare six displays on the same deals. A success ceiling cannot tell you if a player found, understood or enjoyed a solution.

## Read the next attempt

Track when the offer was shown, affordable and feasible before counting picks. Compare like situations, including previous wins, early exits, and the strength of the build before the offer. A late reward can appear in winning decks because only strong decks reach it. Re-offer the choice on the same seed with one constraint changed. Then [watch someone play](playtest.md) and ask what they thought each choice would cost.
