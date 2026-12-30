# The photo was better. Where did the flock go?

Follow three kites from a tram. A fourth is closer, just outside the frame. Let go of the camera and mark the nearest one. Should the camera split its attention between the trio and the mark, or give the marked kite the shot?

We tried the default and changed one thing at a time. **Both camera edits centered 15 of 15 photos.** Playing all combinations changed the decision. Reserving the view for the chosen kite centered 13 more shots. It also almost doubled the time with every member of the trio off screen.

[Where we found the question](selection.md) · [First plan](plan.md) · [Camera rules](flight.md) · [Every replay](shots.tsv) · [Every suite](suites.tsv)

## How we chose the experiment

We gave two independent readers the same four moments. One looked through [published controls](manuals.md), the other through [player reports](players.md). One found a tracking aid and an action that can turn the camera toward a subject outside the frame. The other found a report about letting go while traveling, with a different result on the ground and in flight. The games, situations and quality of evidence differ. We used those accounts to pick inputs, without trying to reproduce a reported bug.

The [selection record](selection.md) separates what each page says from the tests we invented. The first moment with two usable proposals was camera control. Three more writers supplied [original kite paths](sky.json) before we ran the controllers. We kept every path.

## Read one exposure

**Cranes at Dusk · 1100.** Follow the trio, allow a subject outside the view, ride at ground level and release 100 ms before pressing. The tram stays on a straight course. Both edits begin turning left, then reverse toward kite 3. Both select the same kite. We take the print 350 ms after pressing.

| Camera | Marked center, from the upper left | Within the middle third on both axes? | Ticks with the entire trio outside |
| --- | --- | :---: | ---: |
| Blend both requests | 84.7% across, 42.0% down | No | 0 / 22 |
| Reserve the view for the mark | 52.6% across, 46.1% down | Yes | 10 / 22 |

These are point projections. The marked kite in the first photo **is visible**. It misses the crop. We count the three other centers, including the press and exposure ticks. An edge of a wing could still be visible. There is no occlusion model here.

## What would five replays tell us?

Each replay is a setting and action sequence used on all three flights. Each flight gets both edits. Read the digits as **A** follow the trio, **B** allow an off-screen mark, **C** use the high cable, **D** press before releasing. Zero picks the alternative. The tram moves at the same speed in either mode.

![A matrix of successes and misses. Suite 06 includes three gains at 350 ms and none at 200 ms. The full set includes 13 and eight respectively.](chart.svg)

We enumerated the 65,535 nonempty subsets of the 16 rows. Two binary factors have four pairings. With four factors there are six such pairs of columns and 24 assignments to cover. **Five rows** suffice. Sixteen different sets have this minimum size. Five contain the default. We also gave the single-change approach five rows.

- **One change at a time** tested 0000, 0001, 0010, 0100 and 1000. It missed the combined request in 11xx, where Blend failed on every flight, and a different miss in 1011 on Silk Undertow. The latter was a small vertical error. The mark was 67.22% down the photo, just past the lower edge of the center third.
- **Every minimum set** included at least one 11xx and favored Reserve. But even the most revealing caught only seven of the 13 gains. Depending on the choice, it missed two to three Blend failures on Cranes at Dusk, two to three on Wisteria Crossing and two to four on Silk Undertow.
- **All rows** gave the same preference as those minimum sets. The loss of the group shows a cost of that decision. Neither identity nor course changed with the edit. With no mark, the two behaviors were identical. With group following off, the two mark responses were also identical.

## Change one part of the brief

| Brief | Blend, out of 48 | Reserve, out of 48 | Unseen trio, ticks by edit | Single changes, out of 15 | Minimum sets favoring Reserve |
| --- | ---: | ---: | ---: | ---: | ---: |
| 350 ms, middle third | 35 | 48 | 117 / 224 of 1,056 each | 15 / 15 | 16 of 16 |
| Earlier, 200 ms | 22 | 30 | 24 / 38 of 624 each | 14 / 14 | 13 of 16 |
| Later, 500 ms | 36 | 48 | 225 / 440 of 1,488 each | 15 / 15 | 16 of 16 |
| Middle half | 36 | 48 | 117 / 224 of 1,056 each | 15 / 15 | 16 of 16 |
| Fourth kite at +15° | 37 | 48 | 0 / 0 of 1,056 each | 14 / 15 | 16 of 16 |

Read paired numbers as Blend then Reserve. No flight switched from a centered Blend print to a missed Reserve print in these five conditions. The scores would look different for a rule that rewarded keeping the group.

**The earlier shutter is the counterexample.** Sets 06, 09 and 16 covered every pair but sampled none of the eight changed outcomes. Set 06 got the same 11 of 15 with both edits. With Reserve, releasing first captured 24 of 24 early photos. Pressing first captured 6 of 24. The second sequence leaves just 100 ms from release to the shutter, including the two endpoints of the observation. Pair coverage is a reasonable way to start a search. It is a weak stopping rule for a timing problem.

**The +15° change tests the assumption behind the target rule.** That horizontal placement put the fourth center in frame on only 20 of 48 presses. Height, pitch and automatic turning also matter. The two eligibility rules selected the same kite in 10 of 24 otherwise matched settings. There was always at least one eligible center. No attempt decides whether a player meant to pick an unseen target.

## Use this in another game

1. Check each aid in isolation and capture the intended state at the input. Give the two aids different things to follow.
2. Log what the camera selected, the visible result at the decision time and one thing the view must recover afterward. In the main trial, both cameras reversed horizontally on six of 48 paths. Direction alone would miss the framing difference.
3. Try the same operation just before and just after control returns to the camera. Retain a working comparison where eligibility is unchanged. With sixteen legal rows and a cheap replay, run all sixteen. If replay is expensive, [list the tied choices](../../skills/realism-lab/references/scouting.md#test-two-options-together) and reserve room for a particular suspect sequence.

The scene coordinates, half time, print rule and timing are authored constraints. We sampled no players. The same travel path is repeated across settings. The counts give no estimate of comfort, preference or the frequency of bugs outside these paths.

## Reproduce

From the repository root, run the first command with Python 3.10 or newer. It checks the [JavaScript observations](study.mjs) against an [independent camera calculation](verify.py), counts every minimum set and checks the [chart](figure.py). The second command also runs controls for mirrored motion in both languages and regenerates every observation in memory with Node 22.

```sh
python -B -S studies/presets/check.py
python -B -S studies/presets/check.py --full
```

**[Shots](shots.tsv).** Six conditions including the no-mark control, three flights, 16 settings and two edits give 576 rows. `sx` and `sy` are fractions of the frame. `inViewAtPress` records membership of IDs 0–3 before assistance. `shownAtPhoto` counts the first three centers in view. Angles are in degrees at release and two seconds later. `first` gives the first turn through exposure, −1 for left, 1 for right or 0. `reversed` tests for a later turn the other way by exposure. `lost` counts ticks with none of the three centers visible. A missing coordinate or press is a dash. The no-mark control has target −1 and no eligible score. Numeric columns are rounded to ten decimal places.

**[Suites](suites.tsv).** For each scored condition we kept the single changes, all sixteen minimum sets and the full set. `baseline` flags a set containing 0000. `MissA` and `MissB` count failures omitted from the set by flight, for Blend and Reserve. `gain` means a miss rescued by Reserve. `loss` counts the opposite. `foundGain` and `foundLoss` say whether the set contains an example, with a dash when there is no example in the full set. The 90 rows overlap extensively. They are alternative selections of the same shots.
