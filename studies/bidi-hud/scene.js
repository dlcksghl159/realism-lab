// A chart and a pinhole view of two parallel vertical signs.
// World X increases to the right, Y up, Z away from the observer.
;(() => {
  const places = { M: [-1.2, 4], N: [1.2, 10] }
  function project(view, eye, x, z, y = 1.45) {
    const k = view === 'map' ? 55 : 340 / z
    return {
      x: 420 + k * (x - eye),
      y: view === 'map' ? 420 - z * 24 : 99 + k * (3.6 - y),
      k,
    }
  }
  function plaques(s, view, pick) {
    const group = document.createDocumentFragment()
    for (const [dock, point] of Object.entries(places)) {
      const p = project(view, s.camera, ...point)
      const button = document.createElement('button')
      const width = 2.45 * p.k
      const height = 1.04 * p.k
      const [left, right] = dock === 'M' ? [s.mark, s.num] : [s.num, s.mark]
      button.type = 'button'
      button.className = 'dock'
      button.dataset.dock = dock
      button.setAttribute('aria-label', `Left plate ${left}, right plate ${right}`)
      Object.assign(button.style, {
        left: p.x - width / 2 + 'px', top: p.y - height / 2 + 'px',
        width: width + 'px', height: height + 'px',
        fontSize: p.k * 0.47 + 'px', borderRadius: p.k * 0.075 + 'px',
      })
      for (const [name, text] of [['left', left], ['join', '-'], ['right', right]]) {
        const field = document.createElement('span')
        field.className = name
        field.dir = 'auto'
        field.textContent = text
        button.append(field)
      }
      button.onclick = () => pick(dock)
      group.append(button)
    }
    return group
  }

  function sea(s, view, id = 'w') {
    let n = 51203
    const random = () => ((n = (n * 16807) % 2147483647) / 2147483647)
    const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="420" viewBox="0 0 840 420" aria-hidden="true">`]
    const put = (code) => parts.push(code)
    const fill = (name) => `url(#${id}${name})`
    const path = (d, f, line = 'none', w = 1, extra = '') =>
      put(`<path d="${d}" fill="${f}" stroke="${line}" stroke-width="${w}" ${extra}/>`)
    const rect = (x, y, w, h, f, r = 0) =>
      put(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`)
    const dot = (x, y, r, f) => put(`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`)
    const gradient = (name, a, b, c) =>
      put(`<linearGradient id="${id}${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`)
    const group = (x, y, k = 1, alpha = 1) =>
      put(`<g transform="translate(${x} ${y}) scale(${k})" opacity="${alpha}">`)
    const close = () => put('</g>')
    put('<defs>')
    gradient('sky', '#162940', '#635e79', '#ec9b72')
    gradient('tide', '#538495', '#144c68', '#0f344e')
    gradient('chart', '#13394b', '#18485a', '#143546')
    gradient('shadow', '#142943', '#133d5300', '#133d5300')
    put('</defs>')

    if (view === 'map') {
      rect(0, 0, 840, 420, fill('chart'))
      for (let i = -20; i <= 20; i++) {
        const x = 420 + 55 * (i - s.camera)
        path(`M${x} 0V420`, 'none', '#255569', 0.8)
      }
      for (let i = 0; i < 9; i++) path(`M0 ${420 - i * 48}h840`, 'none', '#26596b', 0.8)
      for (const side of [0, 1]) {
        put(`<g transform="translate(${side ? 840 : 0} 0) scale(${side ? -1 : 1} 1)">`)
        for (let i = 0; i < 4; i++) {
          const x = 130 - i * 23
          path(`M-10 32 Q${x} 24 ${x - 22} 78 T${x - 10} 162 Q${x + 16} 188 ${x - 45} 231 T${x + 6} 371 L${x - 45} 422 H-10 Z`,
            i === 3 ? '#356966' : 'none', i === 3 ? '#77aa91' : '#326273', 1.3)
        }
        close()
      }
      path('M420 365V101', 'none', '#68aaae', 1.4, 'stroke-dasharray="4 8"')
      for (let i = 0; i < 110; i++) {
        const x = random() * 840
        const y = random() * 420
        path(`M${x} ${y}h${3 + random() * 8}`, 'none', '#408098', 1)
      }
      group(58, 62)
      dot(0, 0, 23, '#153344')
      path('M0 -17L8 11L0 6L-8 11Z', '#b1e6d1')
      path('M0 -17L0 6L-8 11Z', '#64a39e')
      close()
      group(420, 391)
      dot(0, 0, 17, '#092938')
      path('M0 -11L8 8L0 4L-8 8Z', '#a6eed7')
      close()
    } else {
      rect(0, 0, 840, 100, fill('sky'))
      for (let i = 0; i < 85; i++) dot(random() * 840, random() * 73, random() * 0.95, '#f1e8d8')
      dot(723, 45, 19, '#fff0bd')
      for (let j = 0; j < 3; j++) {
        let d = 'M0 100'
        for (let i = 0; i <= 45; i++) {
          const x = i * 20
          const y = 67 + Math.sin(i / 2.3 + j) * 12 + 12 * random() + 10 * j
          d += `L${x} ${y}`
        }
        path(d + 'V103H0Z', ['#745b72', '#4e4a67', '#263c53'][j])
      }
      group(117 - 4 * s.camera, 95)
      path('M-7 0L-4 -32H4L7 0Z', '#e6c4a0')
      path('M-4 -31L-5 -44H5L4 -31ZM-6 -44L0 -51L6 -44Z', '#173549')
      rect(-3, -42, 6, 6, '#ffdf7f')
      path('M3 -42L136 -54V-29L3 -36Z', '#ffe9ba30')
      rect(-6, -31, 12, 3, '#523f51')
      close()
      rect(0, 99, 840, 321, fill('tide'))
      for (let i = 0; i < 500; i++) {
        const v = random()
        const y = 100 + 319 * v * v
        const x = random() * 840
        const c = Math.abs(x - 723) < 5 + v * 40 ? '#f9d69e' : (i % 3 ? '#76acb95c' : '#0e3c578c')
        const l = 3 + random() * (7 + v * 34)
        path(`M${x - l / 2} ${y}l${l} ${v * (random() - .5) * 3}`, 'none', c, 0.7 + v * 1.1)
      }
      for (let i = 0; i < 55; i++) {
        const x = random() * 840
        const m = 1 + random() * 1.1
        dot(x, 94 - random() * 2.5, m, '#ffbc79')
        rect(x - 0.65, 101, 1.3, 2 + random() * 8, '#ffcc8060')
      }
      for (const side of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const p = project(view, s.camera, side * 5.7, 6 + i * 3.2, 0)
          group(p.x, p.y, p.k / 40)
          path('M-5 0L-3 -6H3L5 0Z', '#172e41')
          dot(0, -9, 2.3, side < 0 ? '#ff9071' : '#6ef1bc')
          close()
        }
    }

    for (const dock of ['N', 'M']) {
      const p = project(view, s.camera, ...places[dock])
      group(p.x, p.y, p.k / 100)
      if (view === 'map') {
        rect(-159, -73, 318, 159, '#0b2b3b', 13)
        rect(-150, -70, 300, 140, '#49838b', 11)
        for (let i = 0; i < 11; i++) rect(i * 26 - 131, -81, 5, 18, '#7ab6ad')
        for (const side of [-1, 1]) dot(side * 139, 5, 6, '#cceddb')
      } else {
        path('M-133 104H133L153 176H-153Z', '#0b2f42')
        rect(-153, 174, 306, 23, '#112a3b', 4)
        rect(-151, 179, 302, 3, '#4e6f75')
        for (const side of [-1, 1]) {
          rect(side * 123 - 9, 22, 18, 150, '#142b40')
          rect(side * 123 - 9, 53, 3, 106, '#527983')
          rect(side * 123 - 11, 145, 22, 11, '#875851')
          dot(side * 132, -64, 9, '#173044')
          dot(side * 132, -67, 4, '#bbffe9')
          for (let j = 0; j < 5; j++) {
            const size = 22 + random() * 23
            rect(side * 111 - size / 2, 201 + 7 * j, size, 2, '#ffc66e61')
          }
        }
        path('M-107 81H107M-113 89H113M-121 97H121', 'none', '#bb8356', 1.8)
      }
      rect(-140, -61, 280, 125, '#0e2435', 10)
      rect(-132, -57, 264, 114, '#476674', 8)
      close()
    }
    put('</svg>')
    return parts.join('')
  }
  Object.assign(Quay, { sea, plaques })
})()
