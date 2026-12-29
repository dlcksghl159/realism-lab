import { writeFileSync } from 'node:fs'
import { run } from './runner.mjs'

// Draw the convolved frames and labels directly from the rendered specimen.
const shot = await run(
  () => {
    const chart = document.createElement('canvas')
    chart.width = 1440
    chart.height = 1094
    const ctx = chart.getContext('2d')
    ctx.fillStyle = '#161c18'
    ctx.fillRect(0, 0, chart.width, chart.height)
    const label = (line, x, y, size, ink = '#ebe6cb', font = 'Arial') => {
      ctx.fillStyle = ink
      ctx.font = '500 ' + size + 'px ' + font
      ctx.fillText(line, x, y)
    }
    label('One shutter interval', 40, 52, 34)
    label('16 Hz   /   30 fps   /   same end pose', 865, 51, 21, '#c6c9a2', 'monospace')
    const marks = ['Instant', '1/120 s · 8 samples', '1/120 s · 64 samples']
    const phase = 0.339
    for (let row = 0; row < 3; row++) {
      const { draw, renderer } = window.box(920, 584, [-128, -52, 0][row], row === 2 ? 0 : 13, 1.67)
      for (let i = 0; i < 3; i++) {
        const count = [1, 8, 64][i]
        const x = 20 + i * 468,
          y = 88 + row * 304
        draw(phase / 16, i ? 1 / 120 : 0, count)
        ctx.drawImage(renderer.domElement, x, y, 460, 292)
        if (row === 0) label(marks[i], x + 18, y + 32, 22)
        if (i === 0)
          label(
            ['OBLIQUE  /  FAR', 'OBLIQUE  /  NEAR', 'PROFILE'][row],
            x + 18,
            y + 270,
            17,
            '#e6b665',
            'monospace',
          )
      }
      renderer.dispose()
    }
    label(
      'The head stays fixed in this test. A short exposure can still span a large part of the stroke.',
      38,
      1050,
      25,
      '#e6e8dd',
    )
    return chart.toDataURL('image/webp', 0.938).split(',')[1]
  },
  null,
  { entry: 'box.mjs', gpu: process.argv.includes('--d3d11') },
)
writeFileSync(new URL('wingbeat.webp', import.meta.url), Buffer.from(shot, 'base64'))
