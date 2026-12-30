# Can rain land under the roof after a ferry stops?

The camera and ferry have stopped. Rain falls straight down. A small splash appears under the canopy. Should the artist remove it?

**Check where the roof was when the drop passed its height.** On this game ferry a slow drop reaches the deck center. A faster one on the same vertical line hits the roof. Park the ferry there throughout and the roof catches both.

![Two side views 0.10 seconds after braking. The 3 m/s drop passed 0.135 m beyond the old edge. The 6 m/s drop met the old roof 0.465 m inside that edge.](brake.svg)

The dashed roof shows the present, offset a few pixels below the earlier roof for legibility. We test two drops separately and ignore supports.

## How an observer at sea changed the test

Our [rain exercise](https://dlcksghl159.github.io/realism-lab/library/?note=v37#results) asks whether any splashes appear in a protected region. [Another exercise](https://dlcksghl159.github.io/realism-lab/library/?note=n115#results) checks that a ripple stays attached to its point of impact. The open question is how to identify the protected region when things move.

Japan's Meteorological Agency [explains apparent wind aboard a ship](https://www.data.jma.go.jp/marine/brochure/guide-jp.pdf#page=30). The ship's own motion contributes to the reading. Reported wind direction names where the air comes **from**. In our model velocity points **toward** the destination.

A [Baltic field team](https://oceanrep.geomar.de/3687/1/No_08_Hydro_Ocean_Atmos_Experience_1997.pdf#page=131) equipped ferries with gauges that collected water at the top and on the side. Interpreting the side catch involved a nearby wind measurement. That suggested two checks for one storm. **Does the streak follow the moving eye? Does the splash land on the right part of the moving deck?** We chose a fictional ferry and two fall speeds. All results below come from our own calculation.

## Change just the camera

In our [planned comparison](plan.md), drops travel right at 1 m/s while the ferry moves right at 2 m/s. From the deck the rain drifts left. A stationary camera on the pier sees it drift right. The patch protected by the roof stays in the same place on the ferry.

![Three perspective views of the same slow rain. Streaks lean left, right or outwards. The blocked deck patch stays fixed. Predicting shelter from the camera motion puts the patch elsewhere in the second and third views.](frames.svg)

Dots mark the ends of streaks. Each camera velocity gives rightward and forward motion in m/s. The figure shows the slower drops. The table weights 3 and 6 m/s equally. Streak error is the root mean square distance between drawn and expected starting points.

| Direction used on the pier | Streak error in 3D | False splashes within true cover | Wrong decisions across the 3D deck |
| --- | ---: | ---: | ---: |
| Vertical for both | 2.78 px | 50.00% | 5.00% |
| Relative to camera for both | 0 px | 83.33% | 8.33% |
| Relative to deck for both | 5.56 px | 0% | 0% |
| Camera for streaks, deck for cover | 0 px | 0% | 0% |

**Counting splashes missed every error.** Each misplaced patch admitted as many hits as it erased elsewhere. The 2D side game gave the same 83.33% error within cover. That amounted to one wrong candidate in three across the whole deck line. In the dolly shot the 2D streaks went straight down while perspective spread the outer pair apart. [Inspect the geometry and denominators](method.md).

## Brake, then check the same spot

Splitting the two directions passed [every steady shot](base.md). We then opened two reserved challenges. Brake stops the platform. Bend changes its direction of travel while keeping the roof parallel to its original orientation. The split rule still drew every measured streak correctly.

| How we test the roof | Brake, 2D | Brake, 3D | Bend, 2D | Bend, 3D |
| --- | ---: | ---: | ---: | ---: |
| Use current deck velocity | 14.50% | 3.625% | 18.40% | 5.833% |
| Use the same 0.6 s delay for all drops | 10.00% | 2.500% | 8.26% | 2.787% |
| Interpolate eight positions at 8 Hz | 0.16% | 0.039% | 0.07% | 0.030% |
| Evaluate each crossing on the exact path | 0% | 0% | 0% | 0% |

These are wrong decisions among all proposed impacts. A small average can still miss a specific cue. The deck center becomes protected from the slow drops **167.54 ms** after the stop. At 168 ms the eight-position version still let a drop through for **231 of 250** tested placements of the sampling clock. Check only on the adjacent 60 Hz updates aligned with the stop and every placement passes. [See the timing check](method.md#one-spot-between-ticks).

## A short test for an effect artist

1. Compare a riding camera with a fixed one. Keep the storm, deck path and drop identities. Mark a few exposed streaks and a few proposed splash sites. The hits should survive the camera change.
2. Stop under vertical rain and compare with a platform parked there throughout. For an important drop, trace back to roof height and query the roof at that time. Repeat at two fall speeds and shift the update clock.
3. Decide what needs to match. A background material can reproduce the expected density by mixing [two coverage masks](method.md#when-one-texture-is-enough). A specific visible drop landing beside a character calls for a consistent path and hit.

This tests geometry. It gives no threshold for what looks convincing. [Compare production approaches and transfer limits](method.md#where-to-apply-the-result).

## Replay

Use Python 3.10 or newer from the repository root. The check is read-only and offline. It verifies the [112 rows](scores.tsv), [375 clock placements](phase.tsv) and both diagrams.

```sh
python -B -S studies/weather/check.py
```

[Experiment](rain.py) · [Phase sweep](phase.py) · [Figure source](draw.py) · [All studies](../)
