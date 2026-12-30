import { check, grade } from './measure.mjs'
import { draw } from './draw.mjs'

// A filled control, a highlighted disk and a signed measurement in the same
// coordinate system as the editor. The source names never enter this export.
export function sheet(session, words, example, lang, marks) {
  const { data } = session
  const n = data.poses.length,
    w = 2160,
    left = 64,
    space = 32
  const col = (w - left * 2 - space) / 2
  const top = 200,
    bottom = 94,
    line = 76
  const height = Math.min(
    Math.round((col * data.height) / data.width),
    Math.floor((4096 - top - bottom) / n) - line,
    1250,
  )
  const row = Math.max(135, height)
  const board = document.createElement('canvas')
  board.width = w
  board.height = top + bottom + n * (row + line)
  const c = board.getContext('2d')
  const ink = '#152f2b',
    soft = '#465e58',
    paper = '#f6f6ee',
    green = '#116249',
    red = '#a42f15'
  const face = '"Helvetica Neue", Helvetica, Arial, sans-serif'
  const mono = 'Consolas, ui-monospace, monospace'
  const tag = example ? 'Reedlight' : words.localTitle
  const gap = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  })
  const numeric = new Intl.NumberFormat(lang, { maximumFractionDigits: 3 })
  function label(
    str,
    x,
    y,
    size = 27,
    color = ink,
    align = 'left',
    font = face,
    weight = 550,
    max = 1000,
  ) {
    c.textAlign = align
    c.fillStyle = color
    c.font = weight + ' ' + size + 'px ' + font
    c.fillText(str, x, y, max)
  }
  function separator(y) {
    c.fillStyle = '#b8c3ba'
    c.fillRect(left, y, w - 2 * left, 2)
  }
  c.fillStyle = paper
  c.fillRect(0, 0, w, board.height)
  label('Realism Lab', left, 73, 40, ink, 'left', face, 700)
  label('/  HUD Check', left + 260, 73, 40, soft, 'left', face, 450)
  label(tag, w - left, 73, 40, ink, 'right', face, 600, 900)
  separator(108)
  for (let j = 0; j < 2; j++) {
    const x = left + j * (col + space),
      box = data.layouts[j]
    c.fillStyle = ink
    c.fillRect(x, 139, 54, 48)
    label(j ? 'B' : 'A', x + 27, 175, 33, '#def393', 'center', mono, 700)
    label(j ? words.changed : words.initial, x + 75, 174, 33, ink, 'left', face, 600, 490)
    label(
      numeric.format(box.width) + ' × ' + numeric.format(box.height) + ' px',
      x + col,
      173,
      26,
      soft,
      'right',
      mono,
      500,
      395,
    )
  }
  const tile = document.createElement('canvas')
  tile.width = Math.max(1, Math.round(Math.min(col, (row * data.width) / data.height)))
  tile.height = Math.max(1, Math.round(Math.min(row, (col * data.height) / data.width)))
  for (const [i, pose] of data.poses.entries()) {
    const y = top + i * (row + line)
    const name = example
      ? words[pose.key] + '   ' + numeric.format(pose.time / 1000) + ' s'
      : words.frame.replace('{n}', i + 1)
    for (let j = 0; j < 2; j++) {
      const x = left + j * (col + space)
      const reading = check(data, i, j),
        status = grade(reading)
      label(name, x, y + 50, 27, soft, 'left', face, 550, 430)
      label(
        words[status] + '   ' + gap.format(reading.gap) + ' px',
        x + col,
        y + 50,
        28,
        status === 'clear' ? green : red,
        'right',
        face,
        670,
        550,
      )
      c.fillStyle = '#dfe4da'
      c.fillRect(x, y + line, col, row)
      draw(tile, session, i, j, marks, Math.max(190, tile.width))
      c.drawImage(
        tile,
        Math.round(x + (col - tile.width) / 2),
        Math.round(y + line + (row - tile.height) / 2),
      )
    }
  }
  const footer = board.height - 36
  label(
    data.width + ' × ' + data.height + (example ? ' CSS px' : ' px'),
    left,
    footer,
    26,
    soft,
    'left',
    mono,
    500,
    500,
  )
  label(
    words.margin + '   ' + numeric.format(data.margin) + ' px',
    w / 2,
    footer,
    26,
    soft,
    'center',
    face,
    500,
    600,
  )
  label('Realism Lab   /   HUD Check', w - left, footer, 25, soft, 'right', face, 500, 700)
  return board
}
