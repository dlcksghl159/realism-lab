# What can disappear between two equal speeds?

A three-key experiment in [corner.gd](corner.gd) reduced the middle of a right angle to a diagonal point and a full return to a constant. The four cases were run with defaults and with tighter settings in Godot 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8 on Windows x64. Now hold the source path and timestamps fixed and compare the geometry of each resulting curve.

## Checks

- Use position tracks with linear interpolation and no easing, parents, tracks in other spaces or event keys. Include equal and unequal time intervals, straight lines, turns in both directions, a reversal and one adjacent speed change. Keep a row with no reduction. Check default and tight optimization settings independently. Report the number of broken paths relative to a tolerance of 1% of the first leg. Count an erased straight-line key with correct motion as a success.
- In another group compare exact duplicate endpoints with and without an offset in the first time interval. A pause is part of the motion. A test of perpendicular distance to the nearest point on a path can hide the error.
- Try an offline simplifier that only joins source keys with segments that keep every intermediate key within the Euclidean position tolerance at its **original time**. Preserve exact contact and event times on request. Compare the key count and peak error with exhaustive subset enumeration on short clips, including irregular times and ties. Verify the output with engine playback.
- Test on longer paths and two imported mechanisms. Compare the path maximizer with a finer sample sweep. Do not judge rotating points or world motion under a changing parent by a translation-only check. Measure the assembled mechanism again.

## Basis

The [Godot 4.8 source](https://github.com/godotengine/godot/blob/4.8-stable/scene/resources/animation.cpp#L4032-L4067) tests a difference of speed magnitudes before a direction comparison. Check the installed engine because implementation details can change. A [separate issue about nearest interpolation](https://github.com/godotengine/godot/issues/105385) concerns a different curve.

[Linear key reduction](https://nfrechette.github.io/2016/12/07/anim_compression_key_reduction/) explains the effect of changing neighbouring keys. The time-matched distance is related to [trajectory simplification](https://mashuai-ms.github.io/pubs/vldbj2019.pdf). The offline reducer uses a [shortest path through valid shortcuts](https://www.mdpi.com/2220-9964/6/1/19). For a joint that rotates, consider [the displacement of off-centre points](https://nfrechette.github.io/acl/develop/error_metrics/).
