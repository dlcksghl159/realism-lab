import { first, table, write } from './bench.mjs'
const { rows, fits, dist } = table(first)
write('initial.tsv', rows)
write('planes.tsv', fits)
console.log('Distances with both signs over one pixel for both plane rules in all three poses', dist)
console.log(fits)
for (const r of rows)
  if (
    r[1] === 'samples' &&
    ['hold', 'right', 'x+1', 'x+8', 'x+16', 'x+32', 'x+128', 'x-128'].includes(r[2])
  )
    console.log(r.join(' '))
