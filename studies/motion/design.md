# Motion behind a wire guard

**Question.** If a rigid surface rotates behind thin stationary wires, what does previous-frame object motion buy over camera motion alone? How much depends on testing whether the old color is still usable?

This is an internal prospective design, written before generating the sequence or comparing reconstruction errors. The earlier [motion checklist](../../skills/realism-lab/references/temporal.md) and the literature motivated the study. A single constructed scene can reveal failure modes. It cannot establish the best renderer, a universal temporal filter, or a preference ranking.

## Capture

Model a desk fan with solid blades, a thin guard, a fixed support and a textured background. Use one geometry and lighting setup. Render four cases, stopped, moving camera only, spinning rotor only and both moving. Use 72 instants at 30 Hz, one rotor revolution and one smooth, reversing camera cycle in the relevant cases. Keep shutter blur, depth of field, exposure adaptation, dynamic resolution and animated sampling seeds off. Reuse rendered frames when poses are identical.

Generate each source frame at 1920 × 1080 with Cycles. Save its display-transformed RGB and geometric position and object class for reprojection. A fixed 3 × 3 mean of the displayed samples gives a 640 × 360 reference. Take a single phase across each 3 × 3 block as the lower-resolution input, cycling through nine offsets. Use row-major phase indices `4,0,8,2,6,1,7,3,5`. Repeat with phase starts 3 and 6 as sensitivity tests. This is controlled decimation of already rendered pixels. Light transport, filtering, denoising and the source sampling footprint differ from native one-sample rendering. Source values are shared between target and input. No exposure matching or comparison tuning per frame.

## Reconstruction

- Evaluate the current sample alone. Then use 7/8 previous color with 1/8 current color at a fixed location, with camera reprojection, and with camera plus rigid rotor reprojection. The history starts empty. Bilinear history lookup, no sharpening. Discard out-of-bounds history.
- Derive screen displacement by projecting a world point with current and previous camera transforms. For the rotor carry that point through the inverse current and previous object transforms in the full-motion cases. Apply previous minus current displacement to the nominal pixel center. Direction is current to previous. The moving sample location itself is not object velocity.
- For each of camera-only and full motion, compare four history rules. Use no validation, a relative depth rejection, a current 3 × 3 RGB range clamp, and both. For depth compare the expected previous camera-space depth to the nearest previous sampled depth with the phase offset accounted for. Reject beyond 0.5% of expected depth. Also test 0.2% and 2% in the combined-motion case. Do not use the class as a history acceptance condition.
- Keep the current first nine frames for warm-up only. Compare frames 9 to 71 inclusive, using time 8 for the first temporal difference. Record every method by frame, region, case and phase start. The static case should give identical outputs for all motion choices at the same validation setting. The camera-only case should give identical camera and full reprojections.

## Tests and decision

The primary comparison uses simultaneous camera and rotor motion with no validation. Compare camera-only to full reprojection at **rotor transitions**, pixels where the number of rotor samples out of nine has changed by at least three since the previous frame. This mask is screen-space turnover. It does not claim every marked pixel is a disocclusion. Also report the full frame and pixels where at least one reference sample hit the stationary guard. These regions can overlap and do not depend on the tested history rule.

1. Report mean absolute error in displayed RGB code values (0 to 255) against the per-frame reference.
2. Report mean absolute error of the signed consecutive color change at fixed screen coordinates, also against the reference. A stable wrong color can pass this second test. Check both measures.
3. Pool weighted by the contributing pixels, then channels. Keep all three phase starts. Report counts, separate phase results, corresponding negative controls and any sign reversals. Empty masks carry no score. Inspect a normal-speed clip and matched frozen frames. Correlated pixels and repeated paths are not independent draws.
4. Call object motion alone helpful on this primary test only if it lowers **both** pooled errors. Evaluate validation separately even if that criterion fails. Report the same motion comparison with both validation rules enabled. Report the cost of a stronger rule in terms of increased errors elsewhere. A conclusion about runtime cost would require an engine timing study.

### Background

[Yang, Liu and Salvi](https://onlinelibrary.wiley.com/doi/full/10.1111/cgf.14018) distinguish accumulation and history validation. [AMD's temporal reconstruction manual](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-temporal/) and [Epic's visualization guidance](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-in-unreal-engine) describe motion inputs and disocclusion checks. We test deliberately small reconstruction models here. For capture, see the Cycles [data passes](https://github.com/blender/blender/blob/v4.5.11/intern/cycles/kernel/film/data_passes.h) and [camera-space depth](https://github.com/blender/blender/blob/v4.5.11/intern/cycles/kernel/camera/camera.h).
