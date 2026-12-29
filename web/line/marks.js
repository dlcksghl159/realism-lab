/** Original interface marks. Pair each with a real label on its control. */
const paths = {
  back: 'M20 12H4m7 7-7-7 7-7',
  home: 'M3 11 12 3l9 8m-16-1v11h5v-7h4v7h5V10',
  go: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  close: 'M5 5l14 14M19 5 5 19',
  next: 'M8 4l8 8-8 8',
  prev: 'M16 4l-8 8 8 8',
  list: 'M4 5h16M4 12h16M4 19h16',
  jobs: 'M8 5h13M8 12h13M8 19h13M3 4.5h.7v1H3zM3 11.5h.7v1H3zM3 18.5h.7v1H3z',
  undo: 'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3',
  redo: 'M16 5l5 5-5 5m5-5H10a6 6 0 0 0 0 12h3',
  start: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  tick: 'M3.5 12.5 9 18 20 6',
  info: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17v.2',
  hint: 'M9 18h6m-5 3h4m-5-6c0-2.4-3.6-2.8-3.6-7.1a6.6 6.6 0 0 1 13.2 0c0 4.3-3.6 4.7-3.6 7.1z',
  pause: 'M7 4v16M17 4v16',
  skip: 'm4 5 11 7-11 7zM19 5v14',
  adjust: 'M3 7h4m6 0h8M3 17h8m6 0h4M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M17 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  view: 'M3 6h4l2-3h6l2 3h4v14H3zM16.3 13a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0',
  mute: 'M11 3 5 9H2v6h3l6 6zM16 9l6 6m0-6-6 6',
  sound: 'M11 3 5 9H2v6h3l6 6zM15 8q4 4 0 8M18 5q7 7 0 14',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  cube: 'M12 1.5 3 6.6v10.8l9 5.1 9-5.1V6.6zm0 10.4L3 6.6m9 5.3v10.6m0-10.6L21 6.6',
  rail: 'M7 3 4 21M17 3l3 18M4 6h16M3 12h18M2 18h20',
  pin: 'M5 21V3h14l-3 4 3 5H5',
  train: 'M3 16h18v-6h-6V5h-5v5H5v6M3 5h4M9 4h7M10 18.6a2.4 2.4 0 1 1-4.8 0M19 18.6a2.4 2.4 0 1 1-4.8 0',
  clear:
    'M3 8V3h5M16 3h5v5M3 16v5h5M16 21h5v-5M4.9 12q7.1-9.6 14.2 0-7.1 9.6-14.2 0M13.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  lens: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  warn: 'M12 2 1 21h22ZM12 9v5m0 3v.4',
  play: 'M6 3 21 12 6 21Z',
  film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 10h4M3 15h4M17 10h4M17 15h4',
}
export function icon(key) {
  if (!Object.hasOwn(paths, key)) throw Error('Missing mark ' + key)
  return `<svg aria-hidden="true" class="mark k-${key}" viewBox="0 0 24 24" stroke="currentColor" fill="${key === 'play' ? 'currentColor' : 'none'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
}
export const showKey = (k, label = '') => icon(k) + (label ? `<span>${label}</span>` : '')
