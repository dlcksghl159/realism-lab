# Rewind one decision

First decide what a replay has to prove. Which arrow did the player see? Which action did the game process? Could a different move have worked? Those are three different recordings.

| Need | Record | Failure to test |
| --- | --- | --- |
| See the original display | Capture output with frame times, HUD, sound and settings | A video can hide input order or lose a one-frame cue. |
| Inspect poses, camera or a goal from another angle | Sample transforms and animation or replicated state, plus timed events | A newly interpolated pose can cross a wall between valid samples. |
| Try a different choice | Checkpoint all relevant simulation state and keep subsequent inputs, with explicit order and external outcomes | A missing random draw, moving obstacle or queued command can change the next turn. |
| Investigate an online disagreement | Compare snapshots and event logs at the same authoritative tick, including client predictions | A spectator view can reveal information a player never had. Limit access appropriately. |

See the approach comparison in [What just happened?](https://www.gamedeveloper.com/programming/what-just-happened-creating-a-replay-system), a [production desync report](https://www.factorio.com/blog/post/fff-188) and the [Unreal replay overview](https://dev.epicgames.com/documentation/unreal-engine/using-the-replay-system-in-unreal-engine). Check which state your project replicates and which changes happen only on the client.

## Build a bounded local replay

1. Pick a stable boundary. For example, a snapshot labelled 240 is **after** the effects of tick 240. Replaying to 245 applies inputs for 241 through 245. Include ordered edges as well as held axes, focus changes and interrupts. Preserve a pending [reply](feedback.md), turn owner, moving platforms and timers on their own clocks.
2. Keep a small ring of snapshots. Pick the step between them using actual seek cost and memory. At 120 Hz with a snapshot every second, one arbitrary seek can require 119 updates. Drop input data only after the next complete snapshot is safe. Display the oldest reachable point. Include the exact boundary in tests.
3. Checkpoint mutable state. Share immutable clips, assets and history by identity. A shallow copy of bones, event queues or physics bodies may modify live play. Restore random **positions**, entity creation order and iteration order where relevant. A separate cosmetic stream prevents a new particle from changing the next enemy. For systems that cannot reproduce a step, store the outcome or fall back to observation.
4. Pause live play for local inspection. Seek from the newest snapshot at or before the target. Reconstruct cosmetic events silently. Suppress rewards, saves, messages, analytics, haptics, screen reader announcements and network sends while seeking. Give the new [event reader](feedback.md) the first unconsumed ID. Invalidate future motion vectors, temporal history and audio voices. On exit, restore the live view, settings and consumer position.
5. Offer play from this moment only in a supported state. Give the branch a separate identity. State which queued commands, velocities, objectives and resources it preserves. Use isolated practice rewards. A multiplayer opponent may not respond to a changed move as the recorded input suggests. Label that assumption or switch to a practice opponent.

**Make the useful moment easy to find.** Put review on the result screen. Mark the warning and impact. Offer previous event, next event, individual ticks and a short lead-in before failure. Keep pause and exit available during the result animation. See a [Japanese hands-on account of taking control mid-replay](https://www.famitsu.com/article/202408/15345) and [interface changes for reaching the previous match](https://game.watch.impress.co.jp/docs/news/1658490.html).

**Separate the attempt from the action.** Store a request ID, its simulation timestamp, whether it entered a buffer, the tick when it ran or expired and what actually ran. A queued cut can become a counter during hitstop. Scrubbing through it should show the queued request, the accepted counter and the later hit as three events. Report the clock. A two-tick wait is not a measurement of screen or device latency.

When the last hit ends play, let a player retry from the preceding choice. Offer the stored windup, last corner entry, or the turn before placing the losing piece. If that is earlier than the ring, identify the available start. Resolve the destination first. A cancellation must leave both timeline and live state where they were. The first command after accepting must be fresh. Test with the confirm button held and the device disconnected.

### What the tick replay skips

Repeat the live path with controlled frame timestamps and a neutral pair of inputs between frames. For example, flip the camera twice and take a photo at the original time. Check the exposure marker **and** the score. An early and a late shot can score the same. Preserve elapsed time on an ordinary view change. Decide explicitly whether a shot takes the last presented pose or a newer simulation tick. Try an exact step boundary without any switches to isolate rounding in the accumulator. [Two view changes, four ticks apart](https://github.com/dlcksghl159/realism-lab/tree/main/studies/linger/#a-camera-button-changes-the-score)

## Verify before showing a comparison

- Record build, input mapping, scene version, options, random streams, tick rate and frame intervals. Avoid exporting unrelated personal or chat data. Keep a local review in memory if no file is needed.
- Replay from start, random seeks and reverse-order seeks. Check equality just before, at and after a snapshot, a contact hold, an interrupted input and a ring rollover. Compare score and event order separately from pose precision and visible output. Time a cold seek and a sequence of short drags on target hardware.
- On divergence, find the first mismatching tick. Compare one subsystem at a time, including ordering and consumed random values. Correct an earlier difference before chasing later effects. Check a second process and device before promising portability.
- Run the same commands after leaving review. Then change one command in a branch. Confirm live state is intact, the alternative has its own outcome and a repeated seek never pays a reward twice.

[The Lacquer Court](https://github.com/dlcksghl159/realism-lab/blob/main/web/court/review.js) keeps 25 one-second blocks and restores the actual actors and surface effects. The [test](https://github.com/dlcksghl159/realism-lab/blob/main/tests/court-round.mjs) compares state at 405 seeks in one Node process. It also revisits the moment before a successful parry and takes the hit. This does not establish cross-platform determinism or identical displayed pixels.

## Open a filmed moment in the game

Keep the shot, camera and simulation clock in the edit. Sample the center of the exposure. For a hold, rewind or slow turn, store the source time along that shot. If a comparison aligns separate events, give each side its own time and input. A live camera may show the same pose from a different angle.

Test just before, on and after a cut. Seek from both directions, reopen a link in a fresh tab and compare the paused image with an independent decode. Compare game state separately. The [Glasshouse player](https://dlcksghl159.github.io/realism-lab/glass/film.html#en/452) carries two starts into the same game. In an [early encode](https://github.com/dlcksghl159/realism-lab/tree/main/studies/threshold/film/) one browser showed the previous shot at every edit while passing every time label. Keep a transcript and a named pose if playback fails.

For two edits of a run, map their shared time and specify how to handle an intro or tail. Test a switch while paused, two fast switches and a manual scrub during loading. Cancel pending work when the viewer takes control. Check the settled time and captions after the new frame arrives. In [Moonwinder](https://github.com/dlcksghl159/realism-lab/blob/main/studies/web-film/seeking.md) a player reported the requested 11 s and finished the seek at the start.
