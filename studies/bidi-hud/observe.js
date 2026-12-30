// Drive the local fixtures without changing their text.
;(() => {
  const observe = window.SignalRange
  const round = (n) => Math.round(n * 100)
  async function sheet(method) {
    const table = document.createElement('div')
    table.style.cssText = 'width:640px;display:grid;grid-template-columns:320px 320px;'
    for (const s of Quay.cases) {
      for (const dock of ['M', 'N']) table.append(Quay.call(s, method, dock))
    }
    document.body.replaceChildren(table)
    await document.fonts.ready
    return Array.from(table.children, (row, i) => {
      const b = row.getBoundingClientRect()
      if (b.x !== (i % 2) * 320 || b.y !== Math.floor(i / 2) * 48) throw Error('Card moved')
      return observe(row)
    })
  }

  function frame([step, view, method]) {
    Quay.load(step, view, method)
    const origin = document.querySelector('#stage').getBoundingClientRect()
    if (origin.width !== 840 || origin.height !== 420) throw Error('Unexpected stage scale')
    const docks = ['M', 'N'].map((name) => {
      const button = document.querySelector(`[data-dock="${name}"]`)
      const b = button.getBoundingClientRect()
      const x = b.left + b.width / 2
      const y = b.top + b.height / 2
      const hit = document.elementFromPoint(x, y).closest('button')
      const centers = Array.from(button.children, (part) => {
        const p = part.getBoundingClientRect()
        return round(p.left + p.width / 2 - origin.left)
      })
      return {
        x, y, text: button.textContent, hit: hit?.dataset.dock ?? '-',
        geometry: [x - origin.left, y - origin.top, b.width, b.height].map(round),
        centers,
      }
    })
    return { docks, row: observe(document.querySelector('#signal .call')) }
  }
  async function dials() {
    await document.fonts.ready
    const space = Dial.spaceWidth()
    const sheet = document.createElement('div')
    sheet.style.cssText = 'width:1600px;display:grid;grid-template-columns:repeat(5,320px)'
    const list = []
    for (const lang of ['en', 'ar', 'he'])
      for (const alphabet of [0, 1, 2])
        for (const seconds of [61, 60, 59, 58])
          for (const method of Object.keys(Dial.variants)) {
            sheet.append(Dial.face(lang, alphabet, seconds, method, space))
            list.push({ lang, alphabet, seconds, method, space: round(space) })
          }
    document.body.replaceChildren(sheet)
    await document.fonts.ready
    return list.map((item, i) => {
      const face = sheet.children[i]
      const b = face.getBoundingClientRect()
      if (b.x !== i % 5 * 320 || b.y !== Math.floor(i / 5) * 64) throw Error('Clock moved')
      return { ...item, ...observe(face) }
    })
  }
  window.Probe = { frame, sheet, dials, observe }
})()
