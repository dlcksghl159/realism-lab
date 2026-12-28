import { focusMap } from '../../skills/realism-lab/scripts/focus.mjs'
export const byId = (id) => document.getElementById(id)
export const all = (selector, root = document) => Array.from(root.querySelectorAll(selector))
export function write(el, text) {
  if (el.textContent !== text) el.textContent = text
}
export const announce = (message) => write(byId('announcement'), message)
export const svg = (name) => '<svg aria-hidden="true"><use href="glyphs.svg#' + name + '"/></svg>'
export const icon = (name) => '<i data-icon="' + name + '">' + svg(name) + '</i>'
export function changeIcon(el, name) {
  const tag = el.querySelector('i')
  if (tag.dataset.icon === name && tag.firstChild) return
  tag.dataset.icon = name
  tag.innerHTML = svg(name)
}
export function label(el, name) {
  el.setAttribute('aria-label', name)
  el.title = name
}
export function button(cmd, text, kind = '', extra = '') {
  return (
    '<button type="button" data-cmd="' +
    cmd +
    '" class="' +
    kind +
    '" ' +
    extra +
    '>' +
    text +
    '</button>'
  )
}
export function round(cmd, name, value, extra = '') {
  return button(cmd, icon(name), 'round', 'title="' + value + '" aria-label="' + value + '" ' + extra)
}
export function glyphs() {
  all('i[data-icon]').forEach((el) => (el.innerHTML = svg(el.dataset.icon)))
}
export const focus = (el) => {
  if (!el) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
export const candidates = (root) =>
  all('a[href],button:enabled,input:enabled', root).filter((el) => el.getClientRects().length > 0)
let lastMove
if (typeof document !== 'undefined') {
  for (const event of ['click', 'pointerdown', 'focusin', 'resize']) {
    window.addEventListener(
      event,
      () => {
        lastMove = null
      },
      true,
    )
  }
}
export function aim(root, dir, fallback) {
  const targets = candidates(root)
  const here = targets.indexOf(document.activeElement)
  if (!targets.length) return
  if (here === -1) return focus(targets.includes(fallback) ? fallback : targets[0])
  const current = targets[here]
  const across = dir === 'left' || dir === 'right'
  if (across && current.type === 'range') {
    lastMove = null
    if (dir === 'left') current.stepDown()
    else current.stepUp()
    current.dispatchEvent(new Event('input', { bubbles: true }))
    return
  }
  const bounds = targets.map((t, i) => {
    const { x, y, width, height } = t.getBoundingClientRect()
    const host = t.closest('#contents')
    return {
      id: String(i),
      x: x + (host?.scrollLeft ?? 0),
      y: y + (host?.scrollTop ?? 0),
      width,
      height,
      links: t.type === 'range' ? { left: null, right: null } : null,
    }
  })
  const previous =
    lastMove?.owner === root &&
    lastMove.target === current &&
    lastMove.source === targets[Number(lastMove.edge.from)]
      ? lastMove.edge
      : null
  const edge = focusMap(bounds).walk(String(here), dir, previous)
  const target = targets[Number(edge.to)]
  focus(target)
  lastMove = { owner: root, source: current, target, edge }
}

export function bindScreen() {
  const refresh = () => {
    for (const btn of all('[data-cmd="screen"]')) {
      btn.hidden = !document.fullscreenEnabled
      changeIcon(btn, document.fullscreenElement ? 'window' : 'full')
      label(btn, document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen')
    }
  }
  refresh()
  document.addEventListener('fullscreenchange', refresh)
  return async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      announce('Fullscreen unavailable')
    }
  }
}
