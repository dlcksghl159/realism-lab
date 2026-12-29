# Did that count?

[Try Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) · [Plan](goal-plan.md) · [HUD guide](../../skills/realism-lab/references/feedback.md#a-result-and-the-next-objective)

Pause the game on the branch and photograph a portrait. The first version confirmed a successful shot and suggested a wider view at the same time. That advice belonged to the *next* objective. Its name was behind the confirmation.

![A portrait just after capture. The old screen on the left hides the next task behind the result. On the right a confirmation sits above In flight and its shooting condition.](hud.webp)

The updated design keeps the current task and its condition in place. A short confirmation replaces the field number. The separate hint waits until that confirmation clears. A miss still explains what went wrong. Reopen the journal to see a saved success or the reason for the most recent miss. Clearing the journal resets the feedback, latest evaluation, measurements and objective.

## What to preserve

The [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/indicate-allow-reminder-of-current-objectives-during-gameplay/) suggest ways to remind someone of the current objective. [Xbox Accessibility Guideline 109](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) addresses context and interruptions during play. [Celia Hodent's discussion of onboarding](https://celiahodent.com/gamers-brain-ux-onboarding/) relates the design of learning tasks to attention and memory. We used these as design prompts. The specific placement, duration and scoring rules below are choices for this game.

## Same camera, same shots

The [runner](goal.mjs) freezes the 3D clock, takes four photos through the game's controls and waits for color capture, ID readback and journal work to finish. It tries every order, including a bonus before the three required entries. At each point it checks the selected goal against the first unfilled journal entry. The final state offers free photography. The second clock advances the interface in exact milliseconds. The tests inspect the current title and condition as laid out, with nonzero dimensions inside the viewport. For clearing, repeat the final exposure, open the journal and confirm deletion during the notice.

Each version had 24 orders × 4 shots × 3 viewports = 288 successful photos plus 72 duplicate-and-clear trials. Counts are deterministic interface states. They do not measure reading speed, comprehension or preference.

| Time since confirmation | Old goal and condition visible | Revised goal and condition visible | Confirmation visible, both versions |
| --- | ---: | ---: | ---: |
| 0 ms | 0 / 288 | 288 / 288 | 288 / 288 |
| 1,000 ms | 0 / 288 | 288 / 288 | 288 / 288 |
| 2,350 ms | 0 / 288 | 288 / 288 | 288 / 288 |
| 2,351 ms | 288 / 288 | 288 / 288 | 0 / 288 |

On the two taller screens 192 of 192 immediate confirmations also displayed the future hint in the old design. The short landscape screen already hid that strip while paused. In the revised design the hint is absent during every confirmation. A stale message survived clearing in 72 of 72 original trials and 0 of 72 revised trials.

| CSS viewport | Earlier build | Revised build |
| --- | --- | --- |
| 962 × 660 | [CSV](previous962.csv) | [CSV](next962.csv) |
| 360 × 640 | [CSV](previous360.csv) | [CSV](next360.csv) |
| 568 × 320 | [CSV](previous568.csv) | [CSV](next568.csv) |

In each CSV `order` uses 0 for portrait, 1 for flight, 2 for touchdown and 3 for the bonus. `count` excludes the bonus. `ack` includes any visible message. `stale` is filled only after a separate duplicate and a clear at the end of an order.

The first runner checked the count in memory. A [separate regression](clear.md) exposed a failure on reload. The current runner waits for transaction completion before inspecting the cleared state. The six archived tables describe the original HUD comparison.

## Look for another way to fail

[Layout checks](../../tests/reed-layout.mjs) cover the first view, success, expiry, choosing a different goal, jumping near the landing, missing underwater and viewing the recorded comparison. The first pass found an oversized “Touchdown” at wide sizes. After the first change WebKit still exceeded the text column by 19 pixels in four sizes. We widened the allowance and retested. Geometry checks use 54 viewport sizes with web fonts and again with the font requests blocked. A hit at a button's center does not establish that the button is easy to press.

**Next human check.** After a bonus-first run, ask a player which photograph counted, what the counter means and which shot they would take next. Repeat with short landscape, a screen reader and a break in the middle. We have not run that player study.

## Reproduce locally

Use Chromium with Playwright and serve `docs/` at `http://127.0.0.1:4178/` or set `LAB_URL`. Use a checkout containing commit `c9f4ef5` for the old build. The runner substitutes its game HTML, CSS and JavaScript. Use the same browser and device on both runs. The archived capture used Chromium with ANGLE D3D11 on Windows. Omit `--d3d11` to use the software path.

```sh
node studies/reed/goal.mjs --before --d3d11 --width=360 --height=640 before.csv
node studies/reed/goal.mjs --d3d11 --width=360 --height=640 after.csv
node tests/reed-layout.mjs
```
