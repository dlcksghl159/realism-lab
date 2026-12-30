# Follow-up after the first traces

The [planned tests](plan.md) gave the same driver write count for two policies that left very different textures. On the channel sweep, scaling the combined contact vector in proportion eliminated single-tap reversals. With the opposite tap active, adding a tap **lowered** at least one channel in 10,811 of 65,536 background pairs for either target. Reserving room for the full sum worked by changing the texture even in the absence of taps.

## What if the texture must stay unchanged?

Use the same grid and both contact vectors. Assume at most one live contact of each type. Keep the texture fixed. Choose an increment for each role based only on the texture. The same increment must fit when its partner joins. For each tap, keep both components nonnegative and at or below the request. Either deliver zero or give its intended dominant component at least one level more than its other component. Among these choices minimize the total absolute channel deficit across the two roles. Equal weight per level is an engineering choice.

For each channel i, let h be its spare room. Assign `pᵢ = min(hᵢ,48)` to the tap that leads on i. The tap that leads on the other channel j can use `min(hᵢ−pᵢ, 16, max(0,pⱼ−1))` on i. Call this rule **Allocate**. Test both taps alone and together by subtraction as before. Look for a negative, reversed or tied nonzero increment and for any better feasible sum. Compare the deficit with clipping, scaling and the fixed reserve. Also try activating the 48-level reserve only during contact. Its cost to the texture outside a contact should vanish. Check what changes inside it.

## Change the unit

A lead of one level can disappear with intensity settings. At gains of 1, 1/2 and 1/8, compare two versions of Allocate over the same pairs. First, round the mixed result on each channel. Second, round the texture, contact requests and ceiling separately, then do the allocation within that reduced range. Use nearest integer with halves up. Score each against the scaled request and its own matched control. Test zero gain for any output. This is an application setting. Device quantization and any additional system settings are outside this check.

One further check concerns a different rounding error. Sweep a hypothetical submission at 40 ms plus 0 through 999 μs, with 1 through 2,000 μs remaining. Model a clock that floors absolute time to milliseconds and services every integer millisecond. Compare rounding the remaining duration down or up with rounding the absolute end up and subtracting the current whole tick. Count missing SDL expiries and signed errors at the first qualifying service. Repeat with service only at 48 ms. The [SDL tick implementation](https://github.com/libsdl-org/SDL/blob/release-3.4.22/src/timer/SDL_timer.c#L612-L628) motivates a whole-tick test. Exact conversion, elapsed call time and fractional alignment on a live system remain unknown.
