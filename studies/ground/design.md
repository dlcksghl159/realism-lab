# How far can a box lift a prop off the floor?

**Prospective comparison.** While building [Air 04](../motion), we found a cable segment below the nominal support plane. We fixed the game export. Before collecting or scoring a broader geometry set, here is a narrower question. On a plane of known orientation, how close is a cheap placement proxy to the first touch of the actual rigid triangle geometry?

## Data and target

Use all available 1K glTF entries in the existing [intake cohort](../intake/cohort.json) for Furniture, Containers & Storage and Electronics & Appliances. Expected counts from descriptors are 83, 49 and 35. These categories give us storage, furniture and smaller equipment. They were chosen deliberately. Report exclusions and download failures. Use the original named default scene, mesh indices and world transforms. Evaluate initial rigid geometry, ignoring color and alpha. Exclude unsupported compression, deformation, instancing extensions, animation, non-triangle primitives and degenerate zero-size models. Document deviations. Treat each included asset as one unit, including multi-object scenes.

For unit normal n, reference height h is the minimum dot product n·p over referenced transformed triangle vertices p. Translation of the scene by −h n places it against the plane n·p = 0. A proxy predicting b leaves a signed residual h − b. A positive value means a gap, negative means penetration. A linear function reaches a minimum over a triangle at a vertex. This defines first **geometric** contact. It says nothing about balance, intended pose, contact force, collision hulls, feet versus cords, invisible cutouts, animation or perception.

Use Y up in meters. The native orientation and 12 azimuths at tilts of 5°, 15° and 35° give 37 queries per object. For tilt t and azimuth a choose n = (sin t cos a, cos t, sin t sin a), with a = 7° + 30° i for i from 0 through 11. Rotating the plane in object space tests relative orientation. Keep the original transformed vertices fixed. Normalize by the native world-axis bounding box diagonal D. Use D/512 as our declared tolerance and report millimeters as well. The normalized unit corresponds to a projected code-space scale in a hypothetical orthographic view of 512 pixels per D. It is an engineering threshold. The actual screen projection depends on viewpoint and depth. It is not a visibility threshold.

## Methods

1. Compare root placement without translation to an axis-aligned world box fitted tightly to the referenced vertices in the native pose. Use the box corner minimizing the dot product on the tilted plane. Include an upright control, where the box must agree with the geometry.
2. Re-evaluate height with the vertices of the 3D convex hull. Check disagreement against the direct scan, including any failure to construct a hull. Record point counts. Do not assume a speedup from point counts alone.
3. Cache supporting vertices for a square grid of directions (x, 1, z). Store one minimizing point per direction, resolving ties by first occurrence. Use five by five directions spanning [−tan 15°, tan 15°] on each axis, including endpoints. This is the main method. Also measure a wider grid over [−1,1] at 3 × 3, 5 × 5 and 9 × 9. Only query a grid inside its domain. A query outside the domain triggers the exact scan.
4. At a query, divide n by its Y coordinate. Use the four surrounding directions and bilinear weights. Interpolate their precomputed minimum heights and multiply by n.y to obtain L. Evaluate the four stored points in direction n and take the smallest value U. Nonnegative interpolation reproduces the input direction. For every vertex, its projection is at least L, while U is attained by a vertex. Thus L ≤ h ≤ U in real arithmetic. Using only L can float. Using only U can penetrate.
5. Accept the cheap placement at L if U − L ≤ D/512. Otherwise use the exact scan. Record the interval, actual residual of each endpoint and fallback rate. Work in double precision. Verify L ≤ h ≤ U, hull agreement and accepted tolerances within 10⁻⁸ D. Stop to diagnose if an invariant fails. Do not claim a formal floating-point guarantee for game hardware.

## Primary decision

Use the 24 directions at 5° and 15°. Count an asset as covered if the small 5 × 5 grid alone accepts at least 22 of them. Call this cache broadly useful **for that direction range** only if at least 75% of included assets are covered, every accepted result stays within tolerance and there are no material bound violations. Report the fraction for each category, equal-asset acceptance, and median and 95th percentile gap by tilt. Report the 35° stress test and at least one failure, even if the main criterion passes. Keep the cutoff fixed after looking at the data. Do not choose a different grid as the primary outcome afterward.

The open skill should give users a direct first-contact measurement for local static assets. The approximation study informs what to do if a tool must repeat the query in many orientations. Neither method automatically diagnoses a broken asset. Look at contact points and shadows in the scene.

## Sources and scope

- The [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) defines coordinate conventions, scene hierarchy, ordered transforms and primitive indexing.
- [Three.js Box3](https://threejs.org/docs/pages/Box3.html) documents a precision and computation trade-off on object bounds. This study uses its own explicit geometric construction.
- The [CGAL hull overview](https://doc.cgal.org/latest/Convex_hull_3/index.html) and [SciPy ConvexHull](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.ConvexHull.html) describe extreme points and hull interfaces.
- The cache is a test of the inequalities above. We make no priority or novelty claim. See also [supporting plane bounds in collision detection](https://graphics.stanford.edu/~jgao/collision-detection.html).
- Use [Poly Haven](https://polyhaven.com/our-api) metadata and [CC0 assets](https://polyhaven.com/license). Publish input identifiers, authors, hashes and derived statistics. Keep the fetched binary buffers out of the repository.
