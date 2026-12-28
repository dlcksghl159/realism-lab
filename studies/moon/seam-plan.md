# Seven holes in the warning fan

The [first capture](cone.json) has seven false safe pixels inside an otherwise covered area when wedges split at box corners. All are missing pixels. A possible cause is a T-junction. One triangle ends halfway along a neighboring edge. Rasterization may snap the two edges to different lines even when the points lie on the same line in model coordinates. Adjacent triangles can also choose slightly different lengths at a circular cap.

## Isolate the seam

Repeat the [original protocol](cone-plan.md). Keep the original corner bearings, face choices, local cap distances, clipping calculation and radial fragment test.

1. Render the unjoined wedges from the first experiment.
2. Use exactly one endpoint for each shared radial edge. On the longer side insert the nearer endpoint. Triangulate so that each side presents the same segment to the rasterizer. Keep a triangle count. This modifies tessellation, with no intended change in the continuous footprint.
3. Retain the per-fragment calculation for comparison.

Run the same three views with headings 5°, 25°, …, 345° to test the seven known holes. Repeat at the held-out headings 15°, 35°, …, 355°. Count every interior mismatch, false safe and false warning separately. Verify the baseline masks against the archived first run on this device. Report the two heading sets separately. Prefer the joined fan for the geometry helper if it reduces interior errors on the known set without increasing them on the held-out set. Report any edge regression or triangle growth. Keep the game on the direct floor test unless it has a worse interior result.

A reduction is evidence about this construction on this renderer. It does not by itself identify how a particular GPU rounded the endpoints. Replay on another backend when available. A mismatch in its baseline is a separate observation, not grounds for excluding a trial.
