# Trace a cue through its release

Use the [first plan](plan.md) for exact inputs and [the source notes](route.md) for API versions. We test three separate boundaries. No trace chains all three libraries together.

## One writer for the pair

A practical trace records player, connection, current assignment, event ID, intended start and end, actual submission, both levels, absolute command deadline, stop reason and call result. Keep the texture and each contact separately until the final write. Check capability first. Cache a successful command only while that connection and assignment remain current. On a failed write, mark state unknown and record the failure. The [simulation](timing.py) assumes success throughout.

The following policy is useful when the mixed levels should stay constant until their next known change.

1. At each update, remove expired and withdrawn sources. Admit newly eligible events that are still live. Keep the authored end even if admission was late.
2. Evaluate the mix. Sort the ends of the known live layers. At each end in order, remove all layers ending there from a temporary copy. The first end that changes the pair is its deadline.
3. Compare the pair **and deadline** with the last successful submission. If either changed, submit the pair with the time remaining. Send zero on both channels to stop an empty mix. When returning to the texture, use its original end.
4. Arrange the next evaluation at the deadline or on an earlier change. An expiry pump can only issue zero. To restore a nonzero texture the writer must run again.

Step 2 assumes piecewise constant layers. With moving texture levels, add those changes to the evaluation schedule. With longer effects, account for limits and refresh. The [pinned SDL implementation](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_sysjoystick.h#L216-L219) caps timed effects at 65,535 ms and has a 2,000 ms resend interval. Every trace here ends by 192 ms.

## Count the update that actually changed the output

[Application grids](onset.tsv) have periods of 4, 8, 16 and 32 ms. We use every integer phase, so slower grids contribute more rows. One 6 ms brush on an uninterrupted 16 ms grid reaches an application update at only **6 of 16 phases**. We discard a contact if its whole life has already passed. Deliberate late delivery would require another test of whether the delayed contact is still wanted.

The [timing table](timing.tsv) crosses 60 phase and period pairs, three textures, three contact lengths, three stall patterns and three service patterns. That gives 4,860 cases for each of seven policies. Service runs every millisecond, only on application updates or every 11 ms at offset 5. The application and joystick service are two prescribed schedules. We make no claim about a platform running a particular thread or cadence. Ties run service first. Each row sums 60 cases. Rerun a single case with the [trace command](README.md#run-the-trace-offline).

| Field | What to compare |
| --- | --- |
| `exact_ms` and `absent_ms` | Time inside the brush with exactly its intended increment or with zero increment, measured against a paired run without the brush |
| `gap_ms` and `excess_ms` | Time from release to 160 ms with a missing nonzero texture or at least one level above the texture |
| `tap_l1` and `after_l1` | Sum of absolute command errors on both channels over the brush and after release, in level × ms |
| `tail_ms` | Time still nonzero from 160 to 192 ms, scored separately |
| `calls` and `writes` | Application calls versus changes passed to the modeled driver, including automatic stops |
| `restarts` | A zero write followed by a nonzero write in the same tick |
| `any_change`, `any_gap` and `any_excess` | Cases with at least one changed millisecond during the brush, any texture gap or any excess after release |

A final zero from the writer can be redundant if service already stopped the output. The last pair each millisecond determines the duration metrics. A zero followed immediately by a restore costs two writes but adds zero elapsed gap. Driver writes here mean calls at the SDL boundary. A driver can still change or suppress what reaches a device.

The last two columns of the trace expand the full pair to SDL argument units. For example, (144, 96) maps to (37,008 low, 24,672 high). All differences and error totals use the 8-bit levels.

## A case where the lowest error removes the cue

These totals use the rolling texture (144, 96). Of 1,620 schedules, 840 contain an application update inside the brush. Only 14,664 of the 34,560 authored brush milliseconds remain from admission onward. A value below 840 in the second column reflects further loss.

| Policy | Cases with a brush change | Cases with a texture gap | Cases with excess | Driver writes | Total absolute error through 160 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Start | 0 | 840 | 0 | 3,240 | 18,836,640 |
| Cache | 0 | 0 | 0 | 3,240 | 2,211,840 |
| Next | 0 | 517 | 0 | 4,876 | 5,507,520 |
| Change | 0 | 0 | 0 | 3,240 | 2,211,840 |
| Short | 840 | 517 | 540 | 5,738 | 5,062,592 |
| Long | 840 | 0 | 810 | 4,920 | 2,645,760 |
| Cost | 840 | 0 | 810 | 4,920 | 2,645,760 |

The first four methods take the channel maxima. Every brush level is smaller than this texture. Cache skips an identical pair. Change also preserves the old expiry here, yet handles [an extension](requests.tsv) of that pair correctly. Next always uses the earliest live end. It generated 301 stop and restart pairs in one tick.

The final three methods add the brush. The total score favors omitting it entirely over holding the sum too long in some cases. Count the cue and the unwanted tail separately before comparing totals.

## Why the choice flips

For an admitted additive brush let t be its authored end, c the first application update at or after t and p the first joystick service at or after t. Short requests expiry at t. Long requests expiry at the end of the longer texture. Both restore the texture at c.

If p ≥ c, both traces have the same elapsed error. If p < c, they differ on `[p, c)`. Short loses both texture channels there. Long keeps both brush channels. Write B for the sum of the texture levels and T for the sum of the brush levels. For this unsaturated two-layer case,

```text
error(Short) − error(Long) = max(0, c − p) × (B − T)
```

At 58 ms with service every millisecond and no new application command until 96 ms, Short costs `38 × 20 = 760` on the light texture. It costs `38 × 240 = 9,120` on the rolling texture. Long costs `38 × 64 = 2,432` on either. [See the example](service.svg).

[Across the schedules](choice.tsv), Short had less error 517 times and Long 517 times. They tied 3,826 times, including every coupled-service case. Cost picks Short for the light texture and Long for the rolling one. Both outcomes coincide with just a brush. Cost matched the lower error of the two in every case. It can keep a contact on beyond release. A hard release requirement overrides this particular score. The formula assumes the two levels remain constant up to c and the texture is still wanted. A new cue, a stop, saturation, failure or a change in focus calls for a fresh decision.

## When 0 ms leaves no timer

With 500 μs left, truncation gives zero milliseconds. In [the pinned source](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L1955-L1966) a successful nonzero pair with duration zero has no software expiry. [The example](round.tsv) leaves it in the command state for the whole 120 ms until an explicit stop. A short request can be dropped, or timed to an agreed tick. Avoid passing a nonzero pair with a duration that accidentally became zero.

Rounding the remaining time up also has a boundary. Suppose the writer wakes at 40.9 ms with 0.2 ms left. If its clock reads 40, a duration of 1 expires at tick 41, **0.1 ms early**. Rounding the absolute end up gives tick 42. In the [fractional sweep](clock.tsv), the first approach was early in 999,000 of two million cases. The second was never early and could be 999 μs late with service at each tick. With no service until 48 ms both finite choices stopped late by 5,001 to 7,999 μs. This uses an ideal floor clock and zero call overhead. The [follow-up plan](extension.md) gives the exact assumptions.

## Inspect the adapter before the motors

The [Godot source route](route.md#godot-to-sdl) keeps the last per-device vibration record. In our test, two writes before the next bridge read leave only the later request. At read period P ms and write separation d ms, `min(P,d)` of P phases read the first one. Across periods 4, 8 and 16 and gaps 0 through 16 ms, **294 of 476** cases forward it for each tag and second action. In a separate check, a stop with the same timestamp as a record already read failed the strict timestamp test. Advancing the stamp by 1 μs passed it.

[The first request](order.tsv) has weak 0.75 and strong 0.25. Multiplying by 65,535 and truncating gives 49,151 and 16,383. The SDL adapter in 4.5-stable passes those as low and high. The [4.5.1 fix](https://github.com/godotengine/godot/blob/4.5.1-stable/drivers/sdl/joypad_sdl.cpp#L114-L129) and 4.6-stable put 16,383 first. The sum is 65,534 in all [forwarded examples](adapter.tsv) of that request. Use each channel alone as well as an equal pair. These are synthetic reads of the specified ordering, with no engine run.

## Retire an old request

A [web effect](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepadhapticactuator-playeffect) can preempt an older one. The [index](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepad-index) can also be reused. In [our application example](boundary.py), old work runs 0 through 63 ms after preemption. A new 48 ms request should be stopped by its current owner after 24 ms. Ties place the new request first. All effects are supported and all eligible resets succeed.

| [Old cleanup allowed by](handoff.tsv) | Same widget | New focus | Hide and return | Reconnect at same index |
| --- | ---: | ---: | ---: | ---: |
| Index | 24 | 24 | 24 | 24 |
| Also check connection | 24 | 24 | 24 | 0 |
| Also check UI owner and visibility generation | 24 | 0 | 0 | 0 |
| Also check request revision | 0 | 0 | 0 | 0 |

Values count premature cuts in 64 application schedules each. A replacement on a visible page starts at 24 ms. A hidden document or an empty slot lasts from 24 to 32 ms, then a replacement starts. Each vulnerable case loses a total of `24 + 23 + … + 1 = 300` ms across delays. The first two guards also attempt eight invalid resets during the hidden interval. Omitting all subsequent stops leaves the new effect on an extra 24 ms per trial.

Prefer using an old result for bookkeeping only. On handoff, explicitly retire current work while it still belongs to the outgoing owner. On hide, invalidate local requests and respect the draft’s stop behavior. On reconnect, discard the old connection and resolve the current assignment. A new effect on the same widget needs a new revision. These are application ordering tests. Real callbacks, platform support and actuator timing require separate checks.
