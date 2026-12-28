import { pages } from './pages.js'
import { padCodes, cap } from './prefs.js'
import { announce, byId, focus, round, write, candidates } from './ui.js'

export function menu(api, plan) {
  const panel = byId('panel')
  const stack = []
  const top = () => stack.at(-1)
  const name = () => top()?.name
  const item = (id) => id && panel.querySelector('[data-cmd="' + id + '"]')
  const entry = () => panel.querySelector('[data-first]') ?? candidates(panel)[0]
  const body = () => byId('contents')
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    api.command('back')
  })
  function show(restore = false) {
    const page = top()
    api.clear()
    const [title, content] = pages(api, plan, page.name, page)
    const closable = !['caught', 'win'].includes(name())
    const back = closable
      ? round('back', stack.length > 1 ? 'back' : 'close', stack.length > 1 ? 'Back' : 'Close')
      : ''
    panel.dataset.menu = name()
    panel.innerHTML = `<header>${back}<h2 id="heading">${title}</h2></header><div id="contents">${content}</div>`
    if (!panel.open) panel.showModal()
    const box = body()
    box.scrollTop = restore ? page.scroll || 0 : 0
    const primary = entry()
    const initial =
      primary.getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom
        ? primary
        : candidates(panel)[0]
    focus((restore && item(page.current)) || initial)
    if (!restore) box.scrollTop = 0
  }
  function record(id) {
    if (!panel.open || !top()) return
    top().current = id || document.activeElement?.dataset?.cmd
    top().scroll = body().scrollTop
  }
  function push(value, extra = {}, from) {
    record(from || value)
    stack.push({ device: document.body.dataset.input, ...extra, name: value })
    show()
  }
  function reset() {
    stack.length = 0
    if (panel.open) panel.close()
    api.clear()
  }
  function back() {
    if (stack.length > 1) {
      stack.pop()
      show(true)
    } else if (name() === 'caught') {
      focus(entry())
    } else if (name() === 'win') {
      api.command('menu')
    } else {
      const from = name()
      reset()
      api.returned(from)
    }
  }
  function save() {
    if (!plan.save()) announce('Your changes are available until this tab closes')
    api.apply()
  }
  function assign(code) {
    const { device, action } = top()
    const binding = plan.mapping[device]
    const result = binding.assign(action, code)
    if (result.ok) {
      save()
      back()
      return
    }
    if (result.reason === 'occupied') {
      Object.assign(top(), {
        name: 'swap',
        owner: result.owner,
        code,
        newLabel: cap(device, code),
        oldLabel: cap(device, result.previous),
      })
      show()
    } else write(byId('badKey'), 'Reserved or unavailable. Choose another control.')
  }
  function capture(e) {
    if (name() !== 'bind') return false
    if (e.code === 'Tab') {
      back()
      return true
    }
    if (e.ctrlKey || e.altKey || e.metaKey) return true
    e.preventDefault()
    if (e.repeat) return true
    if (e.code === 'Escape') back()
    else if (top().device === 'keys') assign(e.code)
    else if (e.code === 'Enter' || e.code === 'Space') back()
    return true
  }
  function capturePad(edge) {
    if (name() !== 'bind') return false
    if (edge(9)) back()
    else if (top().device === 'pad') {
      const code = padCodes.find((x) => edge(Number(x)))
      if (code) assign(code)
    } else if (edge(1)) back()
    return true
  }
  function handle(cmd) {
    const [verb, arg] = cmd.split('-')
    if (cmd === 'back' && panel.open) back()
    else if (cmd === 'layout')
      push('layout', { device: document.body.dataset.input === 'pad' ? 'pad' : 'keys' })
    else if (
      [
        'start',
        'watch',
        'pause',
        'help',
        'settings',
        'map',
        'caught',
        'win',
        'leave',
        'resetRun',
      ].includes(cmd)
    )
      push(cmd)
    else if (verb === 'setting') {
      record(cmd)
      plan.move(arg)
      save()
      show(true)
    } else if (verb === 'help' || verb === 'layout') {
      record(cmd)
      top().device = arg
      show(true)
    } else if (verb === 'pin') {
      api.pin(Number(arg))
      back()
    } else if (verb === 'bind') push('bind', { device: top().device, action: arg }, cmd)
    else if (cmd === 'confirm' && name() === 'swap') {
      const { device, code, owner, action } = top()
      const res = plan.mapping[device].assign(action, code, owner)
      if (res.ok) save()
      back()
    } else if (cmd === 'reset') push('reset', { device: top().device })
    else if (cmd === 'defaults') {
      plan.mapping[top().device].reset()
      save()
      back()
    } else return false
    return true
  }
  return {
    suspend() {
      record('photo')
      panel.close()
    },
    resume() {
      show(true)
    },
    handle,
    back,
    entry,
    reset,
    name,
    capture,
    capturePad,
    refresh: () => {
      record()
      show(true)
    },
  }
}
