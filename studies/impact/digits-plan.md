# How much does input rounding explain?

The first engine pass reported the right hit or miss in every case after a follow-up check for one unresolved reference. Three reported brackets missed the original witness interval by less than 0.2 microseconds. One other upper bound was late by 0.105 ms. Keep these cases.

1. Verify the original unresolved case (fresh 320) with an additional pose inside the intended time tolerance. A witnessed overlap after the last excluded interval brackets the first entry. Keep the unresolved record even if this works.
2. Quantize input vector components only to binary32. Leave radii and turn in scalar precision. Recompute the independent Python brackets against those exact vectors. This isolates the cost of receiving vectors in single precision.
3. Feed the same Godot runner a revised query with scalar math and packed arrays, first with the original numbers and then with the engine's native Vector3 inputs. Keep the same time limits. Compare each output with both the original and matched-precision independent reference. Keep all mismatches and exhausted budgets.
4. Use a separate Godot task to compare three passes on the original candidate list. Alternate order. Keep parsing and setup separate from cost if possible and describe exactly what each clock includes. Do not suggest a full scene can run at the microbenchmark rate.

The reference quality target is still 0.05 ms. An interval claiming certainty must overlap its matched reference. A more expensive check may still be useful in a test or for the few candidates near contact. No numerical test establishes a perceptual threshold.
