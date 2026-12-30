# Twin lights · which question earns a second test?

A vessel has a panoramic camera and a steering wheel. A lamp lies off the edge of the current view. In one task the first input turns the **camera** about its own center. In another it turns the **vessel** about its mast. Both turn about world up. We need the sign of a shortest yaw to aim the selected forward direction at the lamp. A marker for placing an object on a map would answer a third question.

## Why this case

Our [own planning guide](../../skills/realism-lab/references/scouting.md) asks for a rival explanation. The [rover](../pivots/) already turns one orientation independently. The [choice of camera](../view-swap/) can change which part of a scene is seen. What could still be lost if we knew **every viewing direction** without noise?

We have already seen search titles, brief result snippets and methods readings. The geometry and the suggested trap below are deliberate. This exercise cannot show that one route discovers a problem more often than another. Keep the reading notes separate from the calculations.

## Two ways to look

1. Open these eight leads, fixed from the first multilingual searches. Record what each actually supports. Does it check the side of a target behind a camera, change the facing direction independently, move the yaw pivot sideways or compare first actions for the same picture? Require an explicit step or comparison. Also record plausible extensions separately. A failed link stays in the list. Track shared underlying work and the difference between task, implementation and measurement. Record one change the reading would add to the geometry even if it says nothing about turning.
2. Construct pairs under a **single fixed task**. Keep the camera, view direction to a point lamp, marker size and orientation identical. Use the same camera offset and vessel direction in both members. Hide range. Ask whether both states can share a correct first turn. If this fails, a better transform of the very same direction cannot fix that task.

The first search used English for a 3D target, a map and a projection contract, Korean for a game arrow behind a camera, and Japanese for a direction shown at an edge. Selecting these leads involved judgment. They are not independent samples of advice.

1. [Japanese edge indicator](https://qiita.com/o8que/items/46e486f62bdf05c29559)
2. [Japanese cursor](https://tsubakit1.hateblo.jp/entry/2016/04/26/233000)
3. [Objects behind the camera](https://www.turiyaware.com/a-solution-to-unitys-camera-worldtoscreenpoint-causing-ui-elements-to-display-when-object-is-behind-the-camera/)
4. [Korean Unity reference](https://docs.unity3d.com/kr/6000.0/ScriptReference/Camera.WorldToScreenPoint.html)
5. [Wedge](https://hci.cs.umanitoba.ca/assets/publication_files/2008-CHI-Gustafson-Wedge.pdf)
6. [Locating targets](https://openreview.net/pdf?id=1S3TXjkEVmH)
7. [Guidance in 360 degrees](https://link.springer.com/article/10.1007/s10055-021-00574-7)
8. [Two-step guidance](https://3dvar.com/Chung2021Understanding.pdf)

## First measurements

Use metres. X runs right, Z forward in the horizontal plane. The vessel’s yaw pivot is the origin. Camera and hull face +Z. Horizontal field of view is 60°. Use directions (±3, ±4)/5, (±4, ±3)/5, (±1, 0) and (0, ±1), crossing all independent signs. Leave the forward direction in for a visible control. Put a lamp 2 or 8 m along each camera ray. Use the centered camera and repeat from X = +3 m. Treat projected targets as point markers with fixed display size. There is no range text, parallax history, occluding geometry or motion cue.

- Count the cases for an ordinary signed perspective division (undefined at the eye plane), the exact camera direction, that direction expressed in hull axes and the target measured from the requested pivot. Score the first yaw command. Keep cases requiring no turn, an exact half turn with two choices, and a target at the pivot distinct. An undefined input cannot pass on a guess.
- Check with a second calculation. Independently rotate one degree each way and compare horizontal alignment. All non-axial cases must favor the predicted side. At a tie inspect signed depth. Count how many different turns each observation must cover. Report agreement, forced mistakes under a common output and the cost of reporting both directions or requesting more information. A solver may flag uncertainty.
- Compare the verdict from centered shots only, a larger set of centered bearings and the pair test. Also add one deliberately independent yaw test. Turn the camera 90° right about its center and leave the vessel fixed. Hold the pivot at X = 0. Keep the same camera-local bearings. Keep a record of failures before changing the setup.

## Reserve

After the first results combine camera displacement and yaw. Hold out a camera at (−3, −4) facing 37° right. Sweep local bearing from −180° through 179° at 1° steps, range in {1, 2, 4, 8, 16} m. Try a quantized range readout as a repair. First divide at 5 m. A range of 5 belongs to the far bin. Then send one bit indicating whether the ray has crossed the vessel’s forward line. Count unresolved pairs, include at least one exact crossing separately, and report how the repair depends on knowing the pivot.

Change one more assumption. When steering for an action 250 ms later, let a lamp drift left or right at 4 m/s from an identical initial location. Keep the vessel and camera fixed until the turn. Recheck which information must now be supplied. These controlled commands are not a navigation model, an estimate of mistakes in games or a study of people. A reader test would need fresh placements, balanced actions and separate prompts about camera and hull.
