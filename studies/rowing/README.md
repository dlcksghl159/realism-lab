# Lantern Regatta

[Race the two boats](https://dlcksghl159.github.io/realism-lab/rowing/) · [Open the offline race](index.html) · [Plan](plan.md) · [Measurements](method.md) · [Search and sources](search.md)

**The boat that ignored a turn won the race.** Holding the previous direction looked fine on a straight. Ask for four steps in reverse and the red boat keeps going forward. Its bow finishes the timed section 64 units ahead of where the steering would have put it.

![Two skiffs on a lantern-lit canal. A red flag marks a denied burst on the lower boat. The white boat continues toward the dotted line under the bell.](boats.webp)

Both boats receive the same steering. Only the red boat receives a burst request. Its gold bow marker must reach the bell at x 464 by step 40. The white boat is a moving control. The illustration shows step 15 of a different failure, stopping until release.

## Three things to try

1. **Stop until release.** Compare four and five steps of holding. Four lands on the line. Five falls short. Choose the 24-step hold and use the slider to see movement return at step 34. The boat has lost 192 units. Change to **Require a fresh press** without moving the slider. The red bow catches up because the same input history is now replayed with steering independent of the denial.
2. **Keep the old direction.** Compare **Hold for 24 steps** with **Reverse while holding**. Stop at step 40. White reaches 432 and red reaches 496 in the reversal. Both traveled the same total steering distance. Only one obeyed the reversal. Now try **Fire if still held**. The red boat obeys the reversal and passes with help from a burst.
3. **Release + press at step 32.** Change between **Require a fresh press** and **Check once per step**. Read the button and what the game saw. A release and press arrived together. The second method sees one uninterrupted hold.

Choose **New race** and hold →. Press Space before the burst is ready. While still holding it, release → or switch to ←. The on-screen buttons also support separate touches. Use **Replay** and switch rules on your recording. **R** resets and **F** toggles fullscreen while the game has focus. For a stationary comparison, use the slider and single steps. The page opens from a file, supports nine languages and can start in Korean with `?lang=ko`.

## What should a denied action do?

A [Korean controller report](search.md#the-symptom-and-an-alternative-explanation) describes a stop during a cooldown. Other players wanted an ability to fire as soon as possible while still held. A change to how a game handles an automatic approach need not decide what happens to a direction the player is still giving.

For a binding that promises uninterrupted steering, compare each movement step against a run without the action. Include a reversal, a smaller deflection and a return to neutral. Record the first mismatched step, recovery, deadline and any burst after release. Keep a successful, ready action in the test.

Then score the binding’s **own** activation promise. With the same long hold, waiting for a new press costs one more press to launch. Firing at readiness instead spends the burst without that second press. Both can preserve steering. On the 15 ordinary examples those interpretations disagreed on five. The [two score columns](contracts.tsv) count missing and unexpected activations separately.

Finally, try **Tap for one step** and skip drawings 10–17. The six-step refusal flag never appears with a timer. Keeping it for six drawings makes it visible at step 18, **350 ms after release**. Describe a past refusal accurately. Check whether delayed feedback still helps and whether a later success should replace it.

## Replay the checks

```sh
python -B -S studies/rowing/check.py
node studies/rowing/capture.mjs course
node studies/rowing/capture.mjs transfer
node studies/rowing/verify.mjs
```

Run from the repository root. Python 3.10 or later uses only the standard library. The optional Node commands use the project’s Playwright and Chromium. [How the checks work](method.md#independent-checks)

These are synthetic courses and browser-driven keys. We tested the drawn canvas. We did not test a physical controller, the reported game, a monitor or a person. The results cannot identify the original fault or establish what a player wanted.

Original software by Realism Lab uses [MIT](../../LICENSE). The invented course, illustrations, measurements, text and translations use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The still is an original frame from the same canvas. The offline page bundles no other artwork, fonts, recordings or audio.
