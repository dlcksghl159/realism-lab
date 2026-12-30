// The selected URL owns the interface language. The camera and journal stay
// mounted. Catalog values are plain text, except for checked keycap tokens.
import { verdict } from './requests.mjs'
const choices = __CAMERA_WORDS__
const all = (q) => document.querySelectorAll(q)
const by = (id) => document.getElementById(id)
export let words = choices[document.documentElement.lang] ?? choices.en
export function phrase(template, fields) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => fields[key])
}
const decimals = (lang) =>
  new Intl.NumberFormat(lang, { minimumFractionDigits: 3, maximumFractionDigits: 3 })
let three = decimals(words.lang)
export function seconds(value, full = false) {
  return (full ? words.seconds : words.unitTime).replace('{n}', three.format(value))
}
export function lens(value, full = false) {
  return (full ? words.millimeters : words.unitLens).replace('{n}', String(Math.round(value)))
}
export function resultText(shot) {
  const id = verdict(shot)
  return id ? { title: words[id], hint: words[id + 'Hint'] } : { title: words.photo, hint: '' }
}
const modes = {
  touch: 'introTouch',
  keyboard: 'introKeyboard',
  pad: 'introPad',
  mouse: 'introMouse',
}
export function explain(mode) {
  by('how').textContent = words[modes[mode] || 'introMouse']
}
function keyName(name) {
  return name === 'Space' ? words.space : name
}
function guide(node) {
  const parts = words[node.dataset.keys].split(/\[([^\]]+)\]/)
  node.replaceChildren(
    ...parts.map((s, i) => {
      if (i % 2 === 0) return s
      const key = document.createElement('kbd')
      key.textContent = keyName(s)
      return key
    }),
  )
}
export function setButton(node, key) {
  node.setAttribute('aria-label', words[key])
  if (node.dataset.shortcut) node.title = words[key] + ' (' + keyName(node.dataset.shortcut) + ')'
}
function apply(tag) {
  words = choices[tag]
  three = decimals(tag)
  document.documentElement.lang = tag
  document.title = 'Reedlight · ' + words.title
  document.querySelector('meta[name="description"]').content = words.meta
  for (const el of all('[data-word]')) el.textContent = words[el.dataset.word]
  for (const el of all('[data-label]')) setButton(el, el.dataset.label)
  for (const el of all('[data-keys]')) guide(el)
  for (const a of all('#languages a')) {
    if (a.lang === tag) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  for (const link of all('#watch, #watch-later')) {
    link.href = words.filmPath
    link.hreflang = tag
  }
  by('preview').alt = words.photo
}
export function languages(before, after, changed) {
  const dialog = by('languages')
  const selected = () => dialog.querySelector('a[aria-current]')
  let origin = null
  for (const button of all('[data-language]')) {
    button.onclick = (event) => {
      if (dialog.open) return
      // Let Space fire the shutter after a pointer choice. For a keyboard
      // or nested dialog, keep the exact opener for the return focus.
      if (button.id === 'language' && event.detail > 0) button.blur()
      origin = document.activeElement
      before()
      dialog.showModal()
      selected().focus()
      selected().scrollIntoView({ block: 'nearest' })
    }
  }
  function close() {
    if (!dialog.open) return
    dialog.close()
    after()
    if (origin?.isConnected) origin.focus({ preventScroll: true })
    origin = null
  }
  for (const button of dialog.querySelectorAll('button.close')) button.onclick = close
  dialog.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  dialog.onkeydown = (e) => {
    const list = [...dialog.querySelectorAll('a')]
    const i = list.indexOf(document.activeElement)
    if (i === -1 || e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return
    const n = columns(dialog)
    const index = {
      ArrowDown: i + n,
      ArrowUp: i - n,
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: list.length - 1,
    }[e.key]
    if (!Number.isInteger(index)) return
    e.preventDefault()
    list[(index + list.length) % list.length].focus()
  }
  for (const link of dialog.querySelectorAll('a')) {
    link.onclick = (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
      e.preventDefault()
      if (link.lang !== words.lang) {
        apply(link.lang)
        const route = new URL(link.href)
        route.search = location.search
        route.hash = location.hash
        try {
          history.replaceState(history.state, '', route.href)
        } catch {
          // Restricted hosts may disallow History writes. Keep the page usable.
        }
        changed()
      }
      close()
    }
  }
}
export function columns(dialog) {
  return getComputedStyle(dialog.querySelector('nav')).gridTemplateColumns.split(' ').length
}
