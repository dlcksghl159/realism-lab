# Do guards know which way you went?

A player vanishes behind a shutter and turns either left or right. Keep the guard's evidence the same. If its route request changes sides before a fresh cue, it has learned something we did not intend to tell it. An arrow, animation or line of dialogue can betray the same bug even while the guard stands still.

This plan precedes the first run. It concerns a **specific rule** for fallible guards. Pursuit games can deliberately allow other knowledge. Declare it as a cue before testing.

## Reason for the pair

- [Rich Welsh on losing and searching for a target, `27.3](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter27_Looking_for_Trouble_Making_NPCs_Search_Realistically.pdf) motivates separating the last observation, a guess and a search. Equal histories can support the same extrapolation, even a wrong one.
- [A Japanese account of character AI modules](https://thinkit.co.jp/article/10012) separates perception, memory, decisions, motion and the body. This suggests logging on both sides of each handoff. [Martin Walsh on awareness](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) motivates watching what the player can read.
- [Metamorphic testing in simulation](https://www.nist.gov/publications/metamorphic-testing-continuum-verification-and-validation-simulation-models) tests a relationship between runs. This avoids prescribing an exact search route for every design. Here we also need positive checks. Doing nothing would satisfy equality.

## Fixture

The stationary guard is at X = −0.9, 0 or +0.9 m, Z = 0. The target is on Z = 6 m. Use a wide, fixed field of view and one visible point on the torso. A shutter at Z = 3 m extends between X = ±1.8 m and covers both eye and torso heights. Independently test the sight segment at the shutter. Sight anywhere outside the shutter is unrestricted. The shutter is a sight blocker, not a navigation test.

Record ticks 0 through 239 at 60 Hz. Close at 24. Start at X = 0, split at 25 and rejoin at 144. In the first 60 hidden steps go to ±1.2 or ±2.4 m linearly. Return at the same speed. Keep the two histories separate even after rejoining. Coordinates in the fixture are integer millimetres. Only the observer may read the current target coordinate. The audit records it separately from the cues.

| Script | Change after closing |
| --- | --- |
| Quiet | Stay shut. |
| Common sound | At 48 hear a noise at the same central grate in both worlds. |
| Footstep | At 48 hear a noise at the respective footfall. |
| Reopen | Open at 72 and stay open. |
| Glimpse | Open only at 96. |
| Conflicting | At 60 open for one tick and hear the same distant noise. Sight wins a tie. |
| Reset | At 42 start a new encounter behind the shutter. At 48 deliver an old observation from the previous encounter. |
| Late | At 47 receive a delayed noise recorded at 18, older than the last sighting. At 119 deliver another from 70, too old even though the last sighting has expired. |

Cross all scripts, positions and distances. Repeat the full grid through each implementation. Apply the same cue ordering to both halves of a pair. At the acquisition step the guard tracks sight. Retain its location for ages 0 through 59, counting from observation, and search there during loss. A newer valid noise starts an investigation at its reported location for ages 0 through 35. Clear requests and cues on expiry or reset. Ignore older observations, expired reports and wrong encounters. Use a fixed seed and consistent ordering. No pose integration or path resolution is needed here.

## Scoring before inspecting results

For each pair compare the common prefix of the **allowed cue history**. Stop scoring at the first different cue, excluding that tick, even if the inputs later agree. Require an identical start, tick alignment, matched controls, at least one change in hidden position within the prefix and actual recorded outputs. A failed control or a pair with no eligible change cannot pass. Report first unequal output, disagreement ticks, exposure to different truth and first legitimate split. Score exact recorded values with no post-hoc tolerance.

Use two complementary gates.

1. **Isolation.** The observation-only controller should have zero unequal decisions on every eligible prefix. Log the search state, goal, aim, player-facing indication, and path request. Compare with reading the live position for the whole pursuit. Separately inject one leak at a time into aim, the indication, a route request, and a delayed decision that first appears at tick 150 after rejoining. Score the delayed fault only where no differing cue has occurred by then. Each planted fault must be caught in every pair to which it applies.
2. **Response.** Check each output against the script at every tick on both sides, including the first different cue and beyond, with explicit expiry boundaries. A silent controller and a never-forget control should pass isolation and fail response. Report whether every distinct footstep and fresh sighting actually redirects on the cue tick. Report the effect of resetting and stale delivery separately.

The checker must also reject shifted, incomplete and unmatched traces. A path, time or seed change outside the stimulus contract invalidates the comparison. The check cannot detect a hidden input if it never affects a logged output, authenticate the cue producer or establish that players find the policy fair. Use a later moving-guard run to test transfer. Keep any corrections and new experiments separate from these claims.
