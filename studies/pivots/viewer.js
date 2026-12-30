(() => {
  const $ = id => document.getElementById(id)
  const field = $('field')
  const ctx = field.getContext('2d')
  ctx.scale(2, 2)

  const diagonal = 160 / Math.SQRT2
  const targets = { up: [0, -160], down: [0, 160], diagonal: [diagonal, -diagonal], near: [0, 64] }
  const defaults = {
    yard: () => ({ target: targets.down, side: 1, steps: 18, rule: 'actor' }),
    cab: () => ({ cab: 'A', enabled: true, profile: 'turn', frame: 4, rule: 'seat' }),
  }
  const state = { yard: defaults.yard(), cab: defaults.cab() }
  let mode, controls, text, format, separator
  const number = v => format.format(Math.abs(v) < 0.005 ? 0 : Number(v.toFixed(2)))
  const pair = ([x, y]) => '(' + number(x) + separator + number(y) + ')'
  function language(requested) {
    const lang = Object.hasOwn(PIVOT_COPY, requested) ? requested : 'en'
    text = PIVOT_COPY[lang]
    format = new Intl.NumberFormat(lang, { useGrouping: false, maximumFractionDigits: 2 })
    separator = format.format(.5).includes(',') ? '; ' : ', '
    document.documentElement.lang = lang
    document.title = text.title
    $('language').value = lang
    for (const item of document.querySelectorAll('[data-copy]')) item.textContent = text[item.dataset.copy]
    document.querySelector('nav').setAttribute('aria-label', text.nav)
    document.querySelector('aside').setAttribute('aria-label', text.controls)
    select(mode || (location.hash === '#cab' ? 'cab' : 'yard'))
  }
  function address(changeLanguage) {
    const url = new URL(location.href)
    if (changeLanguage) url.searchParams.set('lang', document.documentElement.lang)
    if (mode === 'cab') url.hash = 'cab'
    else if (url.hash === '#cab') url.hash = ''
    if (location.href === url.href) return
    try {
      history.replaceState(history.state, '', url)
    } catch (error) {
      // A local file may disallow query changes. Keep the live selection usable.
      if (url.protocol !== 'file:' || error.name !== 'SecurityError') throw error
    }
  }
  const element = (tag, content) => {
    const el = document.createElement(tag)
    if (content !== undefined) el.textContent = content
    return el
  }
  function set(key, value) {
    state[mode][key] = value
    render()
  }
  function group(label) {
    const group = element('fieldset')
    const legend = element('legend', label)
    group.append(legend)
    $('commands').append(group)
    return { group, legend }
  }
  function options(root, key, choices, parse = value => value, wide = false) {
    const list = element('div')
    list.className = wide ? 'options wide' : 'options ' + key
    for (const [name, label] of Object.entries(choices)) {
      const button = element('button', label)
      button.id = key + '-' + name
      button.type = 'button'
      const value = parse(name)
      button.addEventListener('click', () => set(key, value))
      controls.push(current => button.setAttribute('aria-pressed', String(current[key] === value)))
      list.append(button)
    }
    root.append(list)
  }
  function slider(key, label, min, max, presets) {
    const { group: parent, legend } = group(label)
    const display = element('span')
    display.className = 'number'
    legend.append(display)
    const bar = element('input')
    bar.type = 'range'
    bar.min = min
    bar.max = max
    bar.step = 1
    bar.id = key
    bar.setAttribute('aria-label', label)
    bar.addEventListener('input', () => set(key, bar.valueAsNumber))
    controls.push(current => {
      bar.value = current[key]
      const value = number(current[key])
      display.textContent = value + ' / ' + number(max)
      const preset = presets?.[current[key]]
      bar.setAttribute('aria-valuetext', preset ? value + ' · ' + preset : value)
    })
    parent.append(bar)
    if (presets) options(parent, key, presets, Number)
  }
  function select(next) {
    mode = next
    field.dataset.mode = mode
    controls = []
    $('commands').replaceChildren()
    for (const id of ['yard', 'cab']) $(id).setAttribute('aria-pressed', String(mode === id))
    $('question').textContent = text[mode + 'Title']
    $('keys').textContent = text[mode + 'Keys']
    if (mode === 'yard') {
      options(group(text.target).group, 'target', text.targetKeys, key => targets[key])
      options(group(text.side).group, 'side', text.sideKeys, key => key === 'A' ? 1 : -1, true)
      slider('steps', text.steps, 1, 20)
      options(group(text.yardRule).group, 'rule', text.yardRules, undefined, true)
    } else {
      options(group(text.vehicle).group, 'cab', text.vehicleKeys, undefined, true)
      options(group(text.enabled).group, 'enabled', text.enabledKeys, key => key === 'on', true)
      slider('frame', text.frame, 0, 12, text.frameKeys)
      options(group(text.profile).group, 'profile', text.profileKeys, undefined, true)
      options(group(text.cabRule).group, 'rule', text.cabRules, undefined, true)
    }
    render()
  }
  function report(entries, view, note) {
    const rows = entries.map(([key, value]) => {
      const row = element('div')
      row.append(element('dt', text[key]), element('dd', value))
      return row
    })
    $('values').replaceChildren(...rows)
    field.setAttribute('aria-label', view)
    $('note').textContent = note
  }
  function render() {
    const s = state[mode], guides = $('guides').checked
    $('help').textContent = guides ? text[mode + 'Help'] : text.quietHelp
    for (const update of controls) update(s)
    if (mode === 'yard') {
      const result = Pivot.run(s)
      Orchard.draw(ctx, s, result, guides)
      const view = [text.yardView, text.targetAt, pair(s.target), text.endAt, pair(result.end)].join(' ')
      report([
        ['first', pair(result.step)], ['toward', number(result.toward) + ' px'],
        ['range', number(result.range) + ' px'], ['error', result.error === null ? text.unknown : number(result.error) + '°'],
      ], view, Pivot.mag(s.target) < 1e-9 ? text.singular : text.yardNotes[s.rule])
    } else {
      const rig = Pivot.camera(s)
      CabArt.draw(ctx, s.cab, rig, guides)
      const projected = Pivot.project(rig.eye, rig.mark)
      if (!projected) $('help').textContent = text.frontHelp
      const view = [text.cabView, text.cabAt, s.cab, projected ? text.boltAt + ' ' + pair(projected) : text.offscreen].join(' ')
      const status = !rig.bound ? text.noSeat : !s.enabled ? text.seatOff : ''
      report([
        ['suspension', number(rig.lift) + ' mm'], ['lift', number(rig.delta[1]) + ' mm'],
        ['cross', number(Math.hypot(rig.delta[0], rig.delta[2])) + ' mm'],
        ['heading', s.profile === 'untracked' ? text.inactive : number(rig.heading) + '°'],
      ], view, [status, text.cabNotes[s.rule]].join(' ').trim())
    }
  }

  for (const id of ['yard', 'cab']) $(id).addEventListener('click', () => {
    select(id)
    address(false)
  })
  $('language').addEventListener('change', () => {
    language($('language').value)
    address(true)
  })
  $('guides').addEventListener('change', render)
  $('reset').addEventListener('click', () => {
    state[mode] = defaults[mode]()
    $('guides').checked = true
    render()
  })
  function aimAt(x, y) {
    const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v))
    const p = [clamp(x, 370), clamp(y, 220)]
    const preset = Object.values(targets).find(v => Pivot.mag(Pivot.sub(v, p)) < 1e-9)
    set('target', preset || p)
  }
  field.addEventListener('click', e => {
    if (mode !== 'yard' || e.detail === 0) return
    const rect = field.getBoundingClientRect()
    aimAt(Math.round((e.clientX - rect.left) * 800 / rect.width - 400),
      Math.round((e.clientY - rect.top) * 500 / rect.height - 250))
  })
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.target === $('language')) return
    const key = e.key.toLowerCase()
    if (mode === 'yard' && (key === 'a' || key === 'd')) {
      if (!e.repeat) set('side', key === 'a' ? 1 : -1)
      return
    }
    if (e.target !== field) return
    if (mode === 'yard') {
      const dx = Number(key === 'arrowright') - Number(key === 'arrowleft')
      const dy = Number(key === 'arrowdown') - Number(key === 'arrowup')
      if (!dx && !dy) return
      const [x, y] = state.yard.target
      const step = e.shiftKey ? 1 : 8
      aimAt(Math.round(x) + step * dx, Math.round(y) + step * dy)
    } else if (key === 'arrowleft' || key === 'arrowright') {
      set('frame', Math.max(0, Math.min(12, state.cab.frame + (key === 'arrowleft' ? -1 : 1))))
    } else if (key === ' ') {
      if (!e.repeat) set('enabled', !state.cab.enabled)
    } else return
    e.preventDefault()
  })
  language(new URL(location.href).searchParams.get('lang'))
  addEventListener('hashchange', () => select(location.hash === '#cab' ? 'cab' : 'yard'))
})()
