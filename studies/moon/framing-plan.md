# Space for a player and the next turn

The shots that work for a film may hide the next collision or put a beetle under a touch button. Test a north-up chase camera at the bench scale. The shipping eye height and tilt are still open. Keep zooming to a subject for inspection and the end shot out of the game test.

## Screen check

Take every whole-centimetre point that fits the 3.8 cm collision disk inside the level. Use all eight compass headings with the same body pose proxy. Check 1,440 by 900 and 1,024 by 768 on desktop, 844 by 390 and 390 by 844 with touch controls. Use a conservative **reserved rectangle** for the player. On desktop leave 9% at each side, 14% above and 17% below. On tall touch leave 8%, 14% and 27% respectively. On short touch leave 15%, 18% and 28%. These are layout design limits. A later UI test still needs the real overlays.

Project the four base and four top corners of a 6 by 6.4 cm body box with heights 0 and 2.5 cm, in the player's current heading. Count a failure for any corner outside the reserved rectangle. Also project the point 8.4 cm ahead on the floor, equivalent to 0.7 seconds of normal travel. Only score that point when the whole movement segment is clear for the collision disk. Count when it falls outside a 4% inset of the viewport. This is preview of world space. It cannot establish that a player can identify a trap, stop or dodge in time.

Compare four centered perspectives at 37° vertical field of view. Place the target 0.75 cm above the root. First keep the center-plane vertical span at 27 cm. Then apply a minimum **horizontal** span of 24 cm. Repeat each at 45° and 62° downward inclination. Keep the optical axis parallel to world Z in plan. Record counts, total probes, smallest screen extents and the first failure. Use the steep view as the tiebreaker if it also has fewer obstructions. Retain the wider portrait frame only if it cuts the preview failures without introducing new box failures.

## Physical cover

Use decoded tabletop triangles, including the 3D props, bases and the two moving birds. Check both tilts. Use the 27 cm center span in landscape and the 24 cm width in portrait. Share the result for the two landscape widths and tablet when they have the same eye position. Turn both sentries to face north, east, south and west in four separate placements.

Cast from the proposed eye to nine marker positions at 1.5 cm height on the **body**, with local offsets −1.08, 0 and +1.08 cm laterally and −1.45, 0 and +1.45 cm lengthwise. The actor itself is absent so we test only external obstruction. Keep the histogram of markers hidden, center-marker losses, worst station and heading. Because these nine samples are symmetric, repeat body headings only over the four distinct orientations. Prefer no center loss and fewer partial obstructions. Treat a center loss in any top candidate as a reason for another pass.

The probes are not the silhouette. They cannot evaluate feet, deployed lids, transparency, shader displacement, finer heading changes, wall-to-camera transitions, motion sickness or parallax during a camera move. Keep the result separate from the [third-person boom](../../skills/realism-lab/references/camera.md). The eye in this scene is higher than all obstacles on the play surface.
