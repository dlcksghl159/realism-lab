# Refresh on a door event, without telling the guard where anybody went

In the [first timing study](notice-plan.md), confirming the last sample before an alert removed 7,053 first alerts in zero visibility. It also lost 3,782 of 19,964 intended detections. A late first sample can leave too little time for the meter to finish before the shutter closes.

This follow-up uses the frozen 1,440 clips. The event hypothesis follows the timing result. These clips are a diagnostic replay, not a new holdout.

## Signal

Suppose the level itself operates a shutter. At a known transition an observer can re-query its senses. The caller never supplies the target point, visibility value, exposure mask, opening fraction or meaning of the event to the controller. Send the same refresh flag whether or not a target is present. A door changing or starting its motion is permitted. Using a secret actor's actual entry into view as an interrupt would assume the answer.

The first transition is tick 37. The second is the first tick after the last open tick. For Split, also issue two flags at the start and end of the 18-tick gap. Delay **all** flags by 0, 1, 3 or 12 simulation steps. Deliver an empty or occluded frame truthfully if the query is blocked at that moment. Keep the original phase clock, use the previous capped meter and refresh all nine samples on any flag. Do not integrate a tick twice or add duplicate checks on a scheduled refresh. Continue confirming a first detection from current evidence. Compare to Confirm with no event.

## Checks before replay

Verify all original decisions and query totals with the change switched off. Separately count the 920 distinct timing cases, the 44,160 partial-view trials and all 66,240 replays per condition. Report zero-view triggers, lost and extra detections, exact ticks, timing error, changed classifications across phases and additional queries. Also report the maximum single-tick load. Require zero full or split timing errors with synchronous flags, and disclose any failure under delayed flags. For partial views, keep both regressions and improvements relative to no event. No inference about crowds sharing a queue or about unreported target motion in open space.
