# Seam Skates · rolling onto walls

On a flat plate I can turn the skates right and keep sliding forward. When the course folds onto a wall, the skates sometimes swing along the seam and the skid loses speed. The track owns the path. Please fix the board pose and motion in `game.mjs` without changing the API or retuning the controls.

Treat a change of deck as a rigid rotation. Use the shortest rotation taking the previous up direction to the new one, with no extra twist. Carry the skates and their existing slide together. Identical directions do nothing. Our half-turn transfer between opposite faces hinges around the rider's previous right axis. The track can use scaled normals, steep folds and successive folds without a flat section in between.

Then apply this tick's turn to the board alone. Keep right equal to nose crossed with up. The stick pushes in the turned frame. Preserve the existing 0.96 drag on carried velocity, 0.45 m/s full push, circular stick limit and 6 m/s speed cap. Return world-space unit axes and world velocity as before. Any numerically stable representation is fine.
