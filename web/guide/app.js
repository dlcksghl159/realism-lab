'use strict'
;(() => {
  /* search */
  const book = JSON.parse(document.getElementById('data').textContent)
  const { groups, map, routes, editions, exercises, fine } = book
  const chapters = Object.keys(groups),
    guideIds = [...Object.keys(map), ...Object.keys(exercises)],
    prompts = Object.keys(routes)
  const $ = (id) => document.getElementById(id),
    find = (s) => document.querySelector(s)
  const text = (id, s) => ($(id).textContent = s)
  const put = (q, s) => (find(q).textContent = s)
  const label = (id, s) => {
    $(id).setAttribute('aria-label', s)
    $(id).title = s
  }
  const press = (id, value) => $(id).setAttribute('aria-pressed', String(value))
  const pad = (n) => String(n).padStart(2, '0')
  const element = (tag, content) => {
    const node = document.createElement(tag)
    if (content != null) node.textContent = content
    return node
  }
  const icon = (el, key) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const use = document.createElementNS(svg.namespaceURI, 'use')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('viewBox', '0 0 24 24')
    use.setAttribute('href', '#i-' + key)
    svg.append(use)
    el.replaceChildren(svg)
    el.setAttribute('aria-hidden', 'true')
    return el
  }
  document.querySelectorAll('[data-icon]').forEach((el) => icon(el, el.dataset.icon))
  const narrow = matchMedia('(max-width:1110px),(max-height:430px)')
  const small = matchMedia('(max-width:755px)')
  const repo = 'https://github.com/dlcksghl159/realism-lab/blob/main/'
  const local = location.protocol === 'file:'
  const reader = local ? '../references/' : repo + 'skills/realism-lab/references/'
  const tools = {
    look: ['Stick Check', 'stick', 'look'],
    controls: ['Stick Check', 'stick', 'look'],
    hud: ['HUD Check', 'hud', 'hud'],
    locale: ['HUD Check', 'hud', 'hud'],
    clarity: ['HUD Check', 'hud', 'hud'],
    pixels: ['Frame Check', 'frame', 'frame'],
    camera: ['Frame Check', 'frame', 'frame'],
  }
  const prefix = '$realism-lab '
  const memory = new Map()
  let language,
    words,
    selected,
    kind,
    activeChapter,
    query = '',
    filtering = false,
    lookup,
    items = [],
    visible = [],
    epoch = 0,
    notice = 0
  const token = () => language + '/' + (kind === 'prompt' ? 'q-' : '') + selected
  const fields = (k) => (kind === 'prompt' ? words.items[k] : words.checks[k] || words.exercises[k])
  const section = (id, mode = kind) => (mode === 'prompt' ? routes[id][0] : map[exercises[id] || id])
  const edits = () => memory.get(token())
  const base = () => fields(selected)[1]
  const value = () => edits()?.text ?? base()

  function localized(tag) {
    language = tag
    words = editions[tag]
    document.documentElement.lang = tag
    $('lang').value = tag
    text('book', words.link)
    text('native', words.name)
    text('short', words.short)
    for (const id of ['intro', 'lead', 'result', 'limit', 'memory']) text(id, words[id])
    put('#checks span', words.checksLabel)
    put('#prompts span', words.examples)
    put('#browse span', words.ui.index)
    put('#drawer b', words.ui.index)
    text('makeCase', words.makeCheck)
    label('info', words.help)
    text('how', words.help)
    label('help', words.help)
    label('drawer', words.ui.index)
    label('browse', words.ui.index)
    label('lang', words.ui.language + ' · ' + words.name)
    for (const k of ['clear', 'search', 'close']) label(k, words.ui[k])
    $('search').placeholder = words.ui.search
    label('done', words.ui.close)
    label('tabs', words.ui.index)
    label('index', words.ui.index)
    label('switch', words.compare)
    label('a', words.before)
    label('b', words.after)
    label('both', words.compare)
    label('slider', words.drag)
    put('#study span', words.study)
    put('#ref span', words.technical)
    text('tip', words.edit)
  }
  for (const [tag, entry] of Object.entries(editions)) {
    const opt = element('option', entry.name)
    opt.value = tag
    opt.lang = tag
    $('lang').append(opt)
  }
  function compare(n) {
    $('slider').value = n
    $('plate').style.setProperty('--x', n + '%')
    const w = $('plate').clientWidth
    const cx = (w * n) / 100
    const dx = Math.max(24, Math.min(w - 24, cx)) - cx
    $('plate').style.setProperty('--offset', dx + 'px')
    find('.line').hidden = n === 0 || n === 100
    find('.tag.a').hidden = n < 18
    find('.tag.b').hidden = n > 82
    press('a', n === 100)
    press('b', n === 0)
    press('both', n > 0 && n < 100)
    $('slider').setAttribute('aria-valuetext', 'A ' + n + '%, B ' + (100 - n) + '%')
  }
  for (const [id, n] of [
    ['a', 100],
    ['b', 0],
    ['both', 50],
  ])
    $(id).onclick = () => compare(n)
  $('slider').oninput = () => compare(+$('slider').value)

  /* fine */
  function rebuild() {
    const prompt = kind === 'prompt'
    const { rows, search } = prepareList(book, language, kind, book.order)
    items = rows
    lookup = search
    press('checks', !prompt)
    press('prompts', prompt)
  }
  const exact = () => items.find((x) => x.id === selected)
  function count() {
    const at = visible.findIndex((x) => x.id === selected)
    $('prev').disabled = at <= 0
    $('next').disabled = at < 0 || at === visible.length - 1
    if (at >= 0) {
      label('prev', visible[at - 1]?.title || words.ui.index)
      label('next', visible[at + 1]?.title || words.ui.index)
    }
  }
  function reveal() {
    const row = find('.entry[aria-current]')
    if (!row || !row.getClientRects().length) return
    const owner = $('index'),
      slot = owner.getBoundingClientRect(),
      box = row.getBoundingClientRect()
    if (box.top >= slot.top && box.bottom <= slot.bottom) return
    // Keep the chapter heading when there is room. In a short drawer,
    // start on the nearest full row that leaves the selection visible.
    let first = row
    while (first.previousElementSibling && first.classList.contains('entry')) {
      const prev = first.previousElementSibling
      if (box.bottom - prev.getBoundingClientRect().top > slot.height * 0.84) break
      first = prev
    }
    owner.scrollTop += first.getBoundingClientRect().top - slot.top
  }
  function cue() {
    for (const b of $('index').querySelectorAll('.entry')) {
      if (b.dataset.id === selected) b.setAttribute('aria-current', 'true')
      else b.removeAttribute('aria-current')
    }
    count()
  }
  // A request may be more useful than the results under it. Keep the original
  // query, the two tab filters and the selected editor intact.
  const cases = new Map()
  const fieldsCase = ['scene', 'works', 'protect']
  const trial = $('own')
  let generation = 0
  let activeCase
  let previewWidth
  function sizePreview() {
    if (!trial.open) return
    const copy = $('sampleText')
    copy.style.height = '0px'
    const content = copy.scrollHeight + 3
    const line = parseFloat(getComputedStyle(copy).lineHeight)
    copy.style.height = Math.ceil(Math.min(content, line * 20)) + 'px'
    copy.scrollTop = 0
  }
  new ResizeObserver(([{ contentRect }]) => {
    if (previewWidth === contentRect.width) return
    previewWidth = contentRect.width
    requestAnimationFrame(sizePreview)
  }).observe(find('.examplePrompt'))
  function compose() {
    ++generation
    const [scene, works, protect] = fieldsCase.map((k) => $(k).value)
    cases.set(activeCase, [scene, works, protect])
    const clean = scene.trim().replace(/^\$realism-lab(?:\s+|$)/u, '')
    const first = prefix + clean
    const steps = [
      first,
      works.trim() && words.worksLine + '\n' + works,
      protect.trim() && words.protectLine + '\n' + protect,
      works.trim() ? words.pair : words.solo,
    ]
    $('sampleText').value = clean ? steps.filter(Boolean).join('\n\n') : ''
    $('take').disabled = !clean
    put('#take span', words.ui.copy)
    icon(find('#take i'), 'copy')
    sizePreview()
    text('resultCase', '')
  }
  function own(input = query) {
    if (trial.open) return
    activeCase = language + '\n' + input
    const draft = cases.get(activeCase) || [input, '', '']
    fieldsCase.forEach((k, i) => {
      text(k + 'Label', words[k + 'Label'])
      $(k).placeholder = words[k + 'Hint']
      $(k).value = draft[i]
    })
    label('leaveCase', words.ui.close)
    text('caseTitle', words.makeCheck)
    text('caseNote', words.memory)
    text('previewLabel', words.previewLabel)
    compose()
    trial.showModal()
    sizePreview()
    trial.scrollTop = 0
    // Focus a heading so a phone user can review the whole form first.
    $('caseTitle').focus({ preventScroll: true })
  }
  for (const key of fieldsCase) $(key).oninput = compose
  $('makeCase').onclick = () => own('')
  $('leaveCase').onclick = () => trial.close()
  trial.addEventListener('close', () => {
    if (trial.open) return
    generation++
    if (location.hash === '#' + language + '/own') {
      try {
        history.replaceState(null, '', '#' + token())
      } catch {
        location.hash = token()
      }
    }
  })
  $('take').onclick = async () => {
    const state = ++generation
    const textToCopy = $('sampleText').value
    if (!textToCopy) return
    try {
      await navigator.clipboard.writeText(textToCopy)
      if (state !== generation || !trial.open) return
      text('resultCase', words.ui.copied)
      put('#take span', words.ui.copied)
      icon(find('#take i'), 'ok')
    } catch {
      if (state !== generation || !trial.open) return
      const el = $('sampleText')
      el.focus()
      el.select()
      text('resultCase', words.ui.manual)
    }
  }
  function anotherWay(nodes, empty) {
    if (!query.trim()) return
    const section = element('div')
    section.className = 'ways'
    if (empty) {
      const mode = kind === 'check' ? 'prompt' : 'check'
      const result = prepareList(book, language, mode, book.order).search(query)
      if (result.length) {
        const button = element('button')
        button.id = 'across'
        button.append(
          element(
            'span',
            (mode === 'prompt' ? words.examples : words.checksLabel) + ' · ' + result.length,
          ),
          icon(element('i'), 'next'),
        )
        button.onclick = () => {
          switchKind(mode)
          const first = find('.entry')
          if (first) first.focus()
        }
        section.append(button)
      }
    }
    const create = element('button')
    create.id = 'startCase'
    create.setAttribute('aria-haspopup', 'dialog')
    create.append(icon(element('i'), 'book'), element('span', words.makeCheck))
    create.onclick = () => own()
    section.append(create)
    nodes.append(section)
  }
  function list() {
    visible = lookup(query)
    $('clear').hidden = !query
    const nodes = document.createDocumentFragment()
    let old = null
    for (const row of visible) {
      const tag = row.extra ? words.actionGroup : row.topic
      if (old !== tag) {
        const title = element('h2')
        title.className = 'group'
        const idx = kind === 'prompt' ? Math.ceil(Number(row.n) / 6) : chapters.indexOf(row.ch) + 1
        title.append(element('b', row.extra ? '+' : pad(idx)), element('span', tag))
        nodes.append(title)
        old = tag
      }
      const b = element('button')
      b.dataset.id = row.id
      b.className = 'entry'
      b.append(element('em', row.n), element('span', row.title))
      b.onclick = () => choose(kind, row.id, true)
      nodes.append(b)
    }
    if (!visible.length) {
      const el = element('p', words.empty)
      el.className = 'empty railEmpty'
      nodes.append(el)
    }
    anotherWay(nodes, !visible.length)
    text('count', words.ui.results + ' · ' + visible.length)
    $('index').replaceChildren(nodes)
    cue()
  }
  function clear() {
    filtering = false
    query = ''
    $('search').value = ''
  }
  function filter() {
    query = $('search').value
    $('index').scrollTop = 0
    list()
  }
  $('clear').onclick = () => {
    clear()
    filter()
    $('search').focus()
  }
  $('search').addEventListener('compositionstart', () => {
    filtering = true
  })
  $('search').addEventListener('compositionend', () => {
    filtering = false
    filter()
  })
  $('search').oninput = (e) => {
    if (!filtering && !e.isComposing) filter()
  }
  $('search').onkeydown = (e) => {
    if (e.isComposing || filtering) return
    if (!visible.length && query.trim() && ['Enter', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      if (e.key === 'Enter') own()
      else ($('across') || $('startCase'))?.focus()
      return
    }
    if (e.key === 'Enter' && visible.length) choose(kind, visible[0].id, true)
    if (e.key === 'ArrowDown' && visible.length) {
      e.preventDefault()
      find('.entry').focus()
    }
    if (e.key === 'Escape' && query) {
      e.preventDefault()
      $('clear').click()
    }
  }
  $('index').onkeydown = (e) => {
    const i = visible.findIndex((x) => x.id === e.target.dataset.id)
    if (i < 0 || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const t =
      e.key === 'Home' ? 0 : e.key === 'End' ? visible.length - 1 : i + (e.key === 'ArrowUp' ? -1 : 1)
    if (t < 0) $('search').focus()
    else $('index').querySelectorAll('.entry')[t]?.focus()
  }
  function fresh() {
    epoch++
    $('plain').hidden = true
    $('plain').value = ''
    clearTimeout(notice)
    $('copy').disabled = !value().trim()
    put('#copy span', words.ui.copy)
    icon(find('#copy i'), 'copy')
    text('status', '')
    const changed = edits()?.text !== undefined
    $('reset').disabled = !edits()
    label('reset', changed || !edits() ? words.reset : words.restore)
    text('tip', edits() ? words.memory : words.edit)
  }
  function fitText() {
    const el = $('phrase')
    if (!el.clientWidth) return
    const prior = el.scrollTop
    el.style.height = '0px'
    const natural = Math.ceil(el.scrollHeight) + 2
    const unit = parseFloat(getComputedStyle(el).lineHeight)
    const h = Math.max(5 * unit, edits() ? Math.min(natural, Math.ceil(unit * 12)) : natural)
    el.style.height = Math.ceil(h) + 'px'
    el.scrollTop = prior
  }
  let textWidth = 0
  new ResizeObserver(([{ contentRect: r }]) => {
    if (textWidth === r.width) return
    textWidth = r.width
    requestAnimationFrame(() => {
      fitText()
      compare(+$('slider').value)
    })
  }).observe(find('.writing'))
  function editor() {
    text('draft', kind === 'check' ? words.first : words.draft)
    $('phrase').value = value()
    fitText()
    $('phrase').scrollTop = 0
    fresh()
  }
  $('phrase').oninput = () => {
    const t = $('phrase').value
    if (t === base()) memory.delete(token())
    else memory.set(token(), { text: t })
    fitText()
    fresh()
  }
  $('reset').onclick = () => {
    const entry = edits()
    if (!entry) return
    memory.set(token(), entry.text === undefined ? { text: entry.saved } : { saved: entry.text })
    editor()
  }
  $('copy').onclick = async () => {
    fresh()
    const start = epoch
    const input = value().trim()
    const payload = input.startsWith(prefix) ? input : prefix + input
    if (!value().trim()) return
    try {
      await navigator.clipboard.writeText(payload)
      if (epoch !== start) return
      put('#copy span', words.ui.copied)
      icon(find('#copy i'), 'ok')
      text('status', words.ui.copied)
      notice = setTimeout(() => {
        if (start === epoch) fresh()
      }, 1900)
    } catch {
      if (start !== epoch) return
      const field = $('plain')
      field.value = payload
      field.hidden = false
      field.focus()
      field.select()
      text('status', words.ui.manual)
    }
  }
  function relatives() {
    const ch = section(selected)
    const onCheck = kind === 'check'
    const exactIds = onCheck
      ? prompts.filter((id) => routes[id][1] === (exercises[selected] || selected))
      : routes[selected][1]
        ? [routes[selected][1]]
        : []
    const more = onCheck
      ? prompts.filter((id) => routes[id][0] === ch)
      : guideIds.filter((id) => map[id] === ch)
    const target = onCheck ? 'prompt' : 'check'
    const labels = onCheck ? words.items : words.checks
    text('suggest', exactIds.length ? (onCheck ? words.related : words.checksLabel) : words.chapter)
    const ids = exactIds.length ? exactIds : more
    const baseId = onCheck ? exercises[selected] || selected : routes[selected][1]
    const nextExercises = Object.keys(exercises).filter(
      (k) => k !== selected && exercises[k] === baseId,
    )
    if (onCheck && exercises[selected]) nextExercises.unshift(baseId)
    $('also').hidden = $('moreTests').hidden = !nextExercises.length
    text('also', words.actionGroup)
    $('moreTests').replaceChildren(
      ...nextExercises.map((id) => {
        const button = element('button')
        button.dataset.id = id
        button.append(
          element('span', (words.exercises[id] || words.checks[id])[0]),
          icon(element('i'), 'next'),
        )
        button.onclick = () => {
          clear()
          choose('check', id, true, language, false, true)
        }
        return button
      }),
    )
    $('related').replaceChildren(
      ...ids.map((id) => {
        const button = element('button')
        button.dataset.id = id
        button.append(element('span', labels[id][0]), icon(element('i'), 'next'))
        button.onclick = () => {
          clear()
          choose(target, id, true)
        }
        return button
      }),
    )
  }
  function display() {
    seen[kind] = selected
    const row = exact()
    const { ch, n, title } = row
    const group = groups[ch]
    text('title', title)
    document.title = title + ' · ' + words.link + ' · Realism Lab'
    text('category', words.sections[ch])
    text('number', n + ' / ' + items.length)
    if (ch !== activeChapter) {
      activeChapter = ch
      $('first').src = group.pair[0]
      $('second').src = group.pair[1]
      compare(ch === 'camera' ? 37 : ch === 'start' ? 40 : 50)
    }
    text('example', words.preview)
    text('name', group.scene)
    text('note', words.figures[ch])
    $('plate').setAttribute('role', 'group')
    $('plate').setAttribute('aria-label', words.preview + ' · ' + words.sections[ch])
    $('study').href = repo + group.note
    const direct = row.ref
    $('ref').hidden = !direct
    if (direct) $('ref').href = reader + direct + '.md'
    else $('ref').removeAttribute('href')
    const tool = tools[direct]
    $('tool').hidden = !tool
    if (tool) {
      const [name, file, web] = tool
      put('#tool span', name)
      const hash = file === 'hud' || file === 'stick' ? '#' + language : ''
      $('tool').href = (local ? file + '.html' : '../' + web + '/') + hash
    } else $('tool').removeAttribute('href')
    fineView(kind === 'prompt' && selected === 'deadzone')
    editor()
    relatives()
    cue()
    reveal()
  }
  // A quick scan can issue many more page changes than a browser will
  // accept as history writes. Keep ordinary back steps and coalesce bursts.
  let pending
  const visits = []
  function address() {
    clearTimeout(pending)
    const hash = '#' + token()
    if (hash === location.hash) return
    const now = performance.now()
    while (visits.length && now - visits[0] >= 1400) visits.shift()
    if (visits.length >= 7) {
      pending = setTimeout(address, Math.ceil(1405 - (now - visits[0])))
      return
    }
    visits.push(now)
    try {
      history.pushState(null, '', hash)
    } catch {
      location.hash = hash
    }
  }
  function route() {
    clearTimeout(pending)
    const [lang, key] = location.hash.slice(1).split('/')
    const direct = key === 'own'
    if (trial.open) trial.close()
    const prompt = key?.startsWith('q-') && prompts.includes(key.slice(2))
    const id = prompt ? key.slice(2) : guideIds.includes(key) ? key : guideIds[0]
    const tag = Object.hasOwn(editions, lang) ? lang : 'en'
    if (!direct && tag === language && id === selected && kind === (prompt ? 'prompt' : 'check')) return
    localized(tag)
    kind = prompt ? 'prompt' : 'check'
    selected = id
    clear()
    rebuild()
    list()
    display()
    find('main').scrollTop = 0
    if (direct) own('')
  }
  function choose(mode, id, focus = false, tag = language, keepQuery = false, refresh = false) {
    const reset = refresh || tag !== language || mode !== kind
    if (tag !== language) localized(tag)
    kind = mode
    selected = id
    if (reset) {
      if (!keepQuery) clear()
      rebuild()
      list()
      if (query && visible.length && !visible.some((r) => r.id === id)) selected = visible[0].id
    }
    display()
    address()
    if ($('drawer').open && focus) $('drawer').close()
    if (focus) $('title').focus({ preventScroll: true })
    find('main').scrollTop = 0
    if (small.matches) window.scrollTo(0, 0)
  }
  $('lang').onchange = () => choose(kind, selected, false, $('lang').value)
  const seen = { check: 'polish', prompt: 'prototype' }
  function switchKind(mode) {
    if (mode === kind) return
    choose(mode, seen[mode], false, language, true)
  }
  $('checks').onclick = () => switchKind('check')
  $('prompts').onclick = () => switchKind('prompt')
  for (const [id, d] of [
    ['prev', -1],
    ['next', 1],
  ]) {
    $(id).onclick = () => {
      const i = visible.findIndex((row) => row.id === selected)
      const row = visible[i + d]
      if (i >= 0 && row) choose(kind, row.id)
    }
  }
  function moveRail() {
    if (narrow.matches) {
      if ($('rail').parentElement !== $('slot')) $('slot').append($('rail'))
    } else {
      if ($('drawer').open) $('drawer').close()
      find('.body').prepend($('rail'))
    }
    reveal()
  }
  narrow.addEventListener('change', moveRail)
  function browse(typing = false) {
    if (narrow.matches && !$('drawer').open) $('drawer').showModal()
    reveal()
    if (typing) $('search').focus()
  }
  $('browse').onclick = () => browse()
  $('done').onclick = () => $('drawer').close()
  $('info').onclick = () => $('help').showModal()
  $('close').onclick = () => $('help').close()
  document.addEventListener('keydown', (e) => {
    if (
      e.isComposing ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      $('help').open ||
      trial.open
    )
      return
    if (e.key === '/' && !e.target.matches('input,textarea,select')) {
      e.preventDefault()
      browse(true)
    }
  })
  window.addEventListener('hashchange', route)
  route()
  moveRail()
})()
