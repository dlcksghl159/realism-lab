# Two swarms and one stone

Written after reading [F15](../first-route/questions.tsv), its [rubric](../first-route/rubric.tsv), the [original report](https://ask.layabox.com/d/16387) and the sources below. No measurements from this scene yet. This is a synthetic test with deliberately chosen overlaps.

## Decision

From either end of a glass path I should see both swarms. Slide a solid post through the view. Only the covered parts should vanish. Use the simplest draw order that reproduces each light's contribution at every sample. Budget one glass submission and one per swarm. Allow a second submission per swarm only where the first plan fails. Count the work. Device time and player judgments require separate trials.

The author of the report proposed distance to each object's center as the cause and credited a sort adjustment with the fix. Recreate that rule. An always-visible sprite could also bring back the distant lights. It should fail the post test. Test whether a valid priority for a whole swarm can stop working **inside one glowing disc**.

## A fixed view family

- Use [the same two sets of 14 discs](scene.js) at one instant in all treatments. Face each card parallel to the image plane. Each point emits additively inside its circular support. Use a flat 4.6 × 15 m glass rectangle at y = 0, opacity 0.88. The 0.64 m square stone rises to 2.2 m, centered at z = 0. Move its x coordinate from −1.6 to +1.6 m in 0.8 m steps.
- Aim at (0, 0.25, 0) from a radius of 12 m, height 5.6 m. Turn from 30° to 210° in 15° steps around +Y starting from +Z. Perspective, 26° vertical field, 320 × 180 pixel centers. For each of 13 views test all five positions. Save both ends and keep per-view counts. A repeat in the opposite sequence is a consistency check. Count each pose once.
- The two end views at x = 0 show the ordering problem. Try the post at +1.6 and −1.6 respectively for partial cover. For the illustration try jade glass at dusk and amber glass over cooler water. Keep geometry, lighting and grading identical within each pair. Keep any added scenery out of the numerical test.

## Compare each ray

Start at the eye and find the card, finite glass and solid box. A nearer stone blocks the card. A nearer sheet transmits 12% in linear light. Otherwise keep the full contribution. Additive lights can overlap. Count **one sample per disc and pixel**, keeping separate counts for too dim, too bright and visible through stone. Also weight the loss by the card's radial light profile. Hold all factors other than order or depth state constant.

1. Sort each swarm and the glass back to front by Euclidean distance to its pivot. Change just the key to forward depth. Then try dividing the glass into 4 and 16 equal lengths with independent distance keys.
2. Try glass first and then both swarms, testing opaque depth throughout. Change just the particle depth test to always pass. Separately, have the glass write depth. Try the opposite whole order as a control.
3. Classify each disc by the height of its center. Bound any improvement from better keys. Let an oracle choose the better side of the glass for every swarm in every pose, then give it the same choice per disc. Minimize the number of wrong contributions. Report unavoidable errors and how often both orders are needed.
4. Draw each swarm twice, clipping on opposite sides of the plane with complementary tests at the actual fragment. Put the sheet between the two draws. Keep opaque depth and avoid transparent depth writes. Independently check the reference on selected rays with explicit back-to-front blending.

## Try to break it

Lower both swarms by 0.49 m. Retain the entire view family and all treatments. Repeat at a quarter-pixel shift in both axes. Remove the post, then set glass opacity to zero in separate checks. If the ranking changes, inspect actual coverage before recommending a different key. Verify the end views in a small browser renderer. Keep evidence for rasterization and for the mathematical model separate.

## Browser cross-check

Added after the first CPU count and art drafts, before reading any browser masks. Test the high and low poses at pixel centers. Omit the pond decoration. Draw the same cards and opaque post with WebGL 2. In an 8-bit target give each swarm a channel and add 8 units per surviving fragment. Glass takes this to 1 unit after rounding. Check the overlap bound so that the counts remain distinguishable. Compare every pixel to the ray model for range, late, overlay, write, center and clip. Keep the discrepancy locations. Inspect edge precision if there are any. A persistent interior difference would block the visual demonstration.

## What shaped the test

- The [LayaAir material guide](https://www.layaair.com/docs/ide/assets/lmat/) distinguishes the queue, depth test and depth write. The [renderer API](https://www.layaair.com/docs/api/BaseRender.html) describes the scope of draw priority. These current controls and the historical forum thread need separate verification in the target build.
- [Nakayama’s Japanese account](https://qiita.com/mnmn500/items/b26b63afe15eb4d96d2b) shows a particle emitter sorting as a unit and transparent margins writing depth. Include a genuine back layer.
- [NVIDIA’s particle chapter, §23.5](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-23-high-speed-screen-particles) describes additive accumulation. Combine it here with the [source-over equation](https://www.w3.org/TR/compositing-1/#porterduffcompositingoperators_srcover). [Khronos’s Vulkan example](https://docs.vulkan.org/samples/latest/samples/api/oit_linked_lists/README.html) stores and sorts individual fragments and describes a finite capacity. Our offline reference keeps every contribution.
- [Reedlight](../reed/film/order.md) measures a single visible exterior. [The courier](../landing-order/) tests two possible orders for opaque layers. Extend the comparison to partial transmission and a single intersecting light. See also the [layer guide](../../skills/realism-lab/references/layers.md#when-transparent-layers-reorder).
