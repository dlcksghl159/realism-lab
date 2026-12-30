# Same motor levels, different stop time

A 2D slider moves across a row of marks. It has a continuous vibration for travel and a small tick at each mark. Or a 3D boot slides along a grate and brushes a raised seam. Both events reach the feedback system. The brush leaves both channel levels unchanged. Then **102 ms of the travel command vanish**.

![A texture lasts from 0 to 160 ms. A brush starting at 40 ms can replace the stop time with 58 ms even though both levels stay the same. Preserving the texture and adding the brush are separate choices.](deadline.svg)

These are synthetic command traces. We sent no vibrations and tested no device or person. The numbers below describe an application’s requests and a model of library state. They give no threshold for what a person can feel.

## Check the deadline as well as the pair

[SDL_RumbleGamepad](https://wiki.libsdl.org/SDL3/SDL_RumbleGamepad) takes one pair of intensities and one duration. Each call replaces the previous effect. In [SDL 3.4.22](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L1933-L1972) the library can update the stop time without another driver write. Our levels run from 0 to 255, each representing 257 units of the 16-bit argument.

1. At 0 ms request (144, 96) for 160 ms. The low-frequency channel comes first.
2. At 40 ms a brush asks for (16, 48) for 18 ms. Taking the larger value on each channel gives (144, 96) again. Passing the new duration moves the stop to **58 ms**.
3. At 58 ms the [update loop](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/joystick/SDL_joystick.c#L2599-L2620) can issue zero. Without a new request, the old texture never returns.

Skipping identical pairs fixes that example. Now start the texture with a stop at 58 ms. At 40 ms another source should extend the **same pair** through 160 ms. Skipping that request loses the same 102 ms. [Inspect both command histories](requests.tsv).

Keep one writer for each controller. Give it the live layers, their absolute ends and the authority to stop. When taking a maximum, find the first known end that actually changes the mixed levels. Cache the **pair and that deadline**. Reconsider at starts, ends and changes of ownership. This protects a texture even when the brush contributes nothing.

## Check what the contact added

Replay the same movement with one contact removed. Subtract the control pair from the full pair at each timestamp. Keep the two differences signed. This catches a failure that a log of total strength misses.

![Three maps of all texture pairs. A requested increase of 48 low and 16 high over a texture of 251 low and 112 high yields zero by maximum, 4 low and 16 high by clipping, or 4 low and 3 high by allocating room for two roles.](levels.svg)

On a texture of (251, 112), adding (48, 16) and clipping produces (255, 128). **The larger increase is now on the high channel.** This happened in [3,960 of 65,536 texture pairs](mix.tsv) for that tap. Which motor has the higher *final* value answers a different question.

Suppose two known kinds of contact can overlap, one requesting (48, 16) and the other (16, 48).

- **If exact increments matter**, reserve 64 levels on both channels before adding the two contacts. That worked across the whole grid and reduced strong textures even with no contact. A smaller reserve of 48 levels, applied only while a tap was active, [lowered a channel](roles.tsv) on 11,132 backgrounds for the isolated first tap.
- **If texture and channel order matter**, [Allocate](channels.md#allocate-two-contact-roles) gives each role a fixed share of the remaining range. The larger increment stayed on the intended channel whenever an increment survived. With the dominant channel already at 255, 256 backgrounds left no room. Check [intensity rounding](channels.md#change-the-unit) too. A reduced setting reversed 153 cases when applied after mixing.

A one-level lead is a useful test of routing. It tells us little about recognition. In [a touch-panel experiment](https://www.mdpi.com/2076-3417/10/14/4990), compensation helped people identify geometry and texture together. The researchers found no significant improvement for texture alone. Controller cues need their own evaluation. [Xbox guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/110) recommends intensity and off settings plus another way to convey important events.

## What if the writer misses the release?

![The application stalls across release. A short deadline drops the texture for 38 ms. A long deadline extends the brush for 38 ms. The smaller absolute command error switches sides as the texture gets stronger.](service.svg)

One timed pair can hold its levels or stop. It cannot restore an earlier nonzero pair on its own. To keep a timed contact short and restore travel, arrange an update at the boundary. If that is impossible, choose which error the brief allows. In this example Short protects the release while Long protects continuity.

On the stronger texture the two maximum policies called Start and Change both produced **3,240 modeled driver writes** across 1,620 schedules. Start lost texture in 840 schedules. Change lost it in zero. Neither delivered a brush increment. Change even scored better on total absolute error than the adaptive sum, which did deliver a brush in 840 schedules. Report the contact, the texture gap and any excess duration separately. [Schedules and hand calculations](timing.md)

## Check the handoff

- **2D slider.** Log the drag instance, the mark crossed and the widget that owns the controller. Move focus while the old drag still has a release pending. Repeat with a new drag on the same slider. Check both the stop on lost capture and the first tick of the new drag.
- **3D foot contact.** Keep the continuous scrape and the accepted seam contact as separate layers. Log the support, foot, player and connection. Lift the foot while the seam accent is active. Compare the same movement without the accent. If several collision points created duplicate contacts, check [event ownership](../../skills/realism-lab/references/markers.md) before tuning the mix.
- **Between frames.** In [two pinned Godot adapters](route.md#godot-to-sdl), the last request for a device can replace an earlier one before either reaches SDL. A one-channel test also catches a historical argument swap. Check the precise tag. The correction is present in [4.5.1-stable](https://github.com/godotengine/godot/blob/4.5.1-stable/drivers/sdl/joypad_sdl.cpp#L114-L129).
- **Between UI owners.** An old web effect can finish with a [preempted result](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepadhapticactuator-playeffect). Calling reset from delayed cleanup can stop the replacement. [Track a revision per request](timing.md#retire-an-old-request) and let the current owner perform its explicit stop. A reused index or an unchanged widget name is insufficient.

## Run the trace offline

From the repository root, use Python 3.10 or later. The first command verifies 1,111 rows and four original diagrams. The second prints the commands and their differences from the control for the missed release above. Replace `short` with `long` to compare.

```sh
python -B -S studies/touch-cues/check.py
python -B -S studies/touch-cues/measure.py trace light 18 release dense 8 0 short
```

[Initial plan](plan.md) · [Follow-up plan](extension.md) · [Search route and human studies](route.md) · [Timing](timing.md) · [Channel allocation](channels.md)

Realism Lab contributors. Original writing, diagrams and measurement compilations under [CC BY 4.0](../../ATTRIBUTION.md). [Code under MIT](../../LICENSE).
