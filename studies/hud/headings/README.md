# A title fits. Its last letter is alone.

Our [German field notes](https://dlcksghl159.github.io/realism-lab/library/de.html) passed every box collision test. A screenshot still showed the final **N** on a line of its own. Two changes helped. Use a shorter German title and mark a meaningful break inside the compound.

| Original title | Shorter | With a break opportunity |
| --- | --- | --- |
| ![Forschungsnotizen wraps twice, leaving the period alone.](chromium-long.png) | ![Feldnotizen wraps before its last two letters.](chromium-short.png) | ![Feld and notizen form separate lines with a hyphen at the end of the first.](chromium-break.png) |

These three Chromium captures use a 320 CSS pixel viewport with the root font at 200%. In this particular view the shorter word alone leaves *two* letters. It passes a one-letter test and still breaks the word awkwardly.

[Firefox](firefox-long.png) · [Short](firefox-short.png) · [With break](firefox-break.png) · [WebKit](webkit-long.png) · [Short](webkit-short.png) · [With break](webkit-break.png)

## Put this check in a game

Try a compound title in the narrowest inventory tile. Increase the type size, add the real key prompt, swap the font and then move through a menu transition. Count how many visible characters survive on the last line. Inspect the word boundary too. One line can be too long, but reducing the number of lines can also trade away a useful word.

[Unicode line breaking](https://www.unicode.org/reports/tr14/#SoftHyphen) and [CSS Text](https://www.w3.org/TR/css-text-3/#hyphens-property) describe discretionary breaks. The [builder](../../../web/build-library.mjs) inserts a soft hyphen after *Feld* in this heading only. It has no visible width when the word fits. We left the source string and the accessible name of the list intact. Verify copy, search, speech and the shipped font in your own engine. A soft hyphen can be ignored, rendered as a box or copied as an invisible character. Check with someone who reads the language before choosing a split.

## Count what actually broke

We compared three strings at 26 widths from 320 through 1,960 CSS pixels and two root font sizes in each of the three Playwright browsers on one Windows host. The shipped Barlow Condensed heading, background, adjacent copy and controls were held fixed. The width set includes breakpoints and cases found during design. It is a regression set, with many correlated layouts.

| Heading over 156 layouts | Any line break | Final line contains only the period or one letter plus the period | Horizontal spill |
| --- | ---: | ---: | ---: |
| Forschungsnotizen | 108 | 45 | 0 |
| Feldnotizen | 39 | 24 | 0 |
| Feld + soft hyphen + notizen | 39 | 0 | 0 |

The last two rows had exactly the same number of multiline layouts. The [browser test](../../../tests/library-editions.mjs) now checks the end of every translated heading as well as element widths and overlap. This is a targeted editorial check. We did not measure comprehension or identify a minimum number of letters for every script.

## Check the measuring tool

At 320 pixels and double type, the range over the first **n** after the soft hyphen gave Chromium two positive-width rectangles. The bounding rectangle extended across two lines. Its center assigned that letter to the first line, contradicting the picture. We read the final positive-width rectangle of each range for this fixture. [CSSOM View](https://drafts.csswg.org/cssom-view/#dom-range-getclientrects) defines the fragment and bounding APIs. The union and the fragment measurement disagreed on the patched version in 13 of 52 Chromium layouts, 13 of 52 WebKit layouts and no Firefox layouts. We checked the nine pictured examples visually. Other widths use geometry alone.

These exact labels use simple German letters and a full stop, without combining sequences. For general text, prefer the engine’s shaped line and cluster data. Graphemes, ligatures, bidirectional runs, discretionary glyphs and vertical text need additional tests. Screen pixels and user feedback can overrule a box-based proxy.

## Reproduce

Use `python -S studies/hud/headings/check.py` for the saved [Chromium](chromium.tsv), [Firefox](firefox.tsv) and [WebKit](webkit.tsv) observations. The table stores line boundaries as a vertical bar, omitting the soft hyphen itself. The font column is the root text size as a percent. The multi column counts ranges returning more than one positive-width rectangle.

For a new run, install the repository’s web dependencies and serve `docs` on port 4178. Run `node studies/hud/headings/measure.mjs` with `LAB_ENGINE` set to `chromium`, `firefox` or `webkit`. Set `LAB_URL` to use another root. Add `--write` for tables or `--stills` for the three pictures of the current browser. Recheck fonts, viewport and visible pixels before replacing a reference.

[Back to HUD Check](../) · [Localization guide](../../../skills/realism-lab/references/locale.md) · [Credits](../../../ATTRIBUTION.md)
