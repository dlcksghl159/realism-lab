/** Stills from the original train, shot with an offset lens. */
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { experiment } from './experiment.mjs'
const shots = {
  arrival: {
    w: 2304,
    h: 1296,
    frame: {
      station: -363,
      lane: 0,
      at: [-387.49004886826, 25, -20.964878974853143],
      az: -0.708,
      el: 0.385,
      width: 199,
      steps: 64,
      dof: 1.978,
      load: 'af',
      clock: 6.18,
      fov: 22.6,
      sun: [-0.881, 1.03, -0.311],
    },
  },
  carriage: {
    w: 1170,
    h: 2250,
    frame: {
      station: -363,
      lane: 0,
      at: [-355, -18, 20],
      az: -0.85,
      el: 0.385,
      width: 136,
      steps: 52,
      dof: 3.11,
      load: 'af',
      clock: 6.18,
      fov: 18.8,
      sun: [-0.881, 1.03, -0.311],
    },
  },
  ink: {
    w: 1600,
    h: 900,
    frame: {
      at: [344, 21, -11],
      az: -0.76,
      el: 0.69,
      width: 485,
      job: 11,
      steps: 24,
      dof: 3.344,
    },
  },
  map: {
    w: 1920,
    h: 940,
    frame: {
      at: [0, 13, 0],
      az: -0.049,
      el: 1.035,
      width: 1192,
      fov: 16,
      steps: 16,
      job: 8,
    },
  },
}
if (!process.argv.includes('--room')) throw Error('Use --room for the workroom lighting')
const path = new URL('../../docs/line/', import.meta.url)
await mkdir(path, { recursive: true })
const names = process.argv.slice(2).filter((x) => !x.startsWith('--'))
for (const key of names.length ? names : ['arrival', 'carriage']) {
  const { w, h, frame } = shots[key]
  await experiment(
    'layout.js',
    async (page, errors) => {
      await page.waitForFunction(() => window.ready || window.failure)
      assert.deepEqual(errors, [])
      const url = await page.evaluate((settings) => {
        view(settings)
        return document.querySelector('canvas').toDataURL('image/webp', 0.942)
      }, frame)
      assert.ok(url.startsWith('data:image/webp;base64,'))
      assert.deepEqual(errors, [])
      const bytes = Buffer.from(url.split(',')[1], 'base64')
      await writeFile(new URL(key + '.webp', path), bytes)
      console.log(key, w, h, bytes.length)
    },
    { width: w, height: h },
  )
}
