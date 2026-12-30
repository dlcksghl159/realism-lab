// Measurements use the labels that survived the actual artwork's draw order.
const Meter = (() => {
  const { W, cy } = Press
  const blank = () => ({
    visible: 0, matched: 0, hidden: 0, edge: 0, screen: 0,
    white: 0, changes: 0, fixed: 0,
  })

  function read(current, before, now, prior, difference = null) {
    const rows = [null, blank(), blank()]
    for (let i = 0; i < now.length; i++) {
      const owner = current.paint[i] >> 6
      if (!owner) continue
      const report = rows[owner]
      report.visible++
      report.white += now[i]
      if (!before) continue
      if ((before.paint[i] >> 6) === owner) {
        report.screen++
        report.fixed += prior[i] ^ now[i]
      }
      const [u, v] = current.view.ray((i % W) + .5, Math.floor(i / W) + .5)
      const x = owner === 2 ? u + before.view.center - current.view.center : u
      // Check visibility at the continuous position before visiting its sample.
      const half = 70 - Math.abs(v)
      const post = x >= 65 && x < 75 && v >= 1
      const hull = x >= before.view.center - half && x < before.view.center + half
      if (post || (owner === 1 && hull)) {
        report.hidden++
        continue
      }
      const [a, b] = before.view.project(x, v)
      const prev = Math.floor(b) * W + Math.floor(a)
      if ((before.paint[prev] >> 6) !== owner) {
        report.edge++
        continue
      }
      report.matched++
      report.changes += now[i] ^ prior[prev]
      if (difference) difference[i] = now[i] ^ prior[prev]
    }
    return { rail: rows[1], tip: rows[2] }
  }

  function detail(canvas, block, image, owner, previous = null) {
    const x = owner === 'tip' ? block.view.center + 49 : 157
    const center = Math.floor(block.view.project(x, 0)[0])
    const { width, height } = canvas
    const left = center - width / 2, top = cy - height / 2
    if (!previous) return Press.show(canvas, image, left, top)
    // Register the crop sample by sample. Rounding two crop centers separately
    // could shift the magnifier by an extra pixel and reverse its message.
    const pixels = new Uint8Array(width * height)
    const dx = owner === 'tip' ? previous.view.center - block.view.center : 0
    for (let i = 0; i < pixels.length; i++) {
      const [u, v] = block.view.ray(left + i % width + .5, top + Math.floor(i / width) + .5)
      const [a, b] = previous.view.project(u + dx, v)
      pixels[i] = image[Math.floor(b) * W + Math.floor(a)]
    }
    Press.show(canvas, pixels, 0, 0, width)
  }
  return { read, detail }
})()
