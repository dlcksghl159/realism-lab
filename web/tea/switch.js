import { scanner } from '../../skills/realism-lab/scripts/scan.mjs'
import { $ } from './receipt.js'

// An opt-in scan path through the complete puzzle. Browser links, typed numbers
// and analog camera controls keep their native input. Never type on a timer.
export const rates = [1, 1.75, 2.5, 4]
export function switchDesk(options, surface, reveal) {
  let ring = null,
    clock = scanner({ period: options.rate }),
    heldKeys = new Set()
  let preferred = null,
    paused = false
  const textInput = (el) => el?.matches('input,select,textarea,[contenteditable=true]')
  const clear = () => {
    ring?.classList.remove('scanned')
    ring = null
  }
  function reset() {
    clear()
    heldKeys.clear()
    preferred = null
    clock = scanner({ period: options.rate })
  }
  function park() {
    paused = true
    reset()
  }
  function unpark() {
    paused = false
    reset()
  }
  function enabled() {
    return (
      options.scan &&
      !paused &&
      !document.hidden &&
      document.hasFocus() &&
      !textInput(document.activeElement)
    )
  }
  function inspect() {
    const { panel, photo, clean, phase, index, title, movie } = surface()
    if (panel) {
      // One back control at the top. A second explicit close may skip several
      // levels. Replacing a round always starts on the way out.
      if ($('page').hasAttribute('data-reading')) return ['reading/' + panel, [$('stepPage')]]
      const buttons = [...$('page').querySelectorAll('button[data-action]:enabled:not([hidden])')]
      return ['page/' + panel, buttons]
    }
    if (photo) {
      if (clean) return ['hidden', []]
      return ['studio/' + movie, [...$('tour').querySelectorAll('button[data-action]:enabled')]]
    }
    const dishes = [...$('row').querySelectorAll('button:enabled:not(.used)')]
    const lead = document.body.classList.contains('reading') && phase !== 'pour'
    const core = [...dishes, $('primary'), $('hint')]
    const candidates = [
      ...(lead ? [$('book'), ...core] : [...core, $('book')]),
      $('back'),
      $('menu'),
      $('sound'),
      $('camera'),
    ]
    return [
      title + '/' + phase + '/' + index,
      candidates.filter((b) => !b.hidden && !b.disabled && b.getAttribute('aria-disabled') !== 'true'),
    ]
  }
  const key = (b) => b.dataset.action || 'pick-' + b.dataset.pick
  function reconcile(dt = 0) {
    if (!options.scan) return null
    if (!enabled()) {
      clear()
      clock.suspend()
      return null
    }
    const [scope, buttons] = inspect()
    const ids = buttons.map(key)
    const { target, ready } = clock.frame(scope, ids, dt, preferred)
    const active = ready ? buttons[ids.indexOf(target)] : null
    if (active !== ring) {
      clear()
      if (active) {
        ring = active
        active.classList.add('scanned')
        active.focus({ preventScroll: true })
        if (
          !active.closest('[data-reading]') &&
          (active.closest('#page') || document.body.classList.contains('reading'))
        )
          active.scrollIntoView({ block: 'nearest' })
      }
    }
    return { active, scope }
  }
  function press(id) {
    if (!enabled()) return
    const old = ring,
      place = reconcile()
    const action = clock.down(id)
    clear()
    if (place?.scope === 'hidden') {
      reveal()
      return
    }
    // A replacement DOM node cannot inherit the last highlighted command.
    if (!action || !old || place?.active !== old || !old.isConnected) return
    preferred =
      action.startsWith('pick-') || action.startsWith('choose-')
        ? 'primary'
        : action === 'rate'
          ? 'rate'
          : null
    old.click()
  }
  function release(id) {
    clock.up(id)
  }
  function keyDown(e) {
    if (!options.scan || e.isComposing || textInput(e.target)) return false
    if (e.key === 'Tab') {
      park()
      return false
    }
    if (paused && e.key === 'Escape') {
      unpark()
    }
    if (paused) return false
    const id = e.code || e.key
    if (![' ', 'Enter'].includes(e.key)) return false
    e.preventDefault()
    if (!e.repeat && !heldKeys.has(id)) {
      heldKeys.add(id)
      press(id)
    }
    return true
  }
  addEventListener('keyup', (e) => {
    const id = e.code || e.key
    if (heldKeys.delete(id)) {
      e.preventDefault()
      release(id)
    }
  })
  addEventListener('blur', reset)
  document.addEventListener('visibilitychange', reset)
  document.addEventListener('pointerdown', () => {
    if (options.scan) unpark()
  })
  function snapshot() {
    const { ready, held } = clock.state()
    return {
      on: options.scan,
      period: options.rate,
      paused: !!options.scan && !enabled(),
      target: ring?.isConnected && ready ? key(ring) : null,
      held,
    }
  }
  return { reconcile, press, release, unpark, keyDown, snapshot }
}
