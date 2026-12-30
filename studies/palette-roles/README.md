# Which lamp leads?

**Make the next edit after the handoff.** The tram has two amber lamps. Change just the leading lamp to mint. Mark every pixel that changed, then reverse the route and repeat. On the westbound tram the left lamp should change. Three white glints in each lens should stay put.

[**Play Snowline**](https://dlcksghl159.github.io/realism-lab/snowline/) · [Offline file](index.html) · [Westbound PNG](png/west.png) · [Eastbound PNG](png/east.png) · [Edit results](results.tsv)

Open the saved HTML file in a browser. Choose a language at the top to keep the current route, edit, comparison and open notes. To start in a specific language, add its fragment to the file address.

[English](index.html#en) · [한국어](index.html#ko) · [日本語](index.html#ja) · [简体中文](index.html#zh-Hans) · [繁體中文](index.html#zh-Hant) · [Español](index.html#es) · [Português (Brasil)](index.html#pt-BR) · [Deutsch](index.html#de) · [Français](index.html#fr)

1. Choose **Shared frame**, **West** and **Both amber**. The original and delivered pictures match. So do the counts for every palette slot.
2. Try **Both mint**. Still a match. Now choose **Lead mint** and turn on **Trace edited pixels**. The delivered tram changes 54 pixels on the wrong side.
3. Choose **Shared with new controls**. It uses exactly the same single picture. Try each lamp separately in both directions. A change to the westbound controls recovers the intended edits.

![Both westbound trams start with two amber lamps. After changing the leading lamp, the original lights up on the left. A reused eastbound frame lights up on the right.](ticket.png)

## Who wants the duplicates?

A [Japanese pixel artist](https://xfolio.jp/portfolio/mawaro/fan_community/95441) describes moving a copy of a design down one row of 16 colors, returning the background to its transparent slot and handling colors shared across costume parts. The artist used different tools for many variations and for individual illustrations. [BadBumble](https://community.aseprite.org/t/how-to-stop-asperity-from-remapping-pixels/5470) wanted tiles to keep their separate palette assignments across copies. [Eniko](https://community.aseprite.org/t/exporting-gif-spritesheet-changes-color-indices-if-duplicate-colors-are-present-in-palette/7434/1) reported equal colors changing indices in a GIF export and reported a different outcome in PNG. These are individual accounts from 2020 and 2024.

[Another artist](https://community.aseprite.org/t/how-to-remove-duplicate-colors/19609) explicitly wanted to remove redundant colors when building a reusable preset. That changes what to keep. Our tram has 15 opaque entries and **14 distinct visible colors**. The [preset](png/preset.png) contains exactly one pixel of each visible color in palette order. Merging the two ambers is useful for that job. Giving both working lamps a single control would make independent edits impossible.

Ask what the recipient needs to do next. An artist delivering a finished still can promise the current appearance. A creator delivering editable liveries can name the regions that should change together and the neighboring regions that should remain independent.

## What the file carries

The [PNG specification, 11.2.2 and 11.3.1.1](https://www.w3.org/TR/png-3/) permits equal palette entries. In an indexed image, pixel values select palette slots. The transparency table can set different alpha values for those slots. Its missing trailing entries are fully opaque. [Edge3's guide to palette cleanup](https://edge3.takabosoft.com/manual/color-palette/organize-duplicate-unused-colors/) documents an appearance-preserving remap in the usual case and a risk when merging with a transparent color.

Each [tram master](png/) is a 113 × 77 indexed sprite. Both use slot 14 for the lead lamp and 15 for the tail. These have identical RGBA. Their pixel assignments exchange sides when travel reverses. Slots 0 and 1 share RGB but differ in alpha. The first is the transparent cutout. The second inks the opaque outline.

The [control map](wiring.json) records which file and which slots respond to each role. Lead and tail are our game's choices. PNG supplies the color table and pixel indices. The two roles travel separately in this example.

## One edit at a time

Start each test from the decoded destination PNG. Replace the selected slot's color with a mint absent from the original. Compare the changed pixel locations to the intended lens. Count intended pixels that stayed put as **missed** and unintended changes as **extra**. Repeat from the unedited image for the other lamp.

Each row has four single edits, one per lamp in each direction. **Base** counts unequal RGBA pixels before editing for one direction. Both directions give the same base count. **Slots** asks if every index has the same number of pixels as the original. **Masks** counts exact matches of changed locations. **Colors** counts matches of the full edited RGBA histogram, which ignores location. Missed and extra total all four edits.

| Handoff | Base | Slots | Masks / 4 | Missed | Extra | Colors / 4 |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Original slots | 0 | Yes | 4 | 0 | 0 | 4 |
| Crossed lamps | 0 | Yes | 0 | 216 | 216 | 4 |
| Renumbered bank | 0 | No | 4 | 0 | 0 | 4 |
| Merged amber | 0 | No | 0 | 0 | 216 | 0 |
| Shared frame | 0 | Yes | 2 | 108 | 108 | 4 |
| Shared with new controls | 0 | Yes | 4 | 0 | 0 | 4 |
| Shifted cutout | 2195 | No | 4 | 0 | 0 | 0 |
| Half a lens | 0 | Yes | 0 | 108 | 108 | 4 |

- **Crossed lamps** exchanges the two slot assignments. **Half a lens** exchanges just the first 27 colored pixels of each lens in row order. Both pass every color count. The second splits each physical lamp across two controls.
- **Renumbered bank** moves the opaque entries up by 16, sends the controls to 30 and 31 and keeps the cutout at 0. **Shifted cutout** moves the clear pixels too. Slot 16 is an opaque undercoat. All four lamp masks still pass over a broken background. Keep the unedited image comparison.
- **Shared frame** reuses the eastbound image after comparing only current colors. Going east works. Going west fails. **Shared with new controls** points the westbound lead to 15 and tail to 14. Holding two images is optional here.
- **Merged amber** changes both lamps on every single edit. The two additional joint edits per row in the [trace](results.tsv) show why testing only a whole colorway can miss the failure.

### Can finer counts fix it?

Trade the first k pixels on each lamp, for k from 0 to 54. Encode and decode each trade. In both directions, test each lamp alone. All **220** tests preserve the initial indexed counts and the edited color counts. Only the **4** unaltered cases preserve the intended mask. Each trade of k pixels loses k and changes k elsewhere. These controlled perturbations cannot estimate error rates in production.

The fixture uses a second way to identify the intended pixels. In sprite coordinates from the upper left, take the points within squared distance 17 of (12, 52) or (100, 52). Remove the three glints at relative offsets (−2, −1), (−1, −1) and (−1, −2). Each lens has 54 editable pixels. The [illustration](art.py) draws horizontal spans. The [check](check.py) reconstructs the regions from these circle and glint rules.

### What if two trams are on screen?

Use **Shared with new controls** for a westbound tram and an eastbound tram. Tell only the westbound tram to change its lead lamp. Both can draw from the same stored frame. If both use the changed palette, slot 15 also repaints the eastbound **tail**. Repeat for both roles on both vehicles. The selected tram passes all four times either way. The unselected tram gains 54 unintended pixels each time with one shared change and zero with separate palettes.

## Reproduce offline

From the repository root, use Python 3.9 or later. The standard library is sufficient.

~~~sh
python -B -S studies/palette-roles/check.py
~~~

The check reads the eleven [indexed PNG files](png/), compares their palette, alpha and index planes to the original drawing and transfers, and exercises the writer and reader in memory. It checks the control map, counts, 48 trace rows, article table, browser data and rendered ticket. It writes no files. The [PNG code](indexed.py) is for these small trusted fixtures. It supports noninterlaced 4-bit and 8-bit indexed PNGs with the study's chunk layout. It does not convert color profiles.

[build.py](build.py) with **--write** regenerates the PNGs, map, trace, ticket and embedded viewer data in both copies. The viewer can open directly from disk. It uses the decoded slots and colors from the handoff files. With the repository's existing Playwright and Chromium installation the optional browser check runs separately.

~~~sh
node studies/palette-roles/browser.cjs
~~~

The browser check compares the pictures with Chromium's own PNG decoding and an independent lamp mask at 320, 390, 768 and 1200 CSS pixels. It exercises 128 states per width, keyboard navigation, touch emulation and accessible names.

It also opens the file in all nine languages, checks the home and study addresses without visiting them, and switches languages with both notes open and a lamp edit in progress. It checks all 128 states per language against the expected images, descriptions and results. The 288 layout checks cover each handoff at three widths and repeat 320 CSS pixels with twice the root text size. These tests cannot judge translation quality or replace testing with a physical device, screen reader or player.

The [eight transfers](handoff.py) are constructed examples. No third-party editor was tested. The main comparison assumes per-route controls and a fresh palette for each edit. If a later pipeline flattens every role into RGB, retain a separate role mask when independent repainting is still required.

Original code by Realism Lab contributors under [MIT](../../LICENSE). Original artwork, writing and results under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked accounts and manuals remain with their authors. All illustrations were drawn here in code.
