import { words, phrase, resultText, seconds, lens } from './language.mjs'
import { assignments, entry } from './requests.mjs'
const by = (id) => document.getElementById(id)
const put = (id, s) => (by(id).textContent = s)
const describe = (p) => lens(p.pose.lens) + '  ·  ' + seconds(p.time)
const clean = (p) => (p.headline || 'photo').replace(/[^a-z0-9]+/gi, '-').toLowerCase()
function number(n) {
  return String(n).padStart(2, '0')
}

function open() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('realism-lab-reedlight', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('shots')
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Database unavailable'))
    request.onsuccess = () => resolve(request.result)
  })
}
function use(db, mode, run) {
  return new Promise((resolve, reject) => {
    const t = db.transaction('shots', mode)
    t.onabort = () => reject(t.error)
    let result
    try {
      result = run(t.objectStore('shots'))
    } catch (e) {
      t.abort()
      reject(e)
      return
    }
    t.oncomplete = () => resolve(result)
  })
}

// Pick an encoder before release. Never recover by borrowing a newer draw.
export function writer(forceDirect = false) {
  let worker,
    ready = false,
    index = 0
  const waiting = new Map()
  function direct(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  }
  function stop() {
    ready = false
    worker?.terminate()
    for (const finish of waiting.values()) finish(null)
    waiting.clear()
  }
  if (!forceDirect && typeof Worker !== 'undefined' && typeof createImageBitmap === 'function') {
    try {
      worker = new Worker('encode.js')
      worker.onmessage = ({ data }) => {
        if (data.ready) {
          ready = true
          return
        }
        const finish = waiting.get(data.id)
        waiting.delete(data.id)
        finish?.(data.blob)
        if (!data.blob) stop()
      }
      worker.onerror = worker.onmessageerror = stop
    } catch {
      stop()
    }
  }
  function copy(canvas) {
    if (!ready) return direct(canvas)
    const id = ++index
    return createImageBitmap(canvas)
      .then(
        (image) =>
          new Promise((resolve) => {
            if (!ready) {
              image.close()
              resolve(null)
              return
            }
            waiting.set(id, resolve)
            worker.postMessage({ image, id }, [image])
          }),
      )
      .catch(() => {
        stop()
        return null
      })
  }
  return {
    copy,
    get path() {
      return ready ? 'bitmap' : 'direct'
    },
  }
}

export function journal(choose, onChange, pending) {
  const photos = new Map(),
    thumb = by('last'),
    book = by('book')
  const slots = new Map()
  let database = null,
    writable = true,
    queue = Promise.resolve(),
    current = 'last',
    confirm = false,
    clearing = false,
    clearFailed = false
  let exportFailed = false,
    exporting = false
  let serial = 0,
    processed = 0,
    active = 0
  const collection = by('collection')
  const remember = () => Array.from(photos.keys()).filter((k) => k !== 'last')
  function revoke(key) {
    const old = photos.get(key)
    if (old?.url) URL.revokeObjectURL(old.url)
    photos.delete(key)
  }
  function store(key, shot) {
    revoke(key)
    photos.set(key, { ...shot, url: shot.blob ? URL.createObjectURL(shot.blob) : null })
  }
  function transient() {
    writable = false
    put('privacy', words.transient)
  }
  function fail() {
    exportFailed = true
    put('privacy', words.failed)
  }
  function view(key) {
    current = key
    const shot = photos.get(key)
    for (const [k, button] of slots)
      if (photos.has(k)) button.setAttribute('aria-pressed', String(k === key))
    by('recent').hidden = !shot
    if (!shot) {
      by('preview').removeAttribute('src')
      by('save').removeAttribute('href')
      by('save').removeAttribute('download')
      put('shot-name', '')
      put('details', '')
      return
    }
    put(
      'label',
      key === 'last' ? words.last : entry(key).extra ? words.bonusPhoto : words.journalPhoto,
    )
    const { title, hint } = resultText(shot)
    put('shot-name', title)
    const size = shot.width + ' × ' + shot.height
    put('details', describe(shot) + '  ·  ' + size + (hint ? ' — ' + hint : ''))
    by('preview').alt = phrase(words.description, { title, settings: describe(shot) })
    by('save').hidden = by('preview').hidden = !shot.url
    if (shot.url) {
      by('preview').src = by('save').href = shot.url
      by('save').download = 'reedlight-' + clean(shot) + '-' + Math.round(shot.time * 1000) + '.png'
    } else {
      by('preview').removeAttribute('src')
      by('save').removeAttribute('href')
    }
  }
  function resetConfirm() {
    confirm = false
    put('forget', clearing ? words.clearing : words.clear)
  }
  function paint() {
    const last = photos.get('last')
    thumb.hidden = !last?.url
    const img = thumb.querySelector('img')
    if (last?.url) img.src = last.url
    else img.removeAttribute('src')
    for (const [key, b] of slots) {
      b.disabled = clearing
      const p = photos.get(key)
      const slot = b.firstElementChild
      const title = words[key]
      b.querySelector('.title').textContent = title
      slot.textContent = p ? '…' : number(assignments.indexOf(entry(key)) + 1)
      b.setAttribute('aria-label', phrase(p ? words.view : words.track, { title }))
      if (!p) b.removeAttribute('aria-pressed')
      if (p?.url) {
        const i = new Image()
        i.alt = ''
        i.src = p.url
        slot.replaceChildren(i)
      }
      b.querySelector('use').setAttribute('href', p ? '#i-mark' : '#i-right')
    }
    const n = remember().length
    const t = n === assignments.length ? words.done : words.summary
    put('summary', clearing ? words.clearingBook : pending() ? words.developing : t)
    put(
      'privacy',
      clearFailed
        ? words.kept
        : exportFailed
          ? words.failed
          : !writable
            ? words.transient
            : words.privacy,
    )
    put('forget', clearing ? words.clearing : confirm ? words.question : words.clear)
    by('sheet').disabled =
      exporting ||
      clearing ||
      !remember().some((k) => photos.get(k).url) ||
      active > 0 ||
      pending() > 0
    by('forget').hidden = photos.size === 0
    by('forget').disabled = exporting || clearing || pending() > 0 || active > 0
    view(current)
  }
  for (const item of assignments) {
    const b = document.createElement('button')
    b.className = 'entry'
    b.dataset.entry = item.key
    b.innerHTML =
      '<span class="slot" aria-hidden="true"></span><span class="subject"><span class="title"></span><svg><use/></svg></span>'
    b.onclick = () => {
      if (photos.has(item.key)) {
        view(item.key)
        by('recent').scrollIntoView({ block: 'nearest' })
      } else {
        book.close()
        choose(item.key)
      }
    }
    collection.append(b)
    slots.set(item.key, b)
  }
  by('forget').onclick = async () => {
    if (exporting || clearing || pending() || active || !photos.size) return
    if (!confirm) {
      put('forget', words.question)
      confirm = true
      return
    }
    clearing = true
    resetConfirm()
    paint()
    try {
      // The confirm button is unavailable while a previous photo is being saved.
      // The old set stays usable until the complete event of the clear transaction.
      if (database) await use(database, 'readwrite', (s) => s.clear())
    } catch {
      clearing = false
      clearFailed = true
      resetConfirm()
      paint()
      return
    }
    clearFailed = false
    exportFailed = false
    for (const k of [...photos.keys()]) revoke(k)
    current = 'last'
    clearing = false
    resetConfirm()
    paint()
    onChange(true)
  }
  book.addEventListener('close', resetConfirm)
  by('sheet').onclick = async () => {
    if (exporting || clearing) return
    exporting = true
    exportFailed = false
    paint()
    try {
      await contact(photos)
    } catch {
      fail()
    } finally {
      exporting = false
      paint()
    }
  }
  async function load() {
    try {
      database = await open()
      database.onversionchange = () => {
        database.close()
        database = null
        transient()
      }
      const keys = ['last', ...slots.keys()]
      const reads = await use(database, 'readonly', (s) => keys.map((k) => s.get(k)))
      for (const [i, read] of reads.entries()) {
        const p = read.result
        if (p?.png instanceof ArrayBuffer) {
          p.blob = new Blob([p.png], { type: 'image/png' })
          delete p.png
        }
        if (
          p?.blob instanceof Blob &&
          p.blob.type === 'image/png' &&
          p.pose &&
          Number.isFinite(p.time)
        ) {
          store(keys[i], p)
        }
      }
    } catch {
      transient()
    }
    paint()
  }
  function capture(meta, blob) {
    const id = ++serial,
      keys = ['last']
    if (meta.key && !photos.has(meta.key)) keys.push(meta.key)
    for (const key of keys) store(key, { ...meta, blob })
    active++
    current = 'last'
    paint()
    onChange()
    // Publish the cached image immediately. Let disk transactions follow in order.
    queue = queue
      .then(async () => {
        if (writable && database) {
          // WebKit can reject IndexedDB Blob writes in a private browsing context.
          const png = await blob.arrayBuffer()
          await use(database, 'readwrite', (s) => {
            for (const key of keys) s.put({ ...meta, png }, key)
          })
        }
      })
      .catch(transient)
      .finally(() => {
        active--
        processed = id
        paint()
      })
    return keys.length === 2
  }
  function show() {
    current = 'last'
    resetConfirm()
    paint()
    book.showModal()
    book.scrollTop = 0
  }
  return {
    load,
    show,
    capture,
    paint,
    has: (k) => photos.has(k),
    remember,
    cancelClear: resetConfirm,
    last: () => photos.get('last'),
    stats: () => ({ serial, processed, active: active + Number(clearing), clearing, writable }),
  }
}

async function contact(photos) {
  // Freeze text, metrics and the selected photographs before the first await.
  // A language change during image.decode() must not produce a mixed sheet.
  const locale = words.lang
  const faces = getComputedStyle(document.documentElement)
  const titleFont = '450 47px ' + faces.getPropertyValue('--serif').trim()
  const smallFont = '600 33px ' + faces.getPropertyValue('--mono').trim()
  const species = 'ALCEDO ATTHIS     /     ' + words.sheetTitle
  const tiles = assignments.map(({ key }) => {
    const p = photos.get(key)
    return { title: words[key], url: p?.url, caption: p ? describe(p) : '' }
  })
  await Promise.allSettled([
    document.fonts.load(titleFont, 'Reedlight ' + tiles.map((t) => t.title).join(' ')),
    document.fonts.load(smallFont, species + ' ' + tiles.map((t) => t.caption).join(' ')),
  ])
  const canvas = document.createElement('canvas')
  canvas.lang = locale
  canvas.width = 2370
  canvas.height = 2020
  const g = canvas.getContext('2d', { alpha: false })
  const paper = '#fbf6e6',
    ink = '#163834',
    copper = '#94491b'
  function label(t, x, y, font, color = ink, align = 'left', width = 2140) {
    g.fillStyle = color
    g.font = font
    g.textAlign = align
    const measured = g.measureText(t).width
    if (measured > width)
      g.font = font.replace(
        /([\d.]+)px/,
        (_, size) => Math.floor((Number(size) * width) / measured) + 'px',
      )
    g.fillText(t, x, y)
    return g.measureText(t).width
  }
  g.fillStyle = paper
  g.fillRect(0, 0, canvas.width, canvas.height)
  label('Reedlight', 90, 141, '450 101px LabBook, Georgia, serif')
  label(species, 2280, 134, smallFont, copper, 'right', 1300)
  for (const [i, { title, url, caption }] of tiles.entries()) {
    const x = 90 + (i % 2) * 1120,
      y = 220 + Math.floor(i / 2) * 857,
      w = 1070,
      h = 710
    g.fillStyle = url ? '#102725' : '#e6e6d7'
    g.fillRect(x, y, w, h)
    if (url) {
      const image = new Image()
      image.src = url
      await image.decode()
      const k = Math.min(w / image.width, h / image.height)
      const a = image.width * k,
        b = image.height * k
      g.drawImage(image, x + (w - a) / 2, y + (h - b) / 2, a, b)
    } else
      label(
        number(i + 1),
        x + w / 2,
        y + h / 2 + 30,
        '450 98px LabBook, Georgia, serif',
        '#788578',
        'center',
      )
    label(number(i + 1), x, y + h + 63, '600 33px monospace', copper)
    const used = caption ? label(caption, x + w, y + h + 63, smallFont, ink, 'right', 535) : 0
    label(title, x + 77, y + h + 65, titleFont, ink, 'left', w - 107 - used)
  }
  label('REALISM LAB     /     REEDLIGHT', 90, 1965, '600 28px monospace', ink)
  const path =
    'dlcksghl159.github.io/realism-lab/reed/' + (locale === 'en' ? '' : 'index.' + locale + '.html')
  label(path, 2280, 1965, '500 28px monospace', ink, 'right', 1450)
  const blob = await new Promise((ok) => canvas.toBlob(ok))
  if (!blob) throw Error('Contact sheet unavailable')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'reedlight-journal.png'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
