# Keep the edges and price the extra samples

[Protocol](sampling-plan.md) · [Development samples](sampling-first.json) · [8× width and height reference](sampling-high.json)

- The unmodified Light view had mean absolute changes of signed error of 15.19 and 15.05 luma levels in the two character regions. Raising the normal-variance coefficient and its cap alone gave 14.63 and 14.58. It also raised the spatial error slightly. The problem reaches beyond the shading lobe.
- At native size, 4× coverage with a stronger roughness response and a limited cross-shaped filter (`mix4`) gave 8.87 and 8.66. Its ratios of total local contrast to the reference were 1.001 and 1.009. In the blade region the ratios were 0.982 and 1.021. The brightness-biased variant was slightly more accurate spatially on the actors but required changing the HDR storage of the scene. It did not improve the change error. Choose `mix4` to compare with ordinary MSAA.
- When we cannot afford extra samples, compare `low`, which uses the stronger roughness response and filter alone. It gave 12.49 and 12.48. This can soften a blade. In the small sword regions, `soft` alone had better change scores. Keep that control.
- Doubling both dimensions and then taking four coverage samples at each high-resolution pixel (`grid4`) gave 5.82 and 5.82 in the character region. The intermediate target has four times the area before accounting for multisampling. Reserve this setting for comparison and offline renders.
- These are approximate references. Against a larger grid of 8 × 8 independently shaded subpixels even the 4 × 4 reference has change errors of 3.25 and 3.35. Both are regular grids. Agreement between them cannot prove they captured very small details.

Compare the locked candidates on the reserved clips. Check the error in a large view separately at 1280 × 720, including the ground and pavilion outside the characters. Then measure warmed GPU time with the main rendering passes. Do not claim the costs for an actual handset from this test.
