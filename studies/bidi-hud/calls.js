// All data here is synthetic. An ID is a pair of separately meaningful parts.
// M means a mark physically on the left of the number. N means the reverse.
window.Quay = (() => {
  const languages = ['en', 'ar', 'he']
  const callers = ['Maya', 'رنا', 'טל']
  const marks = ['R', 'م', 'ת']
  const numbers = ['27', '٢٧']
  const modes = {
    raw: 'Plain text',
    sender: 'Isolate the caller',
    auto: 'Automatic ID direction',
    ltr: 'Left-to-right ID',
    sign: 'Two parts in sign order',
    queue: 'Two parts in queue order',
  }
  function sample(kind, h, c, mark, num, seconds = 18) {
    const lang = languages[h]
    const clock = '00:' + String(seconds).padStart(2, '0')
    return { kind, lang, dir: h ? 'rtl' : 'ltr', caller: callers[c], mark, num, clock }
  }
  const cases = []
  for (let h = 0; h < 3; h++)
    for (let c = 0; c < 3; c++)
      for (const mark of marks)
        for (const num of numbers) cases.push(sample('base', h, c, mark, num))

  for (const [i, mark] of ['HM', 'نور', 'ים'].entries())
    for (const [j, num] of ['105', '١٠٥', '۱۰۵'].entries())
      cases.push(sample('extra', (i + j) % 3, (i + 2 * j + 1) % 3, mark, num))

  const trip = [-4.4, -3.6, -3.2, -2.9, -2.7, -2, -1.3, -0.6, 0, 0.6, 1.2, 2].map((camera, i) => {
    const [h, m, n, target] = [
      [1, 0, 0, 'N'],
      [1, 0, 1, 'M'],
      [2, 2, 0, 'M'],
      [0, 1, 1, 'N'],
    ][Math.floor(i / 3)]
    return { ...sample('trip', h, i % 3, marks[m], numbers[n], 12 - i), target, camera }
  })
  cases.push(...trip)

  function fragment(className, text, dir) {
    const el = document.createElement(dir ? 'bdi' : 'span')
    el.className = className
    if (dir) el.dir = dir
    if (text !== null) el.textContent = text
    return el
  }

  function call(s, method, dock) {
    const row = document.createElement('div')
    row.className = 'call'
    row.lang = s.lang
    row.dir = s.dir
    const pair = method === 'sign' || method === 'queue'
    const inside = pair ? 'auto' : null
    const outer = { auto: 'auto', ltr: 'ltr', sign: 'ltr', queue: s.dir }[method]
    const who = fragment('caller', s.caller, method === 'raw' ? null : 'auto')
    const code = fragment('code', null, outer)
    const mark = fragment('mark', s.mark, inside)
    const num = fragment('num', s.num, inside)
    const dash = fragment('dash', '-', null)
    if (dock === 'M') code.append(mark, dash, num)
    else code.append(num, dash, mark)
    row.append(who, ' · ', code, ' · ', fragment('clock', s.clock, 'ltr'))
    return row
  }
  return { modes, call, cases, trip }
})()
