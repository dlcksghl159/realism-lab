/** Limit the automatic turn while the camera is still outside the final gate.
 * This function has no authority over player input.
 */
export function frameGate(p, yaw, gate, arm) {
  const d = gate.z - p.z
  const dx = gate.x - p.x
  if (d < 0.48 || d > arm + 0.74 || Math.abs(dx) > d + 1.46) return yaw
  const allowance = Math.max(0.1, gate.half - 0.455)
  const angle = Math.atan2(dx, d)
  const a = Math.atan2(allowance, d + 0.46)
  const centered = Math.max(angle - a, Math.min(angle + a, yaw))
  const t = Math.max(0, Math.min(1, (Math.hypot(dx, d) - arm - 0.05) / 0.66))
  return centered + (yaw - centered) * (t * t * (3 - 2 * t))
}
