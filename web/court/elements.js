export const el = (id) => document.getElementById(id)
export const all = (sel, where = document) => Array.from(where.querySelectorAll(sel))
export const icon = (name) =>
  `<svg class="icon" aria-hidden="true"><use href="marks.svg#${name}"></use></svg>`
export const write = (node, text) => {
  if (node.textContent !== text) node.textContent = text
}
export function text(node, s) {
  node.hidden = !s
  if (s) write(node, s)
}
export const say = (s) => write(el('status'), s)
let timer
export function toast(s) {
  say(s)
  text(el('notice'), s)
  clearTimeout(timer)
  timer = setTimeout(() => (el('notice').hidden = true), 2600)
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const visible = (node) => !node.disabled && node.getClientRects().length > 0
export function items(parent) {
  return all('a[href],input:not(:disabled),button:not(:disabled),#scroll[tabindex="0"]', parent).filter(
    visible,
  )
}
export function focus(node) {
  if (node && visible(node)) {
    node.focus({ preventScroll: true })
    node.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }
}
export function pictogram(button, name, title) {
  button.querySelector('use')?.setAttribute('href', 'marks.svg#' + name)
  button.setAttribute('aria-label', title)
  button.title = title
}
