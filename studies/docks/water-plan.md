# What does the reflection camera see below the lake?

The new Farwater boathouse has pilings standing in water. In the first captures its launch lacks a clear waterline. The rock shader clips submerged fragments for the reflected view. The painted hardware currently lacks that test. We have seen photographs from the seven still cameras and a complete play capture. We have not measured any ID masks. Changes to shading, waves, prop geometry and foam will be kept separate from this diagnostic.

A flat mirror renders from an eye below the plane. A submerged part can block the reflected view **before the ray reaches the plane**. A sample from that face cannot describe an object reflected above the surface. See [planar reflection setup](https://dev.epicgames.com/documentation/en-us/unreal-engine/planar-reflections-in-unreal-engine) and [water surface and depth effects](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models).

## Isolate the camera

Use an isolated copy of the game with its real main and reflected cameras and depth tests. Keep the imported geometry, positions, UV cutouts and opaque occluders. Freeze the scene at its starting pose with no play input. Remove the HUD. Use a flat plane at −1.10 m, no screen-space distortion, full reflection weight, nearest sampling, no MSAA and no tone mapping in the diagnostic. Use solid colors to classify hardware seen only via the mirror.

- Black for primary geometry, sky or water reflecting no hardware.
- Red for submerged hardware from the reflection eye.
- Green for hardware above water from that eye.

First keep both classes. Then clip hardware below the lake in the reflection pass. A black background in the second frame can be a valid reveal. Check that direct geometry never acquires diagnostic colors. Report any previously green sample that is lost. Check a mirror-disabled control and the green/red channel separation.

Use all seven existing photo subjects at 960 × 540. Include a second set of **twelve** cameras on a 16 m horizontal circle centred at (0, 0, −5), targeting (0, 0, −5). Use a 55° vertical field, yaw 15° to 345° in 30° steps and alternating eye heights of 1.6 and 6 metres starting at 1.6. Positive yaw rotates the eye from +Z toward +X. Keep the production mirror scale and repeat the orbit with a full-resolution mirror to check footprint sensitivity.

## Choose

Keep the clip if the baseline exposes any submerged surfaces on at least three orbit views, the clipped pass suppresses all red samples, and at least 99.99% of original green samples survive each orbit in aggregate. Publish paired counts and retain the masks. This is a geometric validation, independent of the perceived improvement. Inspect the actual game with distortion and foam separately. A constant plane can still miss the crests of moving waves. A full pass cost needs its own test.
