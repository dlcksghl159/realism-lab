# Thimble’s boots

[Open the challenge](https://dlcksghl159.github.io/realism-lab/footing/) or save [the whole page](../../../skills/realism-lab/scripts/footing.html) and open it offline. No setup, autoplay, storage or remote assets. The source link opens GitHub on request. The share field always uses the public address, even in a local copy.

## Find the moving boot

1. Press **Play**. Watch Thimble breathe. Tap a letter to pause on the same drawing in another take. Find the one with two planted boots and a moving hip.
2. Check a guess or choose **Show me**. Both go to drawing 6. The drawer shows a 3× crop from the very same frame. A cyan ring marks each tested sole. Its gold triangle rides just below the intended desk mark. Compare the gap now with the hip range across the cycle.
3. Try **Run**. Move the desk, face left, and change cameras. Try [following a misplaced picture](https://dlcksghl159.github.io/realism-lab/footing/#en/Run/C/6/picture/slide/left/reveal). Switching to the body camera reveals the displacement. The measured gap stays the same.
4. Press **1∶1** to place the original 48 × 48 drawing on a 160 × 90 grid. The normal view samples an 800 × 450 buffer. Both use the [same workbench](../desk/) and a level side camera. The browser may rescale the final image.

Tap the scene to play or pause. Drag horizontally to seek by drawing. Focus the scene for Space, arrow keys, Home and End. A, B and C switch takes. F toggles full screen where available. Esc pauses or cancels a drag. A canceled drag, lost capture, second contact, resize during a drag or loss of focus restores the prior instant and pauses. The reset arrow restores the opening and keeps the language.

## What the numbers mean

The [source strips and landmarks](../../../studies/thimble/mooring/) stay intact. Only the placement and drawing selection vary. The [model](model.mjs) uses the published [pulse fixture](../../../studies/thimble/mooring/fixtures.mjs), [anchor gap](../../../skills/realism-lab/scripts/mooring.mjs) and [drawing keys](../../../studies/thimble/mooring/keys.tsv). The moving desk, three cameras and frozen comparison are exercise settings.

| Take | Breathe | Run |
| --- | --- | --- |
| A | Added pulse | Authored stride |
| B | Opening pose held | Opening pose carried along |
| C | Authored breath | Added pulse |

Let *q* range from 0 to 24. Each of 24 drawings holds for four 60 Hz ticks. Drawing 24 shows the next opening. A breath lasts the original 1.6 s. One stride also takes 1.6 s here, a quarter of the original speed. It advances 2.25 mm per drawing, one 54 mm brass interval in total. For facing *f* = +1 or −1, a sliding desk adds −*fq* mm in world X. The intended body follows the desk plus the signed stride distance.

The pulse shifts the picture by *f* × 6 sin²(π*q*/12) mm along the desk and one fifth of that unsigned amount downward through drawing 12. It then stays at zero. The gap peaks at **6.12 mm** on drawing 6. Every take returns to the correct origin. The frozen take even follows its intended body for the entire stride. At drawing 6 its running sole misses the desk mark by **13.50 mm**.

The readout uses the largest 3D distance between a tested sole center and its own mark. Idle marks are 7.37 and −1.13 mm along the board. For a rightward run the near mark is +9 mm on 0–8, the far mark is +36 mm on 12–20 and the next near mark is +63 mm on 24. Reverse X on a leftward run and preserve each boot’s depth lane. Between stances, the counter says **In flight** according to the intended stride. This timing applies even to the deliberately frozen drawing. The hip range is the peak-to-peak local joint height across the selected drawings, **1.08 mm** at rest, **2.36 mm** running and zero if frozen.

The room camera stays put. The body camera follows the intended origin. The picture camera follows the placement including the pulse. The drawer centers its crop on the intended body. All markers and measurements use positions before raster rounding. In the 1∶1 view the sprite snaps to whole cells, which can make correctly anchored boots appear to wobble. The measurements describe these landmarks at whole drawing times. They cannot identify a slip between drawings or establish how a player perceives it. The [original study](../../../studies/thimble/mooring/README.md) also checks a hidden error between drawings.

## Share a frame

English opens by default. Select a language or use `#en`, `#ko`, `#ja`, `#zh-Hans`, `#zh-Hant`, `#fr`, `#de`, `#es` or `#pt-BR`. Expand the notes, then copy the link. Examples include a [still drawing](https://dlcksghl159.github.io/realism-lab/footing/#en/Rest/B/6/room/reveal), a [planted stride](https://dlcksghl159.github.io/realism-lab/footing/#en/Run/A/6/body/slide/reveal) and a [reversed run](https://dlcksghl159.github.io/realism-lab/footing/#ko/Run/C/6/picture/slide/left/reveal).

```text
#LANG/ACTION/TAKE/FRAME/CAMERA[/slide][/left][/native][/reveal]
```

The action is `Rest` or `Run`, take A to C, frame 0 to 24 and camera `room`, `body` or `picture`. A checked guess uses `guess-A`, `guess-B` or `guess-C` in place of `reveal`. The selected take can differ from the guess. Links restore the paused drawing at its start. Invalid combinations return to the opening.

## Build and verify

Use the repository’s installed esbuild and Playwright packages. Run from the repository root.

```sh
node web/thimble/stage/build.mjs
node web/thimble/stage/build.mjs --check
node web/thimble/stage/check.mjs --file
node web/thimble/stage/check.mjs
```

The builder writes [the site](../../../docs/footing/index.html) and [the offline installation](../../../skills/realism-lab/scripts/footing.html) from the same bytes. The `--check` option only reads. The browser check uses the offline installation with `--file` and otherwise compares the served HTML at `http://127.0.0.1:4196/footing/` with this build. Set `LAB_URL` to the site root with a trailing slash for another deployment. Run both checks with `LAB_ENGINE` set to `chromium`, `firefox` and `webkit`. The check intercepts network requests and keeps pixel comparisons in memory. Clipboard writes use a test double.

The [check](check.mjs) covers 18,000 link round trips, 300 rendered poses against the original keys and 504 layouts per engine and delivery path. It compares frame pixels within the same engine. It tests native size, camera changes, dragging, touch taps, keyboard controls, focus loss, two clock paths and 100% and 200% type at widths from 280 to 1,460 px.

For automated playback, wait for `body[data-ready]`. `window.render_game_to_text()` returns JSON with the drawing index, time, body and sole positions. `window.advanceTime(0)` takes over the clock until reload. Press Play and call `window.advanceTime(400)` to move from the opening to drawing 6. The body has `data-running` only during playback. Wall-clock playback samples elapsed time at each animation callback and may skip drawings under load.
