# Freeze the full comparison

We screened just the eight files in [the plan](plan.md), one per group. In these notes all numbers include the file header, chunks and checksums. The Sharp PNG pilot includes its extra physical resolution chunk.

| First PNG | Original | Sharp | Sub with new parse | Adaptive with new parse |
| --- | ---: | ---: | ---: | ---: |
| crema/bfecc | 944,450 | 823,601 | 899,058 | 803,436 |
| dial/center-broad-a | 760,724 | 720,179 | 737,611 | 692,834 |
| edit/20 | 1,307,865 | 1,204,303 | 1,265,547 | 1,170,899 |
| sun/20-split | 525,107 | 510,980 | 504,695 | 494,816 |

**PNG.** With one data chunk and level 9 in Node, the best of default and filtered zlib strategies saved just 5,874, 274, 10,976 and 4,157 bytes respectively on unchanged Sub rows. Skipping most matches with run-length or Huffman-only strategies grew all four. Lower levels, alternate memory settings and selecting the most zeroes per row offered little reason to continue in this sample.

Among fixed predictors at level 9 with the default strategy, Paeth beat the others on two files. Average won on the dial. Sub won on the sun. Adaptive signed residuals beat every fixed filter in each of the four comparisons. Switching from signed residuals to a row histogram cut 26,803 more bytes on the edit and **added** 3,344 on the dial. Keep both adaptive rules.

| Level 9 default strategy | None | Sub | Up | Average | Paeth | Signed | Histogram |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| crema | 1,660,502 | 938,576 | 907,589 | 905,966 | 841,856 | 831,796 | 831,688 |
| dial | 834,524 | 760,450 | 760,982 | 742,923 | 746,548 | 713,756 | 717,100 |
| edit | 1,907,682 | 1,296,889 | 1,284,969 | 1,223,484 | 1,220,158 | 1,200,588 | 1,173,785 |
| sun | 630,271 | 521,346 | 577,751 | 539,749 | 522,228 | 513,963 | 512,620 |

These lengths use Node 22.17.0 and its bundled zlib 1.3.0.1-motley-780819f. The first five columns fix the same filter number across all rows. The last two use [row scores](predict.mjs). Each size equals `deflateSync(rows, { level: 9, memLevel: 8, strategy: 0 }).length + 57`, including row tags in the compressed input. The 57 bytes cover the PNG signature, header, single data chunk framing and end marker.

After these probes we added an experimental DEFLATE encoder. The idea is to price a backward copy against the literal bytes it replaces. A first attempt followed chains of three-byte prefixes with a 96-entry cap and 49,152-byte blocks. It made the Sub files larger on crema and edit. For the table above we tried a different search and smaller blocks together. Search a tree of prefixes for up to 96 steps. Use 32,768-byte blocks, reprice twice and take the smallest of three complete encodings per block. That change restored savings in all four. We have no comparison isolating the tree from block size.

Keep those settings fixed for the following comparisons. Run Sub, adaptive signed and adaptive histogram with that same encoder. Keep one data chunk and no ancillary chunks on each. Also count a simple repack of the Sharp adaptive stream inside that envelope. Check the actual filters against our signed rule. Select the smallest eligible file, including the original, separately under each reader constraint.

**WebP.** In lossless mode with effort 6, raising the quality setting from 80 to 90 cut 1,076, 8,880, 58 and 122 bytes on the first sheets for gauge, grate, nozzle and spoon. Raising it from 90 to 100 cost 112, 12 and 48 bytes on the first three and saved 500 on the fourth. Effort 5 at 100 matched the lengths of effort 6 at 100. The first four effort 6 encodes at 100 took about 51 seconds here versus about 9 at 90. Keep effort 6 at 80 and 90 for the full sample.

Record full file sizes including any losses. Verify the input, pilot and every shortlisted output with Sharp and FFmpeg. In addition, check that the Sub variant preserves the original sequence of filtered bytes. Do this before recommending anything for deployment.
