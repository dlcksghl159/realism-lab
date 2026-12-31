# Night Shift

[Open the portrait](https://dlcksghl159.github.io/realism-lab/blink/) · [Get one HTML file](../../skills/realism-lab/scripts/blink.html) · [Read the comparison](../../studies/blink/)

The courier turns, blinks and lifts a gloved hand. Follow the pupil behind the lock. Two questions matter. **Can a hidden pupil still move the picture?** And **does the edge keep its color?**

| Start here | Change one thing | Watch |
| --- | --- | --- |
| [01 · A stripe of skin color](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/2/G1/R/96/35/43/0/0) | Switch Group 1× to Duplicate 2×. | The gap at (35, 43) falls from 81 to 0. |
| [02 · A stubborn edge](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/9/D1/R/96/22/42/0/0) | Change Duplicate from 1× to 2×. | The gap at (22, 42) falls from 46 to 24. Try Group 1× here too. |
| [03 · A tell under the lid](https://dlcksghl159.github.io/realism-lab/blink/#en/paint/-1/5/alarm/R/96/-/-/0/0) | Change the pupil. Switch to Duplicate and repeat. | In the faulty picture, 18 pixels change. With the lid sealed, zero change. The edge can still miss the reference. |

![Two portraits, three moments and two rows of pixel comparisons](../../studies/blink/lantern.png)

## Inspect the drawing

- Tap or click the portrait. Focus it with Tab and use the arrow keys to move by one source pixel. **Follow eye** releases the pin. **Largest gap** finds the first maximum in reading order on this pose.
- Both lenses sample the same coordinates and pose. They compare the selected method against the study’s reference. The number is the largest absolute difference among the three 8-bit sRGB channels at the mark. The count compares opposite gazes under the selected method across the whole portrait. Both use the original pixels, before display scaling.
- **Show reference** swaps the main image. **Actual size** uses one CSS pixel per source pixel when it fits. This can differ from the physical pixels on a device. A small screen can use the selectors next to the lenses.
- Use the slider or step buttons to inspect one pose. Press Space or Enter on the focused portrait for a single pass at 12 poses a second. Escape stops. The 288 px player shows a labelled 96 px preview while it draws the first pose, then prepares any missing poses before playback. Pause or change the setup to cancel.
- Copy a link to the paused view. The filename and your local path stay private. If the browser declines clipboard access, copy the selected address. Open a downloaded file directly to work offline. The language, frame, size, method, direction, pupil, point and view switches travel in the URL fragment.

**3D curves** uses curved surfaces for the face, eye and hair. It shares a painted setting and clothing with the 2D artwork. Both use the same software renderer as the [pose study](../../studies/blink/). A good score here does not predict how a player will read an expression. Check both turn directions at your game’s display size.

## Verify

From the repository root with Node, esbuild and Playwright installed, run

```sh
npm run build:blink
npm run test:blink
npm run check:blink-art
```

The first command generates identical single files for Pages and the installed skill. The player loads no assets over the network. The second checks the build, [pixel math and links](../../tests/blink-lens.mjs), then [input, timing, layouts and cancellation](../../tests/blink.mjs). Set `LAB_ENGINE` to `firefox` or `webkit` for additional runs. The third regenerates the [portrait tables](portrait/) in memory and compares the 1,456 images per engine against fresh calculations. Only the explicit record option in the renderer notes updates the packed artwork.

For a hosted copy, set `LAB_URL` to the site root including the trailing slash, then run `node tests/blink.mjs`. Without it, the network test uses the local docs server on port 4196.
