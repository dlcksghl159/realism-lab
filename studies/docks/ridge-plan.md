# How many triangles keep a mountain ridge?

The stage sits in a fictional basin shaped from a [USGS elevation tile](https://www.sciencebase.gov/catalog/item/689d4590d4be027ac1589938). Preserve the skyline when panning or crossing the harbour. Shading may hide a fold on the face of a mountain. It cannot restore a missing peak along the sky.

We have inspected the source elevation range and 24 radial height profiles at the design centre to pick the harbour location and a light direction. No mesh variants have been compared yet.

## Geometry

Use USGS 1/3 Arc Second n49w122 dated 2025-08-13. Use a 3,072-square sample window beginning at column 7,680 and row 1,536. Centre the stage at window column 1,881 and row 1,575. Use approximate spacings of 6.81 m east and 10.30 m south per sample. Put the water surface at source elevation 367.059 m, mapped to −1.10 m. Compress horizontal distances by 0.36 and heights by 0.45. These art choices make this unsuitable for geographic measurement.

Bilinearly sample between source radii 280 and 7,500 m. Use a full turn, 512 angular segments, 64 radial segments and shared end rings. Each test mesh has **65,536 triangles**. Compare three ways of allocating them.

- **Uniform.** Linear radial spacing, sampled once per vertex.
- **Log.** Geometric radial spacing, sampled once per vertex.
- **Crest.** Same radial neighbourhoods as Log. Let each interior vertex move on its ray up to 45% of the distance in log radius to an adjacent ring. Test the centre and four equally spaced alternatives on each side. Choose the largest elevation angle from the middle of the harbour. Keep both end rings. Report any bias or loss in the body of the terrain.

Reference surface is a denser triangulation with 4,096 angular and 512 geometric radial segments, eight times each test dimension. Check the effect of doubling those dimensions again on at least the central view. These references assess proxy mesh error on the same source. They cannot establish the survey's real-world accuracy.

## Measurement and decision

Sample the projected skyline at 4,096 evenly spaced azimuths per camera, shifted by a fraction of one ray to avoid deliberately hitting the mesh grid. Intersect vertical half-planes through each view with mesh edges. Use the greatest elevation angle. All tested cameras are inside the central hole. For a linear triangle an interior point of a radial intersection cannot be higher in projection than both endpoints. Report absolute angular errors as pixels at 1,080 pixels over a 60° vertical span in a cylindrical angle plot. This convention is a scale for reading the comparison.

Design camera at (0, 3, 0) in game metres. Test **held-out** positions at the four corners X = ±12 and Z = ±24, all at Y = 5, plus (14, 13, −18) and (−16, 2, 9). Do not retune on those cameras. Report median, nearest-rank p95, maximum and signed mean errors at centre and pooled away from centre. Count per-direction wins, ties and losses. Also compare heights between sample rings, using a uniform azimuth and log-radius probe grid, to expose sacrificing internal slopes for a cleaner skyline.

Crest earns the stage only if its off-centre p95 skyline error falls at least 20% against Log, its worst view's p95 does not increase and its p95 absolute surface height error remains within 1.5× Log. Otherwise keep the lower off-centre p95 of the two regular methods. Preserve negative results. Inspect the selected mesh in motion in the engine. GPU time, alpha vegetation and texture filtering need separate checks.

See [USGS 3DEP products](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services) and [USGS credits](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits). The terrain experiment and harbour have no affiliation with or endorsement from USGS.
