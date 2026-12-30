# Same samples, smaller comparison sheets

A lossless file can pass two image decoders and still break a graphics test. These 70 sheets carry rendered controls for the [lighting](../light/README.md) and [lens](../play/present.py) comparisons. The original lighting replay accepts one narrow type of PNG. It knows how to add the previous pixel back on each line. A typical encoder can change that predictor, add a resolution tag and split the data across many chunks.

**Keeping the original reader saved 3,117,034 bytes.** Allowing all five row filters saved **6,560,440 bytes** across 49 PNGs and 21 lossless WebPs. That beat the Sharp pilot by 1,374,350 bytes. Of that difference, 1,241,074 bytes came from the 62 sheets held back during method selection.

| Stored file bytes | Original | Sharp pilot | Preserve Sub | Allow all row filters |
| --- | ---: | ---: | ---: | ---: |
| 27 dial strips | 22,295,675 | 20,884,663 | 21,684,125 | 20,178,070 |
| 10 edit comparisons | 14,954,054 | 13,618,895 | 14,553,247 | 13,297,332 |
| 6 sun comparisons | 5,595,396 | 5,403,283 | 5,405,052 | 5,241,272 |
| 6 crema comparisons | 5,594,936 | 4,942,684 | 5,334,599 | 4,816,943 |
| 21 lens sheets | 56,402,964 | 54,807,410 | 54,748,968 | 54,748,968 |
| **Total** | **104,843,025** | **99,656,935** | **101,725,991** | **98,282,585** |

**For a one-time release near a capacity limit, choose the last column.** If the reader is fixed, the Sub column gives a compatible fallback. The pilot column is a size comparison. Its raw PNGs fail the old reader. Each policy keeps the original if all its trials grow. Both shipping options use one data chunk per PNG and a single VP8L chunk per WebP. They preserve dimensions, formats, names and metadata.

## Trace one wrong byte

In `light/dial/center-broad-a.png`, the first red value is 195. The new second row starts with filter 4, Paeth. At the left edge the predictor is the value above. Add the residual 1 to recover **196**. A reader assuming Sub uses zero at that edge and recovers **1**. The first disagreement is byte 6,384 of the decoded RGB, counting from zero.

The two row selectors even disagree about that line. Paeth wins on the sum of absolute signed residuals, 3,820 against 4,051 for Average. A histogram estimates 12,054 bits for Paeth and 11,609 for Average. One row says little about the size of the whole [compressed strip](png.tsv).

We tried the [pinned reader](https://github.com/dlcksghl159/realism-lab/blob/5f24ee1fe87f5b365690821a3d5d22a06bfbce25/studies/light/gauge.py#L105-L130). It accepted the new Sub stream, rejected the raw pilot at the chunk check and rejected the adaptive stream at the row check. Running Python with `-O` removes the reader’s assertions. On that adaptive stream it silently yielded **1,551,344 different bytes out of 1,940,736**. Use explicit checks for dimensions, chunks, filters, checksums and stream length. [The small Python reader](check.py) handles this restricted RGB8 profile.

[PNG sections 9 and 12](https://www.w3.org/TR/png-3/) allow row-by-row filter selection and multiple consecutive data chunks. Our pilot added a physical resolution chunk and produced 63 to 171 data chunks per sheet. Across the sample, 49 × 21 bytes for resolution and (5,490 − 49) × 12 for extra chunk boundaries total 66,321 bytes. Rebuilding the original chunk layout around the compressed pilot data saves exactly that much. The filters inside still require a reader change. Only apply this chunk rule when the original has no ancillary chunks.

## Spend the extra encoder time selectively

[Our plan](plan.md) gave the one-time search an illustrative target of one extra MiB beyond the pilot. We screened the alphabetically first sheet from each group, then [fixed the choices](selection.md) before testing the other 62. This is one related set of renders. It cannot predict savings for a new project.

- **Keep Sub.** Feed exactly the old filtered bytes to [a different DEFLATE encoder](deflate.mjs). It saved 1,463,038 bytes on the PNGs. Inflating both versions gave identical bytes even before reversing the predictor.
- **Choose rows.** In [predict.mjs](predict.mjs), try None, Sub, Up, Average and Paeth on every row. The left sample is three bytes back for this RGB layout. Signed chooses the smallest sum of absolute signed byte residuals. Histogram chooses the smallest sum of `count × log₂(rowBytes / count)` over occupied byte values. Ignore the filter tag for both scores and keep the lower filter number on ties. All 49 Sharp pilot streams matched Signed after inflation.
- **Measure the final files.** Histogram beat Signed by 25,422 bytes on `edit/20.png` and lost by 3,791 on `dial/center-broad-a.png`. The scores miss repeated strings and the cost of describing codes. Signed won 26 sheets, Histogram 23. Trying both saved only **59,446 bytes** over Signed alone. Signed with the new encoder already saves 1,256,462 bytes beyond the Sharp PNG pilot.
- **Keep the lens path simple.** [Sharp](https://sharp.pixelplumbing.com/api-output/#webp) used lossless mode and effort 6. Compare its default quality 80 with 90. Quality in a [lossless WebP search](https://developers.google.com/speed/webp/docs/cwebp) controls encoder work. Keep near-lossless processing off. Trying both options saved 58,442 bytes over the pilot. Quality 90 gave the smallest file 15 times and 80 won twice. Four nozzle sheets grew under both settings, so we kept their originals. [Check each sheet](webp.tsv).

[Timing log](times.tsv) records one local run, serial by file. Sharp took 24.900 seconds for the PNG pilot. Preparing all predictor choices took 2.181 seconds. The experimental Sub, Signed and Histogram encodes took 52.634, 53.044 and 53.305 seconds. The WebP pilot took 40.566 seconds and the quality 90 trial took 54.371 seconds. These are sums of elapsed milliseconds rounded per operation. They exclude reading, independent decoding and saving tables. The experimental encoder includes a zlib round trip. Scheduling and machine load affect all timings.

For repeat builds, Signed alone and quality 80 give up only 117,888 bytes of the savings while skipping two extra searches. The file totals apply to a full copy of the sheets. A visitor viewing one comparison may fetch only a few. Budget the actual request list before predicting a download benefit. We measured neither network transfers nor browser decode time. The RGB dimensions stay the same.

## How the extra space appeared

[DEFLATE](https://www.rfc-editor.org/rfc/rfc1951.html#section-3.2) can encode the next byte literally or copy earlier bytes. The longest available copy can cost more bits than a shorter one followed by a cheaper choice. In each 32,768-byte block we price a path backward from its end.

```text
literal cost = price(byte) + remainder(i + 1)
copy cost    = price(length) + price(distance) + extra bits + remainder(i + length)
remainder(i) = least cost among the choices retained at i
```

We index prefixes in a tree per hash bucket, inspect up to 96 nodes and keep the nearest match of each length. Estimate prices from symbol frequencies, then count the chosen symbols and reprice twice. Keep the shortest of the three complete block encodings including the Huffman tables. Previous blocks remain available as history. The branch cap, nearest-only rule, fixed boundaries and estimated prices all limit the result. A more distant copy can even have a cheaper code.

The general idea of repricing paths has precedent in [Google’s description of Zopfli](https://developers.googleblog.com/compress-data-more-densely-with-zopfli/). This is our own bounded experiment. We did not run Zopfli or compare against a global optimum. Ordinary [zlib strategies](https://zlib.net/manual.html) were part of the preliminary screen.

## Test delivery to a canvas

The file payload and the displayed region have different failure modes. [The browser test](../../tests/packing.mjs) decodes the complete local files to unscaled canvases. It verifies opacity, dimensions and a digest of the RGB bytes against the corresponding records in [png.tsv](png.tsv) and [webp.tsv](webp.tsv). All 70 sheets agreed on 103,718,648 pixels in each of Chromium, Firefox and WebKit on our machine. This covers decoded canvas values. It cannot check the display profile, browser scaling or a cropped comparison.

Start [the local server](../../tools/serve.py), then run `node tests/packing.mjs`. Set `LAB_ENGINE` to `firefox` or `webkit` to try those engines. When testing a different deployment, use a secure origin under `LAB_URL`. The browser needs access to its digest API.

## Verify without replacing files

From the repository root, Python 3.10 or later can check the recorded tables offline. The second command also decodes each PNG and checks WebP bytes against the approved digests.

```sh
python -B -S studies/packing/check.py
python -B -S studies/packing/check.py --media docs/media
```

With Node 22.17.0, Sharp 0.35.6 installed and FFmpeg 7.1.1 on the path, verify the current RGB samples or replay the full comparison. Sharp used libvips 8.18.8 and libwebp 1.6.0 here. Encoder versions can change the bytes.

```sh
node studies/packing/measure.mjs verify
node studies/packing/measure.mjs png
node studies/packing/measure.mjs webp
```

The latter two [replay commands](measure.mjs) print TSV to standard output and timings separately. Expect several minutes for a full sweep. Supply a different media root as the last argument to replay from [the original snapshot](https://github.com/dlcksghl159/realism-lab/tree/5f24ee1fe87f5b365690821a3d5d22a06bfbce25/docs/media). A later packing of the same image can serve as input when its decoded RGB digest and dimensions match. The [original lengths](inputs.tsv) remain frozen.

The PNG ledger records sizes in bytes. `joined` keeps the pilot data stream inside the original chunk layout. `same` checks the pilot stream against Signed after inflation. The row counts list None, Sub, Up, Average and Paeth in that order. `entropy` is the Histogram choice. Both ledgers separate decoded RGB hashes from file hashes.

For the full experiment, [formats.mjs](formats.mjs) checked all 357 file instances. It compares Sharp RGB with FFmpeg RGBA and checks every alpha value, since a [VP8L alpha hint](https://www.rfc-editor.org/rfc/rfc9649.html#section-3) alone cannot prove opacity. Each proposal must equal the source byte for byte after decoding. This comparison covers these sheets and decoders only. Keep animation, alpha, embedded profiles, other bit depths and lossy sources out of this procedure.

Anyone shipping a new packing should also update the [light inventory](../light/verify_media.py) and [lens inventory](../play/present.py). The SHA-256 of a file changes even when its RGB digest stays fixed. No script here replaces public files.
