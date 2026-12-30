# Build a change of plan

Write what the player should do differently by the end of a level. “Notice the exit above me. Find a way to reach it. Reuse the lift while under pressure.” In a puzzle it might be “Move the two wagons together and preserve their order.” Let the environment show the consequence before introducing another rule. Keep an optional explanation and a way to try again.

## Start with an encounter

Sketch start, goal, a tempting first choice, a useful second choice and a recovery. Give each a visible landmark and an action. Then make a cheap version in the actual game.

| Kind of game | Measure before art | Change one condition | Look for |
| --- | --- | --- | --- |
| Side view and platformer | Takeoff margin, head clearance, stop distance, camera lead, landing area | Approach from a short run instead of the full straight | The target is visible before commitment and still reachable at the intended speed. |
| Third-person action | Body width, turn radius, dodge travel, weapon reach, occlusion on both shoulders | Put one rival against a wall, then reverse the approach | The camera does not erase the threat, escape or first hit. |
| Exploration and horror | Approach times, first sight of the landmark, line of retreat, information in the sound | Close the expected path or mute the sound | The detour makes sense, and a return trip still has an identifying cue. |
| Stealth or tactics | Cover, exposure, patrol phase, sight lines from both sides, cost to change plan | Delay one guard or rotate the camera | The player can anticipate the risk using information available to them. |
| Puzzle, strategy or management | Legal moves, required resources, reversible choices and irreversible cost | Spend the scarce resource in the wrong place | The response explains the constraint and recovery remains usable. |
| Racing and traversal | Corner entry speed, braking distance, camera pitch and first view of the exit | Arrive at the wrong speed or wrong line | The course signals the bend soon enough and a mistake can be corrected. |

Measure these from the project controller and assets. Put a few adjustable test blocks in the project for a doorway, step, ledge or turn. Change speed, animation, camera and target aspect ratio before trusting the original dimensions. Keep a matched view before and after the art pass. Thin props and foreground foliage can quietly change the route.

## Design a sequence

1. **Show.** Put one rule on the ordinary path. A safe object can demonstrate the effect. If the demonstration happens behind the camera, the player never had the evidence.
2. **Ask.** Give a choice that uses the relationship. Remove or shorten the explanation. Try succeeding by accident, spamming the obvious move or avoiding the mechanism entirely.
3. **Transfer.** Change the starting arrangement, camera or direction while keeping the relevant rule. Ask for a prediction before the consequential action. Keep a hint available. A player following an exact prompt has demonstrated something different from independent use.
4. **Vary the pace.** Try a short familiar activity between two difficult ones. Track time, failures and confusion across the boundary. One long sequence of similar rooms can feel flat even if difficulty rises.
5. **Cut.** Duplicate the level and remove a feature. If nobody changes their route, strategy or interpretation, consider leaving it out. Keep atmosphere that supports the intended experience.

[Teaching](teaching.md) covers a cue and the next attempt. [Readability](clarity.md) covers the view. [Playtesting](playtest.md) covers observations and limits.

## Audit a small decision graph

Use the [puzzle module](../scripts/puzzle.mjs) for a finite deterministic problem with equal action costs. An ID may be a nonempty string or safe integer. Each edge carries a state, command, next state and optional list of tags. Include inventory, switches, knowledge gates or consumed time when they affect what happens next. A repeated command from one state must have one result. Use a new ID for every meaningfully different state.

```js
import { inspectPuzzle } from './scripts/puzzle.mjs'
const room = {
  start: 'jetty', goals: ['hill'], lesson: 'pair',
  edges: [
    ['jetty', 'couple', 'hill', ['pair']],
    ['jetty', 'send one', 'siding'],
    ['siding', 'return', 'hill'],
    ['jetty', 'drop key', 'pit'],
    ['pit', 'wait', 'pit']
  ]
}
const check = inspectPuzzle(room)
console.assert(check.minimum === 1 && check.first[0] === 'couple')
console.assert(check.lesson === 'shorter' && check.withoutLesson.length === 2)
console.assert(check.trap.state === 'pit' && check.trap.actions[0] === 'drop key')
```

Terminal goals end play. `first` lists every shortest opening. `path` gives one example solution. A null path means no solution. An empty one means the start already wins. `trap` gives a shortest route to a reachable state from which no listed goal remains possible. Inspect whether the loss is intended, and whether retry or undo is available. Hidden actions, checkpoints, paid retries and tutorial locks can change that conclusion.

| Result with one family of actions removed | Meaning |
| --- | --- |
| `required` | A route exists only with the tagged action. Check alternative controls. |
| `shorter` | The action helps optimal play. Finishing does not prove it was learned. |
| `optional` | An equally short bypass exists. Check if it is worth keeping. |
| `unsolved` | No solution in the original graph. Inspect missing states and transitions first. |

For repeated hints use `distances(goals, predecessors, maxStates)`. Supply the states **leading to** a position. Only use its outgoing neighbours when each move can be reversed in one step. The helper throws on exceeding its state budget. Missing entries in a partial search cannot establish a dead end. For a directed or costed problem verify direction and costs first. Use a weighted solver when a move has different prices. For real-time or stochastic games test a bounded scenario and keep the actual build authoritative.

In [The Orchard Line](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/puzzles.md), the last job takes twelve turns and accepts five of six opening actions on some optimal route. A two-turn job has only one optimal opening in ten. One move that gets the last wagon into place first is also a turn slower than using the empty siding for storage. Use a solver for possibilities. Ask players what made the choice hard.

## When a coordinate looks right in the wrong place

Before adjusting a map pin, ask which survey the clue used. Record map ID, floor, origin, axes, units, zoom, rounding and the independent world position. Select a point away from the player. Repeat on a second axis and near an edge. Compare actual locations in world units as well as the printed digits. Pin once and turn or pan the map without moving that point. A round trip through one mistaken pair of transforms can look perfect.

Leave the discovery to the player. One option is a movable ruler, labelled with the same reference as the clue. Put a keyboard or controller nudge beside coarse taps. For a relative clue, expose enough landmarks to reconstruct the reference without drawing the destination.

[The bellmaker’s almanac](https://dlcksghl159.github.io/realism-lab/almanac/) gives two points 150.90 m apart the same numbers. At the player position both maps agree. In a [scripted comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/almanac/) a cursor with the wrong survey shows the requested digits on 27 harbor trials while 24 pins miss the two-meter tolerance. The result depends on the reader’s strategy.

## Give a hint without taking the turn

Show the goal and current obstacle. On request, draw attention to a useful relationship. Only after another request show one legal action from **this** state. Leave the final input to the player. Cancel the hint when the position changes. Test after a wrong turn, undo and resume. A hint should never consume a resource behind the player's back.

Sources for further cases include [a Japanese workshop on removing features](https://gamemakers.jp/article/2025_04_11_96941/?PageSpeed=noscript), [a Korean interview on building stages](https://www.treenod.com/blog/1349.html), [a puzzle design exercise](https://www.gamedeveloper.com/design/how-to-make-a-good-puzzle---an-explorable-explanation) and [a session overview on onboarding](https://thinkygames.com/events/thinkycon/2025/talks/playful-puzzle-mechanics/).
