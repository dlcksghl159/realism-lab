# Photograph a kite from a tram

[Why these inputs](selection.md) · [Three independent shots](sky.json) · [Scene brief](brief.md)

The player looks away from the track, releases the camera and asks it to frame one kite for an exposure. One aid usually follows three streamers. Another can choose the closest kite even outside the view. Which combinations should the developer play through? Would a short list lead to the same editing decision as the full one?

This is the second plan, written after reading the two reports and receiving three sets of scene coordinates, before implementing the controller or scoring any shot. Each set came from a separate writer with the same numerical brief and a different motif. None saw a controller algorithm, comparison, test result or another scene. Keep all three, including awkward geometry. The editor chose the geometry constraints and knows the coordinates. This is an authored comparison with no sampled players.

## Replays

Use a perspective view, +X right, +Y up, +Z along the track. No roll. Horizontal field of view 60°, aspect ratio 16:9. The eye is at (0, height, vt). Each kite center follows p + ut in metres. A photo asks for a specified **center**. Wing area, visibility through another kite, focus quality, target preference and subjective comfort are separate questions.

A four-bit word **ABCD** describes one replay in each scene.

| Factor | 0 | 1 |
| --- | --- | --- |
| A · Follow the streaming trio | Off | On |
| B · Who may be marked | Closest center inside the frame | Closest of all four |
| C · Travel | Track, 2 m | High cable, 10 m |
| D · Timing | Release, then mark 100 ms later | Mark, then release 100 ms later |

Default is 0000. A and B are preferences. C and D are conditions. Do not conflate coverage of two preferences with exercising all four factors.

Step from t = −0.5 through +2.1 s at 60 Hz. While held, the player turns from −60° yaw to straight ahead, level, reaching zero at −0.1 s. Use a smoothstep cubic. For a late release, hold there through +0.1 s. A mark is always at time zero. Process the button at the current pose, **before** any assistance on that tick. Pick the nearest eligible center by Euclidean distance from the eye, ties by smaller ID. Record an empty choice if there is none. The marked ID stays fixed. When held, still accept a mark, with manual view taking priority. A release gives control to assistance on that tick.

## Competing camera edits

Use the direction toward the arithmetic mean of the first three centers for group following. A live mark requests the direction to the chosen kite until and including the exposure. After that, return to group follow if enabled. Otherwise keep the last orientation when there is no request.

- **Blend.** For two simultaneous requests average the desired pitch angles and take the midpoint of the shorter yaw arc. Use a single request unchanged.
- **Reserve.** For two requests use the marked one until the exposure. Use the same behavior as Blend otherwise.

After release, move each angle toward its current request by a fraction 1 − 2^(−1/6) of the remaining shortest displacement each tick. Half time is 100 ms for a stationary request. Check the view **after** this step. The tram never changes course. Report yaw and pitch at release before assistance and two seconds later, the first horizontal turn after release, any horizontal reversal through the exposure and ticks where none of the three streamers is in frame between mark and exposure inclusive. Ignore steps of at most 0.000001° in the direction test. Also check a run with the same release but no shutter request. One isolated aid working is insufficient.

## What counts as a miss?

The brief wants a centered print. On the shutter tick at +0.35 s, the marked center must fall inside or on the middle **one third of each dimension** of the full view. Missing or behind the eye fails. Record eligibility at the press separately. A shot can miss while the kite is plainly visible. Report position at the exposure even on a miss. These gates are an invented art requirement.

For each suite count the primary successful photos by edit across all three scenes. Prefer the higher count for this requirement, with ties undecided. Report losses as well as gains for individual replays. Do not use the group or reversal measures to break ties. They expose potential costs of a priority rule.

Compare the default and four single changes, **all** smallest sets covering every binary assignment on every pair of the four factors and all sixteen. Enumerate subsets of the sixteen rows, keep every minimum tie and flag those containing the default. Keep individual replay results. For each suite report its edit decision, missed failures by scene and edit, and whether the suite would have found at least one example of each observed change of outcome. Separate absence of an outcome from failure to sample an existing one. A sum across configurations is not a player frequency.

## Try to overturn the decision

- Change only shutter time to 0.20 s or 0.50 s. Separately change only the size of the central gate to one half of each dimension. Preserve the full primary comparison.
- Move the fourth kite to the right side **inside** the original level view, at a horizontal bearing of +15° at the press. Leave Y, Z and velocity alone. Check actual frame membership because elevation or previous assistance can still exclude it. Log whether the two mark rules now agree. A horizontal angle alone cannot prove full visibility.
- Reflect both the world and the player turn across the track. Check the same outcomes and identities with opposite horizontal motion. Verify projection independently. Report a control that survives if one exists, and explicitly check that an isolated mark behaves identically under both edits.

What we can change is the coverage we ask for and the camera advice attached to a symptom. We cannot treat a photo rule as a comfort threshold, or transfer the result to either game in the source reports.
