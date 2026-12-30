// Shared with the clock exhibit. Keep each semantic value in a single node.
window.Dial = (() => {
  const alphabets = ['0123456789', '٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹']
  function spaceWidth() {
    const span = document.createElement('span')
    span.className = 'timer'
    span.style.cssText = 'position:absolute;width:auto;visibility:hidden;'
    span.textContent = ' '
    document.body.append(span)
    const width = span.getBoundingClientRect().width
    span.remove()
    return width
  }
  function face(lang, alphabet, seconds, variant, space) {
    const minutes = Math.floor(seconds / 60)
    const show = (n) => String(n).padStart(2, '0').replace(/[0-9]/g, (d) => alphabets[alphabet][Number(d)])
    const slot = (name, text) => {
      const field = document.createElement(variant === 'parts' ? 'bdi' : 'span')
      if (variant === 'parts') field.dir = 'auto'
      field.className = name
      field.textContent = text
      return field
    }
    const timer = document.createElement('div')
    timer.lang = lang
    timer.dir = lang === 'en' ? 'ltr' : 'rtl'
    timer.className = 'timer'
    const pair = document.createElement('bdi')
    pair.dir = 'ltr'
    pair.className = 'pairing'
    const mark = document.createElement('span')
    mark.className = 'punct'
    mark.textContent = variant === 'parts' || variant === 'spaces' ? ' : ' : variant === 'hyphen' ? '-' : ':'
    if (variant === 'padding') mark.style.paddingInline = space + 'px'
    pair.append(slot('minute', show(minutes)), mark, slot('second', show(seconds % 60)))
    timer.append(pair)
    return timer
  }
  return { face, spaceWidth }
})()
