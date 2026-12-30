# Wake

[Turn the camera](https://dlcksghl159.github.io/realism-lab/wake/) · [Watch 32 seconds](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en) · [한국어로 보기](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ko) · [Open the source](../../web/wake/)

[![A red buoy rolls toward a lighthouse on the other side of a sunlit swell. Open the moving scene.](../../docs/media/wake/dusk.webp)](https://dlcksghl159.github.io/realism-lab/wake/)

Pause as the buoy climbs a wave. Switch from A to B. The water stays put, but the hull sinks. Now switch to the section and turn on the guides. Is the dot on the water? Is the whole hull? One equation can answer the first question. The second needs a different experiment.

## Four things to try on the same buoy

| Pick a moment | Change one thing | Read the result |
| --- | --- | --- |
| [A steep crest](https://dlcksghl159.github.io/realism-lab/wake/#en&view=2d&s=90&cross=60&t=3.335125&ink=1) | Read the original sheet at the marker, then search for the part that moved underneath it. | Check the smooth height at the center. Inspect the [drawn line](strip.md) and the [actual triangles](contact/) separately. |
| [A fold in the tail](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=90&cross=60&hz=60&t=3.483333) | Spend six link corrections in one step or across six shorter steps. | Compare the distance from the fork to the cross now and over the loop. [Move only the reference](limit/) to see which conclusion survives. |
| [A camera turn](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&rate=24&ink=1&t=2) | Chase the last target position or the segment that led to it. | Decide whether to match an approved delay or center the buoy. At this instant [the centering choice reverses](follow/) between the side and perspective views. |
| [A change of focus](https://dlcksghl159.github.io/realism-lab/wake/#en&test=marker&take=a&k=30&ink=1&view=2d&t=2.1061276238700866&path=0-0.2000000-1.2101000-0.2112000-0) | Keep the moving ring’s velocity or limit it along the new route. | Watch a [turn between samples](turns.md). Tap the fittings to try your own path. The active selection changes on the command. |

Drag to orbit in 3D. The 2D section works without WebGL. Use the frame link to share the settings or save a PNG for a review. The [standalone file](../../skills/realism-lab/scripts/wake.html) runs offline in nine languages. The film has English and Korean prints. [The player](film/) links the recorded comparison back to the experiment.

## How the test changed

1. **Hold the world still.** The water moved under a frozen buoy when we moved the eye. [Changing a distance filter](contact/) helped more here than quadrupling the grid density.
2. **Move one pixel.** An initial repair passed 1,024 additional poses. [Checking either side of a threshold](strip.md) caught a failure between 302 and 303 px. Each method kept its own interior checks and the same comparison points.
3. **Arrive another way.** [Moving the controls](framing.md) cleared the flag. A [hidden cloth rate](history.md) could still drive it out of the shot. Carry the full sequence of inputs into a reproduction.
4. **Spend the saved time.** [Rendering tests](render.md) ask which part of the image changes when the scene is cheaper to draw. Follow the [shadow](notch.md) through the flag’s fork. Check one tiny [patch of moving ink](film/) after encoding.
5. **Challenge the measurement.** [An independent calculation](numeric-checks.md) found that two ways of evaluating the same path could disagree about clipping. Keep a sensitive example, then test the underlying dependency. Use [the diagnostic panels](../panels/) to ask which checks separate plausible causes.

The scene is a constructed example. It places a rigid object on a sampled surface and a short strand on a moving pin. It has no hull dynamics, aerodynamic model or measured human judgments. The comparisons answer different questions and a winner can change with the shot.

## Reproduce

Run from the repository root. The first command checks the archived measurements, regenerates derived values in memory and verifies the two film prints. It uses Python 3.10+ with the standard library. It leaves the capture files alone.

```sh
python -B -S -X utf8 studies/wake/check.py
```

With the repository’s Node dependencies and Playwright browsers installed, serve `docs` on port 4178 or set `LAB_URL` to the root of your own copy. Run `npm run test:wake`. Set `LAB_ENGINE` to `firefox` or `webkit` for another engine. Use `npm run build:wake` after editing the source. For independent recording runs see the [3D measurements](render.md#replay), [film instructions](film/replay.md) and [section checks](strip.md#replay). Hardware timings, decoded seek positions and exact pixels can change on another machine.

[Game art and study licenses](../../ATTRIBUTION.md#wake) · [Water sampler](../../skills/realism-lab/scripts/swell.mjs) · [Strand solver](../../skills/realism-lab/scripts/strand.mjs) · [Focus response](../../skills/realism-lab/scripts/response.mjs)
