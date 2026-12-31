# Mulberry player

[Five shots](https://dlcksghl159.github.io/realism-lab/shade/#en) · [The turn](https://dlcksghl159.github.io/realism-lab/shade/#en/shots/306/wipe/54) · [A tapered shade](https://dlcksghl159.github.io/realism-lab/shade/#en/paper/306/taper/chord/60/-14/80/24/18/100/move) · [The beam](https://dlcksghl159.github.io/realism-lab/shade/#en/scrim)

Choose the fourth shot and watch the red camellia bud. At 24 frames per second, frame 306 starts at 12.750 seconds. The lantern turns at a 58° fold through frame 312. Step to 313 and open **Inside the five shots**. The first drop measures about 0.000027 mm. The numbers reveal it well before the movement becomes visible.

## Film and live view

The room uses the [film score](../score.mjs), [profile](../profile.mjs) and [camellia print](../petals.mjs). The clock shows the start of a frame. The pose and camera use the midpoint. Each cut changes the camera while the lantern keeps moving. The [Cycles film](../../../studies/shade/studio/) has its own shading, details, depth of field and foley.

- **Play** starts the live sequence from frame 000 on the cover. The opening still pose is 074. After choosing a frame, play continues from there. The sequence stops at 479.
- **Watch film** on the web starts the movie from the beginning with its sound. Use the speaker to mute it. The keyboard or the main play button can resume a paused film.
- **Compare** puts Cycles on the left. Move the divider, tap the timeline or step one frame. A comparison opened at one of the five included stills can switch to the paused movie with **Compare film frame by frame**.
- The single [offline player](../../../skills/realism-lab/scripts/shade.html) includes one 960 × 540 WebP per shot at frames 074, 131, 248, 306 and 434. Its comparison controls select those stills. The live view has all 480 frames. **Watch film** opens the public MP4 with a separate link.
- Copying a view puts its language, frame and controls in a public player URL. A recipient can open a film view without fetching media. Loading or playing the movie takes a separate action. No microphone, camera, account or stored preferences are used.

A seek targets the middle of the requested exposure. The player checks for a presentation timestamp on the frame grid. If the browser supplies only the seek time, the result is marked as an estimate. If the returned frame differs, the readout shows both numbers and the live camera follows the reported frame. Timestamps alone cannot establish pixel identity. The [frame ledger](../../../studies/shade/studio/frames.tsv) records the intended samples.

## Handling the model

Choose **Lantern**. Drag up to lift the rim and across to turn the print. Tap to switch between moving the shade and orbiting the camera. The sliders also work by keyboard. The timeline traces the original lower rim path. The dot follows the current height, including hand edits. Starting or seeking restores the scored fold and turn. The selected profile, construction and lamp control remain in effect.

Choose **Tapered**, fold to 60° and compare the three constructions. The section sketch follows one band. **Equal links** keeps each half band at its resting length. The ideal taper still loses about 4.56% of its area and 11.60% of its girth at the tightest crease. A physical shade also depends on paper thickness, joints and crease behavior.

Choose **Scrim** and the side view. Drag upward to steepen the limiting ray or across to shift the cloth. Tap to change viewpoints. The default uses the [53° study](../../../studies/shade/), a 65 mm inward bow and a 68° angle. Move from 76° to the +51 mm preset. Try moving the cloth 10 mm closer in each setup. Full-height clearance includes the lowest paper position. The 10 mm target concerns direct illumination of the ideal paper envelope. It leaves out the tassel, cap, bounce and visibility through the cloth.

With the picture focused, the arrow keys step through shots or follow the selected drag mode. **Home** and **End** jump to the boundaries. **Space** plays or pauses. **Escape** pauses. **F** toggles full screen where available. In the lantern view, plus and minus change magnification. Reduced motion removes decorative transitions. Every view starts paused.

## Links

Use any of `en`, `ko`, `ja`, `zh-Hans`, `zh-Hant`, `de`, `es`, `pt-BR` and `fr`. [model.mjs](model.mjs) parses bounded values and writes the canonical fragment.

| Fragment | Result |
| --- | --- |
| `#ko` | Korean cover |
| `#ko/shots/306/live` | First frame of shot 04 |
| `#ko/shots/306/wipe/54` | Included Cycles still on the left 54% |
| `#ko/shots/313/film` | Movie at the first descending frame, awaiting a load gesture |
| `#ko/paper/306/taper/chord/60/-14/80/24/18/100/move` | Shape, method, fold, turn, lamp, yaw, pitch, zoom and drag mode |
| `#ko/scrim/74/taper/chord/53/auto/0/90/0/100/68/65/0/cloth` | Same common fields, followed by tilt, bow, shift and screen state |

An `auto` fold, turn or lamp follows the score. Switching spaces carries the frame along and recalls the local settings for that space. Copying a view includes the active space alone.

## Build and check

With the repository dependencies installed, run from the project root.

```sh
node web/shade/desk/build.mjs
node web/shade/desk/build.mjs --check
node tests/shade.mjs --file
node tests/shade.mjs --base http://127.0.0.1:4196/ --browsers chrome firefox webkit
```

For the last check, serve `docs/` with byte-range support in another terminal using `python tools/serve.py --port 4196`. The installed file and the Pages entry are identical. The build includes local license notices and checks translation keys, placeholders, icon references and the byte budget. Normal builds use the checked-in stills. To compare them with the current film, run `node web/shade/desk/references.mjs` with FFmpeg and libwebp available. Encoder versions can affect the bytes. Pass `--write` to regenerate all five.

The tests accept `LAB_URL`, `LAB_ENGINE`, `LAB_GPU=1`, `--browser`, `--short`, `--layouts` and `--play`. Browsers run in sequence. Tests silence the movie and exercise the rendered output, the controls, context loss where available, software drawing, the score and media seeks. The fallback draws a projected textured model in a CPU rasterizer. A lost context pauses motion. When the GPU returns the view remains on the same frame.

For scripted live checks, start the player and call `window.advanceTime(milliseconds)`. The first call takes over the live clock from that playback start. Further calls advance by the supplied intervals. The browser retains its own clock for native movies. `window.render_game_to_text()` returns JSON with the requested frame, picture, camera, current measurements and movie evidence.
