# Did the posts stand out, or did the deck change?

At 4 m/s, depth fog gave **more change between frames** on a forward ride and **less** in a side view than a uniform veil. Now hide the posts at the same camera positions and measure how much the image changes in luminance. With near detail on, that comparison goes the other way in all four windows.

If a route depends on a marker, test it against what it covers. A moving foreground can dominate the frame average.

[Plan published before the run](https://github.com/dlcksghl159/realism-lab/blob/176fec91990a18f522daef0346477561f78b6d60/studies/veil/trip/before.md) · [64 recorded rows](ride.tsv) · [Stripe comparison](../bands.md)

![Depth fog minus uniform. Frame change and post luminance difference shift by +882 and −127 in forward A, +2,473 and −970 in forward B, −1,157 and +169 in side A, and −997 and +210 in side B. The forward B post difference in RGB rises by 1,543.](pair.svg)

## A six-metre control

The [forward deck](https://github.com/dlcksghl159/realism-lab/blob/176fec91990a18f522daef0346477561f78b6d60/web/veil/harbor/road.mjs#L808-L839) repeats after 6 m. The [posts](https://github.com/dlcksghl159/realism-lab/blob/176fec91990a18f522daef0346477561f78b6d60/web/veil/harbor/road.mjs#L842-L858) repeat after 8 m. Start A at 2.5 m and B at 8.5 m. Travel one metre each time. The nearest drawn posts approach from 9 to 8 m in A and from 3 to 2 m in B. With posts and near detail off, all 128 pairs of forward frames matched byte for byte.

Turn near detail back on. In A, depth fog increases frame change by **882** with posts and **898** without them. The posts slightly reduce that advantage. Switch near detail off with posts present and the sign reverses to **−23**. This switch quiets nearby deck paint and removes glints and reeds together.

In B the difference with posts stays positive (**+1,548** with near detail off). The closer pair covers more of the frame. The [side posts](https://github.com/dlcksghl159/realism-lab/blob/176fec91990a18f522daef0346477561f78b6d60/web/veil/shore/side.mjs#L1366-L1379) stay at 4 m in both windows. There the switch removes a foreground layer. Only forward A’s frame change reversed among the twelve comparisons above.

## The prediction we missed

We expected the close forward posts to make a bigger luminance difference under depth fog. **It fell by 970.** Yet the mean absolute RGB difference rose by 1,543. All values here are millionths of linear light, rounded independently.

We then separated the channels. In forward B with near detail on, the absolute differences changed by **+5,507 red, −1,487 green and +610 blue**. Weight those magnitudes for luminance and the change is still positive at +151.

Actual luminance combines signed changes at each pixel before taking the magnitude. Opposing channels can cancel. This lowers the weighted magnitude by 136 under the veil and by 1,258 in depth fog. That changes the sign. Neither statistic tells us which post a player can identify sooner.

## Try the same test

1. Use a 960 × 540 sRGB canvas without a HUD. Add 0, 24, 48 and 72 m to both starts. Take 16 positions per window at 1/15 m intervals, equivalent to 60 Hz. Cross both fog modes, both near settings and posts on and off. The uniform transmission of 0.542413 matches a statistic of the stripes. Overall contrast can differ in these paintings.
2. Decode sRGB bytes. Use linear luminance with weights 0.2126, 0.7152 and 0.0722, rounded to millionths. For frame change, average absolute differences across all pixels and 15 steps. For posts, compare on and off at all 16 positions, including shadows. Also average absolute linear RGB channel differences, each rounded to millionths.
3. Subtract uniform from depth and average offsets equally. Treat differences within two millionths as ties. Every offset agreed in sign with its average. The offsets are repeated views of two scenes.

### When motion cancels

In side A under the veil with near detail on, the signed post difference changed by **878** on average in absolute terms. Turning posts on increased frame change by only **609**. Where the post difference moves against the background change, subtract twice the smaller magnitude from their sum. The [recorder](ride.mjs) checks that identity at every step.

In [the table](ride.tsv), `on`, `off` and `residual` sum absolute changes with posts, without them and in their signed difference. `opposed` sums the smaller opposing magnitudes. `post` and `post_rgb` sum fixed-position differences in luminance and RGB. The last three columns split RGB.

### Replay

Run `python -X utf8 -B -S studies/veil/trip/check.py` from the repository root. The [offline check](check.py) uses Python 3.10 or later and checks renderer hashes. Add `--browser` for two fresh runs with Node, Playwright and installed Chrome. The second reverses travel, window order and post toggle order. Both matched the recording here. Canvas output can differ across systems. The scripts save no frames.
