# Where should the guard look when a sound turns a corner?

## The game rule

A short, dry sound can travel through open doors on one floor. Its range is a path budget in metres. The guard turns toward the direction from which the shortest open path arrives. It can investigate the first bend it can see. A direct path allows the actual source point. A fully sealed partition stops the cue. Use this as an explicit, testable stealth rule.

This exercise omits transmission, diffraction loss, interference, reflections, vertical openings, intensity, the time of flight and listeners' perceptual thresholds. Even the reference is just geometry. A character cannot necessarily walk a path of zero width. A cue near a wall still needs a reachable search goal.

## Before measuring

- [The Hitman propagation talk, slides 24–42](https://media.gdcvault.com/gdceurope2015/Boev_Stepan_Sound%20Propagation%20in.pdf#page=24) separates room connections, audibility and apparent position. [Ubisoft's sound report](https://www.ubisoft.com/en-gb/game/rainbow-six/siege/news-updates/HyDyYTuRkWtyYQ3WDFeEL/rainbow-six-siege-status-report) describes testing connections after parts of a map change. We will close a partition after constructing the graph.
- [Directional coding](https://www.microsoft.com/en-us/research/publication/spatial-audio-for-immersive-sound-propagation/) and [Planeverb](https://www.microsoft.com/en-us/research/wp-content/uploads/2020/08/Planeverb_CameraReady_wFonts.pdf) make arrival direction worth testing separately from range. [Dynamic portal occlusion](https://arxiv.org/abs/2107.11548) addresses doors in precomputed propagation. [A 2D ray approach](https://cdn.aaai.org/ojs/18900/18900-52-22666-1-2-20211004.pdf) models several physical effects omitted here.
- [GrAF applied to NPCs, AES abstract](https://aes.org/publications/elibrary/elibrary-page/?id=20876) and [Epic's perception overview in Korean](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/ai-perception-in-unreal-engine) suggest testing what a receiver actually learns from one event. Keep the audible point separate from the emitter object. [Steam Audio pathing](https://valvesoftware.github.io/steam-audio/doc/unity/source.html) is a rendering reference. This study uses no audio middleware.
- [CEDEC's 2024 sound interview in Japanese](https://cedec.cesa.or.jp/2024/interview/cedec2024_0019.html) includes game sound accessibility. [XAG 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) and [104](https://learn.microsoft.com/en-gb/xbox/accessibility/xbox-accessibility-guidelines/104) motivate a redundant direction cue. Test the caption against the same measured direction as the pan. A geometric match cannot demonstrate that a person will understand either one.

## Fixture

Use integer millimetres. For each count N from one through four, each of the N partitions is 360 mm thick, centred at x = 4000, 8000, …, 4000 N. The rectangular floor runs from x = 0 to 4000 (N + 1) and z = 0 to 10000. A wall touches both side boundaries except at its open intervals. Choose independently per wall.

| Layout | Open intervals in z |
| --- | --- |
| L | 1000–2500 |
| R | 7500–9000 |
| W | 2000–8000 |
| D | 1000–2500 and 7500–9000 |

Listener x = 2000. Emitter x = 2000 + 4000 N. Cross all ten z values from 500 through 9500 in steps of 1000 on both sides. This yields 340 plans and 34,000 paths. Test six budgets per path, the axial distance plus 0, 1, 3, 6, 10 and 14 metres. Equality passes. Crossing at an opening edge is allowed. Leaving the floor or squeezing around the sealed end of a wall is forbidden.

## Independent estimates

Use an ordered sequence of apertures in Python as the reference. Enumerate one slot per wall, using the same slot on both faces. Pull a taut line through each sequence. Keep all optimal arrival directions within 0.000001 mm of the shortest length. Count a tie once and use the closest optimal angle for direction error.

Compare these candidates.

1. **Radius.** Ignore walls and point straight at the emitter.
2. **Clear only.** Use the same ray, rejecting a blocked segment.
3. **Sampled doors.** If clear, use the direct path. Otherwise cross every wall at sampled points on both faces, keeping the two faces in the same slot. Compare one centre per face, then three and five equally spaced points including both edges. Find the shortest chain over the samples.
4. **Corners.** Build an independent JavaScript graph over visible solid corners. Connect endpoints at query time. Use no room labels or knowledge of the order of the doors. Exclude corners on the floor boundary. Require length agreement to 0.001 mm and bearing agreement within 0.001° of one optimum, allowing ties. Check reverse lengths.

Record missed and extra cues separately at each budget. Report absolute angle error against the reference for returned paths before range tests. Keep mean, nearest-rank 95th percentile, worst case, count over 15°, wrong side and coverage. Side is the sign of the z component when facing down +x, with zero a separate class. Retain an example with its complete route. Compare counts by number of walls. Record ties between slot sequences. Check whether the last straight segment selected on the reverse trip, turned around, points in a different direction from the first segment on the forward trip. Geometric comparisons give no runtime or perceptual ranking.

## Change the world, then change the secret

For each two-wall scene shut first one partition completely, then the other in a separate run. At a 40 m budget count sounds from an unchanged graph and from a rebuilt graph. Reopen it and check each original answer. Require no cue through a sealed partition after rebuild and no lost cue on reopening.

For each fixed plan and listener at 40 m, group occluded cases by their measured first bend from the JavaScript corner solver. Pair the smallest and largest emitter z in every non-singleton group. Pass only the measured point as noise to the [installed tracker](../../skills/realism-lab/scripts/track.mjs). Compare the resulting goal, pan and eight-way caption between the two hidden sources. Repeat with true emitter positions as a positive control for a leak. Require equal measured outputs and a response to a valid noise. Keep the number of cases where the wrong point still produces the same coarse caption.
