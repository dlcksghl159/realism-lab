# When a train bends without bending the wagons

The [game](plan.md) can move one wagon or a coupled pair. At play scale a cheap path follower may be convincing. At wheel height the axle can float beside its track, and a rigid drawbar can stretch. Compare the numerical errors and a close view before deciding which parts deserve extra cost.

## Scale and simplifications

Use millimetres for a model railway. Inspect the [MOROP scale table](https://www.morop.eu/images/NEM_register/NEM_E/nem010_en_2011.pdf#page=1), the [NMRA trackwork reference](https://www.nmra.org/sites/default/files/standards/sandrp/Mech/S/s-3.2_2010.05.08.pdf#page=1), [a museum report on drawbars](https://www.railwaymuseum.org.uk/sites/default/files/2023-10/Pages%20from%20LOCOMOTION%20report%20part%202.pdf#page=45) and [a description of driving wheels](https://www.steamlocomotive.com/types/drivers/). Treat this as an invented toy. The nominal 16.5 mm gap sets a scale cue. The proportions, curves and timing serve the game. This is not a manufacturing or railway operations guide.

Model three flat routes that share the lead. Two use reverse curves of equal radius. Keep the axles on a rigid body and place the next car behind it. Use an articulated link connecting two pivots. Keep empty clearances on the inside of a bend. Roll wheel angles by signed distance, reverse them with the engine and attach a working side rod to two crank pins at the same phase.

## Matched checks

1. Start with uniform spacing along the route. Place each vehicle at the centre sample facing the tangent. Compare its two axle centres to the actual centreline. Also measure both tread contacts, using marks over the rail heads. A fixed axle can be at a small angle to a curved rail.
2. Use a chord through two path points while keeping the wheelbase. Keep the nominal station spacing for this comparison. Measure the link between vehicles again. Do not equate zero axle-centre error with perfect tyre contact.
3. Solve the next station for a fixed distance between consecutive pivots. Inspect the tight inside gap between body corners and the clearance of the buffers. Compare across the three routes and a different curve radius. Check a straight and a reversed turn. Count queries and iterations. Keep a failing case for paths too tight for this solver.
4. Sweep a complete transfer and try all legal lengths at the two stops. Check the leave and join positions at each change of ownership and route. Include two wagons pulled toward the engine, then pushed into another track. Compare the same positions at different frame cadences. Determine what the browser shows at the first and last frame and how interruption affects an accepted move.

The proposed method expects an arc-length sampler with a valid extension beyond the vehicle. The chord and pivot equations must each have a monotone bracket on the local segment. Detect invalid or unsolved configurations. A very tight hairpin, a loop or an overhang entering scenery needs its own trajectory and collision checks. This is kinematic animation. It does not model suspension, flange forces, coupling slack or wheel slip.
