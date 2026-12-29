// A column is either a constant in a one-element array or an offset into the float pool.
// Consecutive samples of the same matrix element sit next to each other.
export function readTakes(index, buffer) {
  if (buffer.byteLength !== index.bytes || index.layout !== 1) throw Error('Pose recording changed')
  const pool = new Float32Array(buffer)
  const read = (id, i) => (Array.isArray(id) ? id[0] : pool[id + i])
  const part = Object.fromEntries(index.names.map((key, i) => [key, i]))
  function matrix(id, i, j, dest = []) {
    const ids = index.takes[id].columns[j]
    for (let k = 0; k < 16; k++) dest[k] = read(ids[k], i)
    return dest
  }
  const { times } = index
  function closest(t) {
    let a = 0,
      b = times.length - 1
    while (b - a > 1) {
      const m = (a + b) >> 1
      if (times[m] > t) b = m
      else a = m
    }
    return t - times[a] < times[b] - t ? a : b
  }
  const channel = (id, key, i) => read(index.takes[id].measurements[key], i)
  function sample(id, i) {
    const track = (k) => channel(id, k, i)
    return {
      time: times[i],
      position: track(0),
      part: index.names[track(1)],
      meeting: track(2),
      joint: index.joints[track(3)],
      piston: track(4),
    }
  }
  // The same two attachment points measured by the Godot workshop.
  function ends(id, i) {
    return [
      ['shaftf', 1],
      ['slidef', -0.96],
    ].map(([name, x]) => {
      const m = matrix(id, i, part[name])
      return [x * m[0] + 1000 * m[12], x * m[1] + 1000 * m[13], x * m[2] + 1000 * m[14]]
    })
  }
  return { pool, index, matrix, closest, sample, ends, channel }
}
