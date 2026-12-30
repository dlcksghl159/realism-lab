# When to turn the other way

A mark shifts from +179° to −179° behind a runner. Keeping the chest turned left works on both sides. **What if the next pose has to face right?** Mark the first moment the chest can pass through straight ahead while the light stays on target. Check that moment again between the exported keys.

![Starting the turn at 0.2 seconds keeps the swivel below 35 degrees. Starting at 0.7 seconds takes it past 42 degrees. In playback, one pair of angles sends the spot 1,520 mm away between two correct keys.](behind.svg)

## Turn while the mark is close

The [shoulder lamp](../low-aim/) sits 180 mm left of center, 1.50 m above the floor. Its neutral beam points ahead of the chest at the mark’s horizontal range. It can swivel 35° from there. The mark has a 50 mm radius. The runner’s feet, heading and target path stay fixed across takes.

Start at +75° and reach −75° by 1.2 s. The mark stays directly behind at 580 mm, slides to 450 mm over 0.1–0.2 s, holds there until 0.7 s and returns by 0.8 s. After 1.2 s it moves another 30° around the runner over 0.25 s.

- **Start at 0.2 s.** Ease the chest through 150° in half a second. Aim from the moving socket. The lamp can hit center throughout.
- **Wait until 0.7 s.** The same turn still finishes on time. Even at our peak speed of 450°/s the earliest straight pose is at 0.867 s. By then the mark is too far away.
- **Keep the left pose.** The final spot misses by 118.865 mm with the swivel at its stop.

**Without the closer pass, no continuous turn inside ±75° can meet both cues.** Each end pose lights the rear mark. Every connecting turn crosses zero. There the center needs 42.005° of swivel. Even the nearest possible edge direction needs at least 40.234°.

## Play the turn at a second heading

Save the early take at 60 Hz. All 88 keys hit. Rotate the entire setup clockwise 15° and repeat. Blending the stored world yaw as ordinary signed numbers sends +179.237° through zero to −179.237° at keys 79–80.

| Keys from zero | Peak miss | Peak swivel |
| --- | ---: | ---: |
| 16–17 | 590.492 mm | 29.159° |
| 31–32 | 1,135.446 mm | 38.771° |
| 79–80 | 1,519.979 mm | 48.910° |

The first miss even passes the swivel check. Take the short yaw arc for this clip. Peak error falls to 0.365 mm, matching the unrotated control. With access to the live target, re-aim after interpolating the chest. That restores center throughout. Check for deliberate spins before choosing the short arc.

## Reproduce offline

```sh
python -B -S studies/behind/check.py
```

The [checker](check.py) imports the original [rig](../low-aim/rig.py). The chest uses cubic smoothstep. The range and final bearing ramps are linear. The playback test linearly blends chest, pitch and either raw or unwrapped yaw, sampling 64 subdivisions per interval. Those peaks describe our synthetic reader. The lamp has no swivel speed limit.

**Continuous bounds.** A floor segment of length `c` spans at most `2 atan(c / (2h))` at height `h`, greatest directly above its midpoint. The segment between neutral spot and mark is at most 900 mm during the turn and `2 × 580 sin(105° / 2)` mm otherwise. These give 33.398° and 34.108° upper bounds, also valid for the interpolated chest with fresh aim. At zero turn and 580 mm range the segment is a diameter. Use `2 atan(580 / hypot(1500, 180))` and subtract the angular radius of a 50 mm sphere enclosing the disk for the edge bound.
