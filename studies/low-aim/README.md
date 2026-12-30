# Keep the mark under the light

A runner turns to light a mark behind them. **In the top row the chest turns 135° both times. The lamp that exactly matches the game’s aim direction misses by 180 mm.** Its beam starts at the shoulder. A parallel line from there lands beside the mark.

![Overhead views of the same stride. At 135 degrees, sighting from the lamp hits and copying the game direction misses. At 75 degrees the spot misses by 866 mm until the lamp swivels.](lamp.svg)

The mark is 60° below level. Keep the feet and the game’s target fixed. A 75° chest stop takes out the extreme turn and sends the spot 866 mm away. Leave that stop in place and swivel the lamp another 29.364° in 3D to put the spot back in the center.

**Try this on a shot.** Sweep the legs and the mark independently. Extend the final prop axis from its visible tip. Measure where it crosses the target surface, then check the pose and the next frame. With a 35° swivel and a 50 mm mark radius, the lamp reaches 85 of our 97 marks per leg heading. The chest stop alone reaches 58. Keep the full turn available for the other 12, or author another pose.

## Check between keys

Run across the mark. At the instant it lies straight down there is no horizontal bearing. On our next key it lies behind. Both keys hit. The shoulder sweeps through a half turn while the lamp direction blends between the two keys.

![Across one 60 Hz interval the spot travels almost 180 mm from the center and returns. Easing the chest and swiveling the lamp keeps it inside the 50 mm circle.](interval.svg)

Within half a metre, ease the chest back toward the direction of travel and aim the lamp from its moving socket. With a key right over the mark and 60 keys per second, peak sampled error over half a second falls from **179.998 to 0.384 mm**. Try crossing behind the runner too. A change from +179° to −179° can still flip the chest 150°.

## Where the question came from

[A03 · CGWORLD interview in Japanese](https://cgworld.jp/article/202305-blueprotocol1.html) — search for 下方左135度 under the archery poses. *BLUE PROTOCOL* player animation lead 平下陽二郎 describes keeping a rarely seen extreme twist and accepting some bow overlap so players could aim downward regardless of leg direction.

Our inference is that a turn limit deserves a target check. The runner, lamp, measurements and playback rules are our own. We have no measurements of that game or its players.

Run from the repository root with Python 3.10 or later, offline.

```sh
python -B -S studies/low-aim/check.py
```

[Method and limits](method.md) · [Mark sweep](coverage.tsv) · [Playback](playback.tsv)
