# Does the gear train survive a mesh change?

The sky clock has three decorative spur gears with 48, 33 and 20 teeth, module 1.4 mm and a common depth of 4.11 mm. During modeling we saw an incorrect starting phase on the left and shifted the assembly forward to avoid the base. The current centers and phases have not been scored. The middle gear drives each neighbor at the signed ratio of tooth counts. Test the actual profiles before we claim they fit.

## Profiles and treatments

Generate the rims with [the same builder](bench.py). Capture the XY section on the straight side of the bevel, where the teeth are widest. Use both levels of flank sampling in the modeler. The extra point in the second level is at the pitch radius. Do not change the intended pitch circle, tip height, root relief or rotation law.

Place two gears on the X axis. Set nominal center distance to half the module times the sum of both counts. The first wheel has one tooth on the positive axis. Start the second with a space facing that tooth. In a deliberate error case turn the second by another half pitch. Keep this control at the nominal spacing. For proper phase compare offsets 0, 0.02, 0.05, 0.10, 0.20 and 0.40 mm **added** to center distance. Keep all gaps in mm.

Test both clock pairs and three additional pairs with 12 and 29, 17 and 21, and 42 and 57 teeth. Capture the two sections, the number of triangles and 121 equally spaced samples over one tooth period including both endpoints. For each pose, compute polygon intersection area and shortest outline distance from double precision rotations of the float mesh coordinates. Count intersections over 0.000001 mm² as overlap. Record the largest overlap and separation. Within this stylized mechanism require zero counted overlaps and a maximum gap no larger than 0.15 mm. This is a visual fit criterion around small parts, with no manufacturing or torque claim.

Prefer the lowest triangle count passing both clock pairs, then the smallest **common** offset. If no combination passes, keep the failures and test a separate construction. Compare additional pairs with the same decision. If selected, check the actual three wheels together after the game codec. Do not count the samples as independent trials.

The section represents the tooth band only. It cannot test bearings, fasteners, wheel flex, motion between samples, frame rate, bevel appearance or the rest of the game. Link the motion to the selected geometry. Never extrapolate these distances to a real mechanism.
