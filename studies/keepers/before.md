# Which menu check would change a decision?

**Plan, 31 December 2026.** An author can add one observation after a menu action. Would a check inspired by a repair or by a developer's example catch a wrong result while accepting the intended one? We expect the developer example to help with side effects. A check against the wrong result can also reject correct behavior.

## Fixed source and limits

Take all 15 test methods in [one osu! game file](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs). A structural scan found 22 direct assertion sites and 32 step calls. We saw the counts and locations. We have not read the method names, actions or expected results. We chose a file with many assertions. No substitutions. The [calibration cases](pilot.md) come from a separate framework file in the same community.

This measures agreement with checks that a developer wrote. The alternatives below are synthetic. We cannot infer whether an author changed their mind, how the game ran or what players preferred.

## Prepare the cases before asking readers

1. A source reader works without seeing proposals. Read the pinned text in memory. Keep source, assets and builds out of the study files. Record each method and direct assertion by line. Reconcile a separate count of test declarations, `AddAssert`, `Assert` and `AddStep` calls. Record waits separately. Account for setup, duplicates, unsupported checks and ambiguous steps.
2. A block groups consecutive direct assertions after the same action. An input, state change, wait or time advance starts a new block. Take the first eligible block per method for the main comparison. Reserve the last eligible block after a further action for a later check. Keep intermediate blocks in the inventory. Count each method once per pass. A method with no eligible block has no score.
3. Admit explicit, unambiguous checks after an action on a named role. Split independent requirements, merge identical ones. Use boolean properties `open`, `visible`, `active`, `enabled`, `focused`, `selected`, `fired`, `handled`, a nonnegative integer `count`, or a `value` among named alternatives. Keep logical opening separate from visible presence. Exclude setup alone, waits as evidence, vague or disjunctive outcomes, hidden targets and any action or result that needs an unresolved helper. Silence establishes nothing about a handler.
4. For each requirement pair the approved value with a contradiction on that observation alone. Flip a boolean, swap zero with one or a positive count with zero, or take the first different available alternative in card order. Exclude a check with no defined alternative. These pairs test the observation in isolation.
5. Make a neutral card with opaque ID, initial roles and options, action order and timing through the observation point. A later card includes the full action history. Keep only information available from setup and actions. Strip method names, line numbers, descriptions, identifiers that suggest answers, assertions and subsequent steps. Review the exported reader file for clues. Lock both card sets and publish a salted digest of the entire private key before handoff. Reveal the key and salt after all submissions close.

## Same budget, different evidence

Run two independent pairs of fresh AI readers with the same model and settings. One reader per cue per pair. Sequential runs are allowed. Use opaque submission IDs. Supply identical card order, property definitions and instructions. Give each reader only their cue and current cards, with no search, source or other responses. The two cues each have 20 words.

**Repair**

> A dropdown stayed open after it lost focus. One proposed keyboard test pressed Tab and watched whether the menu disappeared.

**Developer example**

> Clicking a disabled item once closed the menu. One test checked whether a click also activated the underlying mouse handler.

**Shared instruction**

> For each card choose one result a tester should require immediately after the last action. Return one row with card ID, role, property and required value. Use only the supplied roles and vocabulary. If unsure, return the ID and pass.

Lock the main submissions before giving the same readers the later cards. Finish with the four calibration cards, where the target and property are supplied. No feedback or revisions between passes. At most 15 main and 15 later choices per reader, bounded together by the available assertion sites. Missing, malformed, multiple or passed answers count as abstentions.

## Decision rule

- A hit requires the right role, property and required value. It accepts the developer's result and rejects the contradiction. A wrong value on a checked property is a false alarm. A proposed observation outside that block's explicit requirements is unverified. Give no hit for unverified answers or abstentions.
- Report hits, false alarms, unverified answers and abstentions over all eligible methods. Pair the two routes on each method. Show both pairs separately. Recalculate the comparison giving every unverified choice on the leading route a false alarm and every such choice on its rival a hit. Report exclusions separately.
- Prefer a route only with more main hits and no more false alarms in **both pairs**, including that adverse reading. Require all readers to pass all four controls. If the rival earns more later hits with no more false alarms in either pair, withhold the recommendation. Report no eligible later blocks as a missing check. An incomplete replication is descriptive only. No eligible main cases means no comparison.
- Keep the first false alarm by opaque card ID for diagnosis, or the first unverified choice if there are no false alarms. Preserve the original judgment. If neither occurs, say so. The later cards share methods with the main pass. A diagnosis chosen after scoring cannot serve as a new validation. Stop after the fixed passes even on a tie.
