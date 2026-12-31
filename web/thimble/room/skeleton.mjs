// The GLB owns the pivots, curves and painted occlusion. Nothing is resampled here.
// Three animates the hierarchy in metres. Only the presentation matrices use mm.
import {
  AnimationMixer, BufferAttribute, BufferGeometry, LoadingManager, Matrix4, Vector3
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { comb } from './filaments.mjs'

export const radians = Math.PI / 180

function merge(pieces, index) {
  const count = pieces.reduce((n, p) => n + p.geometry.attributes.position.count, 0)
  const faces = pieces.reduce((n, p) => n + p.geometry.index.count, 0)
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const colors = new Uint16Array(count * 4)
  const surface = new Float32Array(count * 4)
  const indices = new Uint32Array(faces)
  let base = 0
  let at = 0
  for (const { geometry, material, pivot } of pieces) {
    const { position, color, normal } = geometry.attributes
    const { metalness, roughness, name } = material
    const pile = material.userData.fiberLengthMm || 0
    const whisker = pivot === index.Head && (name === 'Flax' || name === 'Fine')
    const finish = whisker ? -4 : name === 'Coffee' || name === 'Bead' ? -1
      : name === 'Cherry' ? -2 : name === 'Bobbin' ? -3 : pile
    normals.set(normal.array, base * 3)
    colors.set(color.array, base * 4)
    for (let i = 0; i < position.count * 3; i++) {
      positions[base * 3 + i] = 1000 * position.array[i]
    }
    for (let i = 0; i < position.count; i++) {
      const j = (base + i) * 4
      surface[j] = pivot
      surface[j + 1] = roughness
      surface[j + 2] = metalness
      surface[j + 3] = finish
    }
    for (const j of geometry.index.array) indices[at++] = base + j
    base += position.count
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
  geometry.setAttribute('paint', new BufferAttribute(colors, 4, true))
  geometry.setAttribute('surface', new BufferAttribute(surface, 4))
  geometry.setIndex(new BufferAttribute(indices, 1))
  return geometry
}

export async function readPuppet(bytes) {
  const manager = new LoadingManager()
  manager.setURLModifier(() => { throw new Error('Thimble uses a self-contained GLB.') })
  const { scene, animations, parser } = await new GLTFLoader(manager).parseAsync(bytes, '')
  const nodes = []
  const parts = []
  const index = {}
  scene.traverse(node => {
    const joint = parser.associations.get(node)?.nodes
    if (joint != null) {
      nodes[joint] = node
      index[parser.json.nodes[joint].name] = joint
    }
    if (node.isMesh) {
      parts.push({
        geometry: node.geometry,
        material: node.material,
        pivot: joint ?? parser.associations.get(node.parent).nodes
      })
    }
  })
  const geometry = merge(parts, index)
  const combed = comb(parts, index.Head)
  // Matrix palette for both the rigid meshes and the strands rooted on them.
  const joints = nodes.map(() => new Matrix4())
  const mixer = new AnimationMixer(scene)
  const clips = Object.fromEntries(animations.map(clip => [clip.name, mixer.clipAction(clip)]))
  let active
  const tilt = new Matrix4()
  const root = new Matrix4()

  function pose({ action, phase, x, y, z, actorYaw, slope }) {
    const clip = clips[action]
    if (clip !== active) {
      if (!clip) throw new RangeError('Unknown Thimble clip.')
      mixer.stopAllAction()
      active = clip.reset().play()
    }
    mixer.setTime((phase - Math.floor(phase)) * clip.getClip().duration)
    scene.updateMatrixWorld(true)
    root.makeRotationY(actorYaw * radians).setPosition(x, y, z)
    root.premultiply(tilt.makeRotationZ(slope))
    for (let i = 0; i < nodes.length; i++) {
      const joint = joints[i].copy(nodes[i].matrixWorld)
      joint.elements[12] *= 1000
      joint.elements[13] *= 1000
      joint.elements[14] *= 1000
      joint.premultiply(root)
    }
  }

  function point(name, x = 0, y = 0, z = 0) {
    return new Vector3(x, y, z).applyMatrix4(joints[index[name]])
  }

  function marks(project) {
    function mark(name, key) {
      const local = key && nodes[index[name]].userData.landmarks[key]
      const p = local ? point(name, ...local.map(v => v * 1000)) : point(name)
      return project(p.x, p.y, p.z)
    }
    return {
      origin: mark('Motion'), joint: mark('Hips'), chest: mark('Chest'),
      head: mark('Head'), tip: mark('Head', 'nose'),
      near: mark('Boot Near', 'sole'), far: mark('Boot Far', 'sole'),
      nearToward: mark('Boot Near', 'front'), farToward: mark('Boot Far', 'front'),
      nearBack: mark('Boot Near', 'back'), farBack: mark('Boot Far', 'back')
    }
  }

  function dispose() {
    mixer.stopAllAction()
    mixer.uncacheRoot(scene)
    geometry.dispose()
    combed.dispose()
    for (const { geometry, material } of parts) {
      geometry.dispose()
      material.dispose()
    }
  }

  return { geometry, combed, pose, marks, point, joints, index, dispose }
}
