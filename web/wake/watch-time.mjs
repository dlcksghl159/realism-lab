// The media clock is independent of simulation time.
export function index(time) {
  return time < 10 || time >= 28 ? 0 : time < 16 ? 1 : time < 22 ? 2 : 3
}
export function timeAt(shot, time, broken = false) {
  if (broken) return shot.peak
  const stamp = Math.min(1919, Math.floor((time + 1e-7) * 60)) / 60
  if (time < 4) return stamp + 4
  if (time >= 28) return stamp - 28
  const exact = shot.peak + Math.min(0, stamp - shot.cut - 4.5) * shot.speed
  return shot.rate ? Math.round(exact * shot.rate) / shot.rate : exact
}
