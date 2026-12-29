# Four ways to store the same finish

[Switch the filter](https://dlcksghl159.github.io/realism-lab/bench/#brass) · [Material writer](fields.mjs) · [Triangle test](verify.py) · [WebGL reader](viewer.js) · [Godot readback](paint.py)

The locomotive has 20 roughness and metalness pairs. A new draw group for every pair on every part gave us 75 submissions. We tested a texture that maps each pair to one row. The horizontal coordinate selects ambient visibility. A separate material handles the lamp. This keeps a common material across most of the 13 rigid parts. The exported GLB grew from 5,493,652 to 6,010,080 bytes. In the isolated full view, submissions fell to 14. We did not time the frames.

| Linear filtering at level zero | Forced trilinear mip sampling |
| --- | --- |
| ![Red visibility, green roughness, blue metalness at base resolution](../../../docs/bench/metal-linear.png) | ![Contamination between unrelated materials with mip filtering](../../../docs/bench/metal-mip.png) |
| ![Engine lit under a fixed environment at base resolution](../../../docs/bench/lit-linear.png) | ![Same environment after forcing mipmaps](../../../docs/bench/lit-mip.png) |

Look at the crown of the chimney and the front face of the boiler. The bright false colours make a channel change easier to see than in the lit renders. The images are unscaled 1024 × 576 WebGL captures of the **packed** model. All counts below use a separate control with per-material factors.

## What changed

- **Factors.** Each roughness and metalness pair gets its own material. Ambient visibility uses a horizontal ramp. The GLB with editable factors is included in the kit.
- **Rows.** The red channel stores visibility, green stores roughness and blue stores metalness. Each triangle uses a constant V at a texel centre. The lookup is linear data. Each row can be completely different from its neighbour.
- **Split.** The same lookup with the original grouping. This separates the lookup from submitting groups in a different order.
- **Separate.** An additional UV set reads visibility, keeping the other channels constant along a triangle. This helps isolate what caused the differences. In the Godot 4.8 test the mesh had a second UV set while the inspected first material reported `ao_on_uv2 = false`. Verify which UV the material actually reads on your importer.

A separate Python reader reconstructed per-corner position, normal, linear colour, visibility, roughness, metalness and emission. Including winding and duplicates, the same oriented triangles were present in all four representations for the full engine (140,883), small engine (46,703) and wagon (23,452). This is a check of our writer on these files. Required glTF sampling and channel conventions are documented in the [specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html).

## Two rendering paths

[Comparison script](compare.mjs) · [D3D11 results](device.json) · [SwiftShader results](software.json)

The reference uses separate factors and level zero throughout. We placed three assets at four camera views. Each count below is the number of opaque pixels with at least one channel more than **one 8-bit step** from that reference. Depth limits were initially 0.002 to 5 m. A second trial fit the planes to the shot. The main table has object sorting on. The files also include unsorted controls, per-channel counts and peak differences. The alpha masks agreed in all paired captures.

| Variant | D3D11 data | D3D11 lit | Software data | Software lit |
| --- | ---: | ---: | ---: | ---: |
| Split, level 0 | 0 | 0 | 0 | 0 |
| Rows, level 0 | 118 | 151 | 100 | 126 |
| Rows, level 0, fitted depth | 2 | 5 | 1 | 3 |
| Rows, forced mipmaps | 1,034,066 | 889,029 | 1,020,988 | 877,387 |
| Separate, forced mipmaps | 57,723 | 36,858 | 55,047 | 34,985 |
| Covered samples per row | 2,091,134 | 2,091,134 | 2,091,133 | 2,091,133 |

The split control and the depth trial suggest sensitivity to the draw grouping and depth precision. The last few pixels have not been isolated. A low overall count can still hide a large error at a single pixel. The much larger result under forced mip filtering is a stress test. Our GLB requests linear minification without mipmaps. For a regular surface texture with continuous imagery the appropriate filter can be entirely different.

## Back inside Godot

We read the imported surfaces back from all 23 files, including both detail tiers and the alternate engine. The [plan](paint-plan.md) came after spotting a small change in a UV coordinate. We checked data before the workshop applied its special timber shader or changed the material filter.

| Import | Largest local point-set distance, mm | Outside combined position and attribute limits¹ | Wrong rounded roughness or metalness |
| --- | ---: | ---: | ---: |
| Initial | 0.0200444 | 93,424 | 0 |
| Mesh compression disabled throughout | 0 | 0 | 0 |
| Disabled only for the stand | 0.0015857 or less | 0 | 0 |

¹ There were 562,515 referenced vertices in each direction, including separate material groups. For each vertex we searched in the same part for a candidate simultaneously within 0.003 mm on every coordinate and one byte value per colour, visibility and material component. The count combines both directions. The largest local point-set distance is a separate 3D nearest-neighbour comparison, independent of the colours. These are set checks. They do not guarantee an identical one-to-one pairing.

All 127 surfaces used a base image without additional mip levels in the kit. The embedded texel bytes survived. Software evaluation of bilinear level-zero sampling at the **returned** UVs kept every rounded roughness and metalness pair. Changes in mesh storage can still affect addressing. The initial position failures were confined to the long display stand. The final preset disables mesh compression only there.

[Full readback](paint.json) · [Extractor](paint.gd) · [Motion with final presets](workshop.json)

The Godot check used the resource returned by the importer. It omits the fragment shader, driver precision and illumination. The WebGL test uses a separate renderer. Neither establishes pixel parity with the custom shaders in the railway game.

[Back to the linkage](README.md) · [Reproduce the runs](reproduce.md)
