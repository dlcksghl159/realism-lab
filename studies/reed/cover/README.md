# When bigger text covers the subject

[Move the slider](https://dlcksghl159.github.io/realism-lab/cover/#en/200/eye) · [한국어로 비교](https://dlcksghl159.github.io/realism-lab/cover/#ko/200/eye) · [Results by language](checks.csv) · [Try your own game frames](https://dlcksghl159.github.io/realism-lab/hud/)

A player needs the eye to judge focus in [Reedlight](https://dlcksghl159.github.io/realism-lab/reed/). We put a three-button switch on our own [cover](https://dlcksghl159.github.io/realism-lab/) so people could study the materials and lens. At the default text size the eye stayed clear in every case we sampled. Larger letters pushed the switch over the very detail it was supposed to illustrate.

[![Two views of the same kingfisher. At 200% text size the first switch crosses the eye and the second sits below the image.](pair-en.png)](https://dlcksghl159.github.io/realism-lab/cover/#en/200/eye)

Start at [100%](https://dlcksghl159.github.io/realism-lab/cover/#en/100/eye), then double the text size. Try the crown and the tip of the bill. Switch to French and see how the labels wrap. The link records the edition, text size and selected detail. On a phone, tap A and B to alternate between the same two crops.

## What changed

Both layouts use the same three controls, labels, typefaces and [game render](../../../docs/media/reed/lens.webp). At a width of 320 CSS pixels, the revised layout gives the controls their own row once the page becomes too narrow relative to the text. The picture stays 320 by 308. At 200% text size in Chromium the distance from the eye marker to the switch changed from −22.1 to +190.2 CSS pixels in English and from −18.1 to +190.2 in [Korean](pair-ko.png). The extra row costs vertical space. A wide layout can still put the controls on the image.

We also bounded the height of the image on wide screens so that taller text could not zoom the subject out of the frame. This first revision cleared our original grid. A second set of sizes found seven cases where the headline approached the bill. We limited the width of the headline and kept the narrow crop consistent with the original camera.

| Layout | Chromium | Firefox | WebKit |
| --- | ---: | ---: | ---: |
| Initial layout | 1,012 | 1,038 | 946 |
| Separate controls and constrain crop | 7 | 7 | 7 |
| Also constrain headline and match crops | 0 | 0 | 0 |

Each cell counts layouts with at least one warning out of **4,509** for that engine and revision. The first grid paired 22 widths with 100%, 133% and 200% text. The second paired 87 other widths with 100%, 125%, 150%, 175% and 200%. Both covered nine languages. The same seven cases reappeared in all three engines, five English headings at 175% between 1,160 and 1,200 pixels wide, and both Chinese editions at 3,440 pixels and 150%. See the [full width lists](../../../tests/home-cover.mjs).

## How the measurements work

1. Mark disks on the 1,920 by 1,080 source. The eye is centered at (1500, 406) with radius 42. The crown is at (1396, 274) with radius 18. The bill tip is at (980, 460) with radius 10.
2. [Project those disks](crop.mjs) using the actual image box, `object-fit: cover` and the browser's percentage position. Wait for the decoded image and fonts. Read the box before the position after a resize. A stale position in WebKit briefly paired the new width with the previous crop.
3. On the full page, intersect the image with the showcase. Flag a disk extending outside that rectangle. Check each disk against the visible portions of the controls, the dot and the browser's client rectangles for the heading, introduction and small label. Flag a gap of **4 CSS pixels or less**. We picked this allowance for this image. A warning counts once per layout, even when two details are obscured.
4. In the interactive comparison, measure just the selected disk and the rectangle enclosing the three buttons, including its corners. Use the whole 320 by 844 viewport so the detached switch still counts. A positive number is clearance, zero is contact and a negative number is the shortest translation needed to separate the disk from that rectangle. The [same function](../../../skills/realism-lab/scripts/landmarks.mjs) powers HUD Check.

The study measures the geometry of a still frame. It cannot establish recognition, attention or comfort in motion. Text rectangles can include empty space between glyphs. Root font size varies in the test. Browser zoom, operating system scaling and actual mobile devices need separate checks. The widths deliberately probe layout changes, so these counts do not estimate the share of players affected.

## Reproduce

Use the repository's Node dependencies, Playwright browsers and local server. The [homepage instructions](../../../web/home/) show the setup. Run these commands with `LAB_ENGINE` set to `chromium`, `firefox` and `webkit` in turn.

```sh
node tests/home-cover.mjs --prior
node tests/home-cover.mjs --prior --extra
node tests/home-cover.mjs --first
node tests/home-cover.mjs --first --extra
node tests/home-cover.mjs
node tests/home-cover.mjs --extra
node tests/home-pair.mjs
```

The first flag stops the [stylesheet](../../../docs/front.css) before `Cover framing`. The second revision stops before `Headline measure`. These are controlled variants of the multilingual page, including the same labels throughout. Each full run writes its rows under `.local/reed/cover/`. Run `node studies/reed/cover/report.mjs` to summarize all 18 files. Add `--check` to compare with the recorded CSV. `near_or_touching` includes overlaps. `minimum_gap_px` records the closest overlay inside the picture. The switch below the picture is excluded from this field.

[The preview test](../../../tests/home-pair.mjs) compares the original page and both embedded layouts. [The capture script](pair.mjs) takes the side-by-side screenshots, then hides the controls and markers and samples each image at the same screen origin to avoid gradient dithering differences. It compares the two PNGs byte for byte before it will save a pair. Run `node studies/reed/cover/pair.mjs --write` in Chromium. The recorded run used Playwright 1.58.2 on Windows with Chromium 145.0.7632.6, Firefox 146.0.1 and WebKit 26.0.

For a moving subject, follow the [in-game viewfinder study](../field/). A label can miss a fixed point in one frame and hide a different pose on the next beat.
