import { holes } from '../../skills/realism-lab/scripts/layers.mjs'
export { holes }

export function layerMask(test, ref, removed, classification, w) {
  const { ext, holes: empty, count, largest } = holes(test, w)
  let outer = 0,
    inner = 0,
    sheet = 0,
    supported = 0,
    lost = 0,
    gained = 0,
    area = 0,
    leaked = 0
  for (let i = 0; i < test.length; i++) {
    if (test[i]) area++
    if (!ref[i] && test[i]) gained++
    if (ref[i] && !test[i]) lost++
    if (removed[i] && !test[i]) throw Error('Lost a real feather')
    if (test[i] === 3) {
      sheet++
      if (removed[i]) supported++
      else if (classification[i] === 1) outer++
      else if (classification[i] === 2) inner++
      else throw Error('Unexpected background')
    }
    if (ext[i] === 1 && classification[i] === 2) leaked++
  }
  return { area, sheet, supported, outer, inner, empty, count, largest, leaked, lost, gained }
}
