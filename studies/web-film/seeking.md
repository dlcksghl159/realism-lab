# Did the other edit open on the same step?

Pause [Moonwinder](https://dlcksghl159.github.io/realism-lab/moonwinder.html#film) at 14.2 s. Switch to **Gameplay**. Its intro is 3.2 s shorter. We expected 11 s with captions still showing and playback paused. In a Windows Playwright WebKit run we read 11.01 s on `canplay` and **0.01 s** on `seeked`. The position stayed near the start.

## Was it the smaller file?

We kept the element, player, requested action and captions. We served files with HTTP byte ranges on loopback. Each attempt started in a new browser. These are diagnostic repeats from one machine, without a preregistered stop rule.

| Player event used to set the time | Paused switches that reached 11 s ±0.1 s |
| --- | ---: |
| Metadata, original 1080p pair | 0/2 |
| Metadata, posted 720p pair | 0/2 |
| Metadata, two alternate 720p encodes with different key frame spacing and B-frame settings | 0/4 |
| First animation callback after the frame loaded, posted pair | 0/2 |
| Wait for frame presentation with a timed fallback, posted pair | 4/4 |

Changing the encode was insufficient here. Trying the seek again on completion looked promising until a later scrub was also moved. We kept that input in the test. The four passes used the initial sequence, before adding the cases below. The Windows WebKit build lacked a native video frame callback in our diagnostic. Those runs exercise the fallback. They say nothing about Safari on a phone.

## Who owns the next seek?

- Carry time in the overlap between edits and clamp outside it. Retain the intended time while a switch is pending. Another switch cancels that work. The last frame in this pair starts 1/30 s before the end.
- When placing a positive time, request a [video frame callback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback). A browser may never deliver it for a paused video. Start a backup timer once data is ready. The 220 ms is a local compromise, with a possible delay on every switch. Also listen for `canplay` since [the data event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadeddata_event) can be absent. With no media data there is no automatic placement.
- Only the active request can seek or restart. Tear down both paths before setting the time. Cancel if the viewer has already scrubbed. Keep native controls available when playback needs a gesture.
- Exercise the substitute callback and **remove it again**. In three consecutive extended runs on WebKit, the player tried to cancel a completed callback through an API the test had removed. Tapping the next cut produced no load event. We made cancellation safe to repeat. This specific error needed our test double.

## Repeat the check

Install the [test tools](../../tests/) and use `python tools/serve.py --port 4178` from the repository root. In a second terminal set `LAB_ENGINE` to `chromium`, `firefox` or `webkit` and `LAB_VERBOSE` to `1`. Run `node tests/moonwinder.mjs --movies` for the [current sequence](../../tests/moonwinder.mjs). To reproduce the first row, check out [the original player and test together](https://github.com/dlcksghl159/realism-lab/tree/75e90c373e60fe988780a0ccdd86c3f990fe6fc5) separately. Versions here used Playwright 1.58.2.

All three local browser builds passed the expanded player and layout checks. One extra problem came from the harness. The WebKit build played the video even with the MP4 request blocked in Playwright. No interception fired there. We switched that test to a local blob containing invalid bytes and now require a real media error and both recovery links. A rejected play promise should not replace the error with an instruction to press Play.

The longer sequence changes edits while paused and playing, checks caption tracks, tries two switches in one task, withholds the presentation callback, scrubs to 8.5 s during the wait, visits the last frame, restarts after the end and opens Gameplay directly. A time within 0.1 s can still be three frames away. To test **the image**, see [the separate cut comparison](../threshold/film/).
