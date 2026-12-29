/** A narrow planar capture can still submit a kilometre of off-screen detail.
 * Keep ordinary views unchanged. Build conservative bounds once for static
 * groups and only alter their mirror copies when visibility actually changes.
 */
import * as T from 'three'

function instances(source) {
  const n = source.count
  const mirror = new T.InstancedMesh(source.geometry, source.material, n)
  const spheres = []
  const last = new Int32Array(n).fill(-1)
  const m = new T.Matrix4()
  for (let i = 0; i < n; i++) {
    source.getMatrixAt(i, m)
    const b = source.geometry.boundingSphere.clone().applyMatrix4(m)
    // Covers the full wind excursion in this scene.
    b.radius += 2.7
    spheres.push(b)
  }
  mirror.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3)
  mirror.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mirror.instanceColor.setUsage(T.DynamicDrawUsage)
  function cull(frustum) {
    let k = 0,
      changed = false
    for (let i = 0; i < n; i++) {
      if (!frustum.intersectsSphere(spheres[i])) continue
      if (last[k] !== i) {
        last[k] = i
        mirror.instanceMatrix.copyAt(k, source.instanceMatrix, i)
        mirror.instanceColor.copyAt(k, source.instanceColor, i)
        changed = true
      }
      k++
    }
    if (changed) {
      mirror.instanceMatrix.needsUpdate = true
      mirror.instanceColor.needsUpdate = true
    }
    mirror.count = k
    return k !== 0
  }
  return { mirror, cull, dispose: () => mirror.dispose() }
}

// Split by triangle centre. Bounds include all three vertices so a long
// crossing rail stays in the result. A single draw spans the surviving bins.
function strips(source) {
  const g = source.geometry,
    p = g.attributes.position
  const index = g.index.array,
    units = source.material.uniforms.units.value
  const geo = new T.BufferGeometry()
  for (const [key, a] of Object.entries(g.attributes)) geo.setAttribute(key, a)
  const cells = []
  const v = new T.Vector3()
  for (let i = 0; i < index.length; i += 3) {
    let x = ((p.getX(index[i]) + p.getX(index[i + 1]) + p.getX(index[i + 2])) * units) / 3
    const key = Math.max(0, Math.floor((x + 580) / 57))
    const cell = (cells[key] ??= { bounds: new T.Box3(), items: [] })
    for (let j = i; j < i + 3; j++) {
      cell.bounds.expandByPoint(v.fromBufferAttribute(p, index[j]).multiplyScalar(units))
      cell.items.push(index[j])
    }
  }
  const all = cells.filter(Boolean)
  const ids = new index.constructor(index.length)
  let offset = 0
  for (const cell of all) {
    cell.start = offset
    ids.set(cell.items, offset)
    offset += cell.items.length
    cell.stop = offset
    delete cell.items
  }
  geo.setIndex(new T.BufferAttribute(ids, 1))
  const mirror = new T.Mesh(geo, source.material)
  function cull(frustum) {
    let start = offset,
      end = 0
    for (const c of all)
      if (frustum.intersectsBox(c.bounds)) {
        start = Math.min(start, c.start)
        end = Math.max(end, c.stop)
      }
    if (end <= start) return false
    geo.setDrawRange(start, end - start)
    return true
  }
  return {
    mirror,
    cull,
    dispose() {
      // Vertex streams belong to the original geometry.
      for (const key of Object.keys(geo.attributes)) geo.deleteAttribute(key)
      geo.dispose()
    },
  }
}

export function reflectors(scene) {
  const list = new Map()
  const frustum = new T.Frustum()
  function render(vp, skip) {
    frustum.setFromProjectionMatrix(vp)
    // All of these sources have identity roots and never move. No rolling stock.
    for (const source of scene.children.slice()) {
      if (!source.visible || source.userData.noMirror || skip.test(source.name)) continue
      if (!source.isInstancedMesh && !['earth', 'sleepers', 'rail', 'bridges'].includes(source.name))
        continue
      let value = list.get(source)
      if (!value) {
        value = source.isInstancedMesh ? instances(source) : strips(source)
        value.mirror.visible = false
        value.mirror.frustumCulled = false
        value.mirror.userData.noMirror = true
        list.set(source, value)
        scene.add(value.mirror)
      }
      source.visible = false
      value.active = true
      value.mirror.visible = value.cull(frustum)
    }
  }
  function restore() {
    for (const [source, v] of list) {
      if (v.active) source.visible = true
      v.active = false
      v.mirror.visible = false
    }
  }
  function dispose() {
    restore()
    for (const v of list.values()) {
      scene.remove(v.mirror)
      v.dispose()
    }
    list.clear()
  }
  return { render, restore, dispose }
}
