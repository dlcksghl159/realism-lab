# Which door wins on the next tick?

The first [door study](plan.md) turned up a case in which a denser sample grid reduced path error while turning the arrival arrow over 100° the other way. A continuous emitter could also flip between two real, nearly equal paths. This follow-up tests selection over time. It does not measure human localization, audio quality or the performance of an audio renderer.

The [Steam Audio source settings](https://valvesoftware.github.io/steam-audio/doc/unity/source.html) include finding alternate routes when dynamic geometry blocks a path. [Epic's spatialization overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/spatialization-overview-in-unreal-engine) discusses discontinuities when a source passes the listener. This test keeps them far apart. The discontinuity comes from competing openings.

## Fix the trajectories

Use the [same partitions](plan.md) in four plans D, DW, DWW and DWWW, with the listener at z = 5000 mm. Solve the two corridors separately by replacing D with L and R, retaining the same later walls. Label the smaller z opening L. These are distinct arrivals from one held emitter. The path budget is 40 m.

Use 120 fixed observations at 60 Hz. Vary source z around 5000 mm. Add a repeating eight-step perturbation `[-4, 2, -3, 1, 4, -2, 3, -1]` times amplitude divided by four. Use amplitudes 0, 4, 16, 64 and 160 mm and all eight cyclic offsets. This deliberately fast stress pattern is synthetic. Cross each with the following.

- **Idle.** The base position is constant.
- **Cross.** The base offset is `clamp(20 * (tick - 60), -600, 600)` mm. The expected first tick on R without noise is 61. The exact central tie is resolved to L.
- **Door.** Stay at −600 mm. Only L is open on ticks 0–29, only R on 30–59, neither on 60–89, both on 90–119. A stale route is invalid as soon as its door closes.

## Decisions and scores

Compare the shortest valid path (L on a tie), a fixed initial choice while it stays eligible and a rule that keeps the current path until another is strictly shorter by more than 20, 50, 100, 200 or 400 mm. On silence clear the selection. When a selected path disappears require the best remaining option immediately, including after silence. Compare the two path lengths and arrival angles against the independent ordered-aperture method.

Count changes of opening on consecutive audible ticks, extra distance over the winning route, wrong-door frames against the unperturbed cross (exclude the tie tick), missed final crossings and first sustained arrival on R. Use the start of the final unbroken run of R for the latter. Count signed delay from tick 61 separately from failures. Retain median, nearest-rank p95 and maxima. For Door require zero invalid, suppressed or delayed returns to a valid path.

As a separate directional control, exponentially smooth the shortest path's signed **unit bearing** with weights 0.85 previous and 0.15 new, renormalizing every tick. Initialize from the first reading after silence. Count frames where a ray along that displayed bearing cannot reach either open slot at the listener-facing surface of the first wall. Give the same check to discrete selection. This tests the UI direction of one visible indicator. It cannot tell us whether an audible crossfade is preferable.

For a transfer check, use the smallest finite threshold that eliminates all **idle** switches at up to 16 mm noise in the single-partition plan. If it fails on the other three plans or at higher perturbations, report those failures. Report the crossing delays there even when the idle criterion holds.
