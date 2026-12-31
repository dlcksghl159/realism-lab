# Would you move every tone mark up?

A [Thai game development note](https://planila.blogspot.com/2019/05/rmmv-rpg-maker-mv.html) describes fixing a collision with upper vowels by using a font with higher tone marks. The marks can float over other bases and even run into another line. A [type designer's example](https://www.dhammadha.com/blog/fontlab-anchor-mark/) shows a preview missing a substitution. Both concern particular fonts and tools. Can we make a check that still works when every glyph fits in the box?

We chose the sources and verified file access before examining any glyph positions. The published [Thai shaping description](https://learn.microsoft.com/en-us/typography/script-development/thai) gives a reason to expect contextual placement. We are measuring where that matters in a small set of fonts.

## Freeze a pair before counting

First look at **ท่า** and **ที่**. They share ท and U+0E48. Only the second puts a vowel **above** the base. Hold face, size, scale, language and baseline fixed. Also show ปี, ฟืน and กตัญญู from the practitioner’s note. These examples are for inspection, separate from the probes.

Take the regular or default instance of Noto Sans Thai, Noto Serif Thai, Mali, Kanit and Charm from [one revision](https://github.com/google/fonts/tree/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl). Use uharfbuzz 0.56.4 at each font's units per em with Thai script, Thai language, left to right and default features. Do not distribute font files.

Shape every combination of these elements in this order.

- A base from ก ป ท พ ฟ ฝ ญ จ ฐ บ ศ ณ.
- No vowel or one of U+0E34 through U+0E39. Four above and two below.
- One tone mark from U+0E48 through U+0E4B.

These are geometry probes. Some strings do not form words. Use the full run as the reference for **that font**. Keep unsupported probes, missing marks and unresolved correspondences separate. For a comparable tone require one glyph per input character in order with separate cluster indexes and measurable mark ink. Check the placement of the bottom of the tone's extent relative to the baseline. Report horizontal centers and changes of glyph identity separately.

## What a fixed height can do

For each font, base and tone, compare the seven contexts at 12, 16, 24 and 32 pixels per em. Round heights to nearest integer with ties toward positive infinity. Use 16 as the primary size. Give a fixed-height policy its best possible position separately for **every** font, base and tone. Its smallest possible worst error on a complete group is half the range of the rounded heights, rounded up. Report groups with zero, one and at least two pixels of unavoidable worst error. Repeat allowing two independent heights, one for upper vowels and one for the remaining cases. Count a group only when all seven positions resolve. This is a bound on reproducing target coordinates, independent of anti-aliasing.

Try an implementable guess as well. For each font and tone, use ก with no vowel and ก with U+0E35 to set the two heights. Test the other eleven bases and **all** their contexts, pairing errors with a policy that uses the higher-context example for everything. Count exact matches, improvements, losses and ties in absolute vertical error. Report missing coverage. Leave the control pair in the report even if neither method helps.

## Challenge the explanation

- Disable `mkmk` alone. Separately disable both `mark` and `mkmk`. Record how often glyph identity or placement changes within the run for each intervention. Features can depend on one another. These switches do not emulate a specific game.
- At the same baseline compare the word drawn all at once, incremental drawing by individual code point, and drawing intact clusters. A completed reveal can disagree with a skip even if all ink fits. Test a second row and a different size. Keep this display check distinct from design-unit positions.
- Ask a fluent reader to transcribe the labels at play size before applying advice to a game. We have no reader judgments. Do not infer an acceptable offset, a reading threshold or a best font from the measurements.
