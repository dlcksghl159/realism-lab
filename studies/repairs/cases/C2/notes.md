# Bearings on the rescue display — evaluation notes

Take a beacon with a fixed lateral and vertical offset and move it through zero depth. At all three sampled positions near the eye plane it should have the same bearing and sit at the same edge point. Dividing by signed depth can reverse the direction or produce invalid coordinates at zero. Dividing by absolute depth alone still allows a rear arrow to drift inside the HUD.

- **Symptom** checks use the flight seat to check the rear quadrant, two different front exits, and the selectable badge. Pinning each projected coordinate separately can put the hit disk well away from the reported bearing.
- **Transfer** checks change seat, camera roll, reticle, margins, badge size and depth. The specified straight-down convention resolves the case with no lateral or vertical component.
- **Preserve** checks cover perspective dots, exact inclusion at the near plane and instrument boundary, a straight side arrow and competing hit disks. They protect tagging and depth order during changes to placement.

The arrow check uses geometric properties. The center must touch a side of the allowed rectangle, remain in it and line up with the specified direction from the reticle. Sine and cosine allow equivalent angles. A ray intersection or a scale based on normalized distances to each edge can meet these conditions. The checks cover drawing commands and pointer targets. They cannot assess cockpit contrast, arrow art or how quickly a pilot interprets the display.

## Preflight

The two rear beacons lie on the same bearing. Check both paint order and the hit at the common center. Place two other beacons exactly on the vertical limit at a 90° field of view. Errors in tangent evaluation can reverse an inclusive comparison. Move them slightly beyond the limit as a control.
