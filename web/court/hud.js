import { el, all, icon, say, write, text, clamp } from './elements.js'
import { commands } from './options.js'
import { readAttack, lesson } from './round.js'

export const moments = {
  parry: 'Parried',
  hit: 'Hit taken',
  score: 'Touch',
  blocked: 'Guarded',
  miss: 'Evaded',
  short: 'Out of reach',
}
const warnings = { high: 'Overhead', cross: 'Side cut', opening: 'Guard open' }
const sounds = {
  parry: 'Blades clash',
  blocked: 'Blade deflected',
  hit: 'Armour struck',
  score: 'Blade rings',
  miss: 'Swing passes',
  short: 'Cut misses',
}
const mark = (hits, max, name, node, practice) => {
  const key = [hits, max, practice].join()
  if (node.dataset.score === key) return
  node.dataset.score = key
  node.setAttribute('role', 'img')
  node.setAttribute('aria-label', name + ' scored ' + hits + (practice ? '' : ' of ' + max))
  if (practice) node.innerHTML = `<b>${hits} ${hits === 1 ? 'point' : 'points'}</b>`
  else
    node.innerHTML = Array.from(
      { length: max },
      (_, i) => `<i class="${i < hits ? 'lit' : ''}"></i>`,
    ).join('')
}
export function display(ui) {
  const { options: pack, audio } = ui
  const v = pack.values
  const game = el('play'),
    bar = el('hands'),
    box = el('coach'),
    action = el('answer')
  const btns = all('#actions button')
  let result, caption, spoken, prompt, layout, highlight, last
  const key = (cmd) => pack.label(ui.deviceName === 'pad' ? 'pad' : 'keys', cmd)
  const label = (cmd) =>
    `${icon(cmd)}<span>${commands[cmd]}</span>${ui.deviceName === 'touch' ? '' : '<kbd>' + key(cmd) + '</kbd>'}`
  function reset() {
    result = caption = spoken = prompt = layout = last = highlight = null
    for (const b of btns) b.classList.remove('active')
    el('read').removeAttribute('data-event')
    text(el('advice'), '')
    text(el('caption'), '')
    text(el('headline'), '')
    el('headline').removeAttribute('data-kind')
    box.hidden = true
  }
  function controls(r) {
    const device = ui.deviceName
    const signature = JSON.stringify([r.kind, device, ui.touch, pack.snapshot()])
    if (signature === layout) return
    layout = signature
    game.dataset.mode = r.kind
    el('watchBar').hidden = !r.automatic
    bar.hidden = r.automatic || r.guided
    for (const b of btns) write(b.querySelector('kbd'), key(b.dataset.key))
    el('moveKeys').innerHTML =
      `<span>${device === 'pad' ? v.stick : ['up', 'left', 'down', 'right'].map((k) => '<kbd>' + pack.label('keys', k) + '</kbd>').join('')}</span>Move`
    text(
      el('leftLabel'),
      { lesson: 'Lesson', practice: 'Practice', streak: 'Trial', watch: 'Watch' }[r.kind] || '',
    )
    text(el('rightLabel'), r.automatic ? 'Demo' : 'You')
    highlight = null
    prompt = null
  }
  function onEvent(e) {
    audio.event(e)
    if (moments[e.key]) result = { text: moments[e.key], key: e.key, end: e.wall + 61 }
    const sample =
      sounds[e.key] || (e.key === 'windup' ? (e.kind === 'high' ? 'Rising swish' : 'Low swish') : '')
    if (sample) caption = { text: sample, end: e.wall + 75 }
  }
  function paint(r) {
    const g = r.bout,
      t = g.clock.wall
    const hints = v.advice && !r.guided && !r.automatic
    const threat = readAttack(g)
    const suggestion = r.hint
    mark(g.touches, r.marks[1], 'Heron', el('marksRight'), r.practice)
    mark(g.errors, r.marks[0], 'Ember', el('marksLeft'), r.practice)
    if (result?.end <= t) result = null
    if (caption?.end <= t) caption = null
    if (r.prompt) {
      if (prompt !== r.prompt) {
        prompt = r.prompt
        write(el('lessonCount'), `Lesson · ${r.lessonIndex + 1} / ${lesson.length}`)
        write(el('lessonName'), prompt.title)
        write(el('lessonBody'), prompt.text)
        action.innerHTML = label(prompt.key)
        box.hidden = false
        say(prompt.title + '. ' + prompt.text + ' ' + commands[prompt.key] + ' ' + key(prompt.key))
      }
    } else {
      box.hidden = true
      prompt = null
    }
    const id = suggestion && g.number + '-' + suggestion
    if (id && id !== spoken) {
      audio.signal(suggestion)
      spoken = id
    }
    // Coaching is an invitation for the current input. Omit it during an accepted action.
    const hint = hints ? suggestion : null
    if (highlight !== hint) {
      highlight = hint
      if (hint) el('advice').innerHTML = label(hint)
      for (const b of btns) b.classList.toggle('active', b.dataset.key === hint)
    }
    el('advice').hidden = !hint
    const cue = (v.advice || r.guided || r.automatic) && threat ? warnings[threat] : ''
    const title =
      g.status === 'won'
        ? 'Heron wins'
        : g.status === 'lost'
          ? 'Ember wins'
          : hint
            ? cue
            : result?.text || cue
    el('read').hidden = !!r.prompt
    text(el('headline'), title)
    const event = hint ? 'hint' : result?.key || threat || ''
    if (last !== event) {
      el('read').dataset.event = event
      last = event
    }
    text(el('caption'), v.captions && caption ? caption.text : '')
    if (r.automatic) {
      const take = el('watchBar').querySelector('[data-do="take"]')
      take.disabled = g.status !== 'fight'
    }
  }
  function margins(width, height, r) {
    if (game.hidden) return null
    const safe = el('score').getBoundingClientRect().bottom
    const deck = r.guided ? box : r.automatic ? el('watchBar') : bar
    const reserve = deck.hidden ? 0 : height - deck.getBoundingClientRect().top
    const read = el('read').hidden ? 0 : el('read').getBoundingClientRect().height
    const floor = height < 480 && width > height ? 0.22 : 0.14
    return [
      width / height < 0.9 ? 0.035 : 0.055,
      clamp((safe + (height < 410 ? 2 : 6)) / height, 0.093, 0.234),
      width / height < 0.9 ? 0.035 : 0.055,
      clamp((reserve + read + (height < 410 ? 6 : 8)) / height, floor, 0.55),
    ]
  }
  return { reset, paint, controls, onEvent, margins }
}
