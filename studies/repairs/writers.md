# Case writer instructions

Invent three small code-repair cases for a 2D/3D game project in your area, one 2D, one 3D and one in either. Use your own judgment about overlooked work that actually matters to game visuals and interaction. The developer already chose the game rules. Preserve them. Avoid stock one-line textbook bugs, trivial translation exercises and puzzles. Prefer plausible working code that fails under a boundary or change of conditions. Put meaningful pressure on reasoning and on preserving the rest of the game. Use three different mechanisms. No existing characters, copied game code, reproductions of protected games, outside assets or music.

| Group | Area | IDs |
| --- | --- | --- |
| A | Control and visible response | A1, A2, A3 |
| B | Image and motion | B1, B2, B3 |
| C | Information and interaction | C1, C2, C3 |

**Invent these independently.** Work offline. Do not consult other projects, studies, guides, other writers or a list of techniques. No player claims. Use English. Write only in your assigned directories in `studies/repairs/cases/`. Do not stage anything. All material is intended for public distribution as original code under MIT and original writing under CC BY 4.0. No system details or private paths.

## Public project per case

- `request.md` is a believable short developer request. Explain the symptom as observed, the intended result, a working case, any constraints and acceptable variation. Give enough information to distinguish a correct answer from a different reasonable design. Avoid giving away the repair.
- `game.mjs` contains the original broken but runnable module. A renderer, UI or device boundary can be represented by observable operations and values. Use real implementations of the behavior, not a quiz about terminology. Aim for 60 to 220 readable lines. Document exported functions, units, input domain, coordinates, time and visible behavior where needed. Keep it self-contained. The implementer may edit only this file.
- `example.mjs` imports `./game.mjs`, provides a small real trace or observation and runs without error even on the unchanged project. It need not give the whole test away.

## Withheld until the attempts are complete

- `reference.mjs` is a complete passing implementation with the same interface. Its implementation is one option. The checks must not compare source, require helper names or insist on unrequested behavior.
- `judge.mjs` exports `function evaluate(game)`. The argument is an imported module namespace. Return a plain object with exactly three keys `symptom`, `transfer` and `preserve`. Each value must be an object of **at least three named checks** and boolean results. No other values, scores or weights. Evaluate functions by output, use fresh state and isolate failures so an exception in one check fails just that check when possible. No file access, source inspection, external packages, nondeterminism, imports of the reference or clock reads. Include scale-aware tolerances for continuous values. Use invariants or an independent oracle.
- `notes.md` explains a useful test the example does not show, what could go wrong, why each group of checks follows from the documented requirements, how the output relates to a player, what the test cannot show and any alternate correct strategies.

The reported symptom, transfer to a second allowed setting and preservation of a good setting are distinct. For transfer change a relevant input or circumstance **inside** the stated contract. Preserve an already working behavior that a plausible narrow fix could lose. A transfer failure must not depend on divining an unstated preference or reading these instructions.

Run the unchanged example, the full group counts, the reference and at least one plausible wrong alternative per case. Confirm that the starter fails at least one symptom check but passes every preservation check. The reference must pass every check, and a narrow fix should be distinguishable from it. Run with Node 22, no package installation, network, graphics hardware, GUI, build or remote service. Do not include putative solver answers or your guesses about any treatments in the public project.
