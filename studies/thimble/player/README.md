# Thimble’s step

[**Try Thimble’s step**](https://dlcksghl159.github.io/realism-lab/step/) or [save the single HTML file](index.html) to open in a browser. The file works offline and starts paused. It uses the original reduced plates from [The step the dots missed](../windows/).

You can also start in [한국어](https://dlcksghl159.github.io/realism-lab/step/#ko), [日本語](https://dlcksghl159.github.io/realism-lab/step/#ja), [简体中文](https://dlcksghl159.github.io/realism-lab/step/#zh-Hans), [繁體中文](https://dlcksghl159.github.io/realism-lab/step/#zh-Hant), [Español](https://dlcksghl159.github.io/realism-lab/step/#es), [Português do Brasil](https://dlcksghl159.github.io/realism-lab/step/#pt-BR), [Deutsch](https://dlcksghl159.github.io/realism-lab/step/#de) or [Français](https://dlcksghl159.github.io/realism-lab/step/#fr). The language menu keeps your place.

## Watch the boots

1. **Choose Next drawing.** In the opening 24 px view the wide stride changes to a landing. Two mint dots stay in the same cells. Seven cells of the lower outline change. Try **Sole dots** and **Lower quarter** to isolate those two observations. The nose only appears in the complete drawings.
2. **Set the window to four ticks.** At start tick 10 you get 10, 10, 12, 12. Reverse the order. Then move the start to 12. All four pictures now come from the same pose. At that start, even the color image loses the distinction. Even holds shorten the longest pause and reduce these matches from ten to six across the 24 starts.
3. **Try Backpedal.** The nose points right, the pictures play backward and the mouse moves left. Change only the travel, then only the nose. The path uses the rounded positions from the [travel control](../windows/method.md#checks-added-around-the-plan). It does not correct foot sliding between poses.

The left view uses one CSS pixel per source cell on the 24 or 48 px square. Its illuminated mouse occupies only part of that square. The brass magnifier repeats those exact cells by an integer factor. Browser zoom and device pixel density can change physical size.

The dots on the strip are time slots. Color groups consecutive uses of a drawing. Start tick is zero-based and selects the forward window before reversal. The tick counter starts at one within the selected window. The hold counter covers only the part visible inside that window.

## Try a pair without the answer

Choose **Compare**. Both mice face the same way at fixed positions. Play once, or press the next-tick button to uncover the first picture. Decide which gait goes nose first, then choose **Reveal**. You can change magnification without getting a new pair.

The two clips contain the same pictures. One reverses the **whole** window, including repeats. A covered screen keeps the opening and closing poses from lingering in timed playback. Stepping or stopping intentionally leaves a picture available for inspection. A pair with identical pictures gets an explicit tie.

A shuffled deck crosses 24 starts, two facings and two assignments of the forward clip. Changing the size, cut, hold policy or window length starts a fresh deck. With wide drawings and original holds, 40 of the 96 four-tick pairs are exact ties. No choice, score or viewing history is saved or submitted. The answer is concealed in the interface. Anyone inspecting the page source can examine the calculation.

## What the numbers mean

- **Changed cells** compare the current pose with the next distinct drawing in this clip, wrapping inside the window. A one-pose window compares the pose with itself. Gold marks changed cells on both lower outlines, once per location in each panel.
- **Other render** compares the same pose at seeds 13 and 307. The opening pose changes at 91 color locations from rendering alone. Its lower outline and both sole cells agree.
- **Reverse matches** count exact pairings over all 24 starting ticks, with the mouse fixed in place. Each occurrence can pair only once. Traveling the mouse on the desk leaves this column unchanged. [The published method](../windows/method.md) gives the grid, filter, coverage threshold and source schedules.

The viewer requests 60 ticks per second at 1×. It starts at ¼×, or ⅛× with reduced motion. A slow browser can skip ticks. The playback report gives the number of slots with no drawing submission and the largest gap between animation callbacks. An interrupted run counts only through the last callback. Switching tabs stops playback. These diagnostics cannot establish which pictures reached a display. This is a viewing tool without an observer study.

## Rebuild and test

From the repository root run the read-only check with Python 3.10 or newer.

```sh
python -B -S studies/thimble/player/check.py
```

It independently unpacks 64 plates, checks the projected soles, reproduces 256 exact match totals and checks the balanced schedules against the study records. The RGB bytes already include slate. The separate coverage channel determines silhouette membership.

The editable HTML contains the interface, translations, illustration and playback source. To refresh just the embedded data in both copies from [plates.zip](../windows/plates.zip) and [poses.json](../studio/poses.json), run `python -B -S studies/thimble/player/build.py`. Empty slate runs use a one-byte length tag. All other source pixels are literal four-byte records. Only eight distinct poses enter the two cuts.

With the project’s Playwright Chromium, run `node studies/thimble/player/browser.cjs`. This exercises both magnifications, reflected pixel crops, the four-tick deck, a full reverse window, timing interruptions, keyboard controls and nine languages. The delay and hidden-page cases inject synthetic events. Set `LAB_URL` to the site root ending in a slash to check the delivered copy. Set `LAB_ENGINE` to `firefox` or `webkit` to change browsers. No browser test results are saved.

Original Thimble artwork, text and data by Realism Lab under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Code under MIT](../../../LICENSE).
