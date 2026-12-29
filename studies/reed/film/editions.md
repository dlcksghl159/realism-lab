# A button can fit and still break

[English](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [한국어](https://dlcksghl159.github.io/realism-lab/reed/film.ko.html) · [日本語](https://dlcksghl159.github.io/realism-lab/reed/film.ja.html) · [简体中文](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hans.html) · [繁體中文](https://dlcksghl159.github.io/realism-lab/reed/film.zh-Hant.html) · [Español](https://dlcksghl159.github.io/realism-lab/reed/film.es.html) · [Português (Brasil)](https://dlcksghl159.github.io/realism-lab/reed/film.pt-BR.html) · [Deutsch](https://dlcksghl159.github.io/realism-lab/reed/film.de.html) · [Français](https://dlcksghl159.github.io/realism-lab/reed/film.fr.html)

| ![German locale split into D and E, the n in Spielen isolated on a second line](header-before.png) | ![German locale and Spielen on one line with a compact bird mark](header-after.png) |
| --- | --- |
| Fixed viewport rule | Rule tied to available room and text size |

The same German page at 406 CSS pixels, 150% root font size, in Chromium. Before the edit, every control fit its box. The language code broke in half. The last letter of **Spielen** dropped to a line of its own.

[Download the film](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/reedlight.mp4) and [nine WebVTT files](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/reedlight-captions.zip) for offline use. Extract the ZIP into the same directory as the video. Select a subtitle file in your player if it doesn't find the language automatically.

## Read the glyphs inside the control

Our first test checked for overflowing elements. That caught a separate problem with the open language list. The left edge of the English list sat 64 pixels offscreen at 406 pixels with enlarged text. We attached the open list to the available header area at narrow widths.

The two images above come **after** that repair. With the list closed, compare two rules. The first switches to a compact mark at 405 pixels, independently of text size. The second uses the width of the header in root ems to give up optional decoration first and keep short controls together. This changes several related layout properties at once. Both use the same content, type, icon, rest of the page and viewport.

[Reflow test](reflow.mjs) · [Label measurement](../../../skills/realism-lab/scripts/reading.mjs) · [Apply to a game](../../../skills/realism-lab/references/locale.md#check-space-and-time-separately)

| Windows browser | Cases per layout | Overflow before | Split before | Split after |
| --- | ---: | ---: | ---: | ---: |
| Chromium 145.0.7632.6 | 270 | 0 | 13 | 0 |
| Firefox 146.0.1 | 270 | 0 | 13 | 0 |
| WebKit 26.0 | 270 | 0 | 16 | 0 |

The grid combines nine locales, 15 widths from 320 to 1,440 pixels, and 17 or 25.5 pixels of base type. Each case counts once if the language code or the play label spans more than one line. A short, fixed-height action is the intended use. Wrapping is often the right answer in a paragraph. These are repeated layout checks on one machine. Font fallback and browser text metrics can move the boundaries.

We collect [range rectangles](https://developer.mozilla.org/en-US/docs/Web/API/Range/getClientRects) after the fonts load. A styled word or mixed script can have two rectangles on a single line. The script groups fragments by the centers of their vertical extents. For a native game, sample actual shaped lines, including the fallback font, at the final UI scale.

## Do ten sounds fit in 24 seconds?

The bird's feet touch the branch at the end of the film. A tap and a rustle get 1.297 seconds on screen. The first Korean caption used 20 grapheme clusters including brackets and spaces. The updated version uses 11. At a trial budget of 10 clusters per second, the allowance left after reading changes from −703 ms to +197 ms. At 1.25× speed it falls to −62.4 ms. A pause and a permanently available scene description matter even after editing the line.

We first inspected the 90 draft captions, chose editorial budgets and shortened the 21 lines that exceeded them, keeping every time boundary fixed. The exercise is exploratory. We chose 10 clusters/s for Korean, 9 for Japanese and the two Chinese editions, and 17 for the five Latin-script editions. These choices are test inputs. Grapheme clusters carry different amounts of information. The counts cannot predict individual reading speed, translation quality or comprehension. We have no independent language review or reader trials for these editions.

| Version | Windows checked | Negative time remaining |
| --- | ---: | ---: |
| First draft, normal speed | 90 | 21 |
| Published text, normal speed | 90 | 0 |
| Published text, 1.25× | 90 | 42 |
| Published text, 1.5× | 90 | 73 |

[Changed lines in the draft](longer.json) · [All timings and margins](reading.csv) · [Recompute the table](reading.mjs)

A film has one sound track. In a game, an objective and a subtitle can arrive together. Try the [overlap example](../../../skills/realism-lab/references/locale.md#check-space-and-time-separately). It flags two competing messages that pass individually.

## Keep the moment during a language change

[Pause the film](https://dlcksghl159.github.io/realism-lab/reed/film.html) during the first splash, turn on captions, and use the globe. Keep the same water close-up, comparison frame, transcript state and actual playback position. The [browser test](../../../tests/reed-editions.mjs) distinguishes an instruction to seek to 10.500 seconds from the position reached by the decoder. In one WebKit run, the browser settled at 10.510 **before** the language changed. The test waits for the fourth cue, stores the observed time and checks exact equality, no new seek and no reload on each switch.

Replacing the caption track ten times in the same browser task once left the last Korean track disabled in Firefox even though the file loaded. Applying only the final track request in that task restored the cue. We check [track mode](https://developer.mozilla.org/en-US/docs/Web/API/TextTrack/mode) and the actual active cue. The menu also works without JavaScript through ordinary page links. That route loads a new page and cannot preserve playback.

The [W3C guidance on translations](https://www.w3.org/International/questions/qa-site-conneg) informs the language links. The [caption](https://www.w3.org/WAI/media/av/captions/) and [transcript](https://www.w3.org/WAI/media/av/transcripts/) guidance informed the separate sound cues and descriptive text. For a game with voices and positional cues, also review the [Xbox caption guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104).

## Reproduce

Use the [local setup](../../../CONTRIBUTING.md#local-checks). With the site running, run the following in another terminal. Set `LAB_ENGINE` to `firefox` or `webkit` to change browsers.

```sh
node tests/reading.mjs
node studies/reed/film/reading.mjs
node studies/reed/film/reflow.mjs
node tests/reed-editions.mjs
```

The reflow test writes both crops under `.local/reed/headers/`. To replace the published crops, run it with `--publish` in Chromium. A full caption check uses the [published WebVTT files](../../../docs/reed/) and the original text of just the changed lines. The [build](../../../web/reed/press.mjs) shares one video, generates one complete HTML document per locale and keeps the source strings in [catalogs](../../../web/reed/words/).
