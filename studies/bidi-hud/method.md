# How to catch a call that changes destinations

## What a fit check can miss

Our [localization guide](../../skills/realism-lab/references/locale.md#challenge-the-layout) already flags punctuation drift, isolated fields and world directions. Our [line counter](../../skills/realism-lab/scripts/reading.mjs) intentionally groups separate runs on one line. [A previous test](../hud/headings/) caught the last letter of a title wrapping by itself. The [initial search](plan.md#why-choose-this-over-another-translation-pass) of this project’s exercises found a proposal to test button mirroring for `bidi`. None of these checks tells us whether two intact, one-line orders now designate the same gate on screen.

Three sources suggested a more pointed experiment.

- [Hesham’s Arabic guide to game text](https://arabichesham.com/guides/arabic-text-in-games) distinguishes broken joining and missing glyphs from numbers and English words drifting away from their neighbors. We held the parts constant and changed the speaker.
- [Dreamview’s Hebrew layout guide](https://www.dreamview.co.il/glossary/rtl-bidirectional-layout/) recommends examining a hyphenated product code in its surrounding card and retaining the original stored order. We saved the whole card, its logical contents and a text range over it.
- [Ubisoft Toronto’s account of Arabic UI work on XDefiant](https://toronto.ubisoft.com/how-xdefiant-flipped-the-script-to-give-arabic-players-a-tailored-experience/) describes prioritizing the options menu ahead of a progression bar and getting feedback from native speakers. That distinction between interface elements led us to give a physical sign and a queue different rules. Our synthetic failures make no claims about that game.

The [gate plan](plan.md) states the predictions and the conditions for recommending a fixed sign order. The [clock plan](clock-plan.md) is a separate follow-up. We met both sets of predictions in the tested builds. We added the comparison against the *opposite* sign’s pixels, the lookup calculation and the small explanatory model below after capture.

## Reproduce the result

From the repository root, Python 3.10 or newer can replay the saved observations without a browser, network or third-party packages. Both commands are read-only.

```sh
python -B -S studies/bidi-hud/check.py
python -B -S -O studies/bidi-hud/check.py --case 24
```

The second command prints one [pair](pairs.tsv) per browser. Each two-letter result gives the part on the physical left for the mark-left request, then for the number-left request. `MN` means both correct, `NM` means exchanged. `MM*` means the mark was left in both and the complete images were identical. `?` would indicate unresolved position. The asterisk always comes from the pixels.

For live tests, open the local [approach](index.html), [paired comparison](compare.html) or [clock](clock.html). They use scripts in this folder. The comparison runs the primary 54 cases on your system and reports just the center positions. Exact image comparisons use the controlled sheets.

For fresh measurements, use the [repository’s Playwright dependency](../../package.json) with its Chromium, Firefox and WebKit builds installed. We used Node 22.17.0 and Playwright 1.58.2. The [browser versions and checksums](builds.tsv) describe one Windows host. The browser locale was `en-US`. Only the tested rows change language and direction. The CSS requests Arial with a sans-serif fallback. Actual font selection per glyph is unknown. No fonts are distributed.

```sh
node studies/bidi-hud/capture.mjs --trial
node studies/bidi-hud/capture.mjs
node studies/bidi-hud/figures.mjs
```

The trial prints primary pair order, collision and clock order counts without writing. The next two commands compare measurements and images exactly with the reference. Other browser builds, fallback fonts or rasterizers can give different bytes. Set `QUAY_CHROMIUM`, `QUAY_FIREFOX` or `QUAY_WEBKIT` to point to compatible local executables if needed. The collector opens local files and blocks HTTP and HTTPS requests.

For a deliberate new reference, work in a separate checkout. Use `capture.mjs --write`, review the versions in [archive.py](archive.py), then run `figures.mjs --write` and `check.py --write`. Review mismatches against the plans and update the commentary separately. The write modes replace data. The Python command regenerates derived tables only.

## The public demo

[Signal Quay](https://dlcksghl159.github.io/realism-lab/quay/) uses the same [calls](calls.js), [clock faces](dial.js), [projected scene](scene.js) and [fixture styles](fixtures.css) as the measurements. Its nine interface languages change the surrounding controls and explanations. They leave the test characters, paragraph direction and target intact. On small screens a closer view crops the edges of the scene. Use the corner button for the whole view. The capture protocol uses the full 840 × 420 scene.

The [public comparison](https://dlcksghl159.github.io/realism-lab/quay/compare.html#en/18) reports two orders independently. The note beside a method checks the parts of the code against the plates. A warning under an individual card flags a displacement of the caller, code or clock along the paragraph direction. The page measures positions in the current browser. Exact image matches come from the controlled sheets.

The address stores the interface language and condition. For example, [step 2 in Korean on the map](https://dlcksghl159.github.io/realism-lab/quay/#ko/2/map/sign) opens the layout with separate sign parts. A shared link leaves the dock choice open. Moving from the docks to the comparison keeps the current paragraph, caller, mark and number and freezes the clock at `00:18`.

Each of the three [built HTML files](../../docs/quay/) runs from disk. To rebuild and test, use the repository’s web dependencies, then run these commands from the root.

```sh
node web/build-quay.mjs
node web/build-quay.mjs --check
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

With the server running, use `node tests/quay.mjs` in another terminal. Set `LAB_URL` to an alternative site root with a trailing slash. Set `LAB_ENGINE` to `firefox` or `webkit` to change browsers. The [test](../../tests/quay.mjs) checks language changes, the positions in all 54 primary pairs and all 36 clock settings. It probes both dock centers at each step in both views, with and without the phone crop.

It also compares complete default call and clock images from the public pages against the local study at matching integer origins in the same browser. For the projected scene it checks the SVG, plate text, style and fractional coordinates. A trial comparison of whole scenes sometimes differed at the edge of a letter on one distant sign in Firefox. We found no corresponding layout change. [Build sources](../../web/quay/)

## Inspect the captures

The [collector](capture.mjs) places two 320 × 48 cards on integer boundaries for each case, at one device pixel per CSS pixel. Font size is 20 px. [Clock faces](clock.md) are 320 × 64 at 32 px. Each has an opaque background. [The PNG reader](png.mjs) decodes Playwright’s lossless screenshots. We compare complete RGB arrays inside each browser. The [figure builder](figures.mjs) and Python independently compare the ten pictured cards with their archived tiles.

| File | Contents per browser |
| --- | --- |
| [cards.tsv.gz](cards.tsv.gz) | 900 calls. Cases 0–53 primary, 54–62 challenge, 63–74 route. Six methods and two destinations per case. |
| [approach.tsv.gz](approach.tsv.gz) | 144 live HUD records with two physical button probes each. |
| [clocks.tsv.gz](clocks.tsv.gz) | 180 faces. Digit set indices 0, 1, 2 correspond to U+0030, U+0660 and U+06F0. |
| [tiles.rgb.gz](tiles.rgb.gz), [faces.rgb.gz](faces.rgb.gz) | Unique images concatenated in browser order from `builds.tsv`. A zero-based `tile` index is local to its browser and file. Each tile contains 320 × height × 3 bytes in RGB row order. |

The ASCII tables store logical text and `Range.toString()` as hexadecimal UTF-8. Decode with `bytes.fromhex(value).decode()`. Positions are integer hundredths of a CSS pixel, relative to the row’s upper left. Bounds are left, top, right, bottom. `caller` is the sender’s left and right extent. The other text fields contain horizontal centers in **source order**. Clock `space` is the advance used for padding, and `span` is the outer pair width. Dock `geometry` records center X, center Y, width and height in stage coordinates. `parts` gives the three plate centers along X.

[The observer](observe.js) uses [text ranges](measure.js) on unmodified nodes after fonts load. [CSSOM View](https://www.w3.org/TR/cssom-view-1/#dom-range-getclientrects) specifies content order and typographic bounds. We use positions to infer screen order. Range rectangles describe layout. Pixel equality gets its own test.

- Count lines with the existing helper and allow 0.5 CSS px of bounds tolerance. A missing or fragmented character range cannot certify placement. The marks and digits here use simple BMP characters. For combining sequences, ligatures or multi-line text use shaped clusters and inspect the image.
- Require every mark center on one side of the hyphen center and every digit center on the other. Require ordered centers within the mark, number and clock. Test the sender’s extent against the ID centers and the ID centers against the clock centers in paragraph order. This checks group placement. It cannot certify Arabic joining, caller spelling, punctuation spacing or every ink edge.
- In [scores.tsv](scores.tsv), `matches_sign` and `matches_queue` score the two side rules. `complete_sign` also requires the intended outside order, text, internal order, fit and clear ranges. `pixels_own_sign` and `pixels_other_sign` compare against the two fixed-order cards at that same input. [Caller changes](callers.tsv) compare each method with plain calls at a fixed destination.

## How much information survived?

Group every card in one browser, method and test set by complete RGB image. If an image is associated with `m` requests for dock M and `n` for dock N, a table memorizing the more frequent answer gets `max(m, n)` correct. Summing these maxima gives `lookup_max` in [scores.tsv](scores.tsv). Each request counts once. This bound concerns a single image with no hints, history or knowledge of trial order.

The 108 plain requests gave 68 distinct images, four of which corresponded to both docks. The best lookup could recover 102 destinations. With whole-ID automatic direction a table could recover all 108, even though matching the plates would lead to only 36 correct answers. This separates information loss from a consistent change of convention. A learned lookup on these exact cards tells us nothing about new labels.

## Trace one collision

Consider [case 24](pairs.tsv). The paragraph is right-to-left. Between the Arabic sender and the ID are a space, middle dot and space. The clock is isolated. In Chromium, both plain versions put `R` at x = 160.95, the hyphen at 171.51 and the digits at 180.41 and 191.52 CSS px. The logical ID byte sequences are `52 2d 32 37` and `32 37 2d 52`. Both map to tile 46 in that browser.

The [Unicode Bidirectional Algorithm](https://www.unicode.org/reports/tr9/) explains how this can happen.

- In `R-27` the Latin R has strong type **L**. [W7](https://www.unicode.org/reports/tr9/#W7) resolves the digits to L. The neutral hyphen between them follows L. The whole ID displays left to right.
- In `27-R` the previous strong character is Arabic. [W2](https://www.unicode.org/reports/tr9/#W2) changes the digits’ class from EN to AN for layout. The hyphen becomes neutral under [W6](https://www.unicode.org/reports/tr9/#W6). Its sides disagree, so [N2](https://www.unicode.org/reports/tr9/#N2) gives it the paragraph direction. Under [I2](https://www.unicode.org/reports/tr9/#I2) the local levels are 2, 2, 1, 2. [L2](https://www.unicode.org/reports/tr9/#L2) reverses the digit run and then the enclosing right-to-left run. The digits end up in their original order to the right of the letter.

[Our restricted model](rules.py) uses Python’s Unicode classes and treats an isolated child as one neutral object in its parent. It agreed with the observed slot and group classifications on these fixtures. It omits many Unicode rules and all font shaping. Use the platform’s text system in a game. The [W3C inline bidi guide](https://www.w3.org/International/articles/inline-bidi-markup/) covers boundaries around supplied phrases.

## Separate a moving camera from a moving label

The 840 × 420 [scene](scene.js) has parallel signs at (X, Z) = (−1.2, 4) and (1.2, 10) metres. X points right and Z forward. Let `c` be the camera’s lateral position. The map uses `x = 420 + 55(X − c)` and `y = 420 − 24Z`. Its signs are fixed-size map symbols. The perspective view uses `x = 420 + 340(X − c)/Z` and `y = 99 + 340(3.6 − 1.45)/Z`. Equal perspective X occurs at `c = −2.8` m. Depth still separates the signs vertically.

For [each step](path.tsv) we tested the actual HUD on both views and all six methods, checked the button under each center, clicked through Playwright and read the game’s response. The maximum discrepancy across button centers, sizes and plate centers against independent projection was 0.244 CSS px. HUD classifications agreed with the fixed cards throughout. The largest difference in the recorded text positions and bounds was 0.01 px. We did not compare full moving frames pixel for pixel. These are stepped views of a projected scene, with no test of occlusion, free camera rotation, timing or controller aim.

## Limits on interpretation

[WCAG’s explanation of meaningful sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) concerns recoverable reading order. Matching DOM strings and ranges alone cannot verify speech, navigation or clipboard behavior. [Dror Dotan’s 2023 abstract](https://pubmed.ncbi.nlm.nih.gov/37864833/) describes different digit-position error patterns when briefly presented strings were read aloud in Hebrew and Arabic. That task differs from matching signs during play. We measured neither fluency nor player performance. The Arabic and Hebrew fragments are synthetic fixtures, without a native-language review.

[Back to the results](README.md) · [Clock readings](clock.md) · [Credits](../../ATTRIBUTION.md)
