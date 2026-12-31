# Tideway

[Ride in a browser](https://dlcksghl159.github.io/realism-lab/veil/) · [Read the findings](../../studies/veil/) · [Inspect the clock](route.mjs)

After installing Realism Lab, open `scripts/veil.html` with a browser. The page uses system fonts and draws every frame locally. It includes nine languages, no remote dependencies and no telemetry. Opening a link to the study or sharing a URL takes you online. A shared link points to the public app.

## Try it

- **Ride** starts and pauses. Switch view and fog without losing position. The curved arrow resets position. Arrow buttons step by 1/60 s at the selected signed speed. At 4 m/s this is 6⅔ cm. Actual playback integrates elapsed time.
- **A and B** pause at 2.5 and 8.5 m looking down the track. Turn near detail off, then compare with the posts on and off. The [two illustrations](../../studies/veil/) share a clock. The side view uses [scrolling planes](shore/). The forward view [projects the rails and posts](harbor/) over a fixed painted shore. Switching views changes more than camera direction.
- **Stop by feel** starts at the origin and hides the meter. Choose 12, 20 or 28 m. Start and stop with the same button. Escape cancels. A stop is the last position drawn when the button activates, usually on release for touch, mouse and Space. Native Enter can activate on the downstroke. Do not pool hardware timings. The page keeps up to six stops in memory and never puts scores in the link.
- **Frame study** shows [the two rolls](../../studies/veil/bands.md#when-every-tenth-screenshot-agrees). Click a bar to see both frames at that step. These are fixed samples. Counts refer to the two drawing buffers before scaling.

With the page focused and the controls in view, Space toggles motion and the left and right arrow keys step through a free ride. Focused buttons and sliders keep their own actions. Motion needs an explicit start each time. Try stepping if a moving view is uncomfortable.

## Share a pose

Open Ride details to pause. Select the link or use Copy. These [free ride](https://dlcksghl159.github.io/realism-lab/veil/#ko/ride/front/depth/8500/4/01/20) and [frame](https://dlcksghl159.github.io/realism-lab/veil/#en/frames/5/screen) links point to a still.

| Fragment | Fields after the language |
| --- | --- |
| `#ko/ride/front/depth/8500/4/01/20` | Page, view, air, position in mm, signed m/s, near and post switches, goal in m |
| `#ja/guess/side/uniform/0/-3.5/10/12` | Same fields with a fresh start, near detail on, posts off, reverse |
| `#en/frames/5/world` | Page, frame 0 to 10, spacing in screen or world units |

Both renderers wrap at 96 m. Links store thousandths of a millimetre to match the drawing phase, including positions between slider steps. The slider selects whole millimetres on [0, 96000). The highest slider value is 95999. Overall visual contrast depends on the painting. The histogram match in the striped study applies only to its specified controls.

## Clock and limits

1. The first animation callback draws the start. Each subsequent callback uses the current signed speed for the interval ending there. If a speed setting changes partway through an interval, that entire interval uses the new value. The timing readout uses the latest 720 positive callback intervals from the last run.
2. The stop button never advances the model beyond the last drawn pose. The meter is rounded. “Within 1 cm” describes the numerical difference before formatting. One 60 Hz frame at 4 m/s already exceeds it. Callback times cannot establish display or input latency.
3. A gap over 250 ms, a backward clock or an attempt to stop before the first draw discards a trial. A hidden document, language switch, change of page, changed trial width, hidden controls after resize or travel 24 m past the goal can also end a trial without a score. Actual browser scrolling can crop the view. No sampling of a person's performance is built in.

## Rebuild

Run from the repository root with Node 22. Use the project's Playwright setup for browser tests.

```sh
node web/veil/build.mjs
node web/veil/build.mjs --check
node tests/veil-motion.mjs
node tests/veil.mjs --file
```

The build joins the drawing modules with the route, text and controls. It writes identical pages to [Pages](../../docs/veil/) and [the skill](../../skills/realism-lab/scripts/veil.html). To exercise a served page, set `LAB_URL` to your site root with a trailing slash, then run `node tests/veil.mjs`. Select Firefox or WebKit using `LAB_ENGINE`. Tests cover actual touch and key events, a controlled callback clock, all 22 frame comparisons and the nine languages. For the [metered journeys](../../studies/veil/trip/), follow the separate replay instructions there.
