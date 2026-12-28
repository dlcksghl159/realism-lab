import { SignalReader } from '../../skills/realism-lab/scripts/signals.mjs'
import { sparks } from './sparks.js'
import { litter } from './litter.js'

export function response(stage, world) {
  const leaves = litter(stage, world)
  const forge = sparks(stage, world)
  let reader
  function reset(game) {
    reader = new SignalReader(game)
    leaves.reset()
    forge.reset()
  }
  function advance(game) {
    leaves.field.advance()
    const { ready, lost, expired } = reader.read(game, game.events, game.ordinal, game.clock.wall, 0)
    if (lost || expired || leaves.field.ticks !== game.clock.wall)
      throw Error('Presentation missed a game update')
    for (const { event } of ready) {
      if (event.key === 'foot') leaves.field.plant(event)
      else if (event.at) forge.strike(event, game.frames()[event.attacker])
    }
    return ready
  }
  function sample({ flashes = true } = {}) {
    forge.sample(leaves.field.ticks, flashes)
    leaves.sample()
  }
  function save() {
    return { leaves: leaves.field.save(), forge: forge.save() }
  }
  function restore(game, state) {
    reader = new SignalReader(game, game.ordinal)
    leaves.field.restore(state.leaves)
    forge.restore(state.forge)
  }
  function resume(game) {
    reader = new SignalReader(game, game.ordinal)
  }
  return { reset, advance, sample, leaves, forge, save, restore, resume }
}
