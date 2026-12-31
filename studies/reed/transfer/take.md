# A camera for the full turn

[**Turn the bird in 3D**](https://dlcksghl159.github.io/realism-lab/reed/model.html) · [**Watch the uncut turn · 9 s, 1080p60, 7.5 MB**](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Download the game character · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Play Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) · [Build the character](run.md) · [Restore the light](studio.md) · [Follow a moving surface](coverts.md)

[![Watch the half-speed take. A blue and orange kingfisher sits on a willow branch against a soft green backdrop.](plates/full-00.webp)](https://dlcksghl159.github.io/realism-lab/reed/return.mp4)

The eye is a good focus target on a still bird. Chasing it with the whole camera moves the ground every time the bird glances down. Here the camera follows a point in the chest, keeps its orientation and focuses on the near eye. It opens up just before the bird takes off. The branch stays put. The lights travel with the bird, like the lights on a small turntable.

[See what the web viewer adds to the model](viewer.md).

## Open the studio

[**Download Reedlight.blend**](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend) · 23,878,385 bytes · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/download/v0.16.0/Reedlight.blend.sha256) · [CC BY 4.0](../../../ATTRIBUTION.md)

The packed **Reedlight.blend** scene was made in Blender 4.5.11 LTS. Open it with the saved layout to start inside the camera. It works with script execution disabled. Use the timeline or render a frame with F12. For faster scrubbing try solid shading. The text named *Reedlight · Start here* also lives in the file.

| Frame at 120 fps | Try this |
|---:|---|
| 0 | Render the whole bird. Switch to 05 to inspect the toes where they meet the bark. |
| 209 | Try 04. Watch the pale lid pass over the eye. |
| 906 | Return to 00 and step through the release with the arrow keys. |
| 1084 | Try 06. Hide collection 04 to remove the small overlapping wing feathers. |
| 1165–1169 | Switch back to 00. Look at the feet before they close on the branch. |

Select a camera in the Outliner and use *View → Cameras → Set Active Object as Camera* in the 3D Viewport. Cameras 01–07 are close studies. **00   Return** is the shot for the whole performance. Playback can skip frames to keep time. The loop has 1,344 intervals in 11.2 seconds. Omit the repeated endpoint at 1,344 for continuous playback.

### Keep a moving silhouette in the shot

Frame a perched bird with a 192 mm lens on a 36 mm gate. Ease out to 103.5 mm over frames 812–919, hold until 1162 and come back by 1282. The change in the aim point is only 8 mm across and 3 mm up in the world. Aiming at the midpoint of the visible bounds each frame would turn every fast change of shape into camera motion.

[Project the evaluated mesh](framing.py) through the saved camera on all 1,345 integer frames. Include the blinking lid, both wings and the [960 attached feathers](coverts.md). Count all vertices even if a thin transparent edge or another surface hides them. Check camera depth as well as the four screen edges. At 1,920 × 1,080, the smallest margin was **74.93 px** at the top of the left wing on frame 1109. The smallest bottom margin was 84.58 px on the opposite wing at frame 1052. [Each region and edge](framing.csv)

This checks geometry at the centers of exposures. It does not bound blur, every subframe, the branch or a crop for a different aspect ratio. The packed scene also passed the same [256 receiver samples](held.csv), [1,088 rings at rest](contact.csv) and [472 wing observations](pinned.csv) after reopening with automatic scripts disabled.

### How much surface detail survives the shot?

| Same body and animation | Added finish |
| :---: | :---: |
| [![Orange toes curl over the branch](plates/plain-05.webp)](plates/plain-05.webp) | [![Small ridges break up the glossy surface](plates/full-05.webp)](plates/full-05.webp) |
| [![The light runs along the bill](plates/plain-04.webp)](plates/plain-04.webp) | [![The highlight breaks as it nears the eye](plates/full-04.webp)](plates/full-04.webp) |

In [Nicolas Stettler’s portrait](https://www.nicolas-stettler.ch/en/conservation/birds-of-switzerland/common-kingfisher), the reflection on the long bill breaks into streaks. In [Thomas Reich’s photograph](https://bilderreich.de/1031-4011/image-common-kingfisher-head-still-to-focus-on-prey.html), look at the color break between the foot and its pointed claws. These are observation references. All textures and geometry here were made for this study.

The [surface code](keratin.py) gives each ring of the foot tube a local coordinate with matching ends. Keep the pattern attached to the mesh as the toes open. Vary the spacing, split a highlight with small changes to the shading normal and stop the ridges at the claws. On the bill, use the existing texture to vary roughness and relief. This is an art pass on a stylized model. The extra relief does not move the contact surface.

Four passes share frame 0 and the same lens per row. Compare the full treatment to the plain materials, to color and roughness alone, and to a second full render with a different sampling seed. [Read the patches](surface_read.py) before compression. The numbers below are **mean absolute differences** per display channel, 0–255, across the whole rectangular crop including the space around the feature.

| Camera and region | Full vs plain | Remove bump only | Repeat |
|---|---:|---:|---:|
| 05 · toes | 2.41 | 1.09 | 1.38 |
| 00 · toes | 1.00 | 0.40 | 1.75 |
| 04 · bill | 2.65 | 2.74 | 0.33 |
| 00 · bill | 1.35 | 1.22 | 0.81 |

[Full table with four display sizes](finish.csv). The toe relief made a small change in the wide shot. Color and roughness together matter there. I would keep the fine ridges for close views and first spend time on the bill in a game view. In the close shot, removing a single input on the bill changes more than removing the entire finish. Two changes can partially cancel. Adding the columns as if they were independent would be misleading.

These are selected regions in one lighting setup, with a single repeat and a shared seed within each edit pair. The crops, occupied area and depth of field differ by shot. Smaller sizes are box reductions of the same renders. Neither the repeat nor a count of changed pixels gives a threshold for what a player will notice.

## Reproduce the shot

Start with [the packed feather study](coverts.md). Use a fresh destination for `presentation.py`. From the project root, with Blender on PATH and the [study packages](run.md) installed, run the following.

```sh
s=studies/reed/transfer
r="$PWD/.local/reed/rig"
blender -b --factory-startup --disable-autoexec "$r/feathers.blend" --python-exit-code 2 \
  --python "$s/presentation.py" -- "$r/Reedlight.blend"
for check in framing contact
do
  blender -b --factory-startup --disable-autoexec "$r/Reedlight.blend" --python-exit-code 2 \
    --python "$s/$check.py" -- "$r/$check.csv"
done
blender -b --factory-startup --disable-autoexec "$r/Reedlight.blend" --python-exit-code 2 \
  --python "$s/finishes.py" -- "$r/skin"
python "$s/surface_read.py" "$r/skin" "$r/finish.csv"
```

For the source edition of the uncut take, render frames **804 through 1343** on the original 120 Hz timeline, then show all 540 frames at 60 fps. The result is nine silent seconds at half speed, with no frame interpolation. The camera and lights travel with the bird. Use a separate folder for each set of render settings. The [render script](flight.py) skips completed PNGs when resuming. Pass `--step 27` for a quick 20-frame inspection before filling in the rest.

```sh
blender -b --factory-startup --disable-autoexec "$r/Reedlight.blend" --python-exit-code 2 \
  --python "$s/flight.py" -- "$r/take"
ffmpeg -n -framerate 60 -start_number 804 -i "$r/take/%04d.png" -frames:v 540 \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -an -c:v libx264 \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 -preset slow -crf 16 \
  -movflags +faststart "$r/return.mp4"
```

The [web edition](../../web-film/second/) uses the same 540 frames at the original resolution with a smaller download. Use the pinned input there for a close look at the feathers.

The published renders use Blender 4.5.11, Cycles and `--optix` on an RTX 4060 for both `finishes.py` and `flight.py`. The former uses 48 samples. The latter uses adaptive sampling up to 80 samples with a 0.32-frame shutter. Both use Open Image Denoise. [Original scene and images by Realism Lab contributors, CC BY 4.0](../../../ATTRIBUTION.md). Credit the contributors and identify changes when adapting the artwork.
