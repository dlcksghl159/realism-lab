# Does the lens survive a change in orientation?

The game sets focal length against the short axis of a virtual gate. The first blur pass always assumed a vertical gate of 24 mm. Those rules agree in landscape and disagree in portrait. Separate this error from changes in scene visibility, depth and postprocessing.

## Blur and framing

1. Fix the active gate's short side to 24 mm. Pair 1,280 × 720 with 720 × 1,280 and use identical camera orientation, scene time, lighting, focus policy and focal dial. Check 105, 175, 235 and 319 mm at f/3.5, f/6.3, f/11 and f/22. Match the central 720 × 720 view. Keep a control that always infers the lens from a 24 mm vertical gate. Cover normal framing and closer detail.
2. Check the focal length passed to the shader. Project the same landmarks, including an eye, the bill and the feet. Measure a depth of 1,120 mm, the eye depth and 4,500 mm with the thin-lens radius. Record the unclamped result, the background cap and the corresponding pixel radius. Test the shader math against an independent image-distance construction.
3. Record average absolute differences in the center square on the same grid. Also measure the average absolute difference between adjacent channel samples in the two side strips of that square, and in a small crop along the clearer eye. Inspect a pair of frames. Keep the same grade and grain path for the visible comparison and repeat with the grade and grain disabled for the numeric comparison. Frame-relative effects such as the vignette will otherwise change with orientation. Different mip chains, edge clamps and the blur approximation may still affect the result.
4. Try the corrected aperture sweep with the same viewport and scene before and after enabling lens blur. Check whether changes favor the bank over the eye. State how exposure, subject blur, the focus point and translucent foreground are handled. These are display-code and geometric comparisons. They cannot establish viewer preference.

## Water

Set a fixed view on the entry and another on the exit. Compare a sky-color approximation to a mirrored scene in the actual shot, preserving surface ripples and spray. Check for a visible contribution from objects that should be below water using a paired probe with an emissive marker. A mirror camera without an oblique clip plane is a diagnostic control. Include above-water and below-water cases. Measure what reaches the reflection target separately from what survives the Fresnel mix, ripple distortion and lens pass.

Use [GPUOpen on depth of field](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/), [GPU Gems on foreground handling](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field), the lab's [mirror projection](../../skills/realism-lab/references/mirror.md) and inspection of the rendered frames. Preserve both measurements and the assumptions behind the gate.

## Follow-up after the first pass

Most of the residual in the 105 mm, f/22 picture moved when we changed the bank resolution or disabled reflection. Test a half-resolution bank, a half-resolution reflection and 40% dimensions for foreground and bright points. Also express the surface distortion relative to the short axis. Test each change separately. Check the final pair on all 16 initial settings. The control and corrected camera in each comparison share the same gate policy except for the explicit fixed-height condition.

Try the previous and revised grids at 1,920 × 1,080, 1,366 × 768, 844 × 390, 926 × 428 and 1,024 × 768, each swapped to portrait, with the short-side gate. Keep 105 and 235 mm at f/6.3 and f/22. Report each size even if it gets worse. These dimensions test the portability of a sampling choice after using the 1,280 × 720 image to tune it.

## A changing grid can defeat the first correction

Four of the 20 additional shots regressed. A half-resolution texture can have a different pixel phase after swapping width and height. A 422 × 195 target centers one axis between texels and the other on a texel. Also, an aperture kernel can hit the edge of the shorter dimension.

Test a centered padded projection with a matching texture transform. Try aligned dimensions alone and then a border for blur. Repeat the first sweep and all additional sizes. Add three more pairs at 1,534 × 864, 1,170 × 540 and 1,278 × 718. Keep the same 105 and 235 mm lenses and f/6.3 and f/22 for these pairs. Record target dimensions and separate work for the affected passes. Compare full application draw time with synchronization at two resolutions. Keep the earlier result even if a second adjustment helps.
