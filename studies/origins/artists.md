# Start with a choice an artist made

[Plan](plan.md) · [Compare the four routes](README.md)

An AI reader inspected production material before looking at the game guides. We retain the reader's order here. These are proposed tests on new scenes. We have no measurements from the referenced games.

## A1 · Can you still follow the shuttle in two colors?

Search `Lucas Pope dither camera sphere screen moving`. [The November production log](https://dukope.com/devlogs/obra-dinn/tig-32/) compares motion warping, screen offsets and a spherical lookup. The final display modes change more than one variable. The [pixel guide](../../skills/realism-lab/references/pixels.md) follows samples across a pan. Our [32-color road study](../palette-motion/) could narrow the difference between two inks. What if the display must use only black and white?

Pan across a loom. Follow a shuttle past two stationary pegs at different depths. Compare a screen-fixed threshold pattern with the same pattern shifted along the pan. Try an offset of screen width times yaw change divided by horizontal field of view, rounding to pixels and following the scene. Match the output at zero yaw while the shuttle still moves. Track surface changes, screen changes and local ink coverage separately. Exclude newly visible surfaces from temporal matching but count them. Ask which peg the shuttle tip passed first. A quieter background loses if the moving tip becomes hard to follow. Preserve sampling and thresholding to isolate scale. Reserve a sideways camera move and an independently rotating wheel near the edge. A uniform offset only approximates perspective.

## A2 · How small a stud deserves its own normal?

Search `2D games artist hand drawn normal maps lighting pixel art`. [Keith Duke-Cox](https://www.gamedeveloper.com/art/adding-depth-to-2d-with-hand-drawn-normal-maps-in-i-the-siege-and-the-sandfox-i-) discusses small tiles, painted light and one-pixel studs. He names [Gwenaël Massé's work](https://www.gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-) as an influence. Count the lead as one lineage for this search.

Move a lantern across a tiny painted boiler against the direction of painted light. Compare broad normals with the same map plus facets on one-pixel studs. Lock strength, palette, sampling, scale and the unlit painting. Turn off the moving lamp to recover identical controls. Record contrast reversals, flicker and authoring effort. Ask which marks look raised and which are paint. Keep fine detail only when identification improves without distracting flashes. Try uniform base color. Reserve a mirrored gauntlet under two lamps after [checking the tangent sign](explainers.md). A static tile cannot test deformation. [Check the material import](../../skills/realism-lab/references/surface.md) before varying the drawing.

## A3 · Two matching faces, two different glances

Search `アニメ 3D キャラ 目 視線 セルルック 制作`. A [Japanese production report](https://gamemakers.jp/article/2025_05_22_103962/) and the [artist's presentation](https://www.slideshare.net/slideshow/guilty-gear-xrdtips-124324946/124324946) discuss eye shape and apparent gaze at difficult angles. The [contact guide](../../skills/realism-lab/references/contact.md) separates catchlights and gaze. Here we can leave both rays fixed and change the opening.

On an original ferryman, compare tilting a flat eye opening with recessing its outer corner. Match near-to-far aperture ratio at three-quarter view. Record residual mismatch. Keep the frontal pose, pupils, lens, lighting and targets. Orbit under the brow. Measure inner white and iris coverage. Ask which of two lamps the ferryman watches. Reject an adjustment that hides the far iris or produces more misreadings. Remove catchlights and verify target rays. Reserve a close upward glance behind glasses during a blink. Stylized proportions need their own checks.

## A4 · Does the rain darken a patch twice?

Search `game artist character mud system shader wet clothing`. [Phillip Jenné](https://phillipjenne.artstation.com/projects/YG0RaY) describes excessive darkening when wetness followed a deposit. [Magnus Evertsen](https://impact.artstation.com/projects/0lRy3E) documents several effects on a customizable outfit. We adapted the question to clay. The formulas are our isolation test.

Cover a pack and its brass clasp with damp red clay. Define a linear base color `S`, damp clay `D`, coverage `m` and a wetness factor `k`. Compare `A = k((1−m)S + mD)` with `B = (1−m)kS + mD`. The extra light in B is `m(1−k)D`. The versions must match wherever there is no deposit or where `k = 1`. Keep highlights and roughness fixed.

Turn from shade into side light. Check linear color before display mapping, then clipped dark areas and hue away from highlights. Ask if the player can distinguish clay from paint and cloth from brass. Drop B if its clay glows or obscures the wet boundary. Reserve silk over lacquer in warm shelter. The original material and the time history of the deposit both matter. Compare the existing [layers guide](../../skills/realism-lab/references/layers.md).

**Set aside.** [Sumzap's rain shader account](https://tech.sumzap.co.jp/entry/toon-character-rainy-look) is relevant to attaching drops to a face, but its demonstration subject is a virtual presenter. We kept this route focused on named games.
