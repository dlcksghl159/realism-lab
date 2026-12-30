/** Run in the page. Return screen-space positions for a centered or cropped cover.
 * Anchors are hand marked on the original 1920 × 1080 image. All three passes
 * share its camera. The thresholds are for this composition, not for arbitrary art.
 */
export function readCover(doc = document) {
  const find = (s) => doc.querySelector(s)
  const image = find('#studio')
  const { naturalWidth: w, naturalHeight: h } = image
  // Commit a pending size change before reading the percentage from its media rule.
  const box = image.getBoundingClientRect()
  const style = doc.defaultView.getComputedStyle(image)
  const pos = style.objectPosition.split(/\s+/)
  if (
    w !== 1920 ||
    h !== 1080 ||
    style.objectFit !== 'cover' ||
    pos.length !== 2 ||
    pos.some((s) => !s.endsWith('%'))
  )
    throw Error('Remeasure the cover image')
  const scale = Math.max(box.width / w, box.height / h)
  const [fx, fy] = pos.map((v) => parseFloat(v) / 100)
  const x = box.left + (box.width - w * scale) * fx
  const y = box.top + (box.height - h * scale) * fy
  const marks = [
    ['eye', 1500, 406, 42],
    ['crown', 1396, 274, 18],
    ['tip', 980, 460, 10],
  ].map(([id, a, b, r]) => ({ id, x: x + a * scale, y: y + b * scale, radius: r * scale }))
  const room = find('#showcase').getBoundingClientRect()
  const view = [
    Math.max(box.left, room.left),
    Math.max(box.top, room.top),
    Math.min(box.right, room.right),
    Math.min(box.bottom, room.bottom),
  ]
  const overlays = []
  function record(id, r) {
    if (r.width > 0 && r.height > 0) overlays.push({ id, rect: [r.left, r.top, r.right, r.bottom] })
  }
  for (const sel of ['.eyebrow', 'h1', '.intro']) {
    const range = doc.createRange()
    range.selectNodeContents(find(sel))
    for (const rect of range.getClientRects()) record(sel, rect)
  }
  for (const sel of ['.primary', '.watch', '.switch div', '.inspect', '.eyebrow i']) {
    record(sel, find(sel).getBoundingClientRect())
  }
  return { view, marks, overlays }
}
