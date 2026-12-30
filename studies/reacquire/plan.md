# What can we still locate?

**Lab plan, 30 December 2026.** Written after reading the sources and screening the existing material, before implementing the replay. This is an internal design record. There is no external registration or blind review.

## Choose the narrower question

[The outside screen](../horizon/matrix.md) found head and hand tracking terms in four dated streams in each year. The shelf had four matches. Point and volumetric scenes had three streams in both years and five shelf matches. Either is a candidate under the [thin-coverage rule](../horizon/#how-the-shortlist-changed). The tracking row contains broad terms such as VR. A heading cannot establish a lost-hand defect.

We chose tracking because an explicit origin-change contract supplies a hard test with a known answer. A disappearing point feature would also need a choice of representation, sampling, rendering cost and acceptable detail. Those choices would answer a separate question.

- Replaying the `immersion` rule in [screen.py](../horizon/screen.py) over the 1,000 English titles, exercises and keywords returns [n140](https://dlcksghl159.github.io/realism-lab/library/?note=n140#results) on room seams, [v19](https://dlcksghl159.github.io/realism-lab/library/?note=v19#results) on shadows, [p808](https://dlcksghl159.github.io/realism-lab/library/?note=p808#results) on pouring and [p955](https://dlcksghl159.github.io/realism-lab/library/?note=p955#results) on physical reach. The last two match through keywords. A further pass including loss, pose state, reference space, reacquisition, late samples and recentering added n220, a face tracking test. Also read p445 on delayed picking.
- Searched 60 Markdown references and 49 existing study indexes before this addition. In particular [look](../../skills/realism-lab/references/look.md) distinguishes a rotation from an angular rate. [Visible objects](../../skills/realism-lab/references/visible.md) keeps the query's frame. [Contact](../../skills/realism-lab/references/contact.md) measures slip in a moving frame. [Controls](../../skills/realism-lab/references/controls.md) separates command edges from updates.
- [Following a target](../tracking/) tests a changing target with a known path. [Waypoint placement](../route/wayfinding.md) checks how a label returns. [Attention](../horizon/attention/) tests unavailable focus information and [spoken updates](../horizon/access/) tests a delayed reply. None of these comparisons gives us the error of a calibrated room point when a view and a hand change reference together. That finding is limited to the material screened here.

## Set the contract before the comparison

Imagine an alignment jig in an instrumented viewport. A pen tip has an authored rigid offset from a hand joint. A ring marks that tip in pixels. A guide belongs to the original room. Those choices fix the reference measurement. Keep a direction-only diagnostic separate. A center mark fixed on the screen needs none of the pose channels. An intentional recenter that moves content is a different brief.

The question is whether a previously correct relationship survives **in its specified coordinates**, using the correct sample at the display deadline. Do not pick a grab, release, scoring, smoothing, warning or camera policy for a game. No device input, player recordings, hardware timings, comfort measurements or safety claims.

## Controls to keep even if they look the same

1. Sweep a single known change. Cross five horizontal offsets (−250, −80, 0, 80, 250 mm), five yaw angles (−60°, −15°, 0°, 15°, 60°) and two origin translations. Compare use of the natural transform directly against transport through the application offset. Check an independent closed form. Include two separate pinhole views. The two pure translations should commute. A horizontal lever and a turn generally should not. Check a second noncommuting change in sequence.
2. Withhold the alignment and construct two distinct room placements consistent with the same local observations. A method claiming to recover an absolute placement from those observations must fail in at least one. Test a later known relative change and then a separate explicit calibration.
3. On first return compare a direct attachment, blending only the pen, and blending the displayed hand and pen together. Use a first-step weight of 1/4. Blend in the recorded coordinates with and without transporting the old position. Try a stationary tip and a true 120 mm horizontal displacement. Measure displayed grip error separately from disagreement with the returned sample. Treat any cosmetic motion as illustration. Do not smooth a headset view.
4. Use the same deadlines, flags and authored path for every scheduling comparison. A tracked and a merely valid estimate can be numerically identical. Invalid pose members are unavailable, including a missing event transform. Mark reading any such member as test failure.

## Fixed timing and factors

Each run has 24 display targets, starting at zero, 10 ms apart in a **synthetic** time coordinate. Make the display choice 2 ms before each target. Two coherent application records for a target carry early and revised estimates, normally delivered 8 and 4 ms before that target. The early estimate uses the path 4 ms earlier. Both use the reference of the requested target. This models queued application work. There is no claim of a runtime delivering asynchronous callbacks or sensor data with those delays.

Cross these factors. Each combination gets equal weight. Redundant combinations, such as the two estimate models in the absence of loss, remain paired controls.

| Factor | Values |
| --- | --- |
| Motion | Hand fixed relative to a moving view, or moving independently |
| Application offset | Identity, or a translated and rotated base |
| Origin information | Two known changes, or first change unknown with an independent calibration at target 18 |
| Change times | 90 and 150 ms, or both shifted 5 ms later |
| Notification lead | 10 or 30 ms before each change |
| Dropout | None, hand, view, or both with view episode 3 targets later |
| Valid but untracked estimate | Exact coordinates, or affected component held from the last fully tracked pose before the episode |
| Delivery | Ordered, cross-target delay and a gap, or same-target revision reversal |

- Hand episode at indices 7–13. Position untracked, orientation untracked, three inactive targets, both untracked, position untracked. All active hand records have both pose components valid.
- View episode at 7–13 before any shift. Position untracked, three targets with orientation alone, one with neither component, two with position untracked. A missing position is never set to zero.
- Cross-target delay puts the second result for indices 6, 8, 11 and 13 at target time plus 7 ms, after both ordinary results for the next target but before its cutoff. Neither result for 16 arrives. Revision reversal instead delivers the early result 3 ms before its own target at those four indices. Leave a long enough tail to inspect recovery.

## Decision and rejection criteria

Compare an exact target and highest available revision with taking the last arrival and keeping the first revision only. Isolate early event processing, switching by deadline, offset omission, reversed transform direction, assuming identity on unknown alignment, suppressing all local display on unknown alignment, promoting all valid estimates and discarding estimates. Keep the unaltered record selection and reference calculation in every unrelated comparison.

Use the scripted room path before coordinate conversion as the independent check. At each target compare availability and the tracked or estimated label for the ring, bearing, room tip and projected guide. Count stale keys separately, including those with matching pixels. Measure the error in mm or pixels where both outputs exist. Keep missing values out of geometric averages and report them. Check disagreement with the supplied estimate separately from the difference between that estimate and the ideal path. No fit, training or post-hoc registration.

Reject a reconstruction for this contract if it changes a required status, selects the wrong record, or changes a known placement by more than 0.000001 mm or 0.000001 px relative to the supplied estimate. These are numerical regression tolerances. A blank screen cannot win by having zero measurable error. A correct implementation can still disagree with the ideal motion during estimation.

[Study](README.md) · [Outside map](../horizon/)
