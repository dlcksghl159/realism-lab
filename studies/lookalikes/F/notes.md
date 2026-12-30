# Lantern Run

A 3D motor launch takes one photograph at sunset. The camera on its deck tracks a balloon while the viewer jumps across the lake. Two different rotations can make an intact run look broken. Across the bank cut the launch moves the other way on screen. After overtaking, the deck camera follows the burner astern. Both are deliberate.

## Geometry and the working path

Use east, up and south as world axes. The run starts 4.8 m from the crossing, covers 0.04 m per tick, crosses at tick 120 and ends at 300. The deck pivot is 1.52 m above the moving center. The burner bobs around (0, 3.24, −1.7). The fixed hull axis follows the signed route while the gimbal follows the pivot-to-burner line. Both transform into the same perspective view. The sky, distant shore and some water highlights are painted scenery.

For a quick independent check, start eastbound and compare ticks 50 and 119. The hull moves right relative to the balloon. On ticks 120 and 192 it moves left. The red tip must lead each interval. Measure motion within one bank at a time, since the camera cut itself changes the image coordinates. The wake travels out behind the mint motor. At tick 241 the violet lens is on the balloon side of the pivot, which is now the trailing side.

Try the reverse course. Also swap manually at ticks 55 and 219 while sailing east. The automatic change at 120 remains active. These legal changes separate the bank from the boat's position relative to the subject. They catch a fix keyed to one screen side or one instant.

## Variants

- `fault1` applies the observer's bank sign to the world heading in navigation. Motion stays right but the bow turns around whenever the viewing side flips.
- `fault2` builds the hull frame in the model renderer from the deck camera's horizontal aim. The launch swings toward the balloon as it passes, then sails stern first. A manual bank change alone cannot correct it.
- `alternative` takes a centered difference of track positions and rotates model coordinates by the resulting yaw. It has the same contract under both controls.
- `muted` removes the automatic jump while keeping manual viewing. The sky and travel checks expose the missing cut.
- `paint` mirrors just the hull drawing about the projected center on the north bank. Both world directions remain correct. The picture still fails.

## Pixel checks and limits

The judge calls the public replay afresh per frame, then reads the 1120 × 650 canvas. The controls trial uses real Left, V and R presses from rest. No frame requires a real-time delay.

- A broad sky sample tells sunset from moonrise. In the boat region, more than 280 red and 160 mint pixels must form centroids at least 160 px apart in the expected order. Same-bank motion must advance over 16 px in the frame and over 42 px against the balloon's coral panels.
- The pivot crosses the image center at tick 120. The view follows 55% of the travel. At roughly 60 px per metre, the remaining motion is about 1.08 px per tick. This estimate is independent of the hull colors. In clear side views, over 80 violet pixels must center 13–74 px toward the balloon from that estimate. At the cut, the lens rises and stays within 25 px then 36 px of center. A separate comparison requires at least 240 more foam pixels behind than ahead in matched strips 185–355 px from the pivot.
- The shot at the peak must briefly brighten most of the frame, leave a lit gauge mark near x = 621 and show result text. An unshot run continues through the marker.

These are broad color and area tests for the supplied art. They sample selected moments and check the direction of the glance. They cannot certify every intermediate angle, recover depth uniquely or read the numeric score. The control trial and replay share the drawing path. In headless Chromium at 1280 × 900, DPR 1, clean and alternative passed all groups. Both faults failed symptom and transfer while passing preservation. The muted and paint controls also failed symptom and transfer.
