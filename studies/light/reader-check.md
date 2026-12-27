# When two EXR decodes disagree

This is a **follow-up after the first scores** in the [lighting protocol](design.md). The primary OpenCV 4.10.0 run reports a 24.02% median improvement for bounce-only targets and 3.41% for the direct stress set. The original summary SHA-256 is `d00e1f629856e00a04b79c6c8f8904151878401b7dac6e3588ed5f44168c7b4e`. The original prediction table SHA-256 is `fda6cd2dcf2203a870e36ee83e5aad315864d822e768659e1c5658c3603d6c03`.

An independent check via OpenEXR 3.5.2 stopped on an unequal count of negative samples before completing the first view. The installed OpenCV build reports OpenEXR 2.3.0. In the first dining image for light 0 we found 1,174 unequal RGB components, a maximum absolute difference of 0.01171875 in the file's working units and matching counts of negatives. The EXR header identifies DWAB. The [OpenEXR format notes](https://openexr.com/en/latest/TechnicalIntroduction.html) describe a lossy codec. Neither the codec nor that one example establishes the cause of differences between two readers. The same archive and the same input bytes are essential controls.

## Before completing the second run

1. Keep the original conclusion tied to the original decode. Do not change the selected library, cutoffs or main score.
2. Isolate arithmetic from file decoding. Rescore **the same OpenCV output** using channel-first indexing, a cosine identity for probe distance, vectorized weights and a log-ratio expression. Check all negative counts, selections and scalar differences with the original audit tolerances, 10⁻¹¹ on squared feature distances and 10⁻⁸ on weights and scores. Report discrepancies.
3. Independently read the complete set of 2,250 files with the newer [OpenEXR Python API](https://openexr.com/en/latest/python.html), including negative counts, and generate an entire second ledger. Preserve any changed picks or score order. Do not demand bit identity or tune a new acceptance tolerance. Report the two decisions, changed winners, metrics and score differences.
4. Split numerical differences from interpretation. If the primary decision or the bright-region guard changes, mark it unstable. A common decision still cannot make the original photography lossless or remove the one-building limitation.
