# The countdown that jumps forward

Give a colon some breathing room. In one version, type a space on either side. In another, put the same width of padding around it. The clocks fit the same box. **As the game goes from 60 seconds to 59, one clock goes from 1 second to 59 minutes.**

![Three frames at 61, 60 and 59 seconds. Spaces around the colon exchange the two Arabic-Indic fields, yielding 1 minute 1 second, 1 second and 59 minutes. CSS padding keeps the intended times.](timer.png)

*Chromium with an Arabic paragraph. The six clocks are complete captured images. The English captions decode digits according to their physical positions. These are instrument readings under a specified rule, without a reader study.*

## Give both fields a job

The instrument uses the left field for minutes and the right for seconds. Its game state counts through 61, 60, 59 and 58 seconds. The callback always receives the original integer. An isolated left-to-right pair wraps the two values in every variant.

The [follow-up plan](clock-plan.md) came after the [dock experiment](README.md) and before rendering any of these clocks. We tried three paragraphs, three digit sets and five constructions at all four times. [Start at 61 seconds](https://dlcksghl159.github.io/realism-lab/quay/clock.html#en/61/1/ar) or open [clock.html](clock.html) locally. Compare the second and third rows at 61 seconds **before** trying 60.

| Arabic-Indic digits, U+0660 family | Seconds field on left / 12 | Wrong value / 12 | Decoded seconds at 61 → 60 → 59 → 58 |
| --- | ---: | ---: | --- |
| Bare colon | 0 | 0 | 61 → 60 → 59 → 58 |
| Spaces around colon | 12 | 9 | 61 → 1 → 3,540 → 3,480 |
| Padding around colon | 0 | 0 | 61 → 60 → 59 → 58 |
| Spaces and two isolated fields | 0 | 0 | 61 → 60 → 59 → 58 |
| Bare hyphen | 12 | 9 | 61 → 1 → 3,540 → 3,480 |

These [results](countdown.tsv) repeated in each browser. We classified every face. In **both** other digit sets, European U+0030 and Extended Arabic-Indic U+06F0, the minutes stayed on the left for every treatment. The [W3C Arabic and Persian layout draft](https://www.w3.org/TR/alreq/) describes all three numeral families and their different directional properties. Choose numeral conventions for your audience with a reviewer.

## Why 61 seconds hides the error

Both fields contain the value 01. The space and padding versions agree at **every pixel** at that instant in all three paragraphs and browsers. Tracking the source of each field reveals that the minute field already occupies the seconds slot in the spaces version.

At 59 seconds in Chromium both versions span 93.98 CSS px. In the spaces version, the two minute digits have centers at 181.74 and 198.57 px from the card’s left edge. With padding, they move to 121.41 and 138.24 px. The colon center stays at 159.99. The [replay](check.py) verifies internal digit order and checks both sides of the separator and the physical midpoint. It sorts the observed characters by position and computes `60 × left + right`. The jump is `3,540 − 1 = 3,539` seconds. The stored time still goes down by one.

## What changed

The separator participates in the [Unicode Bidirectional Algorithm](https://www.unicode.org/reports/tr9/). U+0660 digits have class AN. Both other sets here have class EN.

1. Under [W4](https://www.unicode.org/reports/tr9/#W4), a colon directly between two AN digits joins them as AN. CSS padding leaves that character sequence intact. A space breaks the adjacency. An ASCII hyphen can join two EN digits but lacks that rule for AN.
2. With literal spaces, the punctuation and spaces between the AN fields resolve right-to-left under [W6](https://www.unicode.org/reports/tr9/#W6) and [N1](https://www.unicode.org/reports/tr9/#N1). Relative to a left-to-right base, the digit runs rise two levels and the gap rises one. [Reordering](https://www.unicode.org/reports/tr9/#L2) exchanges the runs and preserves the internal order of each number.
3. The EN digits in this particular wrapper follow a left-to-right start and become L under [W7](https://www.unicode.org/reports/tr9/#W7). The same gap now lies between two L runs. The surrounding paragraph cannot supply a preceding Arabic letter across the isolate.

In [dial.js](dial.js) the padding treatment measures an ordinary U+0020 space in the actual clock style and assigns that much `padding-inline` on each side of the inline colon. Its width matched the spaces treatment at 0.01 px reporting precision in every comparison. If text spaces must survive copying, keep them and isolate each field. Both repairs gave identical pixels to one another in all 36 comparisons per browser. Their strings differ.

A digital clock with freely localized prose has a different contract. Keep the integer duration and its units available for narration. Test the chosen format on actual devices with readers. Compare an unequal pair, a rollover and a symmetric frame in that order when debugging a display.

[Replay and limits](method.md) · [Raw clock design](clock-plan.md) · [Back to the docks](README.md)
