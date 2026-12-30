;(() => {
  const { face, spaceWidth } = Dial
  const variants = {
    tight: ['Bare colon', 'Two adjacent digit pairs'],
    spaces: ['Spaces', 'One ordinary space on each side'],
    padding: ['Padding', 'The same room without extra characters'],
    parts: ['Separate fields', 'Spaces plus an isolate for each value'],
    hyphen: ['Hyphen', 'One punctuation change'],
  }
  const el = (id) => document.getElementById(id)
  function change(t) {
    const head = document.createElement('div')
    head.className = 'pair wells'
    head.innerHTML = '<span></span><div><span>MIN</span><span>SEC</span></div>'
    const space = spaceWidth()
    const lang = el('shell').value
    const alphabet = Number(el('digits').value)
    el('clocks').replaceChildren(head)
    for (const [variant, [title, note]] of Object.entries(variants)) {
      const line = document.createElement('div')
      line.className = 'pair'
      const caption = document.createElement('div')
      caption.innerHTML = `<strong>${title}</strong><small>${note}</small>`
      line.append(caption, face(lang, alphabet, t, variant, space))
      el('clocks').append(line)
    }
    for (const b of el('seconds').children)
      b.setAttribute('aria-pressed', Number(b.value) === t)
  }
  let value = 59
  for (const t of [61, 60, 59, 58]) {
    const b = document.createElement('button')
    b.type = 'button'
    b.value = t
    b.textContent = t + ' s'
    b.onclick = () => { value = t; change(t) }
    el('seconds').append(b)
  }
  el('shell').onchange = el('digits').onchange = () => change(value)
  change(value)
  Object.assign(Dial, { variants })
})()
