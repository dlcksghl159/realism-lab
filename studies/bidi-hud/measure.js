// The collector and the live comparison measure the unmodified text nodes.
;(() => {
  const round = (n) => Math.round(n * 100)
  function position({ unresolved, mark, dash: [dash], num }) {
    if (unresolved) return '?'
    if (Math.max(...mark) < dash && dash < Math.min(...num)) return 'M'
    if (Math.max(...num) < dash && dash < Math.min(...mark)) return 'N'
    return '?'
  }
  function observe(row) {
    const origin = row.getBoundingClientRect()
    const range = document.createRange()
    const rects = []
    const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) {
      range.selectNodeContents(walk.currentNode)
      for (const r of range.getClientRects()) {
        rects.push({
          left: r.left - origin.left, top: r.top - origin.top,
          width: r.width, height: r.height,
        })
      }
    }
    let unresolved = 0
    function centers(selector) {
      const text = row.querySelector(selector).firstChild
      if (!text || text.nodeType !== Node.TEXT_NODE) throw Error('Missing token')
      // This fixture uses simple BMP characters only. No instrumentation spans.
      return Array.from(text.data, (_, i) => {
        range.setStart(text, i)
        range.setEnd(text, i + 1)
        const parts = Array.from(range.getClientRects()).filter((r) => r.width && r.height)
        if (parts.length !== 1) unresolved++
        const box = range.getBoundingClientRect()
        return round(box.left - origin.left + box.width * .5)
      })
    }
    let fields
    if (row.classList.contains('call')) {
      const caller = row.querySelector('.caller').getBoundingClientRect()
      if (!caller.width || !caller.height) unresolved++
      fields = {
        who: [round(caller.left - origin.left), round(caller.right - origin.left)],
        mark: centers('.mark'), dash: centers('.dash'),
        num: centers('.num'), clock: centers('.clock'),
      }
    } else {
      fields = {
        minute: centers('.minute'), punct: centers('.punct'), second: centers('.second'),
        span: round(row.querySelector('.pairing').getBoundingClientRect().width),
      }
    }
    range.selectNodeContents(row)
    const bounds = [
      Math.min(...rects.map((r) => r.left)), Math.min(...rects.map((r) => r.top)),
      Math.max(...rects.map((r) => r.left + r.width)), Math.max(...rects.map((r) => r.top + r.height)),
    ].map(round)
    const data = {
      logical: row.textContent, selection: range.toString(),
      direction: getComputedStyle(row).direction,
      width: origin.width, height: origin.height,
      rects, unresolved, bounds, ...fields,
    }
    if (data.mark) data.position = position(data)
    return data
  }

  window.SignalRange = observe
})()
