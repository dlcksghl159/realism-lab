# Leave room for the fruit

A curved leaf can pass through a fruit while the line from base to tip stays clear. Turn the leaf and the line can report a collision where the blade fits perfectly. Both errors happen to the **same pair** on this small citrus tree.

![Two levels of detail on the same citrus tree. The taller leader leans right and a pair of orange fruit hangs directly above the fork. The distant mesh retains the same branching and fruit positions.](canopy.png)

Seed 49 at rest has 27,484 triangles on the left and 3,856 on the right. Look at the brighter of the two fruit above the central fork. The blade just over it is the example below. [The CPU renderer](preview.mjs) holds the camera, sun, shadow map settings and four ambient light directions fixed.

## Try the plant

[specimen.mjs](specimen.mjs) stands alone. It has no imports or external textures.

```js
import { specimen } from './specimen.mjs'

const close = specimen(49, 1)
const distant = specimen(49, 0)
for (const { position, index } of Object.values(close)) {
  console.log(position.length / 3, index.length / 3)
}
```

- `specimen(seed = 1, detail = 1)` uses a 32-bit integer seed. Keep the seed when switching detail. The root is at the origin, Y is up and the height is about one unit.
- `wood`, `leaves` and `fruit` each contain flat number arrays. Positions, normals and linear RGB diffuse reflectance have three components per vertex. UVs have two. Each triple of indices defines a triangle with right-handed winding. Each part fits its own unsigned 16-bit index buffer.
- Draw leaves two-sided and orient the shading normal to the viewed side. U crosses the blade with the midrib at 0.5. V runs from the base to the tip. The close mesh suggests the narrow leaf stalk and lightens the rib. For a paler underside, tint the back face separately.
- Fruit V goes from blossom end to stalk. U goes from 0 to 1 and back around the fruit, sharing indices across the seam. Use this for symmetrical detail. A unique wrap needs a separate seam. The wood group includes stalks and, up close, small green calyces. Its UVs are local to each piece.
- Fruit and individual wood pieces are closed, outward shells. Branches overlap at forks. Treat them as separate solids for export.

## Why the canopy has gaps

A fruit at every branch tip is an easy way to avoid neighboring leaves. It discards a useful feature of kumquat. A [Taiwan greenhouse study, Fig. 8](https://www.hst-j.org/articles/xml/VmwK/) counted from the shoot apex. On the first flush of growth, nodes 4 through 6 each had flowering rates above 50%. On the next two flushes the higher rates moved to nodes 2 through 4. Those observations concern flowers. Fruit survival varied strongly across flowering dates.

[World Agroforestry](https://apps.worldagroforestry.org/treedb2/AFTPDFS/Fortunella_margarita.PDF) describes alternate leaves and flowers in the angle where leaf and shoot meet. [Kumamoto University's Japanese entry](https://www.pharm.kumamoto-u.ac.jp/yakusodb/detail/006572.php) also places flowers there and describes a pale underside and narrow wings on the leaf stalk. So the generator starts potential fruit stalks at selected leaf bases, ranks 3 through 7 from the tip. It tries several inclinations, then skips a crowded site. The top spray stays free.

The [Citrus ID kumquat record](https://www.idtools.org/citrus_id/index.cfm?entityID=8628&packageID=1179) describes angular young branches, rounder old ones and more evident veins above the blade. The close mesh uses five sides on the young shoots and sixteen at the trunk, with a single pale rib on each leaf. The two sides share vertex colors.

- **Branching.** Six swept limbs and one rising leader carry 25 shoots. A shoot gets a local sequence of angles and a progression from older, drooping blades to smaller, brighter tips. Position along a stem is a useful control in [Prusinkiewicz et al.](https://algorithmicbotany.org/papers/positional.sig2001.html). [SpeedTree's leaf controls](https://docs.unity.com/en-us/speedtree-modeler/10/leaf-generator-properties) separate the pivot, parent, sky and collision settings. Here the pivot stays fixed while the blade turns.
- **Variable fold.** [Citrus ID](https://www.idtools.org/citrus_id/index.cfm?pageID=3146) relates lengthwise folding to sun exposure, with exceptions. [Common sweet oranges](https://www.idtools.org/citrus_id/index.cfm?entityID=8848&packageID=1179) can have both flat and strongly folded sun leaves. Height and distance from the trunk bias the curl here, with variation at each node. The model computes no light exposure.
- **Profile.** [UPOV's kumquat descriptors, pp. 8–9](https://www.upov.int/documents/d/upov/tg-documents-en-tg290.pdf) give Nagami and Meiwa as examples of different blade outlines. [UC Riverside](https://citrusvariety.ucr.edu/crc132) describes oval Nagami fruit, and [Singapore NParks](https://www.nparks.gov.sg/florafaunaweb/flora/6/5/6566) records a range of orange hues. The model pairs a tapered blade with a broad oval, slightly fluted rind. Scale, angles, pigments and crop load are artistic choices for a trained miniature.

Sources accessed 30 December 2026. The plant, drawing, render and test data are original.

## Clear the whole blade during layout

Make one set of leaf cross sections before choosing mesh density. Each section has center `C`, half-width vector `E` and cupping vector `B`. The surface samples follow

```text
P(s) = C + s E + |s|^1.55 B       −1 ≤ s ≤ 1
```

Keep the five coarse stations along the blade. Between each successive pair, project the fruit center `F` onto the segment joining their centers. Use the unit vector `n` from `F` toward that closest point. This picks a candidate separating plane for the interval.

```text
leaf lower bound = dot(C − F, n) − |dot(E, n)| + min(0, dot(B, n))
rind upper bound = sqrt(R² + (h² − R²) dot(axis, n)²)
```

The first line bounds the projection of every point on a section. The second gives the farthest projection of an enclosing ellipsoid with unit stem axis, half-height `h` and radius `R = 1.09 r`. Here `r` is the nominal fruit radius. The rind multiplier stays below `1 + 0.059 + 0.013 + 0.006 = 1.078` and dimples only reduce axial extent.

Check **all** sections in the interval against that same plane, including the finer samples. When each leaf bound exceeds the rind bound, the triangles between them also clear it. Their points are convex combinations of those vertices. A separate plane per row would lose this guarantee.

The generator asks for another 0.0008 units of clearance before normalizing the tree. It tries turns before shortening the blade. The bound can reject good placements. If all trials fail, it keeps the largest gap it found. Validate the returned meshes for the seeds and poses you ship.

## Where the shortcut fails

![Root-to-tip line pierces the fruit at rest while the curved green section clears it. A turn of minus 35 degrees makes the line clear the fruit and the outer blade cross it.](contact.svg)

[This section](figure.mjs) travels with leaf 43 through its base and tip. The light silhouette projects the whole blade. Only the dark strip lies in the plane. The fixed fruit appears smaller in B because the plane clips its side. The two red dots mark entry and exit, counted together as one pair. We selected this example after measuring the reversals. Component indices start at zero.

[The plan](plan.md) reserved seeds 1–8 for shaping and 41–56 for a separate test. These plants have 206 leaves and 12–14 fruit each. Test the standing pose and two rigid turns of each leaf, ±35° around world up at its base. Keep wood and fruit fixed.

Each observation is a leaf, a fruit and a pose. Compare three shortcuts against triangle crossings. Does the tip lie inside? Does the base-to-tip chord cross the rind? Do the axis-aligned boxes overlap?

| Held-out pairs | Pairs tested | Box overlaps | Actual cuts | Tip misses | Chord misses | Chord false alarms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Close, standing | 43,878 | 718 | 0 | 0 | 0 | 25 |
| Distant, standing | 43,878 | 662 | 0 | 0 | 0 | 18 |
| Close, both turns | 87,756 | 1,520 | 209 | 152 | 88 | 81 |
| Distant, both turns | 87,756 | 1,427 | 184 | 135 | 84 | 74 |

The straight chord reports **202** cuts during the close turns. That sounds near 209 until you match the pairs. Only 121 are correct. The tip test has zero false alarms across these rows and misses most cuts. Use disjoint boxes for cheap rejection. Overlap alone would flag 1,311 clear pairs on the close turns. Development seeds gave 105 close cuts over 44,084 turned pairs, with 44 chord misses and 36 false alarms.

[The independent triangle test](audit.mjs) counts a strict edge crossing through the interior of a triangle on the other surface, in either direction. Tangency, coplanar overlap, full containment and ambiguous edge contacts fall outside that test. Changing the segment and barycentric tolerances from `1e-7` to `1e-8` or `1e-6` preserved every recorded classification. These discrete poses cannot establish continuous clearance during wind or predict which design a viewer prefers.

### Moving the plant and switching detail

For a tight cluster, start with the same rigid motion for the fruit and nearby leaves. That preserves clearance within the cluster. Test independent flutter and neighboring branches separately.

All coarse leaf vertices also occur in the fine mesh, and both fruit poles coincide. The held-out turns still gave 183 cuts at both levels, 26 only close and **one only distant**. Look at seed 46, +35°, leaf 149, fruit 11.

A follow-up swapped blade and rind detail independently. That pair cuts with the coarse blade against either rind. Three other pairs cut **only** with the coarse blade and fine rind. Both matched levels missed them. Switch neighboring parts together when practical. If they can change independently, validate every reachable combination. A shared root keeps the leaf attached through the switch. Its surface can still move. If the far model uses cutout cards, check [which pixels survive](../foliage/README.md) as well.

## Replay offline

From the repository root with Node 22, run

```sh
node studies/citrus/check.mjs
node studies/citrus/check.mjs --preview
```

The [check](check.mjs) regenerates [144 rows](cuts.tsv) with [measure.mjs](measure.mjs), checks the section drawing, and repeats the mixed-detail comparison. It also tests winding, normals, UV ranges, shell closure, connections back to the trunk, leaf attachments, stalk crossings and triangle budgets. The optional second run also renders both meshes and compares decompressed PNG scanlines. Exact image checks may depend on floating-point rounding. Both commands are read-only.
