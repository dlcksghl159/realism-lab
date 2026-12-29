# Improve the cheap lens

The [aperture comparison](pupil.md) exposed two weaknesses in the live image. The maximum tile error sat on the foreground reeds. The branch and the edge of the wing stayed sharper than in the sampled images. Try a small number of additional draws before asking the GPU to render the entire scene multiple times.

1. Use the same camera marks, stops, 960 × 600 crops and 1,024-view references. Include the regular helper sizes. Keep the original fast lens selectable. Hold added glow, points and grade off for the error table. Preserve the worst examples. Include images of any visible breakage even when a scalar error goes down.
2. Compare the current near-reed depth of 1,120 mm with a closer match to the scene. Separate coverage from energy. Try one or two additional depth ranges. Watch for a jump across a layer boundary. Reuse the same foreground opacity for scoring. Test switches through one moving view. Compare a change to the subject edge separately from these changes.
3. Include another set of views or stops before committing to the change. Verify the light sweep, water clipping, orientation, score and shutter again after any change to the game. Measure synchronized time and report extra storage on the chosen path. Avoid a slower path if it gives only a marginal change or if it introduces a more visible failure at the eye.
