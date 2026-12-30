# A one-byte lighting experiment

[Results in context](README.md) · [Exact drawings and decoder](atlas.py) · [Reproduction checks](check.py)

## What one threshold can do

Let `u` increase from 0 to 1 as a light turns through 90°. Each texel stores one value `T`. A hard comparison `dark = (u >= T)` produces a string of zeros followed by ones. Any monotonically increasing remapping of the input preserves this ordering. A monotone soft ramp can soften this change. Crossing a fixed decision level on that ramp still gives at most one change. Other layers, moving UVs, a reversal of the input and multiple comparisons can all change the conclusion.

For a binary history of length `n`, start with a cut before the first sample. This labels everything dark, so the number of errors equals the count of lit samples. Move the cut right one position. The newly clear sample fixes an error if the reference was clear and adds one if it was dark. Take the minimum across all `n + 1` positions. Sum this bound independently over texels. The [floor column](results.md) uses all test answers, deliberately giving one threshold the best possible chance. It is separate from fitting. For `0101`, cuts after 1 and 3 samples each make one error. There is no perfect cut.

## Draw a light sweep

Use texel centres `x = column + 0.5`, `y = row + 0.5 − 16` on a 48 × 32 patch with zero-based indexing. The right edge falls into shadow first. A separate ellipse moves from left to right. Both begin outside the patch at the front-light end of the sweep.

```text
broad(u)      = 67u >= 60 − x + y²/64
mark(u, r, d) = ((x + 5 − 58u + d) / r)² + (y / 6)² <= 1
pass          = mark(u, 4, 0)
combined      = broad OR pass
thin          = broad OR mark(u, 1, 0)
double        = combined OR mark(u, 4, 15)
```

A feature sample is inside a mark and outside the broad shadow. For the isolated pass the whole mark counts. The radius, delay and trajectory are constructed stress cases. They imply no distribution of artist choices or physical nose shapes.

For each drawing and method, fit once per texel to `K` equally spaced directions `i/(K−1)` including both endpoints. Use `K = 256` for a dense control and `K = 12` for an exact alignment with Eleven. We added `K = 16` after the first pass to challenge that alignment. We also added the larger three-byte control after the dense fits lost the thin mark. The separate test angles are `(2j+1)/1020` for `j = 0…509`. Every comparison uses the same test directions. No test angle is a key. All computations use integer multiples of `1/11220`. The [checks](check.py) re-evaluate selected points using exact rational arithmetic.

## Four encodings

Each fit minimises wrong key samples across the available labels. The fit sees only the combined binary history for that drawing. It has no information about which part was a separate mark. A tie favours fewer switches, then earlier switch positions in lexicographic order. Where several scalar codes give the same sparse key classification, choose the code nearest the midpoint between the bracketing keys. The [code](atlas.py) enumerates every distinct key classification and uses bitwise disagreement counts.

| Encoding | Stored byte | Decode |
| --- | --- | --- |
| Threshold | Codes 0–254 and a never code 255 | Shadow if `u >= (code + 0.5)/255`. |
| Eight | Eight independent states, with a known clear front | Read bit `k−1` at `k = floor(8u + 0.5)`. At 0 return clear. |
| Eleven | Index of a history with at most three switches at 11 possible positions | Fetch one shared 16-bit row. Read bit `floor(11u + 0.5)`. |
| Split | Codes 0–127 for a single change or none, 128–247 for two or three changes | Use `(code + 0.5)/127` for the lower codes. For the rest fetch shared row `code−128` and read bit `floor(9u + 0.5)`. |

Build a row with bit 0 clear. At each successive bit flip the state if its index is in a selected set of switch positions. Eleven stores every set of zero to three positions. The count is `1 + 11 + 55 + 165 = 232`. Twelve positions would need 299 codes. Split reserves the lower half of its byte for scalar precision and uses `36 + 84 = 120` pairs and triples on its coarser grid. Leave unused codes out of the encoder. Both tables start with fewer switches and use lexicographic order within each count.

A base-level patch here costs 1,536 data bytes. Eleven adds 464 bytes and Split adds 240 bytes in shared 16-bit tables, reusable across patches. These are logical payloads. Texture padding, fetch counts, compression, mips and hardware timings need separate measurement.

**A capacity check.** For the combined and thin cases, store the first, second and third change as three full Threshold bytes. Missing changes use code 255. With `A`, `B` and `C` the three threshold comparisons, output `(A AND NOT B) OR C`. Each change is placed halfway between adjacent keys and quantised. The encoder rejects a fourth change. The logical patch payload is now 4,608 bytes. If a shadow falls entirely between two authoring keys, this method has no evidence of it.

## Why four agreeing texels can flip

Take four Eight labels `0, 0, 2, 2`. At slot 1 every low bit is zero. Average the bytes and you get label 1, whose low bit is one. The same example works for Eleven because code 0 never flips, code 1 flips at slot 1, and code 2 waits for slot 2. Reducing the labels made a shadow appear where every source texel was clear.

Use exact integer fetches or nearest sampling of linear data for these labels. Decode the relevant neighbours, then average their shadow coverage. The [reduction test](results.md#two-by-two-reduction) compares that order with averaging the four bytes, rounding half up and decoding once. Each 2 × 2 block has equal weights and a fixed alignment. The reference is the average of the four original binary states at the same held-out direction. A fractional mean models area coverage. A later binary cutoff or colour blend introduces a separate decision.

The result describes this code ordering and a specific reduction. It cannot predict every spatial filter, how a GPU will implement the lookup, how shading behaves under a deforming projection, or whether the visible steps are acceptable.
