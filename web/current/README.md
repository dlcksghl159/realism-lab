# First Light

[Watch from the boat](https://dlcksghl159.github.io/realism-lab/current/#en) · [Stand on shore](https://dlcksghl159.github.io/realism-lab/current/#en/still) · [Reverse one wave](https://dlcksghl159.github.io/realism-lab/current/#en/cross) · [Read the study](../../studies/swell/)

A striped post is a useful actor. It stands still, its reflection bends, and water climbs its painted bands. Keep an eye on all three as the camera passes.

## Two shots to try

1. Choose **Play both**. The first four seconds play from shore. The second four replay the same stretch of water from the boat. At **Meet at 6 s** both views are identical. Step a frame to the right and switch between **Shore** and **Boat**. The post has moved on screen. The height at its foot is the same in the world.
2. Open [this instant](https://dlcksghl159.github.io/realism-lab/current/#en/cut/still/70/R/0/1/0). Set **Short wave** to **Left** and back. At time zero the waterlines coincide. Step forward, then try the switch again. A change in direction can be invisible in a still.

Use the previous and next buttons to move by 1/60 s. Left and right arrows work over the player. Range controls keep their own keys. Escape leaves the large view or pauses playback. **Copy link** pauses and shares the current settings. The shared page starts still. If a browser refuses clipboard access, copy the selected address.

## Read the traces

The shore sees the long wave and short wave travel right at about 14.14 and 5.00 m/s. From a boat travelling right at 7 m/s, one falls behind. Try 5, 6 and 7. Now reverse the short wave. When does going back to shore change the diagnosis?

Both plots span 128 m around the eye. Each combines both waves. The upper and lower smoothing widths are fixed at σ = 2 and 12 m. The **Sea detail** controls apply those filters to the picture. They leave the two readings available for comparison. Surface texture is a separate layer.

For a line moving at speed U, let h be the water height, x the coordinate along it and t the time. The signed quantity inside the average is

```text
−(∂h/∂x) × (∂h/∂t + U × ∂h/∂x).
```

The [helper](../../skills/realism-lab/scripts/encounter.mjs) scales the mean by the corresponding positive, stationary sum with both waves moving right. In this example the average along a full 128 m window gives the same result as the independent phase average. The short component fits exactly eight times. Its cross terms with the long component integrate to zero. The fine reading balances near 5.94 m/s because some long swell survives the filter. Values below 0.10 in magnitude get a dash. The cutoff is a display choice.

These arrows describe the filtered height pattern. There is no simulated tide or bulk current. This example cannot determine where a player looks, how a reflection travels or what a boat should do. For a game, repeat the shot with the actual projection, rendering cadence and final materials. Check the surface and its highlights separately.

## Keep a copy

The [offline page](../../skills/realism-lab/scripts/current.html) opens as a local file. The [renderer](sea/) draws both views from the same wave equations. Without WebGL 2 you can use the section. The browser makes no external requests to play. The links to the study and public site require a connection.

```sh
npm ci
npm run build:current
npm run test:current
node web/current/sea/check.mjs --section-only
```

The [field checks](../../tests/current-pass.mjs) differentiate sampled heights independently. The [browser tests](../../tests/current.mjs) check the crossing, fallback, stepping, layout, keyboard and touch. Repeat with `LAB_ENGINE=firefox` or `LAB_ENGINE=webkit` where installed. Set `LAB_GPU=1` with Chrome to require the full 3D path. Run `node tests/current.mjs` with `LAB_URL` set to a site root ending in a slash to compare a served copy with the build.

The URL fragment stores language, view, camera path, speed in tenths of a metre per second, short-wave direction, smoothing width, texture and frame. No project state is sent to the server.
