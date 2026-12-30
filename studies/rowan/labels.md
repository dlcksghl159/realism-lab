# Did both choices ship?

[The Traditional Chinese report](https://steamcommunity.com/app/1119730/discussions/0/3943524980065196861/) describes readable settings and squares for the two actions in a confirmation. F17 asks whether the player can tell the actions apart. This is a separate test inside Berry Hill. It uses our own labels, artwork and font build.

## Plan before building the font variants

Use the same pinned [Noto Sans CJK TC source](https://github.com/notofonts/noto-cjk/tree/f8d157532fbfaeda587e826d4cd5b21a49186f7c) in two subsets. Deliberately leave just the two action strings out of one input inventory. Keep the dialog title and its body in both. A direct character comparison predicts four omissions, 保, 留, 這 and 始. Do all the checks below see that difference?

- Inspect the character map and glyph identifiers in each built file. [OpenType](https://learn.microsoft.com/en-us/typography/opentype/spec/cmap) reserves glyph zero for missing mappings. Test each required character for a mapped glyph other than zero. These particular labels have simple character sequences. Validate shaping and fallback in the actual product too.
- Ask the browser to load each face and call [FontFaceSet.check](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/check) on both labels. It answers a question about pending loads. Compare what it says with the character maps.
- Give the browser an explicit complete fallback for the incomplete face. Compare the two labels drawn from each at equal size, then supply a diagnostic fallback with different glyph shapes. Never infer success from an unchanged screenshot alone.
- In the built game, switch to Traditional Chinese after choosing a bush. Inspect both actions on each visit. On one visit keep the row. On a second, replace it. Confirm which state changed, keyboard focus and the effect of pressing a number during the dialog. Compare with a title from the ordinary screen.

The test can establish local file coverage, raster differences and the two operations in this example. It cannot tell how often a particular player's system provides a suitable substitute or whether the original game had this cause.

## What the tests caught

The complete sans face maps 188 characters and the control maps 184. Its gaps are **保留這** in 保留這排 and **始** in 重新開始. All four characters in the title 莓果山丘 survive. The control never ships in the game. See [the three labels in all nine files](letters.tsv) and the [font license](../../docs/fonts/reed-license.txt).

We drew each string on a white canvas at 48 px using the complete face. For each other setting count pixels whose RGB value differs. Here are the results in the order **title / keep / start fresh**. The diagnostic face uses the matching region's serif design. The three browsers ran on one Windows host.

| Browser | Incomplete then complete sans | Incomplete then serif | Incomplete with only host fallback |
| --- | ---: | ---: | ---: |
| [Chromium](ink-chromium.tsv) | 0 / 0 / 0 | 0 / 2,534 / 847 | 0 / 2,871 / 998 |
| [Firefox](ink-firefox.tsv) | 0 / 0 / 0 | 0 / 2,045 / 654 | 0 / 2,441 / 800 |
| [WebKit](ink-webkit.tsv) | 0 / 0 / 0 | 0 / 2,045 / 654 | 0 / 2,441 / 800 |

The browsers returned true for every load check. Putting the serif behind the complete file changed no pixels. Repeating with each character separately isolated the four predicted omissions. The same-design fallback hid all four. A fallback from another typeface can be perfectly readable. A raster difference alone identifies neither the selected font nor a broken word. Check the actual file and the displayed words.

In the [game](https://dlcksghl159.github.io/realism-lab/rowan/#zh-Hant/fixed) choose 換一排. The [browser test](../../tests/rowan.mjs) starts in English, marks a bush and switches to Traditional Chinese. It checks the title, question, description, actions and their requested and loaded families. Pressing 2 in the dialog left the basket unchanged. Enter on 保留這排 and Escape on another visit both kept the original row. Tab then Enter on 重新開始 cleared it and showed a different row. Focus returned to 換一排 all three times. We also checked both choices with text at twice the default size in all nine languages. These checks exercise DOM labels, focus and state. They do not certify translation quality or native screen reader output.

## Run it

- Run `python -B tools/berry_type.py` with FontTools and Brotli installed to read the character maps. The [builder](../../tools/berry_type.py) accepts `--build --fetch` to regenerate all subsets from the pinned inputs. Font compression bytes may depend on the toolchain.
- Run `node studies/rowan/check-letters.mjs` with the repository's Playwright installation. Set `LAB_ENGINE` for another browser. The default run checks which single characters changed. Use `--exact` only when reproducing the archived platform and browser build. No network requests are needed for either check on the committed font files.
- Add translated error cases and confirmations to the inventory alongside the ordinary menu. Check complete short phrases at the release size, with the release shaping and fallback settings. A set of code points cannot stand in for ligatures, marks, bidirectional text, variation sequences or strings supplied at runtime.
