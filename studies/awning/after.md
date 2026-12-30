# What does “visible” divide by?

This additional check follows the first mask run. Its results cannot replace that run or change which canopy we select. We already know the two canopy scores, including a loss of 3,938 out of 4,634 in-frame pixels in one chosen body. Inspecting the frame suggests a different issue. A wing can be outside the image before another object covers anything.

Two measurement conventions suggest a test.

- [Virtual KITTI](https://europe.naverlabs.com/research/computer-vision/proxy-virtual-worlds-vkitti-1/) describes separate measures of truncation and occlusion in synthetic driving scenes. Its [paper](https://www.cv-foundation.org/openaccess/content_cvpr_2016/papers/Gaidon_Virtual_Worlds_as_CVPR_2016_paper.pdf) discusses the difficulty of hand labeling such cases.
- The [BOP format](https://github.com/thodan/bop_toolkit/blob/master/docs/bop_datasets_format.md) compares visible count with silhouette count. Its [calculation](https://github.com/thodan/bop_toolkit/blob/master/scripts/calc_gt_info.py) allows extra image area when producing the complete silhouette. This is a lead from pose estimation. We are not estimating a pose or importing their data.

## Additional measurement

Keep the same 96 photographs and kite bodies. Draw isolated bodies with the viewport tripled on each axis, holding the number of pixels per world-space projected unit fixed. Count the entire body, the part within the original rectangle, and their difference. A preliminary check found every vertex within 1.33 frame widths and 0.92 frame heights of the middle. Check that the outer border stays clear.

Compare the middle rectangle of this new draw with the recorded isolated count. Report differences before making any comparison with the other objects present. Preserve the earlier counts. With the same numerator from [the two towns](masks.tsv), compare the count strictly below half of the in-frame area with the count below half of the whole paper. Separate marks, other centers in the frame and centers outside. Identify changes near the boundary where rasterization differences could reverse the label. The half threshold has no special perceptual status.

No time, speed, response, audio, physics or player preference is measured. None of the sources above defines a game camera rule.
