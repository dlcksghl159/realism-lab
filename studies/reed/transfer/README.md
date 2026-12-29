# Where the wing went

[Explore the model in 3D](https://dlcksghl159.github.io/realism-lab/reed/model.html) · [Play the source](https://dlcksghl159.github.io/realism-lab/reed/) · [Study plan](plan.md) · [Skill guide](../../../skills/realism-lab/references/carrier.md) · [Rebuild](run.md) · [Blender normals](studio.md) · [Godot timing and light](godot.md) · [Geometry or texture](coverts.md) · [Frame the full turn](take.md)

[Viewer controls and tests](viewer.md) · [**Watch the full turn in Blender**](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · 9 seconds, half speed, no cuts, silent

The bird is about as long as a person's hand. In one import its left wing missed by **109 mm**. The same binary, read at its stored times, missed by **less than 0.3 mm**. Even when the wing lands in the right place, a feather can face the light the wrong way.

This is an original character transfer test. Preserve the photographer's view of the eye, the beak, the wing tip and a foot releasing its grip. The clock and the material are both part of the result.

| [![Imported wing with a black leading edge](plates/turn-raw.webp)](plates/turn-raw.webp) | [![The same pose with a continuous blue leading edge](plates/turn-fixed.webp)](plates/turn-fixed.webp) |
| :---: | :---: |
| Blender import | [Restored normals](studio.md) |

[**Download the animated kingfisher**](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · 16.3 MB · [CC BY 4.0](../../../ATTRIBUTION.md). The download is Solo with the [tinted wing tile](coverts.md), one `Return` animation and all textures inside. It has no lights or perch. File size is 16,288,124 bytes. The measurements below use the original two geometry fits before the optional texture edit.

## Which file to start with

**Solo** has a smaller file and closer agreement on the two wings, provided the viewer accepts 16 simultaneous position and normal targets per wing. **Joint** uses a 22-joint palette on each side to bring those down to four. Try Joint when target count matters or for foot planting. Count joints, keys and animated attributes together.

| One 11.2 s clip, meters, +Y up, −X forward | Solo | Joint |
|---|---:|---:|
| Bytes including 3 embedded PNGs | 16,264,456 | 18,663,740 |
| glTF animation channel timestamps, summed | 55,883 | 433,143 |
| Wing joints / morphs per side | 0 / 16 | 22 / 4 |
| Foot joints / morphs | 0 / 12 | 3 / 8 position only |
| Left / right wing RMS, mm | 0.019 / 0.020 | 0.088 / 0.092 |
| Worst vertex distance on either wing, mm | 0.283 | 0.645 |
| Left / right normal error at p95 | 0.42° / 0.42° | 2.69° / 2.81° |
| Wing directions off by over 90° | 0 | 22 |
| Worst projected miss of either wing tip, px | 0.99 | 0.67 |
| Largest miss under a planted ankle, mm | 0.0023 | 0.0002 |

Each GLB has 204,020 vertices, 171,403 triangles, 11 primitives, six materials and one animation, `Return`. A timestamp on a weights channel keys all of that channel's targets. The colors and feather cutouts are original approximations. The game has a [different response to light](../light.md), eye shader, contact shading, water and depth of field. An engine may merge, split or resample the contents. Budget the loaded result. This close-up model is expensive for a flock.

### Check the receiver

[**Godot follow-up**](godot.md) · The downloadable model gave a 108.93 mm miss on the left wing at the default bake rate. Direct sampling brought it down to 0.212 mm. A separate change corrected the lighting directions. [Try the helper](../../../skills/realism-lab/references/carrier.md#a-moving-prop-in-godot)

Same 227 distinct wing poses in each row below. Distances here use the **actor** as reference. The [full data](readers.csv) also compares the import to a second, independent reading of the GLB, including both wing meshes, the eye, bill, moving eyelid edge, feet and tail. These are measurements on one Windows machine. The two readers take different routes to a shading normal.

| Reader | Solo left peak, mm | Joint left peak, mm | Solo left normal p95 | Joint left normal p95 |
|---|---:|---:|---:|---:|
| Blender 4.5.11, glTF importer, subframes | 0.212 | 0.578 | 115.78° | 65.58° |
| Godot 4.8, 30 Hz bake | 108.928 | 123.728 | 54.58° | 56.71° |
| Godot 4.8, 120 Hz bake | 12.314 | 17.576 | 10.37° | 8.26° |
| Godot 4.8, 960 Hz bake | 0.307 | 0.616 | 10.01° | 5.33° |
| Godot 4.8, 1,920 Hz bake | 0.213 | 0.578 | 10.01° | 5.33° |

- **Time.** In Godot, `GLTFDocument.generate_scene` accepts a [bake rate](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html#class-gltfdocument-method-generate-scene). We set trimming and immutable-track removal to false. The default rate of 30 samples/s leaves fewer than two intervals per 16 Hz wingbeat. Try a short import with a finer clock before editing the rig. This setting changes the animation keys. Choose display refresh separately. This is a fast, small, very close subject, so the rate here would be a poor blanket recommendation.
- **Pose.** Use mesh defaults at rest. [Forcing all weights to zero](defaults.csv) moved a Solo feather by 18.5 mm. The stored defaults match the clip start to within 0.000003 mm. The clip closes at its first position on the decoded meshes. [Eleven repeated poses in reverse](reverse.csv) agreed in each of the ten import trials. We waited for Godot to finish drawing each pose before [baking the shapes and then the skeleton](player/sample.gd). A skeleton snapshot on its own [ignores blend shapes](https://docs.godotengine.org/en/stable/classes/class_meshinstance3d.html#class-meshinstance3d-method-bake-mesh-from-current-skeleton-pose).
- **Light.** A correct outline can coexist with a moving highlight on the wrong side. [Blender](blender_read.py) reads the first incident corner normal on each evaluated vertex. Godot reads the baked surface arrays using Forward+ on an RTX 4060. Neither measurement observes per-pixel light transport. Use the actual material and inspect both sides as well. Raising bake rate alone did little for the direction error above 120 Hz.
- **Contact.** At 30 Hz in Godot, a planted Solo foot moved by up to 3.95 mm relative to the actor. Joint held that to 0.34 mm. The release strips out trunk motion before fitting residuals, then blends two rotations to recover a linear mix exactly at the sampled keys. See [the derivation in code](bindings.py). An accurate ankle can still leave a toe sliding.

## How we measured

1. [Fit the two wings](group.csv) from every other sample on a 240 Hz clock over 7.4–10.0 s. Fit scores to the export poses. Bake at 1,920 Hz during that interval and 120 Hz elsewhere for the trunk. The eye cap follows step keys found by bisection. Choose quaternion signs continuously. See the [original plan and pilot](plan.md).
2. [Read the actual binary](read_glb.py) on a shifted clock. There are 2,865 actor poses in total, 1,833 of them in the wing window. The audit is a time interpolation test on this same performance. In [transfer.csv](transfer.csv), compare every moving vertex at the corresponding times in world millimeters. The two marker angles refer to the head's X axis. For the screen check, use 1,920 × 1,080 and aim the game's initial 5.84° vertical view at the source pivot within the camera limits. Keep points in the source frustum including occluded ones. Pixel distance is geometric drift before blur, shading, sorting or visibility. The measured projection depends on this shot.
3. [Resample continuous tracks](rates.csv) on uniform clocks, including morph weights. Keep stepped changes intact. With Solo the worst left wing error was 56.24 mm at 60 Hz and 0.55 mm at 960 Hz. The simulation changes all continuous tracks together. Real importers can retain some tracks exactly, change interpolation or change the vertex data. Test them separately.
4. [Count triangles](winding.csv) over the file audit. Use exported triangle order for both samples. `sourceBack` and `fileBack` count a disagreement between face direction and summed vertex normals. A leading strip already disagrees on 384 triangles per folded wing in the original. `turned` compares the two geometric face directions directly, ignoring faces with doubled area at most 10⁻⁸ mm². There were **37** turns over 90° across both Joint wings and zero in Solo. The intentionally hidden, collapsed cap is excluded from the exposed-cap audit. Compare its moving edge to the game's advancing column, 40 points per pose, separately from fitting the rescaled grid.
5. [Check near the body](proximity.csv) every 24th wing sample. Of the left wing vertices within 2 mm of a sampled trunk vertex, the largest change in nearest distance was 0.10 mm in Solo and 0.28 mm in Joint. Nearest vertex distances have no sign. They cannot establish whether surfaces cross.
6. [Select](samples.py) 245 unique actor poses with extra observations near the eye and during foot release. Revisit 11 in reverse. Compare the actual receiver snapshots on this smaller set. A rare peak in the denser table may fall between these poses.

Both binaries passed Khronos glTF Validator 2.0.0-dev.3.10 with no reported issues. It checks the file structure. For appearance, check the import, play, pause, scrub across the fastest fold and try the same animation in a second reader.
