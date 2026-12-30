# Why did the clang come before the dent?

A hammer lands. The controller kicks and a thin sheet of metal rings. The picture still shows a clean panel. Moving both accents closer to the predicted picture cut the mean gap between the first and last cues from **28.12 to 1.40 ms** in a 60 Hz simulation. The first sound or vibration came **27.54 ms later** on average. Then we took one frame out of the display queue. The same correction made the gap **larger in 872 of 1,024 pairs**.

[Try this in 2D or 3D](field.md) · [Human studies](field.md#what-to-ask-a-player) · [Design](plan.md) · [All results](results.md) · [Python replay](check.py)

Measure **when the result first appears**, how far the other cues fall on either side of it and how long the player waits for the first response. A small gap can hide a long wait. These are synthetic schedules with invented delays. We tested no device or person.

## Follow one contact

Start after the [contact decision](../impact/). The game confirms one impact at time zero. Its permanent dent first appears in a picture prepared at B, unless that picture gets dropped. P is the forecast for presentation of that first picture. V is the actual first display of the dent in the model. The spark can be absent. A marks the first sound after the clip's leading silence. H marks the start of vibration at the grip.

Take one case from the replay. At 60 Hz, prepare the first picture half a period after contact, at 8.33 ms. Budget two more periods for the picture to arrive, giving **P = 41.67 ms**. Both output queues accept a command at zero. Sound can start at 14 ms and vibration at 12 ms. If we schedule both for the nearest available slots to P, they start at 40.67 and 40 ms.

| Change to display only | First dent V | First vibration H | First sound A | Sound minus dent | Spread |
| --- | ---: | ---: | ---: | ---: | ---: |
| Expected two periods | 41.67 | 40.00 | 40.67 | −1.00 | 1.67 |
| One period in queue | 25.00 | 40.00 | 40.67 | +15.67 | 15.67 |
| First two pictures dropped | 75.00 | 40.00 | 40.67 | −34.33 | 35.00 |

All times are milliseconds. This is phase `k = 32`, audio and motor phase zero. A negative offset means the sound came early. **Spread** is `max(V, A, H) − min(V, A, H)`. A display forecast used before a command goes out can be wrong. A presentation receipt can confirm the error only after that picture arrives.

## When the queue changes

We crossed four rates, four display traces, 64 picture phases and four phases each for sound and vibration. The **16,384 schedules** each get all four treatments. The outcomes share phases and events. Their counts have no statistical interpretation as player or device frequencies.

| Treatment at 60 Hz | Mean spread, regular | Mean spread, short queue | Larger than Now, short queue | Mean extra wait |
| --- | ---: | ---: | ---: | ---: |
| Now | 28.12 ms | 11.45 ms | 0 / 1,024 | 0 ms |
| Prepare | 19.46 ms | 2.79 ms | 0 / 1,024 | 8.66 ms |
| Forecast | 1.40 ms | 17.23 ms | 872 / 1,024 | 27.54 ms |
| Cap | 16.52 ms | 4.81 ms | 197 / 1,024 | 11.60 ms |

**Now** sends at acceptance. **Prepare** sends when the first picture with the dent is built. **Forecast** schedules at acceptance using P. **Cap** limits that change to 12 ms over Now per channel. Extra wait measures the change in `min(A, H)`. Display timing stays fixed within each pair. A shorter queue helped Prepare at 60 Hz. At 120 Hz with the same queue change, Prepare increased spread in 914 pairs and reduced it in none. [All rates, signed offsets and tails](results.md#sound-and-vibration)

### Which slot can carry the accent?

Suppose the earliest available output landmark is M. Each subsequent slot moves it by q. For a constant delay after dispatch, choose the whole number of slots nearest to `(P − M) / q`. Round ties down, clamp to zero or above and, for Cap, stay at or below `floor(12 ms / q)`. For audio here, q is 128 samples at 48 kHz, or 2⅔ ms. For vibration q is 4 ms. This batch-only interface is one test case. An engine with finer scheduling can use its actual set of reachable times.

With a perfect profile and no cap, the magnitude of the offset from P is at most `max(M − P, q / 2)`. Before M we can only take the first slot. After M there is always a slot within half a period. For an actual sound arriving at A, use a separate estimate Â for the chosen slot.

```text
A − V = (Â − P) + (P − V) + (A − Â)
         slot      picture   output
```

The three terms can cancel. Log them separately. Our short audio route allows 8 ms after the command slot, then 6 ms of leading silence. Ignoring that silence moved the median sound from 0.01 ms early to 5.99 ms late. Adding 24 ms to the route while retaining the old estimate made Forecast worse than Now in **all 256** regular 60 Hz picture and audio pairs. Updating the profile left 110 ties. In many phases even the first slot was too late to do better. [Profile test](results.md#where-the-audio-marker-falls)

## Two nearest cues can spread apart

Even a correct forecast produced eight regressions in 1,024 regular 120 Hz cases. Try `k = 0`, audio phase 1 and motor phase 3. The dent appears at 16.67 ms. The earliest sound is 14.67 ms and vibration starts at 15 ms. The spread is 2 ms. Move only the sound to 17.33 ms. It gets closer to the dent, crosses to its far side and leaves a **2.33 ms** gap to the vibration. The vibration was already in its nearest slot.

In a [follow-up](plan.md#follow-up-after-the-first-replay) we kept the cap and searched the five available sound slots against the four vibration slots. **Joint** chooses the pair with the smallest spread at P. Immediate delivery is one candidate, so the joint minimum cannot increase spread at P. At 120 Hz it cut the mean from 1.40 to 1.29 ms compared with Cap. In 192 cases at least one accent moved farther from the dent. The choice depends on which relationship matters to the artist.

### A safeguard with a limit

Suppose there is a genuine earliest possible display E. **Guard** rejects pairs with a larger spread at E than Now, then runs the same joint search. With fixed output times the comparison at E protects every later display, even if two pictures drop.

To see why, call the earlier and later nonvisual onsets `l` and `u`, and their immediate counterparts `l₀` and `u₀`. Scheduling can only delay either output, so `l ≥ l₀` and `u ≥ u₀`. The change in spread at any display V is

```text
[max(u, V) − max(u₀, V)] − [min(l, V) − min(l₀, V)]
```

As V increases, the first bracket can only shrink or stay fixed. The second can only grow or stay fixed. Their difference is largest at E for all `V ≥ E`. This proof concerns spread alone. It permits a later first response and larger individual offsets.

We used E one period before P. At 60 Hz this removed all 197 Cap regressions on the short queue, at a cost of 0.91 ms more mean spread at P. On two added rates it improved spread over Now at P in 656 of 1,024 cases at 90 Hz and just 53 at 180 Hz. The rest tied. **Break the bound** by displaying half a period earlier than E. Guard now lost 704 of the 1,024 pairs at 60 Hz. Changing a route after choosing the pair can also invalidate the premise. A recent low percentile cannot guarantee an earliest display. [Joint results](results.md#joint-scheduling)

## When to retry a spark

Give a second surface its own dent at 50 ms. Keep both marks. For the first spark request 20 ms from the first visible dent, ending sooner if the second dent appears. We tested a single submission, a spark aged from contact and an alternative that also submits until receipt of a presented spark. All stop submitting the first spark once the second event arrives.

Move the same two missing pictures across the first dent. On the example above, the **lost start** first shows it at 75 ms. The **held start** shows it at 41.67 ms and leaves that image up for 50 ms. Both show the second dent at 91.67 ms.

| 60 Hz trace | Misses in 64 phases, submit once | Misses, age under 20 ms | Misses, retry | Mean excess with retry |
| --- | ---: | ---: | ---: | ---: |
| Regular | 0 | 0 | 0 | 13.33 ms |
| Lost start | 64 | 64 | 0 | 0 ms |
| Held start | 0 | 0 | 0 | 30 ms |

In the regular case, by the time the first picture is confirmed, the next picture with a spark is already in flight. Add one period to receipt delivery and the mean excess grows to 30 ms. In the held case even the single submission stays bright for 30 ms too long. At 30 Hz with a lost start both dents arrive together in all 64 phases. There is **no separate picture** for the first spark. [Exposure, including missing time](results.md#exposure-of-the-first-spark)

For an effect whose length matters, inspect the off frame as carefully as the on frame. Give the result a durable shape or pose. Reserve retries for an accent that can survive a long hold. A late frame should never reapply the impact.

## When to retire a late sound

Try the two contacts again. Let the first request reach the sound system anywhere from 0 through 64 ms. Send the second on time. For this test only, the first optional attack must **start before 50 ms**. That deadline is fixed at the first contact. We use the next batch without a deliberate wait.

- Sending everything reversed the two attacks in 53 of 260 cases per route. Checking age at receipt stopped all reversals but left four exact ties.
- On the 14 ms route, 60 of the 200 requests admitted by receipt time still started late. On the 38 ms route, 156 started late.
- Testing the forecast for the output slot got all classifications right with an exact route. Assuming 14 ms on the long route let 96 late accents through. Assuming 38 ms on the short route suppressed 96 timely ones.

A deadline and a second sound serve different purposes. A sound can miss the first and still precede the second. Bound the age of the optional attack at output. Preserve the visible result independently. [All gates](results.md#a-late-audio-request)

## Replay

Run from the repository root with Python 3.10 or newer. The check reads the [saved tables](results.md), rebuilds them, verifies the phase and interval comparisons and exits nonzero on disagreement. It needs no packages, network or output devices.

```sh
python studies/cues/check.py
python studies/cues/check.py --rows timing
```

The second command also prints paired CSV rows. Choose `timing`, `profile`, `spark`, `deadline` or `pair`. Time fields use 1,152,000 ticks per second, except `age_ms`. Divide by 1,152 for milliseconds. Phase columns are indices. A picture index k is in sixty-fourths of its period. Audio and motor phases are in quarters of their respective batch periods. The deadline export includes potential onsets even when `admitted` is false.

The fixture starts at confirmation. It omits input latency, prediction of a hit, interpolation before the first dent, scanout, transducer measurements, masking and human judgments. For the previous stages see [a warning before contact](../impact/cues.md), [an interrupted landing](../court/foot-cues.md) and [crossings between poses](../line/events.md). For the next stage [measure the actual outputs](field.md#measure-the-outputs).

Original code is [MIT](../../LICENSE). Writing and comparisons are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
