# An edge that moves with the wing

[Results and images](coverts.md)

The [normal repair](studio.md) made the leading edge of the wing look like a smooth rod. Try adding very short overlapping feathers to its existing curved strip. The [Hong Kong Bird Watching Society](https://avifauna.hkbws.org.hk/species/0200/028300) describes an orange patch beneath the wing. Check both a blue outside and a warmer underside as the bird banks. No animal photographs enter the asset.

## What to hold still

Keep the original poses, the articulated strip, lights and cameras. Look at the crossing at 9.031 seconds and the sweep at 9.265 s. Look for interference where the wing folds, including at 7.661 s, and check an ordinary portrait. An edge seen in a large render can be a single pixel at game size.

1. Try binding detail to points on known triangles. Bake a triangle ID and three weights once. Each sample should follow the animated surface plus a short signed offset. Compare this to following a single vertex and keeping the initial local offset. Check the correspondence in both wings. Exclude near-zero vector sums from normalization and count them explicitly.
2. Compare sampling after a morph to combining the attachment into the same linear morphs. Where does this break when a direction needs to be normalized? For this small bird, try a 0.10 mm maximum deviation at a short raised tip. Use the existing shifted wing clock. Count the evaluated points and the extra vertex bytes. Also check that attached cards stay usable at the fastest fold. Swapping a carrier triangle for its neighbor at runtime or sampling a different UV island can make an otherwise stable result crawl.
3. Capture the light before and after adding only this detail. Include smaller sizes. Compare the change on the strip with the noise floor and the cost. A measurement of a pixel difference cannot tell us that viewers prefer more detail. Leave the detail off when the target view and budget do not support it.

[SideFX's feather deformation options](https://www.sidefx.com/docs/houdini/nodes/sop/featherdeform), [Unreal's groom interpolation choices](https://dev.epicgames.com/documentation/unreal-engine/groom-interpolation-in-unreal-engine) and [card representations](https://dev.epicgames.com/documentation/unreal-engine/setting-up-cards-and-meshes-for-grooms-in-unreal-engine) give context on guide geometry, rotation and cost. This test uses our own small triangle binding. It has no feather simulation, wind or collision response.
