# Shoot the duel

[Watch with captions](https://dlcksghl159.github.io/realism-lab/duel/#film) · [Web stream](../../docs/media/court/duel.mp4) · [1080p master](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court.mp4) · [Play](https://dlcksghl159.github.io/realism-lab/court/)

The film lasts 37.3 seconds. Both the player and the film use the [game renderer](../../web/court/stage.js), [effects](../../web/court/response.js), [fixed simulation](../../web/court/bout.js) and [Watch inputs](../../web/court/demo.js). The film uses scripted cameras, close focus and slowed action. The measured game view is the uninterrupted HUD shot. An offline render says nothing about the device frame rate.

| Time | What to watch |
| --- | --- |
| 0:00 | Ember draws the sword across the body. Heron raises a guard. Follow the point through the cut. |
| 0:07 | All three points from Watch, at Steady speed (0.7×) with the public HUD. Switch to [play](https://dlcksghl159.github.io/realism-lab/court/) and take over the same fight. |
| 0:17 | [Grip and sleeve](grip.md). Both sides hold at tick 164. Only the camera moves. |
| 0:21 | [Free elbow](elbow.md). Follow the red guard's empty hand. The same early shoulder shapes are active on both sides. |
| 0:24 | [First accepted hit](armour.md). Both views start at tick 206 on the same input history. Hold each at its first score, wall tick 209 or 211. Both use the original glove. Flashes and leaves are disabled for all three comparisons. |
| 0:28 | Look straight down as Heron sidesteps. The camera cuts to the return, then jumps to the last exchange and salute. |

The [camera track](cut.mjs) gives exact frames. In the film shots we draw four subframes over half of each shutter interval with small image-plane offsets. The [capture code](reel-entry.mjs) averages the resolved images in a two-dimensional canvas. It interpolates the rig between simulation updates and follows game rules on impact, including a snap into the contact pose. The leaves still step at the game rate. This is a presentation pass. The HUD section uses 580 regular browser captures at a fixed 1/60 second increment. The [sound pass](reel-sound.mjs) takes one-shots from the game, adds a synthesized breeze, rustling leaves and echoes, adjusts playback rate and maps game events to the cut. No speech or music.

## Make a local copy

Use Node 22, the project dependencies, Chromium from Playwright and FFmpeg with libx264. Serve the built [site](../../docs/) over HTTP. Set `LAB_URL` to its local root including the trailing slash. `game-film.mjs` defaults to `http://127.0.0.1:4191/`. Allow several GB for intermediate frames in `.local/court/`.

```sh
node studies/court/game-film.mjs
node studies/court/reel.mjs --proof
node studies/court/reel.mjs --render
node studies/court/reel-type.mjs
node studies/court/reel-sound.mjs
node studies/court/reel-master.mjs --proof
node studies/court/reel-master.mjs
```

Inspect `.local/court/rush/` after the first proof. For a single shot append an ID such as `clash` to the render command. Use `--resume` only with matching source and complete JPEGs. The second proof uses the full renders. It writes one frame per scene with the labels visible. The last command replaces the public 720p30 copy and writes `dist/court.mp4` at 1080p60. Check the [English captions](../../docs/media/court/duel.vtt) and [mix](reel-master.mjs) again whenever the timing or sound changes. Loudness normalization uses a first pass measured on this cut.

The silent repository preview plays the opening once. After building the 1080p master, run the following command. The README also has a still for readers who prefer reduced motion.

```sh
ffmpeg -i dist/court.mp4 -an -t 3.45 -vf 'fps=18,scale=896:-2:flags=lanczos,format=yuv420p' -loop 1 -compression_level 4 -quality 73 -c:v libwebp_anim docs/media/court/preview.webp
```

The [stills](gallery.mjs) and [banner](banner.mjs) use the same rig. Run those two scripts in order. The model and shots are original. See the [asset credits and font licenses](../../ATTRIBUTION.md) when adapting them.
