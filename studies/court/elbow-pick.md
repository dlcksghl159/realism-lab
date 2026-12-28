# Keep the wrist path and draw the bend from the torso

[Question](elbow-plan.md) · [Run](elbow.mjs)

The original pole projection goes through a short vector. On the first 600 ticks the worst speed of the selected palm vertex in character coordinates is 114.75 m/s over a 1/960 second interval. The world-space value of the same event is 112.48 m/s. These are tiny-interval estimates of a visible animation fault.

**Choice for the next run**

Carry a perpendicular guide using the shortest rotation from torso down to shoulder–wrist direction. The poses keep an unwrapped angle about this line. Repose the arm behind the body and author its bend to stay below the shoulder. Use the same upper plate for hits. Keep the old strategy selectable in the lab.

- The original 12 action curves include a 179 m/s palm interval. Transporting the exact original bends improves speed but sends an elbow centre 18 mm into a simplified chest along the curve. A constant 24 degrees sometimes lifts the elbow 85 mm above its socket in torso space. Clamping all angles between −16 and +54 degrees still lifts it on synthetic transitions.
- Prefer the individual reposes and rounded authoring values in `carry` to a blanket −75 to +60 degree clamp. Both hold the shoulder line over the action curves and first game segment. Minimum distance from the elbow centre to the three chest shapes over the curves is 167 vs 97 mm. Neither is an anatomical contact proof. The pose from the normal camera now follows through with the empty hand pointing down. Keep the back, side and opposing views in review.
- **Known failure.** Straight blends of every pair of poses over ten ticks include a deliberately poor transition between the gather and follow-through of different attacks. The wrist passes close to the shoulder. The transported bend alone cannot rescue these paths. Inspect real interrupted routes and flag any interval closer than 60 mm to the chest or faster than 30 m/s on this point.
- Compare the old and proposed arm with identical commands before changing the game. Repeat the first-attack window study, include late counters and moving opponents. Track any shift of the accepted hit, new hits or missing hits. A new unfair gap or a visible intersection in the playable route is grounds to revisit the angle or the path.
