# Does adding a space change the clock?

This follow-up was specified after seeing the gate results, before rendering these clocks. The whole-ID automatic method avoided pixel collisions while getting the positions of all right-to-left marks wrong. Does a known left-to-right pair work when neither component has a strong letter?

## A fixed display

The game’s instrument has minutes on the physical left and seconds on the right. Test changes from 61 to 60 to 59 to 58 seconds. Use the same values in U+0030…39, U+0660…69 and U+06F0…F9 digits. These sets have bidi classes EN, AN and EN respectively. Keep all clocks inside `bdi dir=ltr`. Repeat in the same three paragraph settings as the [gate test](plan.md). Keep the five treatments separate.

| Treatment | Exact construction | Prediction |
| --- | --- | --- |
| Tight | Two digit pairs around a bare colon | Both fields in the intended positions |
| Spaces | An ordinary U+0020 space on each side of the colon | The U+0660 digits exchange fields |
| Padding | Bare colon with inline padding equal to the measured width of one space on each side | Same order as tight and the width of spaces within 0.5 CSS px |
| Isolates | Literal spaces and each digit pair in its own `bdi dir=auto` | Both fields in the intended positions |
| Hyphen | Bare ASCII hyphen replaces the tight colon | The U+0660 digits exchange fields |

The [separator rule W4](https://www.unicode.org/reports/tr9/#W4) groups a colon directly between two numbers of the same bidi type. It treats the ASCII hyphen differently. In the left-to-right container [W7](https://www.unicode.org/reports/tr9/#W7) can change EN to L, while AN still influences nearby neutral characters as R under [N1](https://www.unicode.org/reports/tr9/#N1). These predictions are ours. Keep every mismatch.

Set each face to 320 × 64 CSS pixels, 32 px Arial with sans-serif fallback. Record the actual logical strings, including the spaces, and compare them against the specified treatment. Hold the semantic fields and callback time fixed. Verify single-line fit, digit order and horizontal centers. Both digits of one field must be to the left of the physical midpoint and separator, both digits of the other to the right of both. Otherwise record an unresolved clock. Reconstruct a time by multiplying the number on the left by 60 and adding the one on the right. Keep position errors even when both numbers are equal. A backwards assignment at the minute boundary could turn a one-second decrement into an apparent increase from 1 to 3,540 seconds.

Repeat in Chromium, Firefox and WebKit on this host. Retain the actual pixels. Check whether padding and spaces match in width before treating them as equal-width alternatives. These are typographic probes under a specified instrument layout. They cannot tell us how a person will interpret any clock.
