# A fresh action on a reused rig

In the [runtime reader](reader-plan.md), the same instance moved straight from Across into Walk started the next action 48.90 mm from the fresh body's origin. Wake into Creep left a hand marker 1.31 mm from the fresh reference. The start of the next clip need not drive every track left by the old one.

Try a local transform reset on rigid parts. Capture their parent-relative transforms after import and before the first playback. Leave an owning node above the model free to carry the player's game transform. On a requested restart stop the previous action, restore the captured transforms, request the next action with zero blend and seek time zero with an immediate update and no events. Also test cancellation with a missing action. Do not reset the pose on a failed request.

Use the same runtime importer at 120 Hz. For all three files, the four source and four destination clips, including restarts, try switches at 37% of the old action and at its endpoint. Try the earlier direct switch, a stop and play without restoring captured poses, and the explicit reset. Use a translated, rotated parent. Save all 31 marker offsets at time zero, one eighth of the way through the new action and at its end against matching fresh loads. Keep the parent transform fixed. Flag offsets over 0.01 mm and over 0.1 mm. Count affected switches and worst marker per arm.

This is a pose reset for rigid pieces. It says nothing about active skeletons, skin weights, procedural deformation, blending, game logic or events in other assets. A motion through the world may deliberately need its endpoint transferred to the owning actor. Test the desired policy for that transfer independently.
