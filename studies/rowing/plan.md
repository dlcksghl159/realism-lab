# Keep rowing when a burst is unavailable

Written before any runs. [N05](../second-route/sealed/inputs.tsv) and the [separate criterion](../second-route/demand.tsv) are known. A [Korean controller report](https://kr.forums.blizzard.com/ko/d4/t/11271) describes a stop until release. [Another player](https://us.forums.blizzard.com/en/d4/t/character-does-not-move-if-holding-down-a-button-assigned-to-an-ability-while-on-cd/160661) wants activation as soon as a held action becomes available. These are different questions.

## Decision and promises

Test keeping the live steering sample independent of the decision to start a burst. Preserve two working controls. With no action, the boat follows every change of stick. A fresh, ready press still produces one burst, including at the exact ready step. A denied attempt owes a visible response. A release before readiness must prevent a pending burst under the two contracts below.

Score both a **new press required** contract and a **hold until ready** contract. Do not infer either from a button level. Compare blocking steering until release, coasting on the last steering sample, steering live with a fresh press, and steering live while waiting for readiness. Include a queue that outlives release as a challenge to checking movement alone. Count the additional press or unwanted activation each choice could cost.

## Course and observations

Run 56 steps of 50 ms. The skiff starts at x 176 and travels 8 course units per step of full right input. A single available burst adds 12 per step for six steps. Test the bow at x 464 immediately after step 40, with equality passing. Continue through step 56 to catch late actions. Do not change the deadline or gate between runs.

- Hold right from step 1. Compare no action, a press at step 10 held for 1, 4, 5 or 24 steps, release exactly at readiness on step 32, and the same long press with readiness moved to step 10. In the usual run readiness is step 32. Include key repeat and a distinct later press.
- Pair the long hold with steering that drops to zero, reverses or goes to half strength during steps 14–17. Give each its own no-action control. Stop and restart the course and check that old inputs cannot act in a new run.
- Primary measure is lost **steering** distance relative to the matched control through step 40, before any burst bonus. Also report mismatched steering steps, maximum position discrepancy, time to resume the commanded nonzero movement, gate outcome, activation step and whether the original press was still down. Reject a steering change for any divergence during denial, including a gain in the wrong direction.
- Keep delivered events, intended contract, consumed press, denial, simulation step, release and drawing opportunities distinct. In an isolated Chromium page record real browser key events driven by Playwright. Check the drawn boat and response against independent pixel observations. A second implementation in standard-library Python should predict the samples. Scripts simulate stick deflections. There is no physical controller or participant.

## Reserved transfer

Fix the ordinary course before running this pair. At readiness compare a continuous hold with a release **and fresh press between the same two simulation samples**. Both are down at every corresponding sampled instant. Deliver both transitions in order just before step 32 and release at step 34. Compare ordered events with a rising edge reconstructed from adjacent levels. Require a new-press binding to distinguish the two histories if both transitions reached the game. Report what remains unknowable from levels alone.

Also omit draws at steps 10–17 while continuing the simulation. Compare a response that expires after six simulation steps with a response that survives until it has been drawn. Count the first visible response and any stale information. Do not claim monitor delivery or that the player noticed it.
