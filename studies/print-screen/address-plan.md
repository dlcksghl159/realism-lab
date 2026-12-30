# After seeing the first sweeps

30 December 2026. In the [first measurements](results.tsv), the front-facing card favored two or three rear texels at different camera distances. With two, no rear sample survived at rest at depth 240. With three, that happened at 360. A one-texel control lost the entire rear mask at some poses at 480. Exact totals on the [patch](crops.tsv) do not settle which address to use in a shot.

## Test the address separately

Keep the same half-alpha task, moth, supports and foreground votes. Compare a two-texel checker in the material with a two-pixel checker after projection. At each address try a zero or one unit horizontal phase shift. This 2 × 2 design separates changing phase from changing the address. Include a one-pixel checker after projection as an additional control. Reuse the one-texel material result. These screens may be too regular for a production look.

- On the two sprite pans, measure which rear tests change at **the same painted texel** from one view to the next, before any occlusion. Also measure the rear contribution as before. This answers a different brief if the pattern belongs to the artwork.
- On the complete patch, offset only the rear screen origin horizontally by 0, 1, 2 and 3 pixels. Also offset all three together. An odd relative offset is expected to break the one-unit correction at a pitch of two. One-pixel checks should resist these integer shifts under the chosen front and middle patterns.
- For a new camera path, keep horizontal displacement at 3.5 source texels. Move from depth 251 to 711 by 23 per observation for 21 poses. Use all three existing yaws. None of these depths occurred in the previous sweep. Include the two- and three-texel artwork as baselines. Use the same mean absolute error and peak change measures. Report the support sizes and all comparisons even if no address wins everywhere.

If the pattern stands for printed holes, it should stay on its own texels. If the intent is half opacity, area and motion of the resolved layer matter. If two drawings replace one another, a pixel that should be solid needs one owner. None of these gauges measures how good the drawing looks.
