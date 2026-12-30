# Which order got the press?

[Delivery](https://dlcksghl159.github.io/realism-lab/glass/) · [Button and clock](../../web/glass/app.mjs) · [State and links](../../web/glass/session.mjs) · [Browser run](../../tests/glass.mjs) · [Scheduled inputs](../../tests/glass-session.mjs)

Run the same delivery with a keyboard, a primary pointer and a button activated without a pointer. Let the game finish under a held button. A release that started as **Turn crate** should never become **Next order**.

## Put the action on a clock

The route lasts 5.5 seconds. The line is 2.5 seconds from the start. Starting on the line counts for the ordinary rule. The tighter rule requires the whole one-second turn to finish by the line.

1. Keep the game time, playback rate and monotonic timestamp at each start, resume or rate change. Calculate the current pose from that origin. A long paint can skip frames. Never move a turn to the next frame just because the drawing was busy.
2. Map the activation timestamp to the current segment. Handle an absent or future timestamp at receipt. Clamp to the segment and reject events older than the preceding action. Serialize once on an integer nanosecond grid so repeated floating-point additions cannot reverse a tie. The browser and device determine the available precision. An event delayed into a new segment cannot reconstruct its earlier segment here.
3. Space on the playfield or action button commits on the first keydown. A held key produces no extra commands. A pointer commits on click, so a player can move away or cancel. Record the order, phase, running state, committed turn and end state at press. Discard the release if the button changed jobs. Keep an independent path for an activation that arrives with no pointerdown.
4. A start or resume never doubles as a turn. Scrubbing a pending run makes an unscored preview. A completed run stays available for review. A shared link opens paused. Pausing the page while hidden prevents a suspended tab from finishing an order unseen.

The input paths have different physical commit points. Measure those separately if comparing devices. The event time can have [reduced precision](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp). Check the [keyboard repeat flag](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat), [button conventions](https://www.w3.org/WAI/ARIA/apg/patterns/button/) and [pointer cancellation guidance](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) against the intended action.

## Try to break it

| Attempt | Failure to watch for |
| --- | --- |
| Press just before, on and just after each deadline at all four speeds. Split the wait across many paints. | A tie flips when the frame count changes. Display rounding conceals which side of a limit an input landed on. |
| Tab onto the main button and hold Space. Repeat with Enter. Now try a different focused button. | Changing focus changes the turn time, or the first press repeats into the next phase. |
| Hold a pointer across the end. Drag out. Try again without moving. Activate the button through its click interface. | A stale release starts the next run. A click without a preceding pointer is ignored. |
| Pause mid-turn, change speed and copy the link. Reopen it and step back. | The scene continues on load, loses its sign, awards an unfinished delivery or integrates a different path. |

The closest point is a mathematical event. A scrubber value, a frame displayed on a monitor and a person's reaction are three other observations. To measure end-to-end delay, correlate input and display on the target hardware. The automated checks use simulated inputs and browser events.

## Can both parts fit at once?

A user can reach every button and still have to scroll away from the picture to play. We found this in an early version after fixing horizontal overflow. With a 320 × 568 viewport and a doubled root font size, one German layout needed 707 CSS pixels from the top of the picture through the bottom of the live button. A wider 1251 × 768 layout in Japanese needed 1,072.

The [layout check](../../tests/glass-layout.mjs) now compares their combined vertical extent with the viewport, allowing twelve extra pixels. At narrow widths the action sits at the top of the card. In a short landscape window it goes beside the picture. The test also looks for lateral overflow, small controls and jumps between **Start** and **Turn**. Try the live view again after changing orientation.

The test uses browser windows and root font settings, with the diagram available when 3D is off. It checks a necessary fit condition. It cannot model the player's thumb, screen magnification, dynamic device bars, actual scroll position or the comfort of the reach. Use [resizing](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [orientation](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html) as separate review questions.
