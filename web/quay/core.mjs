// A locale changes the controls. Test strings have their own language and direction.
const catalog = __QUAY_TEXT__
const tags = Object.keys(catalog)
const paths = { route: 'index.html', pair: 'compare.html', time: 'clock.html' }
const headings = { route: '', pair: 'headingPairs', time: 'headingTime' }
const prompts = { route: 'mission', pair: 'promptPairs', time: 'promptTime' }
const screen = document.body.dataset.screen
export const $ = (id) => document.getElementById(id)
export const all = (s) => Array.from(document.querySelectorAll(s))
export const languageKeys = { en: 'english', ar: 'arabic', he: 'hebrew' }
export const listed = (choices, value, otherwise) => choices.includes(value) ? value : otherwise
export const integer = (s, a, b, otherwise) =>
  /^\d{1,2}$/.test(s) && Number(s) >= a && Number(s) <= b ? Number(s) : otherwise
const parse = () => {
  const [tag, ...bits] = location.hash.slice(1).split('/')
  return { tag: listed(tags, tag, 'en'), bits }
}
let { tag } = parse()
const hash = (bits = []) => '#' + [tag, ...bits].join('/')
export const text = (key, values = {}) => catalog[tag][key].replace(/\{(\w+)\}/g, (_, k) => values[k])
export const press = (button, on) => button.setAttribute('aria-pressed', String(on))
export const put = (node, value) => {
  if (node.textContent !== value) node.textContent = value
}
export const label = (node, value) => {
  node.setAttribute('aria-label', value)
  if (node.matches('button.icon')) node.title = value
}
export function make(parent, type, className, content = '') {
  const node = document.createElement(type)
  node.className = className
  node.textContent = content
  parent.append(node)
  return node
}
export function fill(id, choices, title) {
  const control = $(id)
  control.replaceChildren()
  for (const key of choices) {
    const o = new Option(title(key), key)
    o.dir = 'auto'
    control.add(o)
  }
}
export function setParagraphOptions() {
  fill('lang', Object.keys(languageKeys), (key) =>
    text(languageKeys[key]) + (screen === 'pair' ? '' : key === 'en' ? ' · LTR' : ' · RTL'))
}
export function icon(node, name) {
  let use = node.querySelector('use')
  if (!use) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('class', 'ic')
    svg.setAttribute('aria-hidden', 'true')
    use = document.createElementNS(ns, 'use')
    svg.append(use)
    node.prepend(svg)
  }
  use.setAttribute('href', '#i-' + name)
}
export function finding(node, key, value, symbol, state) {
  node.dataset.report = key
  node.dataset.state = state
  icon(node, symbol)
  const span = node.querySelector('span') || make(node, 'span', '')
  put(span, value)
}
export function order(node, a, b) {
  const pair = [SignalRange(a), SignalRange(b)]
  const code = pair.map((q) => q.position).join('')
  const key = code.includes('?') ? 'unknown' : code
  const symbol = { MN: 'ok', NM: 'switch', unknown: 'help' }[key] || 'same'
  finding(node, key, text(key), symbol, key === 'MN' ? 'good' : 'warn')
  return pair
}
export function plates(node, s, dock) {
  const pair = node.querySelector('.badge') || make(node, 'span', 'badge')
  const [left, right] = dock === 'M' ? [s.mark, s.num] : [s.num, s.mark]
  pair.replaceChildren()
  pair.setAttribute('aria-hidden', 'true')
  pair.dir = 'ltr'
  pair.lang = s.lang
  make(pair, 'bdi', '', left).dir = 'auto'
  make(pair, 'i', '', '-')
  make(pair, 'bdi', '', right).dir = 'auto'
}

// Keep the URL reproducible without a server, persistent storage or a reload.
// Hash-only language changes retain the active step or condition.
export function install({ read, write, translate, draw, inspect, links = () => ({}) }) {
  for (const language of tags) {
    const option = new Option(catalog[language].name, language)
    option.lang = language
    $('language').add(option)
  }
  $('to-' + screen).setAttribute('aria-current', 'page')
  function locale() {
    document.documentElement.lang = tag
    $('home').href = '../index' + (tag === 'en' ? '' : '.' + tag) + '.html'
    $('language').value = tag
    $('native').lang = tag
    put($('native'), catalog[tag].name)
    all('[data-label]').forEach((node) => label(node, text(node.dataset.label)))
    all('[data-t]').forEach((node) => put(node, text(node.dataset.t)))
    const title = headings[screen] ? text(headings[screen]) : 'Signal Quay'
    $('title').lang = screen === 'route' ? 'en' : tag
    put($('title'), title)
    put($('prompt'), text(prompts[screen]))
    document.title = (screen === 'route' ? '' : title + ' · ') + 'Signal Quay · Realism Lab'
    document.querySelector('meta[name=description]').content = text(prompts[screen])
    translate()
  }
  function update() {
    draw()
    const peers = links()
    for (const [page, file] of Object.entries(paths))
      $('to-' + page).href = file + hash(page === screen ? write() : peers[page])
    const url = hash(write())
    if (location.hash !== url) {
      try { history.replaceState(null, '', url) }
      catch { location.replace(url) }
    }
  }
  $('language').onchange = () => {
    tag = $('language').value
    locale()
    update()
  }
  window.addEventListener('hashchange', () => {
    const incoming = parse()
    tag = incoming.tag
    if (incoming.bits.length) read(incoming.bits)
    locale()
    update()
  })
  read(parse().bits)
  locale()
  update()
  window.render_game_to_text = () => JSON.stringify({ screen, language: tag, ...inspect() })
  document.body.dataset.page = 'quay'
  return update
}
