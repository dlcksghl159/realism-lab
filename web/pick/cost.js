// TRANSFER is a subset of the checked transfer.json, embedded at build time.
const labels = ['Visible only', 'Nearest centre', 'Clear lead']
const names = [
  'Map · Tight',
  'Map · Uneven',
  'Map · Wide',
  'Pack · Tight',
  'Pack · Tall',
  'Pack · Wide',
  'Board · Low',
  'Board · Across',
  'Board · High',
]
const q = (k) => document.getElementById(k)
const nf = new Intl.NumberFormat('en')
const choose = q('sample'),
  w = q('wrong'),
  f = q('blank')
const all = Object.entries(TRANSFER)
const presets = document.querySelectorAll('[data-rate]')
all.forEach(([id], i) => q('sets').append(new Option(names[i], id)))
const rows = labels.map((name) => {
  const block = document.createElement('div')
  block.innerHTML = `<div class="barname"><strong>${name}</strong><b></b></div><div class="bar" aria-hidden="true"><i></i><i></i><i></i></div>`
  q('bars').append(block)
  const tr = document.createElement('tr')
  tr.innerHTML = `<th scope="row">${name}</th><td></td><td></td><td></td><td></td>`
  q('stats').append(tr)
  return {
    bars: block.querySelectorAll('i'),
    number: block.querySelector('b'),
    box: block,
    cells: tr.querySelectorAll('td'),
  }
})
function compute() {
  const b = +f.value,
    weight = +w.value,
    sample = choose.value
  const selected = all.filter(([k]) => sample === 'all' || k.startsWith(sample))
  for (const button of presets)
    button.setAttribute('aria-pressed', button.dataset.rate === [weight, b].join(','))
  const unit = weight === 1 ? '1 miss' : weight + ' misses'
  q('weight').value = unit
  w.setAttribute('aria-valuetext', unit)
  q('frequency').value = b
  const stats = labels.map((s, i) => {
    const sum = (field) => selected.reduce((v, [k, r]) => v + r[i][field], 0)
    const [right, wrong, miss, trigger, blank] = ['right', 'wrong', 'miss', 'trigger', 'blank'].map(sum)
    const requests = right + wrong + miss
    const parts = [
      (100 * miss) / requests,
      (100 * weight * wrong) / requests,
      (b * weight * trigger) / blank,
    ]
    return { right, wrong, miss, trigger, blank, requests, parts, total: parts.reduce((x, y) => x + y) }
  })
  const min = Math.min(...stats.map((s) => s.total)),
    max = Math.max(...stats.map((s) => s.total))
  const best = []
  rows.forEach(({ bars, number, cells, box }, i) => {
    const data = stats[i]
    const { right, wrong, miss, trigger, total, parts } = data
    // Scores at the same displayed precision share the highlight.
    const wins = total.toFixed(2) === min.toFixed(2)
    if (wins) best.push(labels[i])
    box.classList.toggle('wins', wins)
    number.textContent = total.toFixed(2)
    const values = [right, wrong, miss, trigger]
    bars.forEach((bar, j) => (bar.style.width = (100 * parts[j]) / max + '%'))
    box.title = parts
      .map((v, j) => ['Misses', 'Wrong items', 'Blank actions'][j] + ' ' + v.toFixed(2))
      .join(' · ')
    cells.forEach((cell, j) => (cell.textContent = nf.format(values[j])))
  })
  const { requests, blank } = stats[0]
  q('requests').textContent =
    `${nf.format(requests)} target requests and ${nf.format(blank)} deliberate blanks.`
  q('advice').textContent =
    best.join(' and ') +
    (best.length === 1 ? ' costs the least here at ' : ' tie at ') +
    min.toFixed(2) +
    ' cost units per 100 requests.'
}
choose.addEventListener('change', compute)
for (const el of [w, f]) el.addEventListener('input', compute)
for (const button of presets)
  button.addEventListener('click', () => {
    const a = button.dataset.rate.split(',')
    w.value = a[0]
    f.value = a[1]
    compute()
  })
compute()
