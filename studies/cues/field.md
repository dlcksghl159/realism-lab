# Tune a single impact

Start with a plain contact, a miss beside it and two quick contacts on different surfaces. Record the same actions for every pass. Keep the decisions, camera, replay speed, gain, particles and pose timing fixed until a test explicitly changes one. Begin with camera motion, sparks, sound and vibration disabled. Locate the first frame on which you could name the object that changed. If the answer needs the sound, keep that silent failure in your notes.

[Reproduce the clock experiment](README.md) · [Inspect a solved foot plant](../court/foot-cues.md) · [Separate a held pose from a held command](../../skills/realism-lab/references/feedback.md#hitstop-and-commands)

## Choose the frame with the artist

Mark three frames separately. Find the last approach, the first visible change in the receiving surface and the strongest deformation. Pick which one the short attack belongs to. This study uses the first visible change. The loudest part of a long ring might be much later. Put markers on the decoded sound for the first attack and the body of the sound. Check every pitch and start-offset variant. At 48 kHz a marker 288 samples into a clip takes 6 ms to arrive at normal speed and 8 ms at 0.75× sample playback speed. Recheck after compression and any effect with a lookahead buffer.

Try one pass with only the short attack, another with only the ring and then both. Keep the attack in place when trimming the tail. Play the double contact again. If the tail hides the second strike, test a shorter decay before moving the next attack. Check the corresponding vibration through its release. Active braking can change the rise and ringing of a linear resonant actuator. [Android's actuator guide](https://developer.android.com/develop/ui/views/haptics/actuators)

### A sprite striking a moving plate

1. Put an ink mark on the first **receiving** drawing that buckles. Mark the same rivet on the other drawings. Store the hit in the plate's untrimmed local coordinates. Verify pivot offsets, mirrored drawings and atlas trim. Zoom the camera and use the same final pixel snap for the mark and its plate.
2. Play 12 drawings per second on a 60 Hz display. One drawing can stay up for five pictures while a spark's entire 20 ms life passes. Overlay the cel index, the plate mark and a separate event ID. Try firing the sound on entering the drawing. Then keep sound on the committed event and log the first drawing that carries its result. Compare both against the intended frame.
3. Drop that drawing's first two submissions. If the contact cue was lost, compare a small durable crease with retrying the brightest spark. Hold the first picture instead. Judge how much of the next motion is hidden. Preserve the crease when flashes are off.

### A tool striking a rotating panel

1. Copy the contact from the solved pose. With a rigid panel transform M and a homogeneous world point x, store `inverse(M_contact) × x`. At draw time put the dent at `M_draw × localPoint`. Use the same interpolated M as the shaded panel. A detached chip starts at the contact and then follows its own path. Check both from the side while the panel turns.
2. On a deforming receiver, try storing the triangle and barycentric weights at contact and reconstruct the mark from the three posed vertices. Check detail switches that change topology. If the face is hidden, log the first visible reaction separately from the first submitted mark. A bright spark visible through the panel creates a false reference for timing.
3. Record the actor, receiver, spark and camera as separate layers. Inspect the final composite with motion blur and temporal history on, then repeat with each disabled. A stale silhouette can change the apparent contact frame even when the draw log agrees. [Inspect moving edges](../motion/). Repeat near and far. Author any desired spatial sound delay explicitly and keep the vibration mix independently adjustable. Yamamoto and Matsumoto discuss distance attenuation and separate haptic controls in the Japanese [SIG-AUDIO panel report](https://gamemakers.jp/article/2024_06_06_68711/).

## Trace the clocks

Use a stable run and event ID across the following records. Preserve missing observations as missing. A result can have several frame IDs and no presented spark.

| Record | Minimum useful fields | A question it answers |
| --- | --- | --- |
| Accepted event | Run, event, actor lifetime, tick and substep, monotonic acceptance time, copied anchor | Was this a second strike or a second notification? |
| Prepared picture | Frame ID, sampled pose or cel, event IDs, spark present, prepare time, forecast P | Which draw actually contains the change? |
| Presentation | Frame ID, surface, delivered or dropped if known, measured time V, receipt time | Was it presented, and when could another submission know? |
| Sound | Route version, event, request time, accepted voice, source start, attack offset, predicted and observed A | Did the offset come from scheduling or from the clip? |
| Vibration | Device version, event, scheduled start, pattern, observed H and release | Did the second pulse begin while the first was still ringing? |

Give the event one owner. Have each consumer remember which events it has handled. A display retry only redraws a mark. Never route it back through the sound, controller or simulation. On seek, restart, pause or device change, invalidate stale predictions, cancel pending output where supported and check what already escaped. Log expired and unavailable cues separately. [One event, several readers](../../skills/realism-lab/references/feedback.md#one-event-several-clocks)

### What the APIs tell you

- **Pictures.** A browser's [animation callback timestamp](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) describes an earlier rendering boundary. Treat the callback as a preparation opportunity. With Vulkan's optional [past presentation timings](https://docs.vulkan.org/refpages/latest/refpages/source/VkPastPresentationTimingGOOGLE.html), join a present ID back to its submitted content. On supported Android traces [FrameTimeline](https://perfetto.dev/docs/data-sources/frametimeline) separates app work, composition and display and lists its surface limitations. Keep a hardware check for the actual pixels.
- **Web Audio.** A running context's [output timestamp](https://www.w3.org/TR/webaudio-1.0/#dom-audiocontext-getoutputtimestamp) associates a context position in seconds with an estimated output time in performance milliseconds. For a nearby target T on that performance clock, estimate the context time of the attack as `contextTime + (T − performanceTime) / 1000`. Subtract clip lead and downstream graph delay in seconds to estimate the source start. Adding device latency again would count a delay already in the mapping. Check for an uninitialized zero pair, stale samples or an unreachable start. [A past start time](https://www.w3.org/TR/webaudio-1.0/#dom-audioscheduledsourcenode-start) requests immediate playback. Our batch-only experiment deliberately omits finer scheduling.
- **Game audio.** [Godot 4.5](https://docs.godotengine.org/en/4.5/tutorials/audio/sync_with_audio.html) distinguishes the wait for the next mix from the estimated output latency. [Unity 6 PlayScheduled](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.PlayScheduled.html) uses the absolute DSP timeline. Map clocks, allow enough preparation time and check each output route before compensating.
- **Haptics.** In the [WWDC19 collision example at 45:25](https://developer.apple.com/videos/play/wwdc2019/223/?time=2725), the developers put sound and a transient in one pattern and derive their parameters from ball velocity. The [Core Haptics clock](https://developer.apple.com/documentation/corehaptics/chhapticengine/currenttime) applies to events in that engine. An external media player can have a different clock. A shared pattern still leaves the picture and the actuator to verify.

## Measure the outputs

For a bench test, give one contact a small optical marker in the same rendered layer and at the same screen height as the visible result. Confirm that both change in the same frame. Test again on the art without the marker. Place a photodiode at the marker, a microphone at the chosen listening position and an accelerometer on the controller. A line recording is useful for locating a mixer delay. It excludes the remaining path to the listener.

Capture all three on one time base if possible. Check channel skew with a common reference. With separate clocks, record repeated common markers at the start and end, fit a time offset and scale, then check residuals on intermediate markers. Without an independent link to the game's clock, report pairwise sensor offsets only. [Kaaresoja and Brewster, sections 4–5](https://www.dcs.gla.ac.uk/~stephen/papers/ICMI2010_topi.pdf) document high-speed video, microphone, accelerometer and calibration on four touchscreen phones. [Psychtoolbox's onset test](https://psychtoolbox.org/docs/PsychPortAudioTimingTest) describes a photodiode and microphone check. These are precedents for measurement, separate from our synthetic data.

1. Capture each channel alone. Check whether actuator noise enters the microphone or the speaker shakes the accelerometer. Record a silent baseline. Choose the region, signal threshold and minimum crossing duration before comparing runs. Keep the raw traces and repeat at a second threshold.
2. For an uncertain visual onset in `[v₁, v₂]` and sound in `[a₁, a₂]`, report the possible sound offset as `[a₁ − v₂, a₂ − v₁]`. If that interval crosses zero, the recording leaves the order unresolved. Check top and bottom screen positions, camera exposure and any filtering delays.
3. Pair identical actions across the original and changed builds. Include a cold first sound, a busy mixer, a display mode switch, a route change, missing haptics, muted audio and a reduced-effects pass. Report missed and duplicate outputs, signed offsets, tails and time from acceptance. Preserve a case where narrowing the spread made the first response late.

## What to ask a player

Ask one question per pass. Counterbalance versions and keep a silent comparison. Test active input as well as replay.

- **Which surface changed?** In an ambiguous display with two disks, a click increased the frequency of bounce reports. [Sekuler, Sekuler and Lau](https://www.nature.com/articles/385308a0) measured an interpretation of motion. Include an unambiguous hit and a near miss in your own test.
- **Did they seem simultaneous? Which came first?** Keep the answers separate. [Van Eijk and colleagues](https://link.springer.com/content/pdf/10.3758/PP.70.6.955.pdf) used both a flash with a click and a bouncing ball with an impact sound. Estimates of subjective simultaneity from order judgments did not correlate with those from synchrony judgments.
- **Did the contact feel late when you caused it?** In a force-feedback joystick collision task, participants were more sensitive to delays with passive touch than with active touch. [Vogels, abstract](https://pubmed.ncbi.nlm.nih.gov/15151159/). In a virtual button experiment, delay judgments differed with the order of tactile and audio stimuli. [Brahimaj and colleagues, abstract](https://pubmed.ncbi.nlm.nih.gov/37093720/)

Those tasks give reasons to vary the question, the order and the input condition. They supply no timing target for this hammer. Keep preference, ability to identify the result and measured delivery as separate outcomes.
