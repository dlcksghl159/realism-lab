import { createChart } from './game.mjs'

const chart = createChart({ pitch: 12, hold: 10 })
const tug = { id: 4, col: 3, row: 2, hull: 'tug' }

chart.sweep(10, [[3, 2]], [tug])
console.log('In range', chart.pins(), chart.orderAt(42, 30))

tug.col = 7
chart.sweep(13, [[1, 2]], [tug])
console.log('Out of range', chart.pins())
console.log('Tap the last sighting', chart.orderAt(42, 30))
console.log('Tap the hidden ship', chart.orderAt(90, 30))
