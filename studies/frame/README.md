# Can a one-pixel outline survive resizing?

[Open Frame Check](https://dlcksghl159.github.io/realism-lab/frame/) · [Play the game](https://dlcksghl159.github.io/realism-lab/pixel/) · [Study plan](plan.md) · [All counts](results.json) · [Field guide](../../skills/realism-lab/references/direction.md#compare-screenshots-offline)

| Without ink | One pixel in the game | Two pixels |
| --- | --- | --- |
| ![A pale envelope against the evening sky](roof-0.png) | ![The same envelope with a dark edge](roof-1.png) | ![A wider frame around the same icon](roof-2.png) |

Look above the red mailbox. On the right edge of the envelope the cream paper meets a bright orange glow. [Try changing the outline](https://dlcksghl159.github.io/realism-lab/frame/). Leave the sample points where they are. For this pair a single pixel of ink changes the contrast ratio from **1.58 to 15.55**. Now choose **Half size**. The same one-pixel edge drops to **4.83**. In the grid menu choose **1, 0**. The two source points now share a single pixel.

The game draws the outline on the original grid and enlarges the result at integer scales. We kept the single pixel for that route. For a small preview that halves the art, redraw the envelope at the target size or composite it after resizing. Widening the outline by another pixel covers 38 more pixels around an envelope just 54 pixels in area. Even then the half-size test often lost contrast.

## What happens on the way to all three mailboxes?

Using the same [automatic route](../../web/pixel/route.mjs) we took 411 frames across three viewport widths. We counted how often the adjacent samples on opposite sides of an envelope edge had a contrast ratio below 3. Each frame contributes 30 edge segments. Each half-size frame is tested under four alignments.

| Border | Original · 12,330 checks | Half size · 49,320 checks |
| --- | ---: | ---: |
| None | 11,465 (92.98%) | 48,349 (98.03%) |
| One pixel | 0 | 33,011 (66.93%) |
| Two pixels | 0 | 22,870 (46.37%) |

We counted all 30 segments even when two landed in the same reduced block. These are repeated measurements of a small, deliberately tricky design. They do not estimate how many people would see or miss the letter. A high ratio with a dark frame also says little about whether the **outside** of that frame separates from the background.

The study and the inspector ask slightly different questions.

- [The study](edges.mjs) compares the block containing the inner pixel with the next block outward, averaging linear light before the comparison. It asks whether a step in that direction meets a different value. All four grids count equally. See the [capture script](capture.mjs) for the check against the unchanged game and the exact extent of each variation.
- [The inspector](../../web/frame/pair.mjs) follows **two fixed points** and samples the encoded 8-bit result after the selected operations. Both points can land in the same block. The preview fills the available space. Actual display resampling, pixel density, temporal filtering and motion can all change the final appearance.

Use the [W3C relative luminance and contrast definition](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for the calculation. We chose 3 as a diagnostic threshold. [Non-text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [Xbox game contrast guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) discuss different kinds of elements and backgrounds. An edge count cannot establish conformance.

## Use a frame of your own

Open the installed `scripts/frame.html` in a modern browser, even offline. Select or drop one or two still images together. The tool can also read an image you paste. Sample with the pointer, adjust X and Y or use the arrow keys on the magnifier. Two images share normalized positions. Compare the same output size when possible. The **JSON** button exports readings for the selected frame, excluding image data and names.

The single page embeds its example and uses system fonts. An inline content policy disables connections. No uploads, analytics or browser storage are needed. Your images stay in the browser. Only visit the outbound reference links when you want to leave the tool. See [source](../../web/frame/), [the offline build](../../web/build-frame.mjs) and [browser checks](../../tests/frame.mjs).

## Reproduce

Use the repository's locked npm dependencies with Playwright Chromium. Run these from the root.

```sh
node studies/frame/capture.mjs --check --measure-only
node web/build-frame.mjs --check
node tests/frame-samples.mjs
```

The recorded capture used Chromium 145.0.7632.6. Browser changes can affect Canvas gradients and counts near a threshold. Omit `--measure-only` to write the study PNGs. Pass `--record` to replace the recorded counts and rerun the build without `--check` to update the two HTML copies. With the site served locally, run `node tests/frame.mjs` to compare each reconstructed illustration against the game capture, exercise the local file and site, and inspect network requests.
