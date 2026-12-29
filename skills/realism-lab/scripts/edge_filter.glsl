// Use nonnegative scene-linear RGB with middle grey around 0.18.
// 'cross' is the arithmetic mean of the four direct neighbours at the same mip.
// Apply to the scene before tone mapping, without the HUD or accessibility outline.
// Strengths of 0.47, 0.405 and 0.33 were tried with 1, 2 and 4 coverage samples.
vec3 rlSettle(vec3 centre, vec3 neighbours, float strength) {
    const vec3 luma = vec3(0.2126, 0.7152, 0.0722);
    float a = dot(centre, luma);
    float b = dot(neighbours, luma);
    float difference = abs(a - b) / (0.038 + a + b);
    float amount = clamp(strength, 0.0, 1.0) * smoothstep(0.08, 0.60, difference);
    // Normalize weights after reducing the influence of the brighter input.
    amount *= (1.0 + 2.0 * a) / (1.0 + 2.0 * mix(b, a, amount));
    // Preserve narrow ridges where both neighbourhoods are bright.
    amount *= mix(1.0, 0.27, smoothstep(0.16, 0.60, 2.0 * min(a, b)));
    return mix(centre, neighbours, amount);
}
