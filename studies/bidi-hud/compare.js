// Compare the two possible requests in the local renderer.
// The full analysis in check.py also tests inner order, fit and the raster.
;(() => {
  const el = (id) => document.getElementById(id)
  const inputs = ['lang', 'caller', 'mark', 'num']
  const primary = Quay.cases.filter((s) => s.kind === 'base')
  const languages = { en: 'English', ar: 'Arabic', he: 'Hebrew' }
  const outcomes = {
    MN: 'Both match signs',
    NM: 'Both reversed',
    MM: 'Mark left for both',
    NN: 'Number left for both',
  }
  for (const input of inputs) {
    const select = el(input)
    for (const value of new Set(primary.map((s) => s[input]))) {
      const label = input === 'lang' ? languages[value] : value
      const option = new Option(label, value)
      option.dir = 'auto'
      select.add(option)
    }
    select.onchange = () => {
      const i = primary.findIndex((s) => inputs.every((k) => s[k] === el(k).value))
      if (i >= 0) location.hash = String(i)
    }
  }
  function element(parent, tag, name, text = '') {
    const e = document.createElement(tag)
    e.className = name
    e.textContent = text
    parent.append(e)
    return e
  }
  function inspect() {
    for (const row of el('rows').children) {
      const code = Array.from(row.querySelectorAll('.call'), (card) => SignalRange(card).position).join('')
      const note = row.querySelector('p')
      note.dataset.order = code
      note.textContent = outcomes[code] || 'Check placement'
    }
  }
  function show() {
    const key = location.hash.slice(1)
    const i = /^[0-9]{1,2}$/.test(key) && primary[Number(key)] ? Number(key) : 24
    const s = primary[i]
    el('current').textContent = 'Case ' + i + ' · ' + s.dir.toUpperCase()
    for (const k of inputs) el(k).value = s[k]
    const list = el('rows')
    list.replaceChildren()
    for (const [method, label] of Object.entries(Quay.modes)) {
      const row = element(list, 'section', 'cell')
      const head = element(row, 'div', 'heading')
      element(head, 'h2', '', label)
      element(head, 'p', '')
      for (const d of ['M', 'N']) {
        const block = element(row, 'div', 'record')
        const request = d === 'M' ? 'Want mark on left' : 'Want number on left'
        block.setAttribute('role', 'group')
        block.setAttribute('aria-label', request)
        element(block, 'span', 'want', request).setAttribute('aria-hidden', 'true')
        block.append(Quay.call(s, method, d))
      }
    }
    document.fonts.ready.then(inspect)
  }
  window.addEventListener('hashchange', show)
  window.addEventListener('resize', inspect)
  show()
})()
