import { first, overview, verify } from './score.mjs'
const rows = first()
overview(rows)
verify('first.tsv', rows)
