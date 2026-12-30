# The dot stayed on the pen. Did the pen stay put?

A hand holds a pen against a fixed guide. Change the tracking origin without moving anything. In both views below the ring sits on the same pixel. In B, the estimated pen tip is **250 mm away** from the guide in the room. The estimated eye moved by exactly the same amount. The hand and eye agree with each other.

![The tip projects to 650.18 by 395.64 in both images. The fixed guide misses by 134.58 pixels in B. In plan view the eye and tip both shift 125 mm right and 216.5 mm back.](room.svg)

This is an original **synthetic** test. There is a known room, a moving view, a hand joint and a calibrated point outside their hierarchy. No headset, recorded motion or player data. The large offset makes the fault easy to inspect. The [50-case sweep](sweep.tsv) also includes small turns and cases with no error.

[Reproduce](#reproduce) · [Transform order](basis.md) · [API contracts and implementation](signals.md) · [All 11 comparisons](results.md) · [Selection and controls](plan.md)

## What should stay fixed?

Ask which relationship the creator deliberately authored. The [team behind Awesome Hand](https://www.kayac.com/news/2026/04/meta) describes in Japanese how they deliberately changed the size and attachment of a tracked hand. The [First Steps team](https://developers.meta.com/vr/blog/adding-hand-tracking-to-first-steps/) kept authored poses for held objects while letting individual fingers move. Matching a raw joint more closely could erase either choice.

| If this is the intended element | Preserve | During a gap, check |
| --- | --- | --- |
| A screen-fixed 2D crosshair | Its position in the intended viewport | Can the interface still draw the mark? Its presence says nothing about an aim ray. |
| A 2D ring over the pen | The projection of the displayed tip through the corresponding view | Do the hand and view have valid positions and orientations for the same draw? Their shared local space can still suffice after a room link is lost. |
| A direction indicator | The intended direction relative to the view | With only rotations, a bearing can remain available. It supplies neither a ray origin nor a contact point. |
| A rigid prop | The authored offset in the **displayed** grip | Measure grip slip and disagreement with the returned joint separately. An entire displaced hand can hold a pen perfectly. |
| A room guide | Its relationship to an independently known room point | Did the application preserve the link to that room? If the transform is unknown, flag the placement as unresolved until alignment is available again. |

This brief asks for the guide to stay in the room. If a user intentionally recenters a workspace around a new origin, the desired placement can change. Write down which content should follow that change before attempting to compensate for it.

## Catch the first wrong frame

1. **Add an independent mark.** Make the tip coincide with a known point. Keep its reference outside the hand and camera hierarchy. Put the application origin off center. Turn the natural origin as well as translating it. The translation-only control passes even with the mistake in B. [Why the order matters](basis.md#the-offset-that-went-missing)
2. **Interrupt one signal at a time.** Keep the view while losing the hand. Reverse the test. Preserve separate validity and tracking flags for each component. Record what the application can support before deciding what it will show. [What the flags mean](signals.md#which-members-can-i-read)
3. **Compare timestamps.** Capture the requested target time, the reference change time, the producing update, arrival and draw cutoff. Delay an older result until after a newer one. On the same target, reverse the order of two revisions. A revision can update a drawing without replaying the action. [How to keep the records separate](signals.md#which-sample-belongs-to-the-draw)
4. **Bring the hand back still, then moving.** Check the grip, ring and room mark on the first drawable sample. A stationary pen in this example jumped 376.05 px when we blended old and new coordinates directly. Correcting the coordinate frame first removed the jump. When the real tip moved, the same blend left 90 mm of lag. [First-return measurements](basis.md#what-to-blend-on-return)

## Three returns in one trace

![A synthetic trace. At 130 ms a bearing survives without a view position. At 160 ms no packet arrives by the cutoff. The tracked tip ring returns at 170 ms. Room placement returns after a separate calibration at 180 ms.](recovery.svg)

At **90 ms**, the old result for 80 ms arrives last. Reusing it would display a hand estimate and a guide just as the current hand disappears and the room link breaks. At **130 ms**, a tracked direction remains possible. At **150 ms** another relative origin change is known, but it cannot reconstruct the missing earlier link. At **170 ms**, both full local poses are tracked. At **180 ms**, this fixture supplies a new calibration. [Inspect the 24 targets](trace.tsv)

These are display targets on an invented clock. A tracked flag describes a reported relationship, which can still be predicted. The letters describe available data under this test contract. The traces never decide what happens to a held object in gameplay.

## What the ring alone missed

Across 768 matched schedules and 18,432 targets per method, choosing by arrival order gave the wrong target or revision **2,304 times**. In 1,280 of those cases both rings existed. In **496** their pixels matched within numerical tolerance. Separately, treating every valid estimate as tracked mislabeled **2,048** rings with no change at all in their positions.

Hiding all local output whenever the old room became unlocatable lost **2,128** available rings. Assuming a missing origin change was identity produced **2,656** unsupported room tip positions. These are two different mistakes. Measure missing and unsupported outputs alongside visible error. [Paired results and counterexamples](results.md)

## Reproduce

Run from the repository root with Python 3.10 or newer. The first command checks the four tables, both diagrams, the analytic solution and the replay offline. The others print one frame sequence or every paired run as TSV.

```sh
python -S studies/reacquire/check.py
python -B -S studies/reacquire/measure.py trace
python -B -S studies/reacquire/measure.py runs
```

[Geometry](geometry.py) · [Record and replay model](replay.py) · [Measures](measure.py) · [Drawings](figures.py) · [Checks](check.py)

The exercise measures coordinate and record consistency. Actual sensor accuracy, device latency, rendering cost, detection by a player, comfort and safety remain untested.
