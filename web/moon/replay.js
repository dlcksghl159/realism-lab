// This west run accepts drops before tick 353, when the first dial locks.
export function timing(value) {
  return typeof value === 'string' &&
    (value === 'off' || (/^(0|[1-9]\d{0,2})$/.test(value) && Number(value) < 353))
    ? value
    : null
}
export function moment(run) {
  if (run === 'early') return 0
  if (run === 'late') return 90
  return timing(run) && run !== 'off' ? Number(run) : -1
}
export function runName(run) {
  if (run === 'early') return 'Bell at start'
  if (run === 'late') return 'Bell at 0.75 s'
  if (timing(run) && run !== 'off') return 'Bell · tick ' + run
  return 'No bell'
}
