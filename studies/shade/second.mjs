import { reserved, overview, verify } from './score.mjs'
const rows = reserved()
overview(rows)
verify('second.tsv', rows)
