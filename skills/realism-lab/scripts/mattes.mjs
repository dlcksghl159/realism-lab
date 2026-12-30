/** Prepare local PNG mattes and a hud.py manifest row from a frozen Playwright page.
 * No browser dependency of its own. Use in a trusted test page with opaque sRGB
 * text. This records visible content including any personal information on screen.
 * Returns buffers. Nothing is written or transmitted. */
export async function captureLabels(
  page,
  { name = 'frame', scope = 'body', omit = '.sr,svg,script,style,noscript,template', target = 4.5 } = {},
) {
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,78}$/i.test(name))
    throw new TypeError('Give this frame a simple local filename stem')
  if (!Number.isFinite(target) || target < 1 || target > 21)
    throw new RangeError('Invalid contrast target')
  if (typeof scope !== 'string' || typeof omit !== 'string') throw new TypeError('Supply CSS selectors')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const inspect = () =>
    page.evaluate(
      ({ scope, omit }) => {
        const scopeEl = document.querySelectorAll(scope)
        if (scopeEl.length !== 1) throw Error('Supply exactly one visible scope')
        if (!CSS.supports('-webkit-text-fill-color', 'transparent'))
          throw Error('Cannot isolate text fill')
        if (visualViewport && Math.abs(visualViewport.scale - 1) > 1e-6)
          throw Error('Reset pinch zoom first')
        const root = scopeEl[0]
        const tree = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
        const labels = [],
          issues = []
        const d = devicePixelRatio,
          w = Math.round(innerWidth * d),
          h = Math.round(innerHeight * d)
        const hex = (rgb) =>
          rgb
            .slice(0, 3)
            .map((k) => Number(k).toString(16).padStart(2, '0'))
            .join('')
        let node
        while ((node = tree.nextNode())) {
          if (!node.data.trim()) continue
          const el = node.parentElement
          if (omit && el.closest(omit)) continue
          const style = getComputedStyle(el)
          if (style.visibility !== 'visible' || parseFloat(style.fontSize) <= 0) continue
          const range = new Range()
          const start = node.data.length - node.data.trimStart().length
          range.setStart(node, start)
          range.setEnd(node, node.data.trimEnd().length)
          const boxes = [...range.getClientRects()].filter((r) => r.height > 0 && r.width > 0)
          if (!boxes.length) continue
          const raw = style.getPropertyValue('-webkit-text-fill-color') || style.color
          const parts = raw.startsWith('rgb(') ? raw.match(/[0-9]+/g) : null
          const key = el.id || el.localName
          const reason = []
          if (!parts || parts.length !== 3) reason.push('ink ' + raw)
          if (parseFloat(style.webkitTextStrokeWidth) > 0) reason.push('stroke')
          let hidden = false
          for (let p = el; p; p = p.parentElement) {
            const c = getComputedStyle(p)
            if (Number(c.opacity) === 0) {
              hidden = true
              break
            }
            if (Number(c.opacity) < 1) reason.push('group opacity')
            if (c.mixBlendMode !== 'normal') reason.push('blend')
            if (c.transform !== 'none' && !new DOMMatrixReadOnly(c.transform).is2D)
              reason.push('3D transform')
            if (c.filter !== 'none' && !/^drop-shadow\(.*\)$/.test(c.filter)) reason.push('filter')
          }
          if (hidden) continue
          for (const r of boxes) {
            const x = Math.floor(d * r.left),
              y = Math.floor(d * r.top),
              b = Math.ceil(d * r.right),
              t = Math.ceil(d * r.bottom)
            if (t <= 0 || b <= 0 || x >= w || y >= h) continue
            const title =
              key + ' ' + (labels.length + issues.length + 1) + ' ' + node.data.trim().replace(/\s+/g, ' ').slice(0, 38)
            // Ink and opacity apply to the node. Clipping applies to one line.
            const run = new Set(reason)
            if (x < 0 || y < 0 || b > w || t > h) run.add('clipped')
            if (run.size) {
              issues.push([title, [...run]])
              continue
            }
            labels.push({ name: title, rect: [x, y, b - x, t - y], ink: '#' + hex(parts) })
          }
        }
        return { width: w, height: h, labels, issues }
      },
      { scope, omit },
    )
  const meta = await inspect()
  if (!meta.labels.length)
    throw Error(
      'No measurable text. Check the scope and issues ' + JSON.stringify(meta.issues.slice(0, 5)),
    )
  const files = {}
  const frame = { name, labels: meta.labels.map((r) => ({ ...r, target })) }
  const take = async (fill) => {
    const style = fill
      ? `:is(${scope}), :is(${scope}) * { -webkit-text-fill-color: ${fill} !important; }`
      : ''
    return page.screenshot({ type: 'png', style, scale: 'device', caret: 'hide' })
  }
  // Warm the same glyphs and compositor layers before testing for motion.
  await take('#fff')
  const original = await take('')
  if (original.readUInt32BE(16) !== meta.width || original.readUInt32BE(20) !== meta.height)
    throw Error('Unmatched device pixels and screenshot dimensions. Use an integer scale.')
  for (const [key, ink] of Object.entries({ background: 'transparent', black: '#000', white: '#fff' })) {
    const file = name + '-' + key + '.png'
    files[file] = await take(ink)
    frame[key] = file
  }
  const repeat = await take('')
  if (!original.equals(repeat)) {
    const error = Error(
      name + ' changed pixels between mattes. Freeze simulation, cursor, animation and content.',
    )
    error.code = 'FRAME_MOVED'
    throw error
  }
  if (JSON.stringify(await inspect()) !== JSON.stringify(meta))
    throw Error(name + ' changed the label geometry or colors.')
  if (files[frame.black].equals(files[frame.white])) throw Error('No visible text response')
  return { frame, files, original, issues: meta.issues }
}
