# Reflections from a room the size of a texture

The train sits on green felt in a room with shelves, lamps and windows. A straight brass strip should respond differently from a patch of worn paint. [Build a room](workroom.py) in Blender, capture its incident light once and prefilter it for different surface roughness values. Do not ship the room geometry. For the still-moving train reflected in water keep the [separate mirror](reflection.md).

## Build

From the repository root with the [regular dependencies](README.md), put Blender 4.5 on the path for the first command or use its absolute executable. The reference used Blender 4.5.11 LTS, Cycles on CPU with 32 samples and denoising.

```sh
blender -b --factory-startup -t 6 --python-exit-code 1 -P studies/line/workroom.py
node studies/line/filter.mjs
node studies/line/light.mjs --local
node studies/line/lookup.mjs --local
node tests/radiance.mjs
```

This generates a 1536 × 768 panoramic EXR, a raw scene-linear RGB dump and a display preview in `.local/line`. The [filter](filter.mjs) reads the float dump, bottom row first. The camera faces Blender +Y. In the game this maps to −Z at the centre and +X at the right quarter. Keep the preview out of the lighting pipeline. The largest linear channel in this render was about 61.3.

To inspect the result, bundle and serve the layout as described in the [build notes](README.md). Use `layout.html?workshop` and hold a frame. The button switches both the backdrop and the reflection source. The reflected light uses the same direct sun, broad diffuse fill and shadow map in both versions. The room is an authored source of colours and shapes. The key and fill are separate art controls, so this is not an energy-calibrated match to Cycles.

## Check the filtering alone

[The sampler](../../skills/realism-lab/scripts/radiance.mjs) uses a GGX half-vector distribution, with view and normal equal. In this case, if `t` is the cosine between normal and incoming light, the squared half-angle cosine is `(1 + t)/2`. Consequently the cosine-weighted prefilter has a simple independent reference. For every cell above the horizon, sum its linear radiance times

```text
t × cell_solid_angle / (1 + (roughness⁴ − 1) × (1 + t)/2)²
```

and divide by the total of those weights. Constants common to all cells cancel. [The check](light.mjs) uses all 1,179,648 source cells and their centres for each of 192 sphere directions and 19 roughness values. This is a finite quadrature on a rendered image. It excludes the surface BRDF, geometry, parallax, reflected occlusion and the final display transform.

Use three lookup methods against the **same** reference.

1. Read the sharp 512 × 256 layer at every roughness.
2. Construct area-weighted half-size levels from the original. For each roughness pick the best single integer level of nine **after seeing** all 192 targets. This gives the discrete box filters favourable conditions. It omits fractional-level fits.
3. Read the final packed texture with bilinear interpolation and a linear blend in perceptual roughness across the eleven layers. The middle values between layers test a separate error source.

Sum absolute errors over directions and RGB components, then divide by total reference radiance. Lower is closer to that integral.

| Roughness | Sharp | Best box | Filtered |
| ---: | ---: | ---: | ---: |
| 0.10 | 10.932% | 5.466% | 2.208% |
| 0.15 | 20.841% | 8.048% | 2.005% |
| 0.20 | 28.707% | 8.992% | 0.432% |
| 0.25 | 35.216% | 11.525% | 1.546% |
| 0.50 | 52.562% | 13.856% | 0.196% |
| 0.75 | 59.993% | 11.138% | 0.173% |
| 1.00 | 63.587% | 14.807% | 0.145% |

[All values](light.json) include each box level's error. At 0.10 the filtered version improved on the sharp one in 161 of 192 directions. Bright pins remain difficult. The 0.25 result is worse than either adjacent stored level. Interpolating radiance in roughness does not exactly interpolate a lobe. Inspect smooth brass at grazing angles too. The view-aligned approximation misses elongated highlights.

## Check the packed texture in the browser

Use one 520 × 488 RGB9_E5 texture, 1,015,040 bytes. Allocate higher resolution to sharper levels. Let the left and right texel borders wrap across longitude. Duplicate the pole rows. A single linear read per adjacent level can now cross the seam. [The shader](../../web/line/room.glsl) approximates the first wall hit with a box and samples toward that hit from the original capture point. It fades the correction near the boundary. This cannot recover the backs of books, moving foreground objects or new visibility from distant positions.

[The upload test](lookup.mjs) sends 1,449 direction and roughness pairs, including the seam and both poles, through the actual WebGL2 texture sampler. Compare the linear float target with a CPU read of those packed bytes at double precision. Total absolute error divided by total CPU radiance was 0.000209 on RTX 4060 / D3D11 and 0.00000134 on SwiftShader. Largest channel differences were about 0.00579 and 0.000046 respectively. Add `--device` to use the D3D11 configuration. The [portable tests](../../tests/radiance.mjs) also check a uniform sky, a directional ramp against a separate ring integral, direction conventions and 65,536 RGB packing round trips.

See [the portable guide](../../skills/realism-lab/references/surface.md#does-the-reflection-belong-to-the-room) for sources, the reusable kernel and alternatives.
