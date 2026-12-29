# Filming The Orchard Line

[Watch with captions](https://dlcksghl159.github.io/realism-lab/orchard/#film) · [Download the 1080p master](https://github.com/dlcksghl159/realism-lab/releases/download/v0.13.0/orchard.mp4) · [Try the puzzle](https://dlcksghl159.github.io/realism-lab/line/)

The 52.67 second cut includes nine seconds of the actual playing view. The close shots use scripted cameras on the game's original meshes, materials and movement code. These are offline exposures. The film's 60 frames per second describe the file, not the frame rate of a player's device.

| Time | Shot | How it was made |
| --- | --- | --- |
| 0:00 | Crossing, connecting rods, fruit and a turnout | The camera moves along the model. [Linked axles](rail.md) put the wagon bodies at different angles on the same bend. |
| 0:11.72 | First light | From the illustrated map, select B, switch to the 3D yard and choose A. The actual HUD is visible. The small tap ring is an added pointer. |
| 0:20.72 | [Contact shadows](occlusion.md) | Look between the sleepers below the wheels. Only the carried ambient visibility changes. |
| 0:25.03 | [Sun shadows](reflection.md) | Look in the grass beside the fruit stall. Change the direct light's shadow test. |
| 0:29.23 | [Water reflections](reflection.md) | Watch for red wheels and rails under the bridge. Switch on the planar reflection. |
| 0:33.67 | [Workshop light](probe.md) | Switch on the workshop. This affects the background and the light reflected in the train. |
| 0:38.17 | Watermill, station, table and title | Pull back to show the size of the board, then watch the engine slow to a stop. |

In each comparison the time curve comes to a stop while the divider passes. The side on the left has the effect enabled. Both treatments use the same pose, lens samples, lights, camera and clock. The comparison covers one named feature. Switching the workshop changes both the background and reflected illumination.

## Film and sound

[Edit list](film-cut.mjs) · [Aperture and shutter](film-stage.js) · [Browser capture](film-game.mjs) · [Effects](film-sound.mjs) · [Titles](film-type.mjs) · [Output](film-master.mjs)

The camera samples a disk, shifting the projection to keep the focal plane fixed. The renderer averages 36 to 64 subframes in linear light on this GPU. A coprime stride permutes shutter times over 46% of one frame so consecutive lens samples do not march along the path. The ordinary game uses a single exposure while moving. Its paused ride uses fewer aperture samples. The browser capture advances the puzzle by a fixed 1/60 second with one hold at the click. The offline exposures and the cut both use a fixed timeline.

The stereo track contains original synthesized sound effects. Mechanical transients follow rail distance and the driving crank's unwrapped angle. The mix also uses filtered air, water and short decaying resonances for the station bell. The game uses a lighter Web Audio arrangement. There are no audio recordings, spoken words or songs. See [the cue delivery test](events.md).

## Measure one frame

[Open the six pairs](https://dlcksghl159.github.io/realism-lab/orchard/) · [Extraction code](plates.mjs) · [Counts](../../docs/orchard/changes.json)

Each pair is rendered again at 1600 × 900 with 64 samples and the shutter held still. We compare the largest absolute change in the three final 8-bit colour channels. A marked pixel has a difference of at least 8 code values in at least one channel. The threshold is a display aid. The fraction of marked pixels cannot measure realism, preference, legibility or GPU time. It depends on this framing, exposure and resolution.

| Pair | Marked pixels out of 1,440,000 | What changes |
| --- | ---: | --- |
| Full scene | 1,315,700 | Eight switches together, including the shadows, surface wear, occlusion, leaf orientation for lighting, water and room. |
| Contact | 98,012 | Moving ambient visibility |
| Market | 367,761 | Direct sun shadow |
| Stream | 124,792 | Planar mirror |
| Workshop | 1,022,944 | Interior backdrop and reflection source |
| Mill | 60,125 | Extra ambient occlusion from the assembled surroundings, including its effect on surface wear |

We recorded On, Off and On again with the frame cache cleared between exposures. In this run, the repeated captures had a peak difference of zero in all six pairs. A decode of each lossless WebP reproduced the RGB bytes of the corresponding source PNG. Do this check before attributing a small change to a single shader setting.

## Rebuild

Use the [original assets and build](README.md), Node with the project dependencies, Playwright Chromium and FFmpeg with libx264, AAC and lossless WebP. The device switch uses Chromium with ANGLE on Windows. Set `LAB_URL` to the root of a local server serving `docs/`, including the trailing slash. The browser capture defaults to `http://127.0.0.1:4178/`. Allow about 13 GB plus working space under `.local/line/film/`. The check of existing stills needs only FFmpeg and the JavaScript project dependencies.

```sh
node studies/line/plates.mjs
node studies/line/film.mjs --device
node studies/line/film-game.mjs
node studies/line/film.mjs --device --render
node studies/line/film-game.mjs --render
node studies/line/film-type.mjs
node studies/line/film-sound.mjs
node studies/line/film-master.mjs --proof
node studies/line/film-master.mjs --render
node studies/line/plates.mjs --thumbs
```

Use `--thumbs` after encoding to update the six small previews and poster for the player. Use `--resume` only on an unchanged interrupted image sequence. Use `node studies/line/plates.mjs --device --render` to replace the published stills and counts. Check the new results alongside the text. Smaller views, a missing floating-point render target or another graphics backend can change the pixels. The two encodes contain 3,160 frames at 60 Hz and 1,580 at 30 Hz. The 48 kHz mix has 2,528,000 samples per channel.
