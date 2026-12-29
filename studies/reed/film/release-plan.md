# Leaving a moving surface

A droplet shed by a character, a spent case and a spark from a moving tool need an initial position and velocity. Following the current parent forever is a different effect. A fast motion can also move a socket visibly between a marker and the first display update that notices it.

Test a particle starting on a mesh point at a known time.

1. Pick intact vane centers on the animated head and trunk. Verify each anchor against the deformed mesh buffer in world space. Compare velocity from translation alone, a backward difference sampled at display cadence and a short, centered sample of the full world point. Use a finer geometric sample as a check. Flag discontinuities and low speeds. The reference is the authored motion.
2. Test the first 100 ms in world space with gravity and a constant drag term. Vary display rate, initial phase, skipped updates and time scale. Separate late birth from wrong inherited velocity and integration error. Check closed-form motion against an independent numerical integration. Include no drag, a very small coefficient, rotating sockets and moving air. Explicitly choose a rule at a reversal or cut.
3. Revisit the same times by random access, including just before and exactly at release. Check both the still and a short sequence. Report the cost, whether an earlier state leaks into a seek and when an effect leaves the picture.

## Starting points

- [Unity particle inheritance](https://docs.unity3d.com/ja/current/ScriptReference/ParticleSystem-inheritVelocity.html), [Godot particle coordinates](https://docs.godotengine.org/en/stable/classes/class_gpuparticles3d.html) and [Niagara particle update](https://dev.epicgames.com/documentation/unreal-engine/particle-update-group-reference-for-niagara-effects-in-unreal-engine) describe several places where velocity and simulation space can enter. Verify the actual engine settings in each project.
- [Projectile motion with fluid resistance](https://phys.libretexts.org/Bookshelves/Classical_Mechanics/Supplemental_Modules_%28Components%29/2D_Motion_of_Projectile_in_a_Fluid_with_Friction) motivates a tractable test. Use the art-directed coefficient as an input. We do not know the real drag on droplets in a wing wake.
- [MDN on expm1](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/expm1) suggests checking expressions close to zero. Subtraction can also cause trouble in the position integral even after a good evaluation of velocity.
