## Choosing the next interaction test

Use the successful run as a baseline. Identify what made that run easy and which of those conditions players are most likely to lose during ordinary play. A stationary camera, an isolated target, a clear view of the action, and plenty of time to respond can each hide a different problem.

### Pick the risk that matters most

Consider how often players encounter each condition, how costly a mistake would be, and how easily they could recover. Give extra weight to failures that look like player error. A missed input that quietly selects the wrong unit can be harder to diagnose and more damaging to trust than an obvious delay.

Choose one uncertainty whose resolution would change a design or engineering decision. Write down your prediction and the observation that would make you reconsider it.

### Make the comparison informative

Recreate the successful run from a checkpoint or recorded input sequence. Keep the device, game state, and timing consistent wherever practical. Change one condition by an amount typical of real play. For example, if selecting an isolated object worked, place a second selectable object nearby at a spacing common in busy scenes. Keep the intended target and input position fixed.

Define success before running the test. Specify which object should respond, when the player should see confirmation, and what state should persist after the interaction ends. Use the game’s existing responsiveness targets where available.

### Capture enough evidence to act

Record the screen alongside timestamped input, the resolved target, and the resulting game state. Review the interaction at normal speed first to judge what a player could perceive. Then inspect individual frames to locate the earliest divergence from your prediction.

If the test passes, document the condition and range you actually covered. If it fails, save the smallest reproducible setup and identify which part of the interaction needs attention first.
