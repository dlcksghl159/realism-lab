# When a leaf turns into a rectangle

**Question** — can a cheap descriptor check find cases worth inspecting before anyone rebuilds a plant?

Of 522 pinned [Poly Haven](https://polyhaven.com/models) catalog entries, 521 exposed a 1K glTF descriptor. 109 described at least one non-opaque material. 95 raised `JPEG_ALPHA_PATH`. In 92 of those 95, a top-level key in the provider's file metadata mentioned alpha or opacity.

**Decision** — if a plant is a rectangle, inspect the delivered variant, fallback texture and any separate mask first. Check the actual imported material from both sides and in shadow. The [controlled grove](../cycles#grove) shows how a simple channel repair changes which geometry the camera and sun see. The [distance study](../foliage) asks what survives further away.

## Interpretation

The [auditor](../../skills/realism-lab/scripts/gltf_audit.py) walks the JSON descriptor. It never fetches a referenced URI. A non-opaque material with a JPEG base-color path prompts a review. Alpha could be constant, supplied by an extension, a vertex attribute or another export. A related file key may not belong to that exact material. We did not classify author intent, count broken models or load every texture. One signal per asset is counted for each type, regardless of how many primitives emitted it.

In this cohort all available files also raised a tangent-generation prompt. A renderer may generate the correct tangent basis during import. One missing-UV signal needs manual assessment. A missing 1K variant is a separate outcome.

- [Cohort](cohort.json) · [Input URLs, hashes and signals](snapshot/signals.csv) · [Counts](snapshot/summary.json)
- [glTF 2.0 alpha coverage](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#alpha-coverage) · [Poly Haven license](https://polyhaven.com/license)

## Replay

```sh
python studies/intake/analyze.py
```

A fresh collection is optional. Check the [provider's API terms](https://polyhaven.com/our-api) before a new run. The second block makes up to 1,044 requests to the public API and file host, waiting between requests and keeping local results. A five-entry preview is the default without `--count`. The full analysis expects the whole cohort. A changed URL, SHA-256 or availability is a new observation.

```sh
python studies/intake/collect.py --fetch --count 522
python studies/intake/analyze.py --live-cache
```

Look in `.local/intake/derived`. Do not replace a frozen result with a fresh count without reviewing differences.
