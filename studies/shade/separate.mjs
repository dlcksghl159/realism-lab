import { cylinders, taper } from '../../web/shade/profile.mjs'
import { run, overview, verify } from './score.mjs'

const rows = []
for (const angled of [false, true])
  for (const bent of [false, true])
    for (const raised of [false, true]) {
      const id = (angled ? 'taper' : 'level') + (bent ? 'Bent' : 'Flat') + (raised ? 'High' : 'Low')
      rows.push(
        ...run(
          id,
          angled ? taper : cylinders,
          'pleat',
          { yaw: 24, elevation: raised ? 18 : 0 },
          bent ? 65 : 0,
          [68],
        ),
      )
    }
overview(rows)
verify('separate.tsv', rows)
