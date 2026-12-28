# Does clearance survive an animation export?

The tapered model passed 121 poses before export. Sampling and interpolation can change the path. Check what a consumer actually receives.

## Export

For each geometry budget write three single-clip binary glTF files. All use metre units, 1 second, 31 evenly spaced keys, independently translated and rotated rigid objects. Use [glTF LINEAR](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations) for both channels. No joint hierarchy below a shared root. Check each file with [glTF Validator](https://github.com/KhronosGroup/glTF-Validator).

1. **Sweep** is a positive control. Use the wider sockets with the original uncut shell, original plate and no rise. The legs should show an intersection at some intermediate pose, with neither endpoint reporting one.
2. **Open** uses the fitted shell and plate, wider sockets, 7.2 mm of rise over the first 36% then fan travel. Use linear progress within each stage.
3. **Ease** uses the same fitted geometry. Apply 3x² − 2x³ to the normalized progress of each stage before sampling its keys.

## Import

Use Blender 4.5.11 with a 60 fps timeline and the default imported action. Sample every 0.25 frames from frame 0 through frame 60 inclusive. Test the same nine pairs as [the assembly sweep](yoke-plan.md) against evaluated world-space meshes. Use Blender BVH triangle overlap, a second implementation with different boundary behavior. Keep object pair names and counts per time. Check both for forbidden intersections and for the loss of either post coupling. Also check the actual positions of the pivots and a rotating point per cover at the endpoints so a missing action cannot pass silently.

Fail a fitted clip on any designated crossing, lost coupling or endpoint position error over 0.01 mm. Treat an undetected positive control as an invalid experiment. We do not require equality of hit counts between algorithms. Neither method checks for complete containment. Interpolation in another engine or at other instants still needs a local check.
