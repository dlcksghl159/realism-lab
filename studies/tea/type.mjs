/** Matched fills over the actual card and the 3D scene. Runs on loopback. */
import { chromium } from 'playwright'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { captureLabels } from '../../skills/realism-lab/scripts/mattes.mjs'
import assert from 'node:assert/strict'

const base = new URL('tea/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
assert(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
const challenge = process.argv.includes('--challenge')
const before = process.argv.includes('--before')
assert(!challenge || !before)
const out = new URL(
  '../../.local/tea/ink/' + (before ? 'before/' : challenge ? 'challenge/' : ''),
  import.meta.url,
)
await mkdir(out, { recursive: true })
const gpu = process.env.LAB_GPU === '1'
const browser = await chromium.launch(
  gpu
    ? {
        channel: 'chromium',
        args: [
          '--use-angle=d3d11',
          '--enable-gpu',
          '--disable-gpu-rasterization',
          '--ignore-gpu-blocklist',
          '--mute-audio',
        ],
      }
    : { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] },
)
const quick = process.argv.includes('--quick')
assert(!quick || !challenge)
const settings = challenge
  ? [
      [360, 740],
      [600, 900],
      [844, 390],
      [1120, 640],
    ]
  : quick
    ? [
        [320, 568],
        [1366, 768],
      ]
    : [
        [320, 568],
        [390, 844],
        [740, 360],
        [800, 600],
        [1366, 768],
        [1920, 1080],
      ]
const dry = String.raw`
from pathlib import Path
import json,sys
sys.path.insert(0,'skills/realism-lab/scripts')
import hud
f=json.load(sys.stdin)
hud.evaluate(Path(sys.argv[1]),f,.25)
`
const frames = []
const issues = {}
try {
  for (const view of challenge ? ['live'] : quick ? ['still'] : ['still', 'live']) {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      deviceScaleFactor: challenge ? 2 : 1,
    })
    // Preserve callback order but feed the game zero elapsed time until we
    // step it explicitly. A second page load then shows the same steam.
    await p.addInitScript(() => {
      const next = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (fn) => next(() => fn(0))
    })
    await p.goto(
      new URL((challenge ? '?day=2&scan' : '?day=4') + (view === 'still' ? '&still' : ''), base).href,
    )
    await p.waitForFunction(
      (v) => window.render_game_to_text && JSON.parse(render_game_to_text()).status === v,
      view,
    )
    await p.evaluate(() => document.fonts.ready)
    await p.evaluate(() => advanceTime(0))
    await p.addStyleTag({
      content: '*, *:after, *:before { transition:none !important; animation:none !important; }',
    })
    if (before)
      await p.addStyleTag({
        content: `
    .quiet:disabled{color:#887560}
    .quiet:disabled kbd{border-style:solid}
    .tools .quiet:disabled{border-style:solid}
    #game[data-phase=pour] .dish:not([aria-pressed=true]) img{opacity:1}
    #game[data-phase=pour] .dish:not([aria-pressed=true]){opacity:.65}
    h1{text-shadow:0 2px 14px #12080494}
    #dishes h2{text-shadow:0 2px 8px #000,0 2px 4px #1206059c}
  `,
      })
    await p.mouse.move(2, 2)
    for (const [width, height] of settings) {
      await p.setViewportSize({ width, height })
      await p.evaluate(
        () =>
          new Promise((r) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                advanceTime(0)
                r()
              }),
            ),
          ),
      )
      const one = async (phase) => {
        await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
        for (const high of quick || challenge ? [false] : [false, true]) {
          await p.evaluate((high) => document.body.classList.toggle('contrast', high), high)
          const name = [view, width, phase, high ? 'strong' : 'normal'].join('-')
          let m
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              m = await captureLabels(p, { name })
              for (const [k, v] of Object.entries(m.files)) await writeFile(new URL(k, out), v)
              await writeFile(new URL(name + '.png', out), m.original)
              const run = spawnSync('python', ['-B', '-X', 'utf8', '-c', dry, fileURLToPath(out)], {
                input: JSON.stringify(m.frame),
                encoding: 'utf8',
                cwd: fileURLToPath(new URL('../../', import.meta.url)),
              })
              if (run.error) throw run.error
              if (run.status !== 0) {
                const issue = new Error(run.stderr)
                if (run.stderr.includes('moving frame')) issue.code = 'FRAME_MOVED'
                throw issue
              }
              break
            } catch (error) {
              if (error.code !== 'FRAME_MOVED' || attempt === 3) throw error
              console.log('Rejected', name, attempt)
            }
          }
          frames.push(m.frame)
          if (m.issues.length) issues[name] = m.issues
          console.log(name, m.frame.labels.length, m.issues.length)
        }
      }
      if (challenge) {
        const click = (selector, ms = 0) =>
          p.evaluate(
            ([s, t]) => {
              if (s) document.querySelector(s).click()
              advanceTime(t)
              return JSON.parse(render_game_to_text()).phase
            },
            [selector, ms],
          )
        const pick = (i) => click('[data-pick="' + i + '"]')
        await pick(2)
        await one('blocked')
        await pick(0)
        assert.equal(await click('#primary', 1200), 'pour')
        await one('rise')
        await click('', 650)
        await one('stream')
        await click('', 460)
        await one('fall')
        assert.equal(await click('', 1500), 'short')
        await one('short')
        await click('#back')
        for (const i of [1, 0, 2, 0]) {
          await pick(i)
          if ((await click('#primary', 3500)) === 'thanks') await click('#primary')
        }
        assert.equal(await click(''), 'won')
        await one('stamp')
        await click('#menu')
        await click('[data-action=reset]')
        continue
      }
      await one('order')
      if (quick) continue
      await p.evaluate(() => {
        document.getElementById('primary').click()
        advanceTime(1470)
      })
      if (view === 'live') {
        await one('pour')
        await p.evaluate(() => advanceTime(2100))
      }
      await one('note')
      await p.evaluate(() => {
        document.getElementById('back').click()
        advanceTime(0)
      })
    }
    await p.close()
  }
  await writeFile(
    new URL(quick ? 'quick.json' : 'labels.json', out),
    JSON.stringify({ browser: browser.version(), frames, issues }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
