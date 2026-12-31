# Tap or drag?

Open [travel.html](travel.html) directly. The artwork, controls and nine languages fit in the file. Try [Korean](travel.html#ko) or change languages in the header.

1. Start with **Return**. At 6 CSS px the simulated pin moves 9 px right and finishes 2 px from its start. The first observed crossing is at 70 ms. Choose **Release only** and the same motion changes the moth’s color. Set the tolerance to 9 and both readings give a tap.
2. Restore **Farthest point** and 6 px. Select **Nudge** and **Next example**. The movement first appears on release. Check your game’s smallest move before widening the tolerance.
3. Set an aim and press the moth yourself. Space picks up or drops, arrows move 1 CSS px and Esc cancels. Try each single-action mode and then try again after cancelling.

Each press sets the dot 9 px to the right. By default the pin follows a drag once the farthest observed straight-line distance from the press exceeds the allowance. Release counts too. Changing settings replays the last gesture. The chart may thin long traces. Every delivered sample counts toward the peak and first crossing. Event times omit display delay.

The [touch archive](../../studies/spool/paths/) uses its own coordinates. Realism Lab selected and analyzed [Findlater and Zhang’s data](https://github.com/leahkf/mouseandtouchinput) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Constructed cases](../../studies/spool/grip/) and local gestures stay separate. The page keeps no persistent history.

## Share a test

[Open the public page](https://dlcksghl159.github.io/realism-lab/travel/) or use [the installed copy](../../skills/realism-lab/scripts/travel.html) with no connection. Touch the pin, move out and return. Keep **the very same gesture** when switching the rule. Change only the aim between the second Tap example and the first Return example. They request different actions for the same observed movement. Ask which one your game promises before picking a limit.

The press position and goal belong to this experiment. Real contacts can wander, skip positions or arrive together in one event. [Other public data](../../studies/spool/returns/) show how a prompt can request a return even when a threshold hides it. No typing data or participants’ gestures are embedded here.

## Check

After editing the source, `python tools/travel.py --write` copies it to the skill and Pages. Run `python tools/travel.py` to verify both. With `python tools/serve.py --port 4196` running, try `node web/travel/check.mjs chrome --live`. Set `LAB_URL` to check another site root.

From the repository root with Playwright and Chrome installed, run `node web/travel/check.mjs`. To check a copy, pass the browser and file path, for example `node web/travel/check.mjs chrome docs/travel/index.html`. Other choices are `chromium`, `firefox` and `webkit`. Touch is emulated. The multi-touch test uses Chromium.
