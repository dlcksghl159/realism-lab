# What did the time bar cover?

[Move the bar in HUD Check](https://dlcksghl159.github.io/realism-lab/hud/) · [Play Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) · [Choose a language](../../../i18n/) · [Try this check in another game](../../../skills/realism-lab/references/hud.md#check-the-shot-under-the-controls) · [Counts by shot](checks.csv)

The brief asks you to catch the instant a kingfisher lands on a branch. Pause to line up the shot and the time bar covers its feet. We kept the pose, camera and scoring rules fixed and moved the controls.

| Before | After |
| :--- | :--- |
| ![The scrubber covers the toes where they meet the branch](landing-before.webp) | ![The scrubber moves to the right with a separate note on the left](landing-after.webp) |
| At 9.741 s the bar overlaps the contact marker by 11.41 px. | The gap is now 10.65 px. Korean, 667 × 375. |

**A menu can fit perfectly and still hide the action.** In the first Chromium run, just one of 972 combinations of size, language and fonts failed the ordinary layout checks. When we checked five poses with time running and paused, the interface touched a landmark in 1,194 of 9,720 cases. Pausing on the landing alone accounted for 468.

## Look where the player needs to look

| Before | After |
| :--- | :--- |
| ![The portrait instruction crosses the eye](portrait-before.webp) | ![The portrait instruction wraps in the space to the right of the eye](portrait-after.webp) |
| English, 448 × 448, 0.100 s. Can you tell if the eye is open? | The nearest line moved from 12.87 px inside the eye marker to 45.62 px clear. |
| ![The bottom of the near wing disappears under the time control](flight-before.webp) | ![The near wing extends between the hint and the time control](flight-after.webp) |
| Japanese, 568 × 320, 7.580 s. Follow the lower wing. | The signed gap to the time control went from −20.88 to +43.68 px. |

<details>
<summary>Turn the phone upright and check the bill · Português (Brasil)</summary>

| Before | After |
| :--- | :--- |
| ![The bill reaches the bottom of a two-line prompt](splash-before.webp) | ![A shorter heading and inline text leave room above the bill](splash-after.webp) |

381 × 615 at 7.927 s after **Find**. The bill marker went from −3.93 to +35.87 px relative to the text. The first version also gave **Retomar** too little room. The wider button keeps the word inside its target.

</details>

The four pairs are live game captures at a device scale factor of two. In each pair we checked that the WebGL canvas encoded to exactly the same PNG before and after replacing the stylesheet. Then we took the shot, checked the verdict and measured the projected marker against the two layouts. Gaps above come from Chromium, in CSS pixels. The illustrations here are WebP copies.

## How we counted

1. **Choose a real shot.** For the portrait, follow the visible eye and the bill. For the flight include both wings. For a landing follow the feet. Use the ID pass from the frame evaluated on shutter release. Test whether the animal itself is visible [separately](../shutter.md).
2. **Check the projection.** [Five recorded poses](points.json) give 15 centers and radii. Each center is an offset from the frame center in units of the shorter screen dimension. At 852 × 506, 390 × 844 and 640 × 640 we compared 45 landmarks per browser with successful photos. The greatest absolute error in either coordinate or radius was 0.307 CSS px. This scaling works for the selected lens and pose in this camera.
3. **Exercise the real layout.** Use the generated HTML, its CSS, nine catalogs and either the supplied web fonts or local fallbacks with the font requests blocked. The [fixture](../../../tests/reed-field-layout.mjs) sets the shot, task and controls directly. It reserves the last-photo thumbnail with a tall placeholder. It tests overflow, button size, button centers and collisions separately from the landmark check. The 29 UI states include the two time modes, success messages and error text. Only the two time modes enter the landmark counts.
4. **Use the lines that are actually present.** Take a box around each line of the title, instruction and task number and around each visible reserved control. Set each landmark radius to the larger of the projected value and 1.5 px. Count one case if any disk comes within 1 px of any box, even when several points or controls collide. A line box may include transparent space. This deliberately errs on the side of inspection.
5. **Change only the layout.** The baseline is the translated [camera interface](../../../web/reed/camera.css) with the final [placement rules](../../../web/reed/framing.css) omitted. Both sides use identical strings and game code. We tried 54 sizes, then added 133 more. The first correction still failed 40 of the additional Chromium cases at four sizes. We adjusted the available width relative to the tip of the bill and moved the heading inline on short portrait screens. Both sets now serve as regression tests.

| Browser | First 54 sizes, before → after | Additional 133, before → after |
| :--- | ---: | ---: |
| Chromium 145 | 1,194 → 0 | 2,808 → 0 |
| Firefox 146 | 1,204 → 0 | 2,854 → 0 |
| WebKit 26 | 1,190 → 0 | 2,774 → 0 |
| Cases per browser | 9,720 | 23,940 |

Each column uses sizes × 9 languages × 2 font conditions × 5 shots × 2 time modes. The checks cover the [first sizes](../../../tests/reed-viewports.mjs) and [additional sizes](extra.json) on Windows with Playwright 1.58.2. These are repeatable geometry checks. They give no estimate of how often players miss a shot. The matrix reuses projected points. It does not replay thousands of independent 3D sessions.

**What still needs a person.** A label can leave the eye visible and still run over the back of the head. Moving the timeline trades off room for scrubbing. Try a finger, the step buttons and fine keyboard control. Inspect high zoom, other camera angles, a moving subject, enlarged text, device insets and the player's chosen controls on the actual device. Check the meaning of the prompt and the time it takes to read. These editions have yet to receive independent native-speaker review.

## Keep the photo when the words change

[Open the Korean camera](https://dlcksghl159.github.io/realism-lab/reed/index.ko.html) · [View the English sheet](journal.en.webp)

[![A Korean journal sheet with a portrait, open wing, touchdown and splash](journal.ko.webp)](journal.ko.webp)

Open the globe or press **L** while shooting, in the guide or in the journal. The page URL changes in place. A bookmark selects an interface language. The photos stay in that browser's local storage when available. The game does not put your photos in the URL.

- **Keep the frame.** With a photo saved, freeze, enable the grid and slow motion, then switch languages ten times. Compare the camera pose, time, assignment, recorded result, browser history length and encoded canvas. Check the language on the controls, status, journal and link back to the film.
- **Start the message clock when the player can see it.** We held a real photo callback, opened the selector, completed the photo underneath and waited another 3.6 seconds of test time. The confirmation disappeared before the player returned in all three engines. [The fix](../../../web/reed/game.js) pauses the message clock through nested dialogs. A new receipt gets its own 2.35 seconds. An old one resumes with its remaining time.
- **Check the next press.** After changing language with a mouse, Space reopened the selector in Chromium and Firefox. The opener still had focus. A pointer now leaves the shutter shortcut available. Keyboard and nested menu navigation retain their return target. We also checked touch and a simulated standard controller.
- **Read old journals.** Stable outcome IDs separate the saved verdict from its translation. Two earlier failures shared a heading. The [legacy table](../../../web/reed/legacy.json) keeps both the old heading and the hint for all 22 outcomes. The test removes the new codes in an isolated browser, reopens the five records in another language and verifies the saved image hashes after switching.
- **Keep exports together.** Start an export in Korean. Hold the first image decode, switch to French and finish. The first sheet stays Korean. Check another export in the new language. Each of the nine journal PNGs measures 2370 × 2020. We check the drawn strings, image dimensions, label widths and local link. The example above uses a test journal filled in the same game.

## Run it again

From the repository root, install the locked development dependencies and the Playwright browsers. Run `python tools/serve.py` in one terminal. In another, run these checks. The first command exercises the shipped design. The next two replay the earlier layout against the same sets of sizes.

```sh
npm run test:camera
node tests/reed-field-layout.mjs --full --prior --counts
node tests/reed-field-layout.mjs --full --extra --prior --counts
```

Set `LAB_ENGINE` to `chromium`, `firefox` or `webkit`. Remove `--prior` to print the final counts. Set `LAB_DUMP` to a local JSON filename to see every flagged case. For just the live checks run `node tests/reed-languages.mjs positions pairs`. Set `LAB_PAIRS` to a local folder for PNGs. Use `node tests/reed-languages.mjs print` with `LAB_SHEETS` set to a folder for journal images. The capture run used `LAB_GPU=1` on Windows Chromium. Font fallback, renderer and text metrics can differ across machines.

## What informed this test

[Peacocke and colleagues](https://www.cas.mcmaster.ca/~carette/publications/HUDs.pdf) compared four information tasks in a first-person shooter. The useful display depended on the task. Our camera test starts with what the player needs to judge in one image. The [Game Accessibility Guidelines on moving controls](https://gameaccessibilityguidelines.com/allow-interfaces-to-be-rearranged/) and [changing their size](https://gameaccessibilityguidelines.com/allow-interfaces-to-be-resized/) suggest further tests with player settings. Reedlight uses responsive presets.

[Godot's pseudolocalization guide](https://docs.godotengine.org/en/4.8/tutorials/i18n/pseudolocalization.html) describes ways to expose layout and translation issues early. The final measurements here use the actual nine catalogs. [Xbox guidance on UI context](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/114) informed the separate checks for a control, its label and the feedback after an action.
