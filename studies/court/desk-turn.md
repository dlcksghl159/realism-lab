# Portrait follow-up

The frozen speed preference reduced screen exits from 1,909 to 88 in 100,992 frames on the 24 reserved layouts. A full tip constraint eliminated exits and caused a 1.305 m depth change in a sixtieth of a second. The preferred solution kept depth changes below 334 mm. Total eye movement still reached 631 mm in one step, compared with 602 mm before. On a narrow display the eye has to orbit from a long way away.

The 88 failures occurred on two portrait aspect ratios. Each tested layout there had 11 frames with an exit. There are **12** distinct route and tick pairs. At seed 51002, ticks 682 to 700 show Heron sidestepping during a side cut. The forecast samples the blade while keeping the root fixed. The moving boot on the opposite side of the picture takes up the available space. At 51002 tick 402 and 51008 tick 440, Heron's own blade goes wide as a cut begins.

Try a portrait-specific combination for aspect ratios below 0.9.

- Keep the existing camera side. Use the already tested 0.984 rad flank angle. Reduce the yaw response rate from 7.25 to 5.55. Set the camera's retreat rate to 6.32.
- Once a sidestep begins, add a translated copy of the moving actor's body markers to the optional framing target. Use the remaining authored displacement over 19 ticks. This overlooks court boundaries, interruptions and pushes. It can request more space than the actor uses.
- Let the forecast request up to 1.37 times the nominal depth while preserving the existing speed preference and hard body fit. Keep the pre-existing lower limit on how far to pull back.
- Preserve the first results. The affected routes were used to develop this response. For another check run 32 new routes from seed 69271 through 69302, on every portrait configuration in both sets. Compare the frozen speed preference, a change to angles and damping alone, adding uncapped forecast up to 1.37 times nominal and adding the sidestep projection. Sample at 24 Hz and 60 Hz. Compare screen exits, protected points, time lost on the attacking blade, small actors, movement and longest absence. Do not treat screen presence as proof the attack was legible.
