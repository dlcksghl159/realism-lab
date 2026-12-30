# The quiet pearl

[Move the light](https://dlcksghl159.github.io/realism-lab/glaze/) · [Open the standalone file](index.html) · [Measurements and checks](bench.md) · [Original test plan](plan.md)

A tea caddy has a row of tiny dots. One is a deep cut almost filled by glaze. Another could be dark clay inlaid flush. Both can have the same painted color. **Which dot should catch a moving light?**

![A pale green tea caddy with a carved lotus spray on a dark tabletop. A white strip reflects in the row of dots around its shoulder.](caddy.webp)

Follow the point in the middle of the row. Leave the lamp at −3.5° and look at the two enlargements. The left one copies the depth cut into the clay. The right one reflects from the surface left after filling. The first attempt puts a bright wire loop around a soft dot.

![The saved first attempt has a thin white half-ring. The target has a broad, soft patch on the right flank.](first.webp)

The 0.180 mm cut still exists. Extra glaze fills 0.150 mm of it. The air sees only a **0.030 mm depression**. In this example the deepest color is at the center, where the surface has zero slope. The reflection turns on either side.

## A small measurement before painting the map

Inspect a close view under a narrow light. Mark two points, each halfway from the center to an edge. Move the light and note its angle when each point shines brightest. Here the left and right peaks fall at +4° and −4°. Knowing the sphere’s curvature, the [reflection geometry](bench.md#recover-a-slope) puts the depression near 0.037 mm.

In the live study, choose **Fit the outer surface**. The ring softens. Keep clicking the green button to test the same estimate on other finishes. Turn off the strip to see how much of the studio picture comes from the fixed window. In the pixel rows below, turning off the strip leaves exactly the same paint in both rows.

The first picture is an illustration. The numbers come from an isolated horizontal section with fixed paint and a white light. One trial covers 64 held-out light directions. Each row below combines four grid positions and two beam widths, with the dot three pixels across and eight samples per pixel.

| Pooled cut | Mean error | Step error | Worst step | Side flips | Misses |
| --- | ---: | ---: | ---: | ---: | ---: |
| Copy the cut | 0.09465 | 0.01526 | 0.16440 | 29 | 1 |
| Smooth sphere | 0.03102 | 0.00961 | 0.33028 | 264 | 20 |
| Fit the outside | 0.00725 | 0.00239 | 0.11139 | 1 | 1 |
| Known outer depth | 0.00014 | 0.00006 | 0.00224 | 0 | 0 |

Errors are in linear reflection units. Step error measures the error in the signed change from one angle to the next. Of 512 angle and grid combinations, 285 had distinct flank pixels with enough reference contrast to count. A flip puts the brighter flank on the wrong side. A miss removes the difference.

**The average hides a bad choice.** Smoothing lowers both mean errors compared with copying the cut. It also flips 264 of those 285 contrasts. A tiny glint can travel the wrong way while the overall image gets closer. The fit improves both means in all eight comparisons against either shortcut at this size.

## The same color fails three ways

![Three pairs of enlargements. On top the reused profile misses a bright spot. In the middle it invents one on an inlay. At the bottom the exact shape leaves the surrounding reflection too sharp.](transfer.webp)

Each pair shows the proposed map on the left and the modeled outer surface on the right. The same pigment term is used in every row.

1. **Deep cut, −18.5°.** The original estimate misses the flash. This cut is 0.285 mm deep with the same 0.150 mm of extra glaze. Both peaks move to about ±18°. A fresh estimate gives 0.13528 mm. At three pixels it cuts the mean error from 0.07526 to 0.00129 and step error from 0.01359 to 0.00081.
2. **Inlay, −3.5°.** The old estimate invents a dent. At nine pixels it reverses all 267 eligible side comparisons. A smooth outer map and the constrained local estimate tie, so keep the smooth map.
3. **Satin, −3.5°.** Even the exact depth leaves the surrounding reflection too sharp. Letting the reflected blur grow toward the shoulder cuts three-pixel mean error from 0.01814 to 0.000096 and step error from 0.00669 to 0.000022. This diagnostic supplies the known gloss field. The two peak angles alone cannot recover it.

There is a second control in the [sweep](sweep.tsv). **Light fill** keeps the first clay cut and leaves only 0.045 mm of extra glaze. Its painted dot is lighter. Its reflection agrees exactly with the deeper cut because both leave the same 0.135 mm depression. Copying the clay now beats smoothing on both means in all eight three-pixel comparisons. Fit the surface that survives the firing.

## The pixel that forgets

At one pixel across and one shading sample, the pooled fit loses to smoothing on both errors in four combinations and ties in the other four. With eight shaded samples it wins seven. It still loses on a centered pixel under the broad light. Even exact geometry at eight samples produces 15 flips and three misses among 208 eligible comparisons for the deeper one-pixel dot. **Coverage, shape and gloss need separate checks.**

The third panel asks a harder question. Can a perfect sweep distinguish a raised bead from a hollow? On a flat patch, a centered aperture receives the same mix of left and right slopes from both. They exchange positions inside the pixel. Every angle matches, even with a second light at half power on the opposite side.

Move the aperture a quarter pixel. The narrow-light traces now differ by up to 0.07082. Resolve just the left flank and the gap reaches 0.51126. Put the centered aperture back on the curved body and the gap reaches 0.07250. The [symmetry argument](bench.md#what-a-pixel-can-forget) depends on the patch, footprint and illumination.

## How close is the lamp?

There is an important limit to that result. A pixel keeps no record of where its slopes were **when every point receives the same light direction and strength**. Bring a small source close and each slope meets a different ray.

The fourth panel runs a [separate follow-up](near-plan.md). A square pixel covers the whole dot. A game-style glossy coat under parallel rays still erases the sign completely. Moving a point lamp on an arc of radius 20 mm gives a largest gap of **0.09415** in normalized return. A second integral over the disk gives 0.09405. At 500 mm the same test gives only 0.00452.

A closer object also receives more light. Is that the whole effect? At 20 mm, freeze the direction across the dot and vary only the distance falloff. The largest gap drops to 0.00210. Freeze the falloff instead and let the rays fan out. The gap reaches 0.09476. The direction change accounts for most of the separation here.

Even the brighter shape changes with angle. At +0.5° the hollow is brighter. At +18.5° the bead is brighter. A nearby inspection lamp can reveal something that disappears when a game replaces the lamp with a single direction across the prop. [See the crossed controls and their limits](bench.md#square-pixel-under-a-point-source).

## Take it into a game

- **A 2D sprite.** Keep the color layer. At a close scale draw both flanks in the normal field and check the light from each side. If distant art only gets one sample, try a smooth dot at every quarter-pixel phase. If the side matters to the shot, give the mark enough space for both flanks or bake separate light responses for the intended views.
- **A 3D prop.** Keep the body curvature. Store a mask for the colored fill and a signed residual height for the polished surface. A smooth inlay can share the body normal. Only add a regional gloss mask if measured highlight widths change. Test a moving light before exporting the reduced levels of detail.
- **When buying more samples.** Average the shaded returns over the footprint. The [earlier sweep](../sweep/) addresses filtering when the material maps are already known. Extra taps cannot rescue a map of the wrong interface.

This is a constructed example with an original vessel and invented dimensions. It establishes an optical ambiguity and several errors under a specified renderer. Player recognition, visual preference, real glaze chemistry and hardware cost remain open.

[How the workshop, museum and rendering accounts fit together](bench.md) · [Replay the checks](bench.md#replay)

Code is [MIT](../../LICENSE). Writing, data and original artwork are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by Realism Lab.
