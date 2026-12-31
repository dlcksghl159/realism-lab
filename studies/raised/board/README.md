# High or hollow?

[**Turn the board**](https://dlcksghl159.github.io/realism-lab/raised/) · [Single file](../../../skills/realism-lab/scripts/raised.html) · [Source](../../../web/raised/) · [The observations that led here](../)

[![A brass game board with three engraved stones and fractured blue ice. The same center stays high after a half-turn. The right view also adds steps and tilts toward us.](turn.webp)](https://dlcksghl159.github.io/realism-lab/raised/)

In this illustration the right board has a different scale, a 39° tilt and steps. To tell which change matters, try one at a time.

## A two-minute art check

1. Look at the middle tile. Is it above or below its neighbors? Is it ice or stone? Uncertainty is a valid answer. You can skip straight to the board.
2. Revisit one answer. A **frozen picture** turns the whole painting. Choose **On the map** and add a step. Watch the little flight on a half-turn and a tilt. Then keep the light fixed on screen. Which choice would still make sense if you could see the sun?
3. Try stepping onto stone. Repeat from another approach. Hide the materials to inspect the heights in isolation. This also disables stepping. A treatment can clarify the relief while removing the information needed to pick a route.
4. Below the controls, mark the differences between two plain boards. One is a hill and one is a pit. Remove steps and tilt. **The drawings inside the circles can match exactly.**

The five stills use one painted board. The first heading is drawn from 24 in steps of 15°. The other four are a shuffled repeat, ±60° and 180° relative to the first. Revisiting the same angle uses the same source and rotation. The six neighbors keep their materials. Choices live in page memory and disappear on reload or a new board. There is no score or submission. Changing a previous answer is allowed.

This is a demonstration. Remembering the first answer, using landmarks, seeing earlier views in sequence and reading a description can all affect later choices. We did not test this board with players. The [published human judgments](../methods.md) concern different pictures.

## Why can the tiles match?

Ignore the decorated rim. On the neutral board each hexagon has a flat cap at height +28 or −28. The bevel runs 30 units to a level joint. If `e` points outward along a face, the normal is proportional to `(h e.x, h e.y, 30)`. At a matching screen position after a half-turn the **local** face points the other way. Negating the height and the face direction together preserves the normal in board coordinates. With light fixed to the map the diffuse term is unchanged. Look straight down with orthographic projection and height drops out of position too.

Tilt by angle `t` and the projected vertical coordinate contains `−z sin(t)`. Two opposite cap heights now separate by `56 sin(t)`, about 31.3 units at 34°. A screen-fixed light changes the dot product instead. Painted materials add many other cues. The ice is layered artwork with a highlight, without optical transmission.

## One misleading comparison

At 0° against 180° we first gave both boards stairs on the same local edge. That puts the flights on opposite sides of the picture. We moved the second flight to the opposite **local** edge to align the landings on screen. Rise, shading and cast shadow can still differ. Moving the stairs back would increase the count in **every one** of the 216 comparisons across browsers, sizes and angles.

| Opposed heights at 800 × 800, starting at 0° | Chrome 159 | Firefox 146 | WebKit 26 |
| --- | ---: | ---: | ---: |
| Plain, half-turn | 0 | 0 | 0 |
| Steps at opposite screen edges | 10,547 | 10,547 | 10,862 |
| Steps at the same edge | 7,422 | 7,420 | 7,506 |
| Tilt both by 34° | 95,191 | 95,143 | 99,969 |
| Tilt and aligned steps | 98,709 | 98,661 | 103,427 |

Each count covers 321,696 pixel centers inside radius 320. We compare RGB bytes in the canvas before CSS scaling. The renderer draws larger images and uses each browser's canvas resampling. A pixel counts if any channel changes. No visibility threshold is implied.

**Equal counts can hide a different change.** In Chrome at the same start, inverting the heights and turning 60° under map light changes 121,116 pixels. Inverting them and turning 180° under screen light changes exactly as many. Count only pixels where at least one channel differs by 32 or more and the counts split to **119,300 and 80,490**. The maximum channel change goes the other way, 136 and 148. The count alone cannot tell us which picture helps a player choose.

## An error we missed at 0°

A repeat matched in all 216 conditions. The plain opposite pair initially matched at 0°. Testing more angles found small differences in **96 of 216** conditions, up to 96 pixels in Chrome, 121 in Firefox and 369 in WebKit. Tiny floating point changes in where an edge crosses a sample can hand that sample to the other face.

We changed only the four span boundaries. For an edge at internal coordinate `x`, the first included sample, or the first excluded one on the far side, now uses `ceil(x − 0.5 − 10⁻⁹)`. This resolves near ties consistently. Geometry, interpolated attributes, output colors and the comparison threshold stay unchanged. All 216 plain pairs then matched, and the stair, tilt, smaller turn and screen light comparisons still showed differences. This test covers the specified views and sizes. It gives no guarantee for other geometry or extreme coordinates.

[Raw spans](chrome.tsv) · [After the change](chrome-fixed.tsv) · [Firefox before](firefox.tsv) / [after](firefox-fixed.tsv) · [WebKit before](webkit.tsv) / [after](webkit-fixed.tsv)

[Reproduction and file format](replay.md) · [Back to the study](../)
