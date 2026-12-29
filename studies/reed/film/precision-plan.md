# A handful of bad velocity estimates

The first run with a ±0.25 ms difference looked excellent at the median but one of the 321 paths missed the finer sample by almost half a millimetre. Several large misses sit about 1 ms either side of the 418 and 488 ms animation keys. The bird faces a heading derived from a ±1 ms position difference. Smooth position alone does not guarantee smooth changes in the velocity of an attached point.

Sweep the difference interval from a display tick to a few microseconds. Keep the initial position, wind, gravity, separation impulse and evaluation time fixed. Test the authored double-precision sampler, single-precision world positions, and the same scene shifted by one kilometre before quantization. Include a local-coordinate control. Use two finer reference steps and publish the tail as well as the median. Check independent times around the keys before choosing a step. Do not present a single interval as an engine default.
