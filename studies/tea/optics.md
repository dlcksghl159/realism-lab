# Does a detail survive the wider shot?

[First plan](optics-plan.md) · [Follow-up](repeat-plan.md) · [Source counts](optics.json) · [Signed results](repeat.json) · [Use your own frames](../../skills/realism-lab/references/evidence.md#two-matched-pairs)

The table looks different when the light changes. The harder question was what to keep when the camera moves back. We made an original celadon set, a small citrus wheel and an absorbing drink. For each of three cameras we rendered five variations under four random seeds. Each comparison changes one part of the complete art treatment.

## What moved

In the wider shot, **light reaching the bowl under the tea** was still easy to see. Replacing the approximation with the default glass shadow in this setup moved 2,950 of 8,494 pixels in the water region consistently across a fresh pair. Replacing the interior UVs changed 1,140. The comparison tests visibility in these pictures. Neither treatment is a reference measurement of a real cup.

| Remove or change | Region | Close | Single cup | Service |
| --- | --- | ---: | ---: | ---: |
| Interior mapping | Water | 33,712 | 3,596 | 1,140 |
| Shadow transmission | Water | 165,541 | 9,239 | 2,950 |
| Raised liquid edge at fruit | Band | 830 | 516 | 280 |
| Bubbles at fruit | Band | 711 | 267 | 203 |
| Unmatched control | Band | 299 | 191 | 120 |
| Water region size | | 189,060 | 25,272 | 8,494 |
| Band size | | 5,308 | 2,316 | 1,324 |

Numbers count pixels where at least one channel changed by more than eight display codes **in the same channel and direction twice**. Except for the control, the table uses only the two new seeds 4039 and 6101. There are 518,400 pixels in each frame. The wider view and the close view expose different parts of the liquid. Compare against the corresponding region size.

The mask for **Band** extends three pixels to either side of the projected peel outline, using a disk on the image grid. **Water** takes the projected liquid disk outside the fruit and band. Both are footprints, with occlusion, defocus and refraction left in. A third diagnostic around the bottom of the cup is unreliable as a view of that material. For instance, the lower angle hides the center behind the wall. [Projected outlines and aggregate counts](optics.json) include the control geometry. Full-precision outlines are in the capture metadata.

## Why we checked twice

The first paired mean absolute changes in the service band for bubbles were 5.30 and 5.50 codes. With two different seeds and no intended effect the change was 6.01. The former pairs use common random numbers within each comparison, the latter does not. We could have dismissed the bubbles on magnitude alone.

Instead we checked the **signed** differences. Compare a pair of off and on renders at seed one with another pair at seed two. Call the RGB difference vectors across all selected pixels x and y. Twice their dot product divided by the sum of their squared lengths gives an agreement of 1 when identical and nonzero, and −1 for equal and opposite changes. Two zero vectors have no score.

| Service band | Initial agreement | Fresh agreement | Repeated pixels, initial → fresh |
| --- | ---: | ---: | ---: |
| Raised edge | 0.954 | 0.954 | 277 → 280 |
| Bubbles | 0.879 | 0.887 | 204 → 203 |

The control took two separate differences among four complete treatments. Its agreement was −0.007 in the same band. It measures repeats between unmatched seed changes. It has different noise from the other comparisons, so subtracting its count or using it as a detection threshold would be misleading. Denoising, shared biases and different path sampling can contribute to all results.

**Decision.** Preserve the mapped interior and the light gradient in the playable material. Keep small bubbles in close views. Try representing a group of bubbles in a single draw, and check the moving edge in the actual game before spending more geometry there. A consistent change in 203 pixels has no established relationship to enjoyment or preference.

## How to reproduce it

Use the project root. The CPU readers in the original run used Python 3.10, NumPy 1.26.4, SciPy 1.15 and Pillow 9.5. [The skill helper](../../skills/realism-lab/scripts/repeat_delta.py) needs only NumPy and Pillow. Use an environment with these libraries.

```sh
python -S studies/tea/proofs.py
python studies/tea/optics.py --read
python studies/tea/repeat.py --read
```

For the exact pixel calculations, extract [the 60 PNG files and their two projection records](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/tea-frames.zip) into `.local/tea/`, preserving `controls/` and `repeat/`. Check the [archive hash](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/tea-frames.zip.sha256) and run the two readers.

```sh
python studies/tea/optics.py --check
python studies/tea/repeat.py --check
```

To generate fresh renders, keep your own captures separate from that archive. The fetch command downloads four locked CC0 sources into the local cache. The studio study uses the tabletop and sky. The room build shares the other entries.

```sh
python studies/fetch.py tea --download
python studies/tea/inlay.py
python studies/tea/juice.py
blender -b --factory-startup --python-exit-code 2 --python studies/tea/atelier.py -- --test --samples 96
blender -b --factory-startup --python-exit-code 2 --python studies/tea/atelier.py -- --repeat --samples 96
python studies/tea/optics.py
```

The renderer writes to the same `.local/tea/controls` and `.local/tea/repeat` paths, replacing previous local captures. For your own run, work on a copy and run `python studies/tea/optics.py --save` to replace the copy's pilot record before computing `python studies/tea/repeat.py`. Different renderers or drivers can change pixels and file checksums. The release archive holds the original bytes used here.

We used Blender 4.5.11 LTS, Cycles on an RTX 4060 via OptiX, fixed 96 samples with Open Image Denoise, AgX Medium High Contrast and exposure zero. Use `--device CPU` after the separator on a machine without OptiX. The liquid uses absorption, scattering and a transparent closure for shadow rays, with caustics disabled. The curved meniscus is an authored surface around the peel. Bubbles are static caps in these controls. Neither is a fluid simulation.

## References and assets

The cup, lid, handle, flower motif, slice and relief fields are procedural originals. We looked at [Gyeonggi Provincial Museum](https://musenet.ggcf.kr/collections/200), [Kyushu National Museum](https://collection.kyuhaku.jp/gallery/43057.html), [Cleveland Museum of Art](https://www.clevelandart.org/art/1970.503), [National Museum of Korea](https://www.museum.go.kr/site/eng/relic/search/view?relicId=972) and [a cut fruit](https://commons.wikimedia.org/wiki/File%3AYuzu_%28int%C3%A9rieur%29.jpg) for scale, lobes, inlay and section. No reference photographs are in the models. Our shapes combine observed qualities with original choices. [Source lock](../assets.lock.json) · [Credits](../../ATTRIBUTION.md).
