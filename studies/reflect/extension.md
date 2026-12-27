# Exploratory follow-up on angular coverage

We noticed a possible color mismatch in a studio render of the green felt despite a reduction in the angular score. This follow-up is informed by that observation, the first fit results and five pilot renders. It uses the same 53 materials. It cannot serve as an independent confirmation.

## Prediction

Showing the shader directions outside the plane of incidence may improve broad reflected color. It can cost precision near the mirror ray. Keep the original response model and exactly 24 directions per fit.

- Compare the original `front` and the **first** distributed order `spread0` with a revised `wide` fit. Do not select among the six fits retrospectively. The first distributed order assigns the repeating angles 10°, 35°, 60° to the signed offsets in the [initial plan](design.md).
- For each of its six view and plane combinations, keep the two smallest absolute offsets, breaking ties toward the negative sign. Replace the other two directions by lights with polar angles of 25° and 65° at relative azimuths +90° and −90°, respectively. This changes both elevation and azimuth coverage of the light.
- Assess all three fits on the original held-out 180 directions and on 384 new directions. Cross view angles 25°, 45° and 70° with four view azimuths 0°, 45°, 90°, 135°, four light polar angles 15°, 30°, 45°, 65° and eight relative light azimuths 22.5° through 337.5° at 45° increments. The second grid avoids coplanar directions. It is a stress test for angular coverage, not an integration over a particular environment.
- Report scaled RMSE and unweighted linear MAE separately for each grid. Compare each material once. Show failures as well as wins. Interpret `wide` as a useful alternate check if the off-plane scaled error improves for a majority with a lower median. Report any penalty on the original test regardless.
- Render the original reference and all three fits on a sphere in one studio radiance field. Use identical orthographic projection, tangent frame, exposure, illumination, display transform and quadrature. Treat these as illustrations separate from the directional scores. Neither an isotropic model nor a single light rig can verify all material effects.
