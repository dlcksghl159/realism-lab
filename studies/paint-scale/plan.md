# Test plan · how large is one painted square?

Recorded before running the geometry or image measurements.

## Why this question

In [FeitizoGames’ account of hand painting](https://feitizogames.itch.io/pack/devlog/87372/hand-painted-textures) a new mesh required new UVs. The artist stacked feather groups to reuse the paint. The wing with oversized pixels comes from [the lab’s D02 probe in Korean](../doors/probes.tsv). It is an invented problem. This study uses an original bird, geometry and paint.

The [existing camera guide](../../skills/realism-lab/references/pixels.md) checks sprite placement and the [surface guide](../../skills/realism-lab/references/surface.md) checks a mirrored seam under light. [Reedlight](../reed/transfer/coverts-plan.md) attaches a card to moving triangles. Here the material question comes first. Can two regions have equal texels per square metre and still disagree on the length of a painted step? Can the camera conceal the difference?

[Autodesk’s UV mapping tips](https://help.autodesk.com/cloudhelp/2023/ENU/Maya-Modeling/files/GUID-1CEF8A5B-1051-40F1-ACFE-F29AD066F56F.htm) discuss stacking, camera distance and intentional changes of scale. Equal step length in all directions is a **chosen brief** for the two regions in this test. A fixed-view sprite or a detailed face can have different priorities.

## Fixed cases

- Use the dorsal panel and eight congruent flight feathers. Each starts with an 8 × 24 cm rectangle. Trim the feather tips identically and keep all eight feather maps stacked on a single tile. Mirror four instances in the geometry, keeping consistent front winding. The other shapes are illustration. Use the real 128 × 64 texture dimensions and coordinates at texel boundaries.
- Give the dorsal panel 8 × 24 texels. On the feather stack compare 4 × 12 as a coarse control, 16 × 12 as an equal-area challenge, and 8 × 24 to match both axes. The first dimension runs across the feather, the second toward the tip. Only the feather UV choice changes between meshes. Redraw the motif for each tile. Measure with texel IDs to separate map scale from color and illustration.
- Report the square root of absolute texture area divided by world area, the lengths of one step along each texture axis and the shortest and longest possible unit steps on each triangle. Track UV winding separately. Compare the UV footprint with seven additional copies present and removed. Expect the coarse control to fail the area test and the 16 × 12 choice to pass it despite unequal lengths.
- In an isolated view of a real feather, render nearest texel IDs at 8 pixels/cm. Measure the entire cell containing the material mark at 3.25 cm across and 8.25 cm along the feather. Face the camera, then shorten its projected long axis by half. Expect the equal-area and matched versions to exchange projected edge lengths in that second view. Test the same UV on the opposite wing.
- Compare the three choices with a target of 10 mm per texel. For a shared uniform adjustment consider 9–11 mm acceptable in every direction. This is an example tolerance.

## Reserved cases

1. Shorten the projected long axis to a quarter. Expect the less uniform world mapping to produce a square in this shot. Treat a screen-space goal and a surface-space goal separately.
2. Rotate the distorted texture coordinates by 45° around their tile center in **texel units**. Check whether equal U and V lengths can miss a diagonal problem. This is a geometric diagnostic without repacking or rendering the tile.
3. Enlarge one mirrored pair by 25% in world space on the matched stack. Leave every UV fixed. Test whether one common scale factor still meets the allowance. Keep a collapsed UV and a collapsed face as invalid inputs.
4. Use a perspective camera with focal length 320 pixels, center depth 40 cm, principal point (40,108) and 60° tilt. Compare local derivatives on the centerline at 4 and 16 cm from the root. Check the nearest ID at every pixel center mapping inside the rectangle 1–7 cm across and 3–17 cm along. Invert the camera analytically. Compare perspective-correct and affine interpolation.

The [texture stretch work by Sander, Snyder, Gortler and Hoppe](https://hhoppe.com/tmpm.pdf#page=2) motivates the directional comparison. Their optimization treats flips as invalid. We separate a declared mirror from a degenerate map. These experiments cannot infer artist intent, certify UV layouts, predict filtering or establish a visibility threshold. Sources consulted 30 December 2026.

## Follow-up recorded after the aligned views

The aligned ID boxes match the projected edge lengths exactly. Before recommending this shortcut, repeat the front view after a 45° camera roll. Use the right feather in both 192-cell layouts. Center the 224 × 224 target at (112,112) and add 0, ¼, ½ and ¾ pixel in each direction, 16 phases per layout. Compare the axis-aligned bounding box of the same cell, its pixel count and its projected directional range. Predict that a square bounding box can conceal the stretched cell even when its coverage is close to the true projected area.
