/* Shared controls for the two Morning Shift exhibits. All scene media is local. */
export const $ = (id) => document.getElementById(id)
const args = new URL(location.href).searchParams
export const pad = (number) => String(number).padStart(2, '0')
export const read = (key, values, defaultValue) =>
  values.find((v) => String(v) === args.get(key)) ?? defaultValue
export const set = (param) => {
  const link = new URL(location.href)
  for (const [k, v] of Object.entries(param)) {
    if (v == null) link.searchParams.delete(k)
    else link.searchParams.set(k, String(v))
  }
  history.replaceState(null, '', link)
}
export function report(where, e) {
  console.error(e)
  const box = $(where)
  box.hidden = false
  box.setAttribute('role', 'alert')
  box.textContent = 'Data unavailable. Reload to retry.'
}

export async function data(key) {
  const response = await fetch('media/light/' + key + '.json')
  if (!response.ok) throw Error(response.status + ' ' + key)
  return response.json()
}
export async function loadImage(url) {
  const img = new Image()
  img.src = 'media/light/' + url
  await img.decode()
  if (!img.naturalWidth) throw Error(url)
  return img
}
export function pressed(group, key) {
  for (const button of $(group).querySelectorAll('button[data-v]')) {
    button.setAttribute('aria-pressed', button.dataset.v === String(key))
  }
}
export function group(id, onInput) {
  $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]')
    if (b && !b.disabled) onInput(b.dataset.v)
  })
}
export function options(select, values, fmt) {
  const elem = $(select)
  elem.replaceChildren(...values.map((v, i) => new Option(fmt(v, i), v)))
}
export function wipe(id) {
  const element = $(id),
    control = element.querySelector('input')
  const captions = element.querySelectorAll('figcaption span')
  const [a, b] = element.querySelectorAll('canvas')
  const contexts = [a, b].map((canvas) => canvas.getContext('2d', { alpha: false }))
  function split() {
    element.style.setProperty('--split', control.value + '%')
    captions[0].style.opacity = control.value >= 19 ? '1' : '0'
    captions[1].style.opacity = control.value <= 81 ? '1' : '0'
    control.setAttribute(
      'aria-valuetext',
      captions[0].textContent +
        ' ' +
        control.value +
        '%, ' +
        captions[1].textContent +
        ' ' +
        (100 - control.value) +
        '%',
    )
  }
  control.oninput = split
  split()
  let serial = 0
  function draw(left, right, la, lb) {
    for (const [i, item] of [left, right].entries()) {
      const context = contexts[i]
      context.globalAlpha = 1
      if (typeof item === 'function') item(context)
      else context.drawImage(item, 0, 0, a.width, a.height)
      captions[i].textContent = i ? lb : la
    }
    split()
    element.setAttribute('aria-busy', 'false')
    element.dataset.ready = '1'
    element.dataset.version = String(serial)
  }
  function begin() {
    const generation = ++serial
    element.setAttribute('aria-busy', 'true')
    return function (...values) {
      if (generation !== serial) return false
      draw(...values)
      return true
    }
  }
  async function images(left, right, la, lb) {
    const render = begin()
    const [one, two] = await Promise.all([left, right].map(loadImage))
    return render(one, two, la, lb)
  }
  return { begin, images }
}
export function signed(delta, places = 1) {
  const n = Number((100 * delta).toFixed(places))
  return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(places) + '%'
}
