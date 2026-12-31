# Should the reticle slow down here?

Two lanterns line up across a canal. A player sweeps past the near one and tries to light the far one. Slowing the stick over both could help the second move and spoil the first. **Do recent changes of direction give us a reason to slow down at one crossing and leave the other alone?**

This plan precedes opening any participant results. [The source and counterevidence](search.md) are public. We will mark moments when a game could consider reducing sensitivity. Each mark is an internal flag. We leave the recorded path untouched. We cannot learn how a person would react to a brake from a run without one.

## Keep people and directions apart

Use only `analog_move_001.json` from the [pinned PartyAssist export](https://github.com/ntu-hci-lab/PartyAssist/tree/e759566c46ef9db3549aad2b732bf1b010bf9677/deidentified_test_data). Sort the 80 randomly assigned folder names in ASCII order before reading results. Use these two disjoint sets.

| Stage | People in that order | Destination positions | Expected trials |
| --- | --- | --- | --- |
| Choose cutoffs | First 32 | 1, 3, 5, 7 | 512 |
| Test once | Remaining 48 | 0, 2, 4, 6, 8 | 960 |

Use all four blocks. Ignore the other combinations of people and positions. Filter by formal trial number before examining trajectories. Publish the scorer, synthetic checks and three cutoffs before opening the 48 test files. Keep results aggregated. Do not publish paths of individual players, folder names, press locations or personal details.

The [task](https://github.com/ntu-hci-lab/PartyAssist/blob/e759566c46ef9db3549aad2b732bf1b010bf9677/tests/analog_move_test.py#L98-L203) places targets around (600, 400) at 40° times the position number clockwise from right. Each block uses positions `1 6 2 7 3 8 4 0 5`. The ring radius and target radius in pixels are (300, 50), (300, 20), (100, 50), (100, 20) in order. A warmup first visits outer position 5 with target radius 30. Compute the previous target center from this schedule, even at block changes. Never borrow an omitted trial’s path.

The five test directions from one scheduled center to the next are −130°, −50°, −10°, 70° and 150°. None occurs in calibration. Actual headings vary with the last press. Everyone played the same order, so practice, direction and block can be entangled.

## One decision on the way in

Use the recorded center coordinates in order. A sample is inside a disc when its distance to the center is at most the radius `R`. This is the task’s [button test](https://github.com/ntu-hci-lab/PartyAssist/blob/e759566c46ef9db3549aad2b732bf1b010bf9677/tests/analog_move_test.py#L302-L365). Consider only the **first visit**. Decide at the first inside sample after an outside sample. A flag could change the next update at the earliest. The rule sees this candidate disc and the path so far. It has no access to the next point, the eventual press, the total path length, trial number or whether this disc is real.

If the record starts inside, mark the visit as already underway and issue no flag. If no sample lands inside, mark it as missed and issue no flag. Never append a press to the trajectory or assume where it happened between samples. Count both cases, including people with no eligible entries. Report warning counts per 100 scheduled trials alongside the rates conditional on entry.

For each entry use up to the last eight recorded steps, including the step that landed inside. The first sample supplies no step. Repeated coordinates occupy slots. A zero step has length zero and no heading. Use ordinary Euclidean lengths. Compare these rules.

| Rule | Quantity available on entry |
| --- | --- |
| Every entry | Always flag |
| Direction scatter, our proposal | For each nonzero step divide its vector by its length. Take one minus the length of the mean of those unit vectors. Use zero with fewer than two moving steps. |
| Short steps | Negative mean length of all available steps |
| Slowing down | Mean length before the latest two steps minus the mean of those two. Use zero with fewer than three steps. |

Round each score to six decimal places, halves to even. A larger score favors a flag in each of the three adjustable rules. A straight line at full deflection could carry the cursor right through its goal. All three signals could look just as they did halfway there.

## Count what happens next

Only the scoring pass may look ahead. In the real disc follow the first visit to the first outside sample. Examine that outside run up to the next inside sample or the end of the trace. The final successful press confirms eventual return if the trace ends outside.

- An **excursion** reaches at least `1.25 R` from the center during that outside run. This puts the cursor at least five pixels beyond the smaller target. Count a flag at the original entry as a catch. Count an unflagged excursion as a miss. This measures a chance before a departure. We cannot see when the player began correcting.
- A **clean visit** has no later outside sample. Count flags here separately. The player might still welcome help.
- A **shallow exit** leaves the disc but stays below that margin on the first departure. Report it separately even if a later exit is larger.

Report the number of moving steps from a catch to the first outside sample, including the exit step. Count immediate departures and flags with no subsequent movement. Report recorded button presses outside the real disc without assigning them to visits.

### What if the path crossed another object?

Draw a line from the **nominal** previous center `P` to the destination `T`. Let `u` point along it with unit length and `n = (−u_y, u_x)`. On separate copies of each trace put a disc of radius `R` at the midpoint plus or minus `0.5 R n`. Check for overlap with the start and goal discs. Each copy has only one added disc. Score both sides with equal weight. The two copies share one player and path.

These decoys were invisible. A flag on a decoy entry is a **false alarm in this constructed task**. It cannot establish that a player would have ignored an actual lantern. Count all such entries. Also show through crossings with the entry sample strictly behind the decoy center along `u` and the first outside sample after entry strictly ahead of it. Count exits still at or behind the center, remaining grazes, missing exits and decoys never touched separately.

For a decoy with an observed exit, measure how much of the recorded path a brake held until exit would cover. Start at the decision sample and sum the distances to the first exit, clipping the last segment at the circle boundary. Divide by `R`. Credit that distance to exposure only if flagged. Report the exposed fraction of the total such distance and the mean per crossing. Keep unobserved exits separate. This is unaltered travel under a possible brake, with no estimate of added time or effort.

## Give each signal the same chance

For each adjustable rule take the excursion scores from the first 32 people. Sort high to low. For `m` excursions set its only cutoff to the score in position `ceil(0.8 m)`, counting from one. Flag scores at or above that value, including ties. This asks every rule to retain at least four of five calibration opportunities. A pile of ties can force it to flag every entry. Fit no separate thresholds by size, direction or player. If there are no calibration excursions, report fixed entry alone.

In the test set count three percentages from pooled first visits.

| Measure | Denominator |
| --- | --- |
| Catches | Real excursions |
| False alarms | Entered decoys |
| Clean flags | Clean real visits |

Subtract the false alarm percentage from the catch percentage. This gives both rates equal weight regardless of how many artificial objects we placed. Always flagging scores zero. So does silence. The strongest reference has the largest difference among every entry, short steps and slowing down, in that tie order.

We would spend a playable prototype on direction scatter only if it meets **all** these conditions.

1. It catches at least 75% of excursions, flags at most 75% of entered decoys and exposes at most 75% of the measured decoy distance.
2. Its difference beats the strongest reference by at least ten percentage points. Its clean flag rate is at most five points above that reference’s.
3. Its lead stays positive after each single person omission and each single destination omission. It also stays positive with the nearer decoys below. Recompute the strongest reference each time, keeping cutoffs fixed.

The budgets express a production choice. We will risk missing a quarter of the observed opportunities to avoid slowing over at least a quarter of the intervening objects. A narrow win over a cheaper check would not justify the extra logic. A win by a secondary rule leaves this call unchanged.

## Try to break the result

- Move the decoys closer to the goal, to `T − 2 R u ± 0.5 R n`. Check separation again. A midway decoy can be crossed before any player starts slowing.
- Report each size, ring, destination and side. Repeat each conditional rate by averaging people with a defined denominator, giving each equal weight. Count those without one. Show the range of leads under the single omissions. Resample whole test people 5,000 times with replacement, keeping paired trials and both decoys together. Use Python `Random(20261231)` and 48 draws of `randrange(48)` per replicate. Report the fifth and 95th percentiles of the lead by nearest rank and count undefined replicates. This describes sensitivity to people at these fixed headings.
- Compare four and sixteen recent steps, then eight after collapsing consecutive identical samples. Keep the original cutoffs. Also count any exit as an excursion, then require `1.5 R`. Change one condition at a time.
- Give each rule repeated chances to flag during the first visit. Check on every inside sample from entry onward until the first flag or exit. Use the same cutoffs. Count flags with no subsequent movement and remeasure exposure from the actual flag. This tests whether deciding on entry misses later information.
- Intersect each straight segment with the circle exactly. A path can cross and leave between two outside samples. In this check, score the first geometric visit, ignoring an unsampled point of tangency. If no sample fell in that visit, count zero flags even if a later visit was sampled. Use the maximum distance before geometric reentry for excursion severity. Report how many extra crossings and misses this reveals. No rule can fire backward in time.

## What can go missing

Before scoring, verify the formal trial keys, printed centers and radii against the schedule within 0.001 pixels. Check finite coordinates inside the 1,200 by 800 canvas, stated counts against both lists, and a final in-disc confirmation. Record missing, duplicated, conflicting and invalid trials separately. Collapse identical copies once. Use the same valid trials for every rule. An explicitly empty path still counts as no sampled entry. Flag disagreements between the last recorded point and the last press of more than 0.001 pixels and repeat without those trials. Different threads record motion and buttons.

Report coverage against the scheduled totals. Withhold a positive call if a required denominator is empty, a source field or pairing remains unresolved, more than 5% of either stage is unusable, or there are fewer than 20 calibration excursions or fewer than 40 test excursions. Test excursions must come from at least 12 people.

If any test trials are unusable, also bound the lead by adding one missed excursion and two false alarms per missing trial to scatter, with the opposite outcomes for each adjustable control. Keep every entry’s difference at zero. Withhold a positive call if this conservative lead reaches zero or below. Missing travel distances remain unknown. People who abandoned the original task cannot be counted from completed runs.

Before testing, check synthetic straight, reversing, repeated, tangent, skipped, already-inside and never-entered paths. Changing a suffix after entry must leave the flag unchanged. Reversing the two decoy sides together must leave pooled counts unchanged.

## Then try one actual switch

At play size ask for the far lantern, then the near one. Put the reticle and the object name or identifying sound under review together. Try a clean stop, a sweep past the first object and a deliberate switch back. Compare with assistance off. Let players reduce it, disable it or choose the target explicitly. Preserve fast camera movement when the player turns to find a landing.

The task controls a screen cursor with the left stick. A twin-stick character may face the stick direction directly. A 3D camera may rotate while both objects move in projection. Repeat the crossing with the game’s actual mapping and visible targets before transferring any threshold.
