# A guard notices you after the shutter closes

The [orbit](rails-plan.md) exposed repeated alert changes when the visibility estimate crosses a hard threshold. Integrating evidence can reduce twitchy decisions. It also lets an old observation finish filling a meter after the player reaches cover. Test this before wiring a penalty to an alert.

[Martin Walsh's account of perception and awareness](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) motivates combining multiple checks with time. [Brook Miles on awareness](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter32_How_to_Catch_a_Ninja_NPC_Awareness_in_a_2D_Stealth_Platformer.pdf) motivates separating alert levels. [A stealth design discussion](https://www.gamedeveloper.com/design/examining-the-essential-building-blocks-of-stealth-play) motivates tracing the evidence behind a pursuit. The meter and thresholds here are fixture rules. This plan precedes the trial.

## Rule and observation schedules

Run 288 ticks at 120 Hz. A dense reference sees the first-hit mask every tick. With visible fraction f, add `round(1024 × (3f − 1))` per tick. Clamp at zero and at `2048 × 36`. Count the first tick reaching the upper bound as detection. Thus a full view from cold needs 300 ms. Cooling from full in complete cover takes 600 ms. A fresh exposure can exploit remaining suspicion. Give the meter no information before its first observation. The scripts start with at least 36 concealed ticks.

Measure these methods with the frozen nine-point [Spread pattern](spread.json). Use the nearest stored orientation. Compare at full frequency and periods of 3, 6, 12 and 24 ticks. Repeat every possible phase for each period. At period one all methods sample the nine points every step.

1. **Hold.** Sample all nine every period and reuse the last fraction between samples.
2. **Confirm.** Same, but on a proposed first detection obtain any missing observations from this tick. Recompute just this tick from the preceding charge and replace stale evidence. Leave the next scheduled acquisition on its original clock.
3. **Stagger.** At a period above one, sample three different points every third of the period, cycling through groups by point index modulo three. Keep the latest value of each point. No extra checks.
4. **Stagger and confirm.** Use the same groups. On a proposed detection refresh the missing points as in Confirm.

Continue regular sampling over all 288 ticks including after detection for equal accounting. Only the first transition can incur extra queries, including rejected proposals up to that first detection. Count the extra checks. Do not charge any reference queries to a candidate. For comparison also integrate the dense reference on the Hold clock and report this timing-only control.

## Clips

Three original subjects as in [the spatial study](sight-plan.md). Use eight additional views of each, yaw `13 + 45 k` degrees, alternating elevations 3 and 26 degrees, range 2.2 D. Use a 256 by 256 first-hit reference per subject and pose. Keep the normalized crop and actor fixed. The shutter opens at tick 37 for 12, 24, 34, 35, 36, 37, 48, 72, 96 or 144 ticks. Outside the window everything is hidden. For the split case the stated duration counts only open ticks.

| Clip | Inside exposure |
| --- | --- |
| Full | All visible. This isolates sampling time from placement. |
| Split | Two full pulses separated by 18 hidden ticks. Put the extra tick, if any, in the second pulse. |
| Slide | A vertical opening. Reveal `u < 1 − abs(2p − 1)` with p the midpoint fraction of the open interval. |
| Low | Reveal `v > 0.33`. |
| Passing | A sweeping edge with `u < 0.64 + 0.32 sin(2πp)`. |
| Railing | Reveal `fract(4.75u + 2p) < 0.61`. |

Keep full and split as timing controls. Count distinct timing outcomes separately from the repeated geometry. Results are engineering stresses with correlated phases.

## Decisions

Primary failure is a first detection on a tick with zero dense visibility. Also count extra detections when the dense rule never triggers, lost detections, early and late triggers, matched-event absolute error and the 95th percentile. Identify whether any phase changes the existence of an alert for the same clip. Report the costs by period, including worst per-tick checks. A new check at the decision should prevent closed-shutter triggers on Full and Split. It can also lose a genuine detection. It cannot reconstruct an unseen interval or guarantee the spatial estimate was good. Keep any failures. No claim about player preference, visual noticeability or total engine time.
