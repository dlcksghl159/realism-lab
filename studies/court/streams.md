# One allocation on the CPU, three uploads on the GPU

In this WebGL game, 24 bytes on disk became 72 bytes of vertex buffers per imported vertex. Repacking the same triangles cut the size of the nine models' WebGL stores by **55.9%**.

[Plan](streams-plan.md) · [Original upload layout](streams-base.mjs) · [Decoder used in the game](../../web/court/mesh.js) · [Guide for another project](../../skills/realism-lab/references/geometry.md)

## The leak in the estimate

The packed model has positions and UVs in 16-bit integers, normals in signed bytes, and surface data, colours and optional skin weights in unsigned bytes. Three typed views point at the same CPU allocation. We wrapped each one in a separate Three.js interleaved buffer. In r180, [WebGLGeometries](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLGeometries.js) updates each attribute. [WebGLAttributes](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLAttributes.js) looks up the interleaved data object and passes its entire view to WebGL when creating a store. Sharing the underlying JavaScript ArrayBuffer did not coalesce those objects.

We checked each call's source allocation, offset, size and destination, accounting for replacements and deletes. The repeated ranges totalled **44,253,408 bytes**. All nine models did it. The count is at the graphics API, excluding textures, framebuffers, driver copies and other memory. A browser may translate data again for the GPU. File bytes, API allocations, bus traffic and resident memory answer different questions.

## Three layouts

| Layout | Static vertex | Skinned vertex | Nine models incl. indices | All tested stores | Repeated ranges |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 72 B | 72 B | 80,218,200 B | 80,295,332 B | 44,253,408 B |
| Tightly split | 21 B | 24 B | 32,521,449 B | 32,598,581 B | 0 B |
| Split with four-byte strides | 24 B | 28 B | 35,413,020 B | 35,490,152 B | 0 B |

The last two separate the words, signed normals and unsigned data. They omit three joint bytes on static models and use 16-bit indices on four meshes with at most 65,535 vertices. This reserves the all-ones restart index. The two guards reuse one model. The padded setting uses strides of 12 / 4 / 8 bytes on scenery and 12 / 4 / 12 on the guards. The shipping page and the six-view harness load slightly different sets of small buffers. The table is for the latter. The file sizes are unchanged.

**Choice.** We used the padded setting to keep four-byte strides across unknown back ends. The tight option is cheaper in bytes and was competitive on this desktop. This choice is conservative, without evidence of a penalty for tight strides on the tested device. Profile your renderer. A position-only pass may benefit from a different split. [Samsung](https://developer.samsung.com/galaxy-gamedev/resources/articles/asset.html) discusses position, varying and update frequencies. [Android's guide](https://developer.android.com/games/optimize/vertex-data-management) shows a separate mobile case study.

## Check the image before celebrating

The Node check covers 921,946 vertices, 15,128,335 retained attribute values and 3,459,522 indices per candidate, after fitting the gloves and sleeves. They matched exactly. To check the rendering path, we read six complete RGBA8 frames covering 3,356,898 pixels per layout, including portrait, short landscape, moving shadows, a strike and a close shot. Hashes matched **within each engine**. The WebKit output differs from Chromium. We did not require a cross-engine match.

| Layout | Median GPU draw | 95th percentile |
| --- | ---: | ---: |
| Original | 2.179 ms | 3.250 ms |
| Tight | 2.101 ms | 3.087 ms |
| Padded | 2.111 ms | 3.108 ms |

The graphics measurements use one RTX 4060 through Chromium ANGLE D3D11 at 1280 × 720. Three runs per layout rotate the order. Each has 24 warm-ups and 90 timed draws of the same frozen state. Pool the 270 samples per layout. Both new layouts took extra CPU work during loading. On this machine one Node run of the nine in-memory constructions gave medians of 0.08, 18.60 and 19.34 ms over 21 measured batches. That excludes file access and decompression. This is a memory win with a startup tradeoff. The small GPU timing differences do not establish a frame-rate gain on other devices.

[Chromium](streams-chromium.json) · [Firefox](streams-firefox.json) · [WebKit](streams-webkit.json)

Run `node studies/court/streams.mjs --time` and `node studies/court/streams-web.mjs --time` from the repository after `npm ci` and browser installation. Use `LAB_ENGINE=firefox` or `LAB_ENGINE=webkit` without `--time` to compare the other engines. The GPU query requires `EXT_disjoint_timer_query_webgl2`. Use `--write` only to replace a saved browser run.
