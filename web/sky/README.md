# Kites at Dusk

[Ride the tram](https://dlcksghl159.github.io/realism-lab/sky/) · [Start behind the roof](https://dlcksghl159.github.io/realism-lab/sky/#en/1/1001/blend/1/21/0/0/21/1) · [One offline file](../../skills/realism-lab/scripts/sky.html)

Can you get the red crane into the center box without losing its companions? Try **Lock on**, then use **Mark** and **Photo** to jump between the two decisions. Each striped bar is one tick in which all three companions' centers were outside the frame. This measure ignores cover.

[![Two shots of the same purple flower kite with a station roof obstructing it on the left.](../../studies/awning/canopy.webp)](https://dlcksghl159.github.io/realism-lab/sky/#en/1/1001/blend/1/21/0/0/21/1)

Select **What does the roof hide?** The coordinates pass the crop test. Shorten the roof and the status changes with no change of aim. Compare the [pixel counts](../../studies/awning/) and [camera results](../../studies/presets/). The interactive status tests just one center line. It does not measure the visible area on your machine.

## Play

- Drag the image to enter manual mode. With the image focused, use the arrows to steer by 2° or Shift and an arrow for 0.5°. Press 0 for a level aim straight down the track. Space takes a photo. P plays or pauses the trip. An arrow on the timeline advances one step in either direction.
- **Take shot** replays the approach at quarter speed and stops at exposure. With reduced motion it goes directly there. Moving the controls updates the preview immediately. **Save photo** always exports the exposure as a 1920 × 1080 PNG without guides. **Copy link** includes the playhead and options. It never uploads a picture.
- **Manual** holds the chosen bearing after the entrance pan. The tracking and handover switches are inactive. This is an additional way to play, outside the measurements of the automatic pair. Try [a hand-aimed crane](https://dlcksghl159.github.io/realism-lab/sky/#en/0/1100/manual/0/21/300/160/21/1).
- WebGL 2 draws the town and kites in 3D. With no working context the diagram shows projected kites over a flat backdrop. Even in the diagram, the card computes cover from the town geometry. Downloaded diagrams omit the town.

## Under the hood

[The rig](rig.mjs) tracks the nearest eligible mark, a trio or both. [The controller](scope.mjs) restores the setup and intersects a center ray with candidate triangles in the scenery. [The renderer](coast.mjs) uses the same positions. [The picture layer](view.mjs) handles context loss. [The app](app.mjs) owns controls, the playhead, translation and screen output. Scene inputs are in [the flight file](../../studies/presets/sky.json). The hash stores language, flight index, four switch bits, camera, canopy, delay in ticks, yaw and pitch in tenths of degrees, tick and guides. The tracker ignores manual angles.

From the repository root run `npm run build:sky`. Both builds include the local code, kite drawings, sky and nine languages. The offline version uses system fonts. Run `npm run test:sky` with `docs` served at the address in `LAB_URL`, by default `http://127.0.0.1:4178/`. The browser checks use Playwright and accept `LAB_ENGINE` set to `chromium`, `firefox` or `webkit`.

The [math checks](../../tests/sky-math.mjs) compare automatic shots to the three archived shutter times, cover to recorded triangle intersections, and manual aim to reconstructed bearings. The [browser checks](../../tests/sky.mjs) cover playback, recovery, links and downloaded pixels. The [layout sweep](../../tests/sky-layout.mjs) covers 17 viewports with 100% and 200% root type in nine languages. It uses the diagram for speed. These tests cannot establish comfort, actual display latency or physical touch accuracy.
