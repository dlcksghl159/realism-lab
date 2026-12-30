;(() => {
  const el = (id) => document.getElementById(id)
  const { modes, trip, call, sea, plaques } = Quay
  const state = { index: 1, view: 'view', method: 'raw' }
  for (const [value, name] of Object.entries(modes)) el('method').add(new Option(name, value))

  function center() {
    if (!el('room').classList.contains('full')) return
    const pair = Array.from(document.querySelectorAll('.dock'))
    const mid = pair.reduce((x, b) => x + b.offsetLeft + b.offsetWidth / 2, 0) / 2
    el('room').scrollLeft = mid - el('room').clientWidth / 2
  }
  function fit() {
    if (!el('room')) return
    const full = el('room').classList.contains('full')
    const scale = full ? 1 : el('room').clientWidth / 840
    el('stage').style.transform = `scale(${scale})`
    el('room').style.height = 420 * scale + 'px'
    if (full) center()
    else el('room').scrollLeft = 0
  }
  function load(index, view, method) {
    const s = trip[index]
    if (index !== state.index || view !== state.view || !el('sea').firstChild) {
      el('sea').innerHTML = sea(s, view)
    }
    Object.assign(state, { index, view, method })
    el('signal').replaceChildren(call(s, method, s.target))
    el('markRow').replaceChildren(call(s, method, 'M'))
    el('numRow').replaceChildren(call(s, method, 'N'))
    el('map').setAttribute('aria-pressed', view === 'map')
    el('view').setAttribute('aria-pressed', view === 'view')
    el('method').value = method
    el('tick').value = index + 1
    el('count').textContent = `Step ${index + 1} of ${trip.length}`
    el('back').disabled = index === 0
    el('next').textContent = index + 1 === trip.length ? 'Restart' : 'Next'
    const label = { en: 'English', ar: 'Arabic', he: 'Hebrew' }[s.lang]
    const notice = el('notice')
    notice.textContent = `${label} paragraph · ${s.dir === 'rtl' ? 'right to left' : 'left to right'}`
    notice.dataset.hit = ''
    notice.dataset.match = ''
    el('docks').replaceChildren(plaques(s, view, (dock) => {
      const ok = dock === s.target
      notice.dataset.hit = dock
      notice.dataset.match = ok ? 'yes' : 'no'
      const part = s.target === 'M' ? 'mark' : 'number'
      notice.textContent = ok ? 'You matched the requested dock.' : `Other dock. The request puts the ${part} on the left.`
    }))
    center()
  }
  el('tick').oninput = (e) => load(Number(e.target.value) - 1, state.view, state.method)
  el('next').onclick = () => load((state.index + 1) % trip.length, state.view, state.method)
  el('back').onclick = () => load(Math.max(0, state.index - 1), state.view, state.method)
  for (const view of ['map', 'view']) el(view).onclick = () => load(state.index, view, state.method)
  el('method').onchange = (e) => load(state.index, state.view, e.target.value)
  el('enlarge').onclick = () => {
    const full = el('room').classList.toggle('full')
    el('enlarge').setAttribute('aria-pressed', full)
    el('enlarge').textContent = full ? 'Fit both docks' : 'Show at full size'
    fit()
  }
  window.addEventListener('resize', fit)
  fit()
  load(state.index, state.view, state.method)
  Object.assign(Quay, { load })
})()
