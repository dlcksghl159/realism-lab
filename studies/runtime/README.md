# Is the more consistent shader cheap?

A numerical highlight test cannot tell you the runtime cost. We timed three isolated full-screen shaders using the same RGB-normal and roughness source as [the moving-light study](../sweep). The camera model, browser UI and offline film are separate workloads.

**Device and path** — NVIDIA GeForce RTX 4060, ANGLE D3D11, Chromium 145.0.7632.6, WebGL 2. Resolution 1920×1080, RGBA16F offscreen output, no MSAA. The film and material renders had finished before these runs. **Results are GPU time per draw estimated from batches of four.**

| Source footprint | Single mean | Length correction | Four evaluations | Paired ratio, four / single |
| --- | ---: | ---: | ---: | ---: |
| 4×4 | 0.04170 ms | 0.04372 ms | 0.08799 ms | 2.118× |
| 16×16 | 0.04122 ms | 0.04343 ms | 0.08755 ms | 2.124× |

These are medians. The paired median overhead for the four-sample method was about **0.0463 ms** on either grid. The length adjustment cost about 0.0021 ms more than the mean here. Absolute times varied. With a 4×4 footprint the single-mean p95 was 0.181 ms and the four-sample p95 was 0.389 ms. Per-session median ratios for that comparison ranged from 2.1172 to 2.1180. No frame-rate claim follows. [All percentiles, sessions and contrasts](snapshot/summary.json).

## Method

1. Read [Fabric021](https://ambientcg.com/a/Fabric021). Build 2, 4, 8 and 16-texel square box means of the unit OpenGL normal and clamped roughness. Keep the **unnormalized** mean vector. Store half precision RGBA. Copy, prep, lookup-table construction and resource upload are outside the timer.
2. Compile three variants of [one fragment shader](response.frag). Wrap integer coordinates over a repeated texture. Shade a normalized mean, adjust the mean roughness using the vector length, or average the shaded contributions of four aligned quadrants at the next finer level. This is deliberately cache-friendly. Real material layers, anisotropic filtering, irregular access patterns, sparse coverage, blending, geometry and overdraw can dominate on a game path.
3. Before timing, validate 6 texels × 2 footprints × 3 light directions × 3 methods on an RGBA32F target. Compare with the CPU using the same half-precision inputs. Tolerance is `1e-6 + 0.005 × expected`. The largest absolute difference across those 108 checks was under 0.000000003 in each session. These probes are a functional smoke test, separate from accuracy against per-texel shading.
4. Start three fresh Chromium sessions. Per session and footprint use 24 warm-up rounds and 72 retained rounds. Alternate which footprint goes first and rotate all six permutations of shader order. Each matched triple uses the same four light positions. The light index wraps after 49 positions. It is a timing workload.
5. Use [WebGL disjoint timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) around four uniform updates and draws. Flush and wait for availability outside that interval. Reject lost contexts, disjoint clocks, invalid durations or incomplete sessions. No retained timing is trimmed. Divide the batch nanoseconds by four and convert to milliseconds. Compute within-round ratios before taking the median. [1,296 raw queries](snapshot/measurements.csv) · [Session metadata](snapshot/device.json).

Clock changes, scheduling, timeout polling, background load and driver optimization can affect this very short workload. The 216 matched rounds per footprint are repeated measurements on a single device. They do not sample multiple GPUs. Recheck on the actual engine's frame path and target hardware.

## Replay and remeasure

```sh
python studies/runtime/analyze.py
```

A fresh run requires local [sweep inputs](../sweep), NumPy, Pillow, the pinned npm packages and hardware-accelerated Chromium with GPU timers and float render targets. The preparer reads only Fabric021. The sweep download command obtains the entire cohort. Close unrelated GPU workloads before timing.

```sh
npm ci
npx playwright install chromium
python studies/sweep/fetch.py --download
python studies/runtime/prepare.py
node studies/runtime/bench.mjs --check
node studies/runtime/bench.mjs
python studies/runtime/analyze.py --live-cache
```

Results go to `.local/runtime`. The benchmark fails closed if the required extensions or hardware acceleration are unavailable. Use a native profiler when the browser cannot expose trustworthy timers.
