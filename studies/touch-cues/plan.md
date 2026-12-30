# Plan before replay

Can a short contact alter a longer texture even when the requested motor levels stay identical? A second question follows. If the levels do change, which part of that change belongs to the contact?

The [source route](route.md) led to three distinct interfaces. Keep the SDL command trace, two historical Godot adapters and an example web cleanup policy separate. All examples use synthetic values and successful operations where supported. Nothing in this study opens an input device, plays a signal or measures a person.

## 1 · Challenge the lifetime of a command

Use the two ordinary rumble channels of [SDL 3.4.22](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L1933-L1972). Model an attached, supported controller and successful calls with negligible processing time. Model explicit joystick updates. Interpret the pair as low and high frequency, in that order. Use integer levels 0 to 255 and multiply by 257 for the unsigned 16-bit arguments. Zero on both channels stops. All durations and ticks are integer milliseconds unless stated. Intervals include the start and exclude the end.

First trace an underlying texture of (144, 96) from 0 to 160 ms and a brush of (16, 48) from 40 to 58 ms. Combine by component maximum, passing the latest entrant’s remaining duration. Compare with ignoring identical pairs. Then reverse the lifetime problem. Request (144, 96) from 0 to 58 ms and again from 40 to 160 ms. Record expiry changes even without a change in the pair. Check an additional duration truncated to zero with nonzero levels against an explicit stop.

Count API calls, changes passed to the driver and zero followed immediately by a nonzero write on the same tick. The state for an interval is the last commanded pair after all work on its left edge. Sub-tick writes have no elapsed width but still count. Stop the test well before SDL’s periodic resend. Track no hardware state.

## 2 · Move the contact across update boundaries

Keep the first texture and add a lighter one (12, 8) and no texture. Try the brush at 40 ms with lengths 6, 18 and 40 ms. Give the application one update at zero, then a regular grid every 4, 8, 16 or 32 ms with every integer offset from zero through period minus one. Keep one instance per offset, including a single update at zero. Test three application schedules.

- Keep the full grid.
- Remove updates from 40 through 69 ms inclusive.
- Remove updates from 2 ms before brush release until 33 ms after release, excluding the latter endpoint.

Independently service the joystick every millisecond, on the surviving application grid, or every 11 ms at offset 5 ms. Service before the application when both run. Stop scoring at 192 ms. Admit an event on the first surviving update inside its authored interval. Use only the time remaining. Discard expired events. No future starts are visible to a policy.

Compare seven emitters. The first two act only on starts and leave expiry to SDL. The other five reconsider all live requests on every application update. They submit a change of levels **or absolute expiry**. They explicitly stop when the mix becomes empty if a stop is still needed.

| Emitter | Levels | Expiry |
| --- | --- | --- |
| Start | Maximum of live levels | End of newest entrant |
| Cache | As Start, skip a pair equal to the active pair | Keep previous expiry when skipped |
| Next | Maximum | Earliest live end |
| Change | Maximum | Earliest known end that changes the pair |
| Short | Sum | Earliest live end |
| Long | Sum | Last live end |
| Cost | Sum | If both are live, use Short when the texture’s level sum is at most the brush’s, Long otherwise |

All sums fit in this test. Run the same clock again with the brush removed. Keep even the gap tied to its release. Record time with the exact brush increment and with no change during the brush. After the brush, count missing texture and excess levels separately. Measure the sum of absolute channel errors against the authored sum over 0 to 160 ms. Report any nonzero tail from 160 to 192 ms separately.

Expect identical levels to require opposite expiry decisions in the two examples. Expect Short and Long to tie in elapsed error when the joystick runs only with the application. When it keeps advancing alone, expect Short to trade surplus contact for missing texture. In these two-layer cases Cost should match the smaller integrated error. Reject any policy that loses under its claimed conditions. A project that prohibits stale contact has a different objective. Keep the observer and the service schedules in every comparison.

## 3 · Stress the two channels

Independently of timing, sweep all 256 × 256 constant texture pairs. Try a tap of (48, 16) and its reversal (16, 48). Their sums match. Their intended larger channel differs. Compare each output with a matched control that omits that tap. Inspect the signed increment Δ. Classify it as exact, absent, reversed in dominant channel, tied or otherwise changed. Separately count any negative component, absolute error against the requested increment and the cost to the texture alone.

1. Take the maximum per channel across sources.
2. Add and clip each channel at 255.
3. Keep the texture fixed and add the largest integer multiple of the combined tap vector’s primitive ratio that fits, up to its intended size.
4. Reserve 48 levels continuously by scaling the texture pair together where necessary, rounding to nearest with halves up, then add and clip.

Expect clipping to change which channel gains more for some backgrounds. A fixed reserve should preserve an isolated increment at a cost to strong textures. After the single-tap pass, hold the opposite tap active in **both** traces. Keep the four rules unchanged. Also test a reserve of 64. Check whether preserving a joint ratio guarantees a usable increment for its last contributor. Use the same numeric grid for every rule. These counts give no distribution of settings or strength in a game.

## 4 · Check two other boundaries

- In the [Godot 4.5](https://github.com/godotengine/godot/blob/4.5-stable/drivers/sdl/joypad_sdl.cpp#L103-L125) and [4.6](https://github.com/godotengine/godot/blob/4.6-stable/drivers/sdl/joypad_sdl.cpp#L89-L119) stable SDL adapters, compare outgoing arguments after a request of weak 0.75, strong 0.25, followed by its reversal or a stop. Write at 40 ms and again 0 to 16 ms later. Both writes precede any bridge read at the same instant. Use bridge periods 4, 8 and 16 ms and every integer phase. Check a symmetric pair, a one-channel pair and a timestamp tie across two reads. Measure whether the first start reaches the adapter boundary. End at the call arguments, with no assumptions about the SDL build behind them.
- Use the [Gamepad working draft of 19 November 2026](https://www.w3.org/TR/2026/WD-gamepad-20261119/) to construct an application cleanup race. At 24 ms a previous effect is preempted. Replace immediately on the same UI item or a different one. Also test a hidden interval or a disconnect with index reuse and replacement at 32 ms. Try application cleanup 0 through 63 ms after preemption. Apply it after any same-tick replacement. Compare index alone, connection, owner including focus and visibility, and request revision. Track invalid hidden attempts and missing time before the intended close 24 ms into the new effect. Test a real close of the current request and the cost of omitting all stops. Delays belong to the application scenario. They say nothing about browser scheduling.

Use matched traces, hand calculations and independent predictions where possible. Keep source interpretation and any follow-up after measurement explicit.
