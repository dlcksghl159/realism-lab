# The label changes when I skip

A player taps to finish a line of dialogue. The letters settle into new shapes. The line already fit its box. Did the reveal and the skip draw the same word?

[Compare your own label](../../skills/realism-lab/references/locale.md#the-label-changes-when-i-skip) · [Questions before measuring](before.md) · [Reproduce the checks](method.md)

![Whole words and finished reveals in five Thai fonts. Some tones collide and a lower vowel crosses the base when each code point is printed on its own.](reveal.png)

## Start with the part above the letter

Compare **ท่า** and **ที่** in the first row. They share a base and a tone mark. Only the second has an upper vowel. A [Thai game development note](https://planila.blogspot.com/2019/05/rmmv-rpg-maker-mv.html) describes an expedient way to get the marks apart. Use a font with higher tones. The tones then float above some other bases and can reach another line. A [designer demonstrating mark placement](https://www.dhammadha.com/blog/fontlab-anchor-mark/) points out a preview that missed a substitution. That suggested a second check. Was the renderer moving the same glyph at all?

For Noto Sans Thai, the lower edge of the tone in ท่ and ที่ rose from 635 to 846 units above the baseline. **Both reported a vertical offset of zero.** The shaper had selected glyph 42 in one and 44 in the other. The font uses 1,000 units per em. At 16 pixels per em the two target heights round to 10 and 14 pixels. Logging the offset alone would miss the difference.

Keep this as a paired test. A [small-screen type designer](https://www.f0nt.com/release/ta-gba-monothai-max-ta-gba-monothai-mini/) also describes a legibility cost to shortening certain letters to fit a grid. Hitting a coordinate cannot settle whether a word reads well.

## How close could a single height get?

We measured 12 bases × 4 tones × 7 vowel contexts × 5 fonts. Imagine you can choose the best integer height for **every combination of font, base and tone**. Only the vowel can vary within one group. For targets from 10 to 14 the best height is 12. At either end the error is two pixels. For any range, half the span rounded up gives the smallest possible worst error.

| Pixels per em | Groups with all 7 exact at one height | Groups missing by at least 2 px somewhere | Groups with all 7 exact at two heights |
| ---: | ---: | ---: | ---: |
| 12 | 0 / 240 | 144 / 240 | 100 / 240 |
| 16 | 0 / 240 | 240 / 240 | 60 / 240 |
| 24 | 0 / 240 | 240 / 240 | 96 / 240 |
| 32 | 0 / 240 | 240 / 240 | 96 / 240 |

The last column allows one height with an upper vowel and another for the rest. Its worst error was at most one pixel in every group. Rounding can hide differences at one size that reappear at another.

Now try two samples per tone and font. Take the heights above ก with and without U+0E35. Apply them to the other eleven bases. At 16 px, 1,320 of 1,540 targets matched exactly, up from 708 when using the upper-vowel height everywhere. All 660 cases without an upper vowel improved. The other 880 were unchanged by construction. **220 positions still missed.** Even a perfect height match can leave a different glyph or a horizontal error. Keep the font’s own shaping context.

[All positions](points.tsv) · [One versus two heights](bound.tsv) · [Using samples from one base](calibration.tsv) · [What happened with mark features off](context.tsv)

## A fix that passed the first five words

We compared a skip with the final ink left by separate draw calls, after loading the same font. Each browser drew five words in five faces at two sizes and two row positions. All ink stayed inside. At least one alpha value differed from the intact word in these counts.

| Finished reveal | Chrome | Firefox | WebKit |
| --- | ---: | ---: | ---: |
| Print each code point separately | 88 / 100 | 88 / 100 | 86 / 100 |
| Print each grapheme separately | 0 / 100 | 0 / 100 | 0 / 100 |
| Redraw the growing prefix each time | 0 / 100 | 0 / 100 | 0 / 100 |

The first method even passed some examples with ท่า while failing every one with ที่. These are paired pictures of the same content at two row positions. [Raw differences](display.tsv)

## Now change the words

![Two Thai and two Arabic labels. The right column prints graphemes separately, losing links in Arabic and changing spacing in Thai.](joins.png)

We added an **exploratory** set of 26 Thai and 10 Arabic strings after seeing the first result. We used five Thai faces and three Arabic ones. Keep every grapheme together. Does that preserve the word?

- In six of 130 Thai word and font combinations, glyph identities agreed but positions changed. Turning off kerning in both paths removed these six differences in the design coordinates. Each browser produced 11 unequal final pictures out of 260 across two sizes. For คะแนน in Noto Sans Thai, the sum of the individual advances changed by 0.096 px at 16 px per em, yet the ink matched. At 32 px it differed.
- All 30 Arabic combinations selected different glyphs in the isolated draws. Disabling kerning did not restore the joins. All 60 pictures per browser differed. **رجوع** in Noto Naskh Arabic had the same total width to 0.001 px on both paths at both sizes. Width alone would have passed it.

[Glyph comparisons](more.tsv) · [Canvas results](labels.tsv) · [How the words were picked](method.md#the-additional-words)

## What to do with a real line

For a stable text box, lay out the final line at the actual width. Use source-to-glyph mappings to choose groups that appear together. Check marks, joins, line breaks and direction at the last hidden step as well as at skip. For intentional typing, redrawing the whole growing prefix restores the full run at the end. It can still change the earlier letters or wrap the line as the next letter arrives. Test a pause in the middle. Keep a direct route to the complete line and give a fluent reader time to transcribe it on the smallest target display.

No person judged these samples. A single differing pixel can be hard to see. Matching pixels do not establish correct spelling, meaningful breaks, a comfortable reveal or readable type.
