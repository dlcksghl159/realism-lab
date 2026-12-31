# Packing the Orchard Line meshes

We wrapped each of the 62 Meshopt files in [gear](../../docs/line/gear/) separately. The game still requests only the parts for the chosen detail level. The bench shares the two engine files. The six contact, room and planting buffers, the bench plinth and all standalone downloads keep their original formats.

| Bytes for the 62 files | Original | Packed | Saved |
| --- | ---: | ---: | ---: |
| Stored on disk | 13,110,307 | 5,934,380 | 7,175,927 |
| Simulated gzip level 6 per response | 5,944,304 | 5,934,657 | 9,647 |

These totals use Node 22.17.0. The gzip row models a complete cold download of both levels. A visitor usually requests a subset, and HTTP compression depends on the server. The measurements exclude scripts and manifests. We did not measure load time.

## Format and checks

The [writer](../../web/line/pack.mjs) prefixes a level 9 zlib stream with four ASCII bytes `RLG1` and the original byte count as an unsigned little-endian 32-bit integer. The [reader](../../web/line/mesh.js) bounds both the response and decompressed bytes at 2 MiB per file, verifies the declared length and checks the geometry allocation sizes. Raw local builds and earlier files still go through the same Meshopt reader. The browser needs `DecompressionStream('deflate')` for packed meshes.

Run these checks from the repository root with the project dependencies installed.

```sh
node tests/line-pack.mjs
node web/build-line.mjs --check
node web/build-bench.mjs --check
node tests/recordings.mjs
```

[The offline check](../../tests/line-pack.mjs) compares Node zlib with the streaming reader, compares raw and packed geometry, and exercises malformed and oversized streams. It pins two independent lists from the [original manifest](https://github.com/dlcksghl159/realism-lab/blob/f24680084397db193f3b21345a3f84882d7f07b6/docs/line/manifest.json), one for meshes and one for the six other buffers. Each list hashes UTF-8 rows in sorted path order, with path, original byte count and original SHA-256 separated by tabs and a final LF per row.

For a browser replay, start `python tools/serve.py` and run `node tests/line-pack.mjs --browser`. Set `LAB_ENGINE` to `firefox` or `webkit` to repeat the default Chromium check. Use `LAB_URL` for a different loopback or HTTPS root.

## Rebuild

With the original files in `docs/line/gear/`, run `node web/build-line.mjs --pack` and `node web/build-bench.mjs`. The Line build verifies every round trip before writing the set. Already packed inputs are verified and kept. New geometry from [the model build](README.md#rebuild-the-locomotive) goes through the same writer with `--assets`. Different zlib versions may produce different compressed bytes. A change to the original geometry requires a new reviewed baseline.
