# Stop the camera rolling over at the top of the loop

On the new rail the camera gets almost vertical, then the car roof jumps to the other side of the screen. We should go upside down with the car. On a straight followed by a flat bend the current view is right.

Fix `chase` in `game.mjs` for our 3D inspection car. The entry sets the initial level of the camera. From one tangent to the next, the rig follows just the shortest turn that carries the old forward direction onto the new one, with no extra twist. Keep the orientation reached by that turn, even in a sequence of bends in different planes. For an exact reversal the track designer wants a half turn about the previous unbanked up direction.

Each key's bank is an absolute camera effect on top of that ride. Zero bank should reveal the same ride regardless of the earlier bank values. Keep the current eye and aim offsets, axis convention and output format. We can accept small floating-point differences. Please leave the track data and the timing alone.
