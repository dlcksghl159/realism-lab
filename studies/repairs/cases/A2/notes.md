# What this case measures

The output axes steer the rendered feet. The velocity drives travel across a plate. Removing a component of motion at a seam can strand the rider even when the board looks level. A correct pose alone cannot establish correct handling. These checks do not cover the path sampler, collision with walls, camera animation or comfort.

The symptom checks use turns with known changes of axes. Folding from +Y to +X leaves Z alone and sends X to -Y. A rider facing diagonally must keep the same angle to that seam. The skid, shallower bank and simultaneous steering checks exercise speed, heading and the separation between the turn and carried velocity.

A useful transfer trace rolls from +Y through +X and +Z back to +Y. The feet now face +X even though the normal has returned home. Rebuilding the frame from a fixed global forward would erase this. A 30-degree turn with thrust on the wall checks continuous steering. Rounding to quarter turns would send both the nose and the push in the wrong direction. Other transfer checks cover an inclined start, an exact reversal about the previous right axis and a nearby direction with an unambiguous seam. These are all allowed course transitions.

The preservation group exercises steering on one plate, drag, post-turn partial push, diagonal normalization, the speed limit and identical normal directions at different scales. The oracle uses known components in each geometry with a tolerance scaled to vector length. A rotation matrix, a quaternion, or carrying components along and across the hinge can all produce the specified motion.
