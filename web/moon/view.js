import * as T from 'three'
import { clockState, universe } from './movement.js'
import { Clockwork } from './clockwork.js'
import { legs } from './night.js'
import { model, assemble, locationOf } from './vault.js'
import { Penumbra, filter } from './cast.js'
import warning from './warning.glsl'
import evening from './evening.glsl'
import turning from './turn.glsl'
import dials from './dials.glsl'
import { board, sync } from './chart.js'
import { solids } from './dial.js'
import { displayBell } from './chime.js'
import { Lens } from './lens.js'
import vertexShader from './forge.vert.glsl'
import fragment from './forge.frag.glsl'
import metal from './metal.glsl'

import { Mirror } from './mirror.js'
import lacquer from './lacquer.glsl'
import coat from '../../skills/realism-lab/scripts/coat.glsl'
import { motes } from './dust.js'
import signals from './signals.glsl'
import beam from './beam.glsl'
import air from './air.glsl'
import backdrop from './room.glsl'

const prop = (value) => ({ value })
const pieces = {
  signals,
  coat,
  lacquer,
  beam,
  air,
  metal,
  evening,
  turning,
  warning,
  dials,
  shadow: filter,
  decor: '',
  finish: '',
  backdrop,
}
const fragmentShader = fragment.replace(/#include <movement_(\w+)>/g, (tag, key) => pieces[key] ?? tag)
export async function surfaces(onload = () => {}) {
  const source = new T.TextureLoader()
  const maps = {}
  await Promise.all(
    [
      'light',
      'grain',
      'walnut',
      'hide',
      'patina',
      'dials',
      'occlusion',
      'silver',
      'twist',
      'settle',
    ].map(async (name) => {
      const tex = await source.loadAsync(locationOf(name + '.webp'))
      tex.flipY = false
      if (name !== 'light' && name !== 'twist') {
        if (name !== 'occlusion' && name !== 'dials' && name !== 'settle')
          tex.wrapS = tex.wrapT = T.RepeatWrapping
        tex.anisotropy = 4
      } else {
        tex.generateMipmaps = false
        tex.minFilter = T.LinearFilter
      }
      maps[name] = prop(tex)
      onload(name)
    }),
  )
  return maps
}

function material(uniforms, defines = {}) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    defines: { COVERS: solids.length, ...defines },
  })
}

export class View {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      powerPreference: 'high-performance',
      antialias: false,
      alpha: false,
    })
    this.lens = new Lens(this.renderer)
    this.scene = new T.Scene()
    this.scene.background = new T.Color(0.011, 0.02, 0.032)
    this.cam = new T.PerspectiveCamera(33, 1, 0.12, 310)
    this.uniforms = {
      orb: prop(0),
      bellSize: prop(0),
      yaw: prop(new T.Vector2()),
      castTurn: prop(1),
      night: prop(1),
      localLight: prop(1),
      seconds: prop(0),
      wings: prop(0),
      insect: prop(new T.Vector4()),
      pads: prop(legs.map(() => new T.Vector3())),
      normalFilter: prop(1),
      scratch: prop(1),
      lamp: prop(1),
      sun: prop(1),
      ambient: prop(1),
      vision: prop(0),
      accent: prop(1),
      mist: prop(0.325),
      drifting: prop(1),
      ember: prop(1),
      raysOn: prop(1),
      roomLight: prop(1),
      paperLight: prop(1),
    }
  }
  static async load(canvas, update = () => {}) {
    // Decode linearly sampled textures before creating the graphics context.
    const assets = await Promise.all([
      surfaces(update),
      ...['wings', 'stage', 'globe', 'room', 'chime'].map(async (name) => {
        const decoded = await model(name)
        update(name)
        return decoded
      }),
    ])
    const view = new View(canvas)
    view.init(assets)
    return view
  }
  init([maps, bug, stage, globe, room, bell]) {
    const u = this.uniforms
    Object.assign(u, maps, board())
    this.shadow = new Penumbra(u)
    this.gloss = new Mirror(u, this.lens.float)
    const actor = assemble(bug, material(u, { ACTOR: 1 }))
    this.clockwork = new Clockwork(actor.pivots, legs, actor.pieces, actor.root)
    actor.root.traverse((o) => o.layers.enable(1))
    this.scene.add(actor.root)
    this.actor = actor
    this.floor = material(u)
    this.watches = [0, 1].map((i) => material(u, { SENTINEL: i }))
    this.stage = assemble(stage, (k) =>
      k.startsWith('Warden') ? this.watches[Number(k.at(-1))] : this.floor,
    )
    this.scene.add(this.stage.root)
    this.chime = assemble(bell, this.floor)
    this.chimeAge = -1
    this.chime.root.visible = false
    this.scene.add(this.chime.root)
    this.globe = assemble(globe, this.floor)
    this.scene.add(this.globe.root)
    this.room = assemble(room, material(u, { ROOM: 1 }))
    this.scene.add(this.room.root)
    this.cloud = motes(u)
    this.scene.add(this.cloud)
  }
  size(w, h, samples = 0) {
    this.lens.size(w, h, samples)
    this.uniforms.dustSize.value = h * 0.5
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
  }
  sky(value, time, still = false) {
    universe(this.globe.pieces, value, time, still)
    this.uniforms.orb.value = (value.count + value.sky) / 4
    this.uniforms.finale.value = value.finish ?? 0
  }
  state(game) {
    this.sky(clockState(game), game.clock / 120)
    sync(this.uniforms, game)
    this.chimeAge = game.bell ? game.clock - 1 - game.bell.at : -1
    this.uniforms.yaw.value.set(game.eyes[0].angle, game.eyes[1].angle)
    for (let i = 0; i < 2; i++) this.stage.pieces['Warden' + i].rotation.y = -game.eyes[i].angle
  }
  pose({ body, open, wind, time, feel = 0 }) {
    this.clockwork.pose(body, { open, wind, time, feel })
    const u = this.uniforms
    u.seconds.value = time
    u.wings.value = open
    u.insect.value.set(body.x, body.z, Math.cos(body.yaw), -Math.sin(body.yaw))
    body.feet.forEach((foot, i) => u.pads.value[i].fromArray(foot.foot))
  }
  draw() {
    displayBell(this.chime, this.uniforms, this.chimeAge)
    this.shadow.draw(this.renderer, this.scene, this.actor.root.position)
    this.gloss.draw(this.renderer, this.scene, this.cam, this.stage.pieces.Face, this.lens.target)
    this.lens.draw(this.scene, this.cam)
  }
}
