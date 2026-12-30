# Two floats at the lock

**Keep the amber streak on the brass float. Check where else it lands.** At this dark gate, a white reflection on the lacquer is welcome. A second travelling amber streak breaks the brief.

![Four views of suspended floats over water. The left has an identical amber reflection in A, B and D. Only B repeats it on the right. C has no extra light.](floats.png)

## Why keep an extra light?

**B02 · Team account.** In [AUTOMATON’s interview with the Dragon Quest XI team](https://automaton-media.com/articles/interviewsjp/20171111-57381/), PS4 producer Hokuto Okamoto describes a cave where metallic enemies went nearly black. The team reused a lamp from the monster catalogue to keep their metallic sheen. Search for メタルキング and 汎用ライト beside the comparison images.

**Our inference.** Turning off a light shows what the artist would lose. Also check the nearest surface that should stay different.

**Our scene.** We invented both floats, the lock house and the color test. We measured pixels. Whether players identify the materials remains open.

## Follow the window

The [contact sheet](sweep.png) shows five lamp positions as full-size crops and 176 × 104 and 88 × 52 frames. A, B and D match **byte for byte on the brass** across all 15 comparisons. On the near scan line the peak travels 89 pixels and spans 21 to 25 pixels at half peak. In C it disappears.

B copies the amber streak onto the lacquer. D adds a neutral reflection with the same linear luminance. After display encoding and decoding, their mean patch luminances differ by at most 0.00143.

### Count the amber streaks

Decode the final sRGB pixels. Average red minus blue over a 5 × 5 patch at each predicted reflection center. In the centered near shot, A’s brass gives 0.615146 and D’s lacquer gives −0.010838. Count a patch as amber at or above their midpoint, **0.302154**.

| Treatment | Brass above midpoint | Lacquer above midpoint |
| --- | ---: | ---: |
| A · Brass only | 15/15 | 0/15 |
| B · Amber on both | 15/15 | 14/15 |
| C · Room only | 0/15 | 0/15 |
| D · Neutral on lacquer | 15/15 | 0/15 |

**The miss matters.** At 1/8 size the streak spans three pixels at half peak on the brass. The 5 × 5 patch on the lacquer includes blue surroundings. At −52° it misses the cutoff by 0.000789. A follow-up 3 × 3 sample catches all five small duplicates and leaves both control decisions unchanged.

![Identical enlarged crops of the lacquer at minus 52 degrees. The five-pixel square gives 0.3014 and the three-pixel square gives 0.4599. The chart plots both samples over the sweep.](probe.png)

**Smallest change tested.** Mix D’s neutral reflection toward B’s amber at fixed luminance. At 131/255 the lacquer stays below the cutoff throughout. At 132/255 it crosses in four near poses. We do not know whether that step is visible. For this shot, keep A or D and adjust only the light reaching the lacquer.

## Repeat offline

Run `python -B -S studies/lamp/check.py` from the repository root. It reads the PNGs, compares matching regions, recomputes the patches and tests every tint setting. Rebuild with `python -B studies/lamp/build.py` using NumPy and Pillow. Caption fonts may vary.

[The model](optics.py) uses orthographic sphere normals, a painted reflection field and a window shaped in half-vector space. Labels give twice the horizontal rotation of the half-vector. The [renderer](build.py) averages linear RGB over 1, 4 × 4 or 8 × 8 samples before dividing RGB by `1 + Y` and encoding 8-bit sRGB. Y uses weights 0.2126, 0.7152 and 0.0722. Exposure and geometry stay fixed. No bounce or automatic exposure links the two floats. The color rule depends on these anchors, the grade and the patch size.
