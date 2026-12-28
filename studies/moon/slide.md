# Press away from the corner

A collision test can pass while the next command fails. To reproduce it, drive a disk into the narrowing gap between a wall and a rounded corner. On the **very next tick**, press back into the open space. How far does the first step take you?

[Try the two functions](../../skills/realism-lab/references/stride.md#when-two-walls-disagree) · [Controller source](../../skills/realism-lab/scripts/planes.mjs) · [Walk study](gait.md) · [Reproduction](README.md#replay-the-walk)

## First symptom, a shoe inside a box

The [straight wall test](gait.md#check-the-visible-extremities) looked good at the intended speeds. So we added two staggered boxes to a small room. Each of 192 command sequences lasts five seconds plus 0.5 s to settle. We replayed at 60, 120 and 240 Hz using 6 and 12 cm/s. The arms share an identical root trajectory. Shoe correction uses a disk enclosing the detailed shoe in plan view plus 0.1 mm.

| Project the ankle outside the boxes | Paths with a shoe inside / 576 | Worst depth | Peak swing speed |
| --- | ---: | ---: | ---: |
| Never | 274 | 4.12 mm | 111.94 cm/s |
| At the proposed landing | 22 | 1.57 mm | 129.43 cm/s |
| At the landing and along the swing | 0 | 0 mm | 140.46 cm/s |

After correction, 71 paths still had a planted ankle beyond reach. On 28 paths the body solver exhausted its iteration budget at least once, 968 ticks in all. Neither finding was visible in the last row of the table. We kept both corrections and turned to the controller.

[Room plan](corner-plan.md) · [Speed and rate splits](corner.json) · [Records](corner-runs.json.gz) · [Replay](corner.mjs) · [Scoring](corner_score.py)

## A corner with an answer

Place the player at the origin. A flat wall on the right allows motion to the left. The rounded corner below and to the left rules out some of those directions. In the tangent approximation the allowed headings run from 90° to 90° + the gap angle. For the nearest straight motion keep an allowed request, project onto the closer boundary ray, or stop if neither projection points forward.

At a **15°** opening try a heading of **105°** and length **0.12**. It lies on the boundary and should pass. A single-wall solver sometimes stopped entirely. A separate count records all unresolved moves, including cases where stopping was the right answer. Both box orders, four distances, 72 headings and 17 openings give 9,792 cases per arm.

| Position rule | Unresolved | False stops | Peak error, units | Overlap above tolerance |
| --- | ---: | ---: | ---: | ---: |
| One plane at a time, 6 passes | 3,604 | 68 | 0.12 | 0 |
| One plane at a time, 24 passes | 2,836 | 68 | 0.12 | 0 |
| Active planes together, 6 passes | 0 | 0 | 0.0000000001 | 0 |

The third solver uses the same sweep for time of impact. It skips grazing hits within tolerance and projects the remaining displacement against nearby planes together. This comparison tests both changes as a bundle. The expected answer is a **local contact constraint**. It does not solve a globally shortest path around the corner.

On fresh schedules 193–384 at base speeds, both one-plane rules reached their limit 1,489 times across 40 of 576 paths. The joint rule never did. Its largest distance from a six-pass baseline at the same time was 4.97 mm. Box order produced no change above tolerance in the angle test.

[Plane plan and engine references](planes-plan.md) · [Results](planes.json) · [Records](planes-runs.json.gz) · [Replay](planes.mjs) · [Scoring](plane_score.py)

## Now press away

Position is only part of the state. Keep a separate velocity for acceleration on the next tick. We tried three ways to update it.

- **History** removes inward motion at each impact in order. A later projection can restore velocity into an earlier wall.
- **Travel** uses distance travelled this tick divided by elapsed time. The part before reaching a wall can still point straight into it.
- **Terminal** projects the incoming velocity onto all constraints touching the disk at the end. An isolated curved contact may already have ended.

With History, 817 of 952 blocked headings lost more than half their first escape step. With Travel, all 36 flat-wall reversals fell short and 24 failed to start moving out. Terminal passed both tests. A follow-up checked the **exit velocity off a single curved corner**, where each impact ended before the tick was over. We added one option, **Combined**, applying History first and then enforcing any remaining contact planes.

| Rule | Lost wedge steps / 952 | Short flat reversals / 36 | Wrong corner velocities / 260 |
| --- | ---: | ---: | ---: |
| History | 817 | 0 | 0 |
| Terminal | 0 | 0 | 260 |
| Combined | 0 | 0 | 0 |

On seeds 577–768 the 576 base-speed paths with History carried measurable inward velocity at the end of 3,398 ticks on 79 paths. Terminal and Combined had zero such ticks. For each path take the largest positional departure from History. Median, 95th percentile and maximum were 2.51, 11.75 and 41.71 mm for Terminal and 0, 1.23 and 12.83 mm for Combined. A small path change alone does not establish better control feel.

[Velocity plan](velocity-plan.md) · [Results](velocity.json) · [Records](velocity-runs.json.gz) · [Scoring](velocity_score.py)

[Exit plan](exit-plan.md) · [Results](exit.json) · [Records](exit-runs.json.gz) · [Scoring](exit_score.py) · [Shared replay](velocity.mjs)

## Put the beetle back in

Use the combined rule, the same disk and both shoe corrections. Compare two cadences and two foot positions. The compact pose brings each neutral ankle 14% of the way to its hip in XZ. The old paths are seeds 1–192 and the fresh ones are 769–960. Each column covers 576 paths per setting.

| Swings/s | Feet | Clamped paths, old / new | Worst stance miss, old / new (mm) | Peak knee / swing over both (cm/s) |
| ---: | --- | ---: | ---: | ---: |
| 15 | Original | 71 / 51 | 1.714 / 1.897 | 99.91 / 140.46 |
| 15 | Compact | 1 / 0 | 0.063 / 0 | 57.73 / 108.70 |
| 20 | Original | 0 / 0 | 0 / 0 | 54.23 / 114.90 |
| 20 | Compact | 0 / 0 | 0 / 0 | 48.77 / 110.17 |

**Later check.** Moving triangles [exposed a self-contact](inside.md). Use that follow-up for the gameplay choice.

The compact 15-swing setting meets the [selection rule](actor-plan.md). Inspect seed 96 at 60 Hz for its remaining miss. **A separate warning** applies to the 60° per-tick inspection limit from the earlier walk experiment. The compact pose reached 67.04° at 60 Hz. It reached 45.17° at 120 Hz and 22.85° at 240 Hz. The original 20-swing setting kept this measure under 55° across all three rates. Inspect the chosen motion at actual display rates, especially when a frame covers several physics ticks.

Across 4,608 trials we found no unresolved moves, failed shoe corrections, inward velocity above tolerance or measured intrusions over 0.1 mm. Even so, with the chosen pose 575 of 576 new paths had a non-shoe vertex outside the disk. The closed rigid body had 1.59 mm of radial clearance. The radius alone cannot describe moving limbs.

The room is a single layout with solid vertical boxes, closed covers, fixed feelers and a level body. We screened transformed hull vertices at ticks. An edge can cut through a box without placing a tested vertex inside. Motion between samples, self-contact, changes in terrain, opening wings and the usability of the controls all need separate checks. The seeds are additional commands from the same generator.

[Full results](actor.json) · [Records](actor-runs.json.gz) · [Replay](actor.mjs) · [Scoring](actor_score.py) · [Controller and rig](../../web/moon/drive.js)
