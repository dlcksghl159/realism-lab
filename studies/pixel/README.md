# Rooftop Post

[Deliver three letters](https://dlcksghl159.github.io/realism-lab/pixel/) · [Try the camera controls](https://dlcksghl159.github.io/realism-lab/pixel/#study) · [Watch the route](https://dlcksghl159.github.io/realism-lab/pixel/?watch) · [Source](../../web/pixel/)

[![A white cat with a red scarf and a satchel leaps across lantern-lit rooftops.](../../docs/pixel/postcard.png)](https://dlcksghl159.github.io/realism-lab/pixel/)

Miso is a little courier on a night route. Run right with the arrow keys or A and D. Hold Space, W or Up for a high jump. The touch controls support moving and jumping together. A standard gamepad uses the stick or D-pad and the bottom face button. P pauses the run. F expands the game.

Try [a slower run with automatic movement and takeoff markers](https://dlcksghl159.github.io/realism-lab/pixel/?auto&full&marks&pace=.7). Start with the right arrow and tap Jump at the green strips. In settings you can change speed, stop extra background movement and switch between the four pixel grids. Sound effects are off at first. A preview can be interrupted with any movement control. Its pause menu also lets you return to a run you left in progress.

## Why does the bag move?

[Plan before measurement](plan.md) · [Rational comparison](grid.mjs) · [Recorded counts](grid.json) · [Portable guide](../../skills/realism-lab/references/pixels.md)

Run Miso and the camera to the right at the same speed. Put a vertical guide beside the ear and a small dot in the distant town. The ear should stay still, while the town moves. The camera test freezes the stride and shows one horizontal slice of this problem. A pixel in the table is one pixel of the drawing buffer, before any browser scaling.

- **World** rounds the two positions on the art grid before subtracting. With an offset of 0.375, they can cross a rounding boundary on different frames.
- **View** subtracts first and rounds once on the art grid. All layers can share one low-resolution buffer.
- **Camera remainder** rounds the moving character on the art grid and allows the camera to move in display pixels. Static backgrounds move in smaller increments. A locked character can wander more often.
- **Output** rounds each final position on the display grid. Each source pixel still has an integer size, but separate sprite origins can fall on different grids. Keep a character and its accessories together.

For each row we tried both directions, five speeds, five screen offsets, six frame rates and five zooms from 2× to 6×. Each treatment had 936,000 observations and 934,500 adjacent steps. Stalls count times the static landmark had no visible movement even though the camera moved.

| Rule | Changes in locked position | Landmark stalls | Mean position error (px) | Worst error in distance to a ledge (px) |
| --- | ---: | ---: | ---: | ---: |
| World | 242,125 | 553,690 | 1.125 | 3 |
| View | 0 | 553,690 | 0.900 | 5.995 |
| Camera remainder | 664,707 | 226,513 | 1.019 | 3 |
| Output | 0 | 226,513 | 0.230 | 0.999 |

**A counterexample at 1×.** A marker just inside the continuous ledge can round onto the first pixel outside. At 1× the point failed this check in 97,636 of 186,580 inside samples with Output or View, against 93,600 with World. The test deliberately puts the point in the last unit of the roof in each sample. It counts a marker at the centre of one display pixel against an exclusive right edge. These are stress cases, not estimates of player falls. For example, if the camera is at zero, the edge is 100 and the point is 99.75, the drawn point rounds to 100 at 1×. Keep the rule for supporting the foot separate from a drawn pixel.

## Did that survive the route?

[Route check](route.mjs) · [Simulation](../../web/pixel/route.mjs) · [Pixel oracle](raster.mjs) · [Input tests](../../tests/pixel.mjs)

The second pass reverses direction on the first roof and then plays the entire route at 120 simulation ticks per second. We varied the field width and integer zoom separately. In 18 runs the camera should have held the courier at the same horizontal coordinate on 38,652 steps. World moved 4,506 times, Camera remainder 9,338 times, View and Output zero. Output’s largest position error was half a display pixel and its largest separation error was 0.9934 pixels rounded up. We use Output by default and keep [View](https://dlcksghl159.github.io/realism-lab/pixel/?grid=view) for a common art grid. This test uses the fixed simulation samples. The game interpolates between those poses while playing.

We measured a yellow buckle in the real sprite at 24 positions, six zooms and all four rules, for 576 Canvas 2D readbacks per browser. All bounds and filled areas agreed with the expected projection in Chromium, Firefox and WebKit on this machine. A separate strip of 16 stripes gave columns of width two **and** three at 2.5×, even with image smoothing disabled. All were two at 2×. A compositor, recording scale or screen magnifier can change the final result.

## The takeoff marker was too generous

A full-speed jump from 20 units before the end succeeded on every roof. Stopping and accelerating from the same point missed some gaps. The marker now covers the last 12 art pixels. We checked 48 takeoff points spaced a quarter pixel apart on each of the 12 departures, from rest and four more entry speeds. With right and jump held all 2,880 launches landed on the next roof. This says nothing about a short hop, running left, the legibility of the green strip or a physical controller's response time.

Run `node tests/pixelgrid.mjs` for both sides of the jump buffer and grace window. The route has a three-unit foot allowance, a jump request valid for twelve ticks including the press, and a ten-tick ground allowance including the departure tick. First test whether a jump was accepted. Only then ask whether it went far enough. Keyboard runs, one-button touch with assists, returning from a demonstration, a simulated controller disconnect and an interrupted run are covered by the browser tests. They do not replace a real playtest.

## Try a change

Use the repository’s Node dependencies and Playwright browser. The last command expects a local server at the root of `docs/` on port 4178, or set `LAB_URL`. Use `LAB_ENGINE=firefox` or `LAB_ENGINE=webkit` to change browsers.

```sh
node web/build-pixel.mjs
node tests/pixelgrid.mjs
node studies/pixel/grid.mjs
node studies/pixel/route.mjs
node studies/pixel/raster.mjs
node tests/pixel.mjs
```

The count test regenerates the table in memory. Add `--write` only when recording a deliberate change. [Postcard](postcard.mjs) renders tick 2,140 of the same route. The cat, type, skyline, roof tiles, lanterns and sound effects are original. [References for further work](../../skills/realism-lab/references/pixels.md#sources-and-reproduction) cover viewport scrolling, tile padding, mixed resolutions and 2D light.
