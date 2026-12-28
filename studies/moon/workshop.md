# A clock shop seen from two centimetres up

[Play](https://dlcksghl159.github.io/realism-lab/moon/) · [Change the lens](https://dlcksghl159.github.io/realism-lab/moonwinder.html#compare) · [West route, two cuts](https://dlcksghl159.github.io/realism-lab/moonwinder.html#film) · [Sources and licenses](../../ATTRIBUTION.md#moonwinder)

[![A clockwork beetle raises its enamel wing covers to wind a moon.](../../docs/media/moon/open.webp)](https://dlcksghl159.github.io/realism-lab/moon/?drop=90)

Look over the edge of the shell. The first thing to go soft is often the object that can catch you. We wanted a little machine you could lean down to inspect, and a game in which you could steer that machine at a glance. Those two pictures need different lenses.

## Make three distances agree

1. **Across the desk.** Keep the route open. The board is 96 × 68 cm. Put tall shapes where they have a job in the game, then check the silhouette of the player and the next decision from a [moving camera](framing.md). The [guard sectors](seams.md), captions and direction cues still need to read with sound disabled.
2. **At the feet.** Give the weight a surface. [Place the feet](gait.md), cast contact shadows and [check the reflection](polish.md) while the object turns. A foot that touches its own reflection should be sharper than the reflection of the lamp above it. Preserve the roughness of the floor in both places.
3. **Under the shell.** Put pivots, links and a winding train behind the inlay. [Check the opening motion](fit.md) all the way through. If the knee comes through the lid for four frames, a better material only makes the collision easier to spot.

## Where the workshop came from

| Source | Observation to try | Production decision |
| --- | --- | --- |
| [Korean windows and doors](https://encykorea.aks.ac.kr/Article/E0055558) and a [hanok construction reference](https://www.hanokdb.kr/theology_eng/sub_04_05) | Narrow members divide an opening into small repeated shapes. | Build each screen in [the room](atelier.py). Let a repeated division cast a larger pattern across quiet areas of the desk. |
| [Medicine cabinet, National Museum of Korea](https://www.museum.go.kr/MUSEUM/contents/M0502000000.do?relicId=2172&schM=view&searchId=search) | A row of small drawers establishes scale from across a room. | Put repeated brass pulls and drawer gaps behind the clock. Break up the silhouettes with instruments, bottles and plum branches. |
| [Hanji as an LED diffuser, conference abstract](https://www.auric.or.kr/User/Rdoc/DocRdoc.aspx?dn=342908&returnVal=RD_R) | Judge a paper light by the variation across the shade. | Make the shade, its frame and the light on nearby objects separate controls. The emitter and falloff are invented. |
| [Korean astronomical clock](https://encykorea.aks.ac.kr/Article/E0063920), [watch escapement](https://horopedia.org/distribution-mechanism-swiss-lever-escapement/) | A small repeating movement can give a much larger display a sense of time. | Show the dial's response locally, then reveal [the sky clock](orrery.py). The gearing and sky are fictional. |
| [Cornell on contact sound](https://www.cs.cornell.edu/projects/Sound/mc/) | A tap has an onset, several resonances and a decay. | Drive a few damped components and short noise bursts with the actual step, latch, warning and chime events. [The sounds](../../web/moon/foley.js) are authored by ear and formula. No measured transfer functions or sampled recordings. |

The building, engraving, hardware and automata belong to an invented setting. We used these sources to choose relationships to model. The four CC0 material sources and licensed fonts are listed [separately](../../ATTRIBUTION.md). No reference image is mapped onto a mesh.

## Change one lens control

| [![Deep focus across the workshop](../../docs/media/moon/focus-deep.webp)](https://dlcksghl159.github.io/realism-lab/moonwinder.html#compare) | [![Focus on the front of the beetle](../../docs/media/moon/focus.webp)](https://dlcksghl159.github.io/realism-lab/moonwinder.html#compare) |
| --- | --- |
| Aperture control 0 | Aperture control 0.27 |

The [capture](stand.js) keeps a 24° vertical field of view, an eye 13.2 cm away in plan, the same exposure, pose and lighting. Check the owl in back, then the thin antenna against the bright background. The pair is a repeatable visual check. It cannot tell us which picture players prefer.

The [lens](../../web/moon/lens.js) reconstructs axial depth. Subtract a sharp band around the focus distance, divide the signed remainder by depth and scale by the aperture control. Clamp the blur radius. A negative radius marks foreground. An ordinary color downsample can wash a sharp wire into the distant highlights. We [reduce similar radii together](../../web/moon/optics.js), spread the near footprint over its neighbours, gather the distant field and composite foreground coverage before display conversion.

We used [AMD’s depth-of-field discussion](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/) and [work on near-field overlap](https://cris.fau.de/publications/118788824/) to choose failure cases. The implementation is a single-view approximation. It cannot recover surfaces hidden behind a blurred object. Thin wires, transparent parts and rapidly moving highlights can still break it. It uses an artistic sharp band and aperture scale. It does not model a specific camera or f-stop. In the chase view, keep the route sharp. The close-ups and photo mode can spend more on blur. Without a floating-point target we skip that pass.

## What the game actually loads

[Three.js](../../web/moon/view.js) draws a centimetre-scale set. We combine parts that move as one, [pack attributes](vault.py) into 24 bytes per vertex and [compress and decode](pack.mjs) each stream. This is a game-specific format. For portable parts and clips use the [glTF kit](kit.md), which exports metres.

| File | Groups | Triangles | Packed bytes |
| --- | ---: | ---: | ---: |
| [Beetle](hero.py) | 29 | 102,516 | 1,166,364 |
| [Desk, tools, dials and two owls](table.py) | 17 | 225,964 | 2,303,885 |
| [Sky clock](orrery.py) | 8 | 82,986 | 900,161 |
| [Workshop](atelier.py) | 11 | 89,868 | 1,055,882 |
| [Bell](chime.py) | 2 | 11,416 | 126,730 |

This inventory counts stored geometry once. A shadow or reflected view can draw it again. Some groups can be culled or hidden. See the [file manifest](../../docs/moon/manifest.json) for raw byte sizes. The roughly 10.7 MB total includes the bundle, title images, artwork and styles. Shared fonts, the separate study page, films and model kit are outside that total. Network compression, caches and GPU memory are separate measurements.

The floor and stationary surfaces keep [precomputed visibility](roomlight.py). The two sentries use [eight headings each](turn.md) for moving losses on the desk. The beetle casts moving shadows. The tabletop has a [second camera](../../web/moon/mirror.js) for local reflections. Light mode drops this contribution, the visible beams, air and bloom. **Guard logic is unchanged.** [The game rules](../../web/moon/night.js) run at 120 ticks per second. [Time a full run](pace.md) or investigate [the cost of the first draw](start.md).

## Run, build, inspect

From the repository root with Python 3.10+ and Node 22. You can play the checked-in build with just the first command. The preview binds to loopback and supports seeking in the films.

```sh
python tools/serve.py
```

Open [the game](http://127.0.0.1:4178/moon/) or [the film and experiments](http://127.0.0.1:4178/moonwinder.html). Leave the server running. In another terminal, use these commands for the browser project.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run build:moon
npm run test:moon
```

The test covers game inputs, comparisons, video timing, text tracks, a missing data file and the WebGL fallback. The media test needs H.264 and AAC support. For Linux WebKit we used GStreamer with the libav decoder and `WEBKIT_GST_USE_PLAYBIN3=1`. The Windows WebKit port ran the game checks, not the movie suite. Playwright touch and controller fixtures cannot establish comfort, physical reach or behaviour on individual hardware.

### Optional source rebuild

Only needed to change the underlying models and maps. We used Python 3.10, NumPy 1.26.4, Pillow 9.5.0, OpenCV 4.10.0 and embreex 4.4.0.post1. Use an isolated Python environment. The first command previews the four external sources. The second explicitly fetches and verifies the eight required CC0 files, about 46.4 MiB. The checked-in build works without fetching anything.

```sh
python studies/fetch.py moon
python studies/fetch.py moon --download
python studies/moon/rebuild.py
```

[The recipe](rebuild.py) uses 64 visibility samples for the beetle, 48 each for the desk, clock and bell, and 36 for the room. It generates [dial engraving](engrave.py), [lunar relief](silver.py), a filtered light atlas and the two heading candidates. It packs the five meshes and checks all 15 files in `.local/moon/bake` against their shipped digests. A different ray hit, encoder or platform can change exact bytes. Compare the rendered result before updating any reference. `python -S studies/moon/rebuild.py --check` compares existing output. `node web/build-moon.mjs --assets` deliberately installs those local files into the game.

### Two films from one run

[The edit](cut.mjs) uses the same movement function, game state and renderer. The player view carries the HUD. In the film the first 96 frames are titles. After that, time advances four game ticks per frame. Tick 90 leaves a bell. Tick 3,290 ends the game. The cuts diverge in how long the camera stays with the clock at the end. Switch mid-run and the [player](../../docs/moonwinder.js) offsets by 3.2 seconds. Outside the common time span it clamps to the nearest available frame.

```sh
node studies/moon/plates.mjs
node studies/moon/covers.mjs
node studies/moon/cinema.mjs
node studies/moon/cinema.mjs --play
```

These run against the local server and use FFmpeg with libwebp, libx264 and AAC. The assembled films in `.local/moon` are `film.mp4` (1,104 frames, 36.8 s) and `play.mp4` (870 frames, 29 s), both 1920 × 1080 at 30 fps. [Mixing](mix.mjs) follows simulation events on a stereo 48 kHz timeline. The edited title also has a clock tick. There is no music. [Film captions](../../docs/media/moon/moonwinder.vtt) and [player-view captions](../../docs/media/moon/run.vtt) are separate English text tracks. The source captures take as long as the machine needs to render. The encoded frame rate is a delivery choice.

The [joint comparison](fit.md) is a separate Blender Cycles study. The [motion keys](keys.md), [reflection probes](polish.md) and [menu tests](navigation.md) each explain their own reference and limits.
