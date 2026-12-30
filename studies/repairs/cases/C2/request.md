# Bearings on the rescue display

The flight HUD puts some rear beacons on the wrong side of the cockpit. A beacon high off the nose can also stick in a corner while its arrow points somewhere else. The ordinary dots over visible beacons and tagging those dots already work.

Please fix `game.mjs`. Use a dot at the perspective projection whenever depth is at least the near distance and the entire badge fits the usable HUD, including a perfect fit. For every other beacon, put the arrow's **center** as far out as it can go along its bearing from the reticle, keeping the whole badge inside. The arrow must point the same way. A beacon to the pilot's right and above should stay right and above in the same proportion even behind the plane or while passing alongside. With no sideways or vertical offset at all, use straight down for an arrow. Allow for roundoff when testing exact fits and alignments. A bearing with combined sideways and vertical offset at most 1e-12 times the beacon distance counts as aligned.

Keep the current interface, distance and selection rules. The two seats can have different camera poses, viewport offsets, instrument margins and reticle positions. Any equivalent angle is fine.
