import { icon, el, pictogram, write } from './elements.js'
import { cap, controls, options } from './options.js'

export const modes = {
  lesson: 'Lesson',
  duel: 'Duel',
  practice: 'Practice',
  streak: 'Trial',
  watch: 'Watch',
}
export const patterns = { mix: 'Mixed attacks', cross: 'Side cuts only', high: 'Overheads only' }
const row = (
  act,
  title,
  symbol,
  note = '',
  attr = '',
) => `<button class="entry" data-do="${act}" ${attr}>
${symbol ? icon(symbol) : ''}<span>${title}${note ? ' <small>' + note + '</small>' : ''}</span>${icon('next')}</button>`
const main = (act, text, symbol = 'play', attr = '') =>
  `<button data-do="${act}" class="commit" ${attr}>${icon(symbol)}${text}</button>`
const quiet = (act, text, symbol, attr = '') =>
  `<button data-do="${act}" class="quiet" ${attr}>${symbol ? icon(symbol) : ''}${text}</button>`
const back = quiet('back', 'Back', 'back')
const explain = (s) => `<p class="note">${s}</p>`
function value(v) {
  return typeof v === 'boolean' ? (v ? 'On' : 'Off') : v
}
function pref(k, v) {
  return `<button class="entry pref" data-do="option" data-option="${k}">
 <span>${options[k][0]}</span><b>${value(v[k])}</b></button>`
}
export function refresh(btn, v) {
  const k = btn.dataset.option
  write(btn.querySelector('b'), value(v[k]))
}
function keys(pack, device) {
  return Object.entries(pack.mapping[device].snapshot())
    .map(
      ([id, code]) =>
        `<button class="entry" data-do="assign" data-which="${device}" data-action="${id}"><span>${controls[id]}</span><kbd>${cap(device, code)}</kbd></button>`,
    )
    .join('')
}
function help(pack) {
  const move = ['up', 'down', 'left', 'right'].map((k) => pack.label('keys', k)).join(' / ')
  const item = (k, s, t) => `<li>${icon(k)}<div><strong>${controls[k]}</strong>
    <kbd>${pack.label('keys', k)}</kbd> <kbd>${pack.label('pad', k)}</kbd>
    <p>${s} ${t}</p></div></li>`
  return (
    explain(
      'You are Heron in blue. Read Ember’s blade and land three touches before you take three hits.',
    ) +
    '<ul class="hints">' +
    item('ward', 'Side cut.', 'Tap as Ember swings across. Parrying opens the guard.') +
    item(
      'slip',
      'Overhead.',
      'Step to the side as the blade rises. Release movement first for a sidestep.',
    ) +
    item(
      'slash',
      'After a parry or a miss.',
      'Cut before Ember recovers. A closed guard can block your blade.',
    ) +
    '</ul>' +
    explain(
      `<b>Move</b> · ${move} approach, retreat and circle left or right. You can also use the arrow keys, the ${pack.values.stick.toLowerCase()} or the on-screen pad.`,
    ) +
    explain(
      'The first key on each row is for a keyboard, the second for a standard controller. On touch screens, tap the named action. Use Escape, Start or the pause symbol to stop and review.',
    )
  )
}
function result(round) {
  const g = round.bout
  const win = g.status === 'won'
  const title = round.guided
    ? 'Lesson complete'
    : round.automatic
      ? 'Duel complete'
      : round.kind === 'streak'
        ? win
          ? 'Perfect run'
          : 'Run ended'
        : win
          ? 'You win'
          : 'Ember wins'
  const last = g.events.findLast((e) => e.key === 'hit' || e.key === 'score')
  const brief = round.guided
    ? 'Try reading both attacks in real time. Practice lets you repeat one move for as long as you like.'
    : round.automatic
      ? 'Rewind to an exchange and take control of Heron to try your own reply.'
      : win
        ? 'Rewind any touch to look at the blade from another angle or try the exchange again.'
        : last?.kind === 'cross'
          ? 'The last hit came from a side cut. Tap Parry as the blade comes across, then Cut.'
          : 'The last hit came from above. Release movement and tap Step, then Cut after the miss.'
  const stats = `<div class="stats"><div><b>${g.touches}</b>Touches</div><div><b>${g.replies}</b>Parries</div><div><b>${g.errors}</b>Hits taken</div></div>`
  return {
    title,
    body:
      stats +
      explain(brief) +
      row('take', 'Practise last attack', 'take', 'Rewind to the windup') +
      row('review', 'Review the duel', 'review', 'Rewind or take control') +
      row('photo', 'Photo mode', 'photo') +
      row('home', 'Title screen', 'back'),
    tail:
      (round.guided || round.automatic
        ? main('duel', 'Play a duel', 'duel')
        : main('again', 'Try again', 'restart')) +
      (round.guided || round.automatic
        ? quiet('again', 'Repeat', 'restart')
        : quiet('practice', 'Practice', 'practice')),
  }
}

export function drawSheet(ui, { id, data }) {
  const pack = ui.options,
    { values: v } = pack
  const r = ui.arena?.round
  let title = '',
    over = 'The Lacquer Court',
    body = '',
    tail = back,
    commit = false
  const list = (...keys) => keys.map((k) => pref(k, v)).join('')
  const reset = (dev) => quiet('defaults', 'Reset bindings', 'restart', 'data-which="' + dev + '"')
  switch (id) {
    case 'pause':
      over = modes[r.kind]
      title = 'Paused'
      body =
        explain(
          r.practice
            ? `${r.bout.touches} touches · ${r.bout.errors} hits taken`
            : r.guided
              ? 'The lesson waits for the matching action.'
              : r.automatic
                ? 'Watch Heron in blue. You can rewind and take over.'
                : 'You are Heron in blue. Read Ember’s next attack.',
        ) +
        (r.review.end > r.review.start ? row('review', 'Review', 'review', 'Rewind and practise') : '') +
        row('photo', 'Photo mode', 'photo') +
        (r.practice
          ? row('practice', 'Attack pattern', 'practice', 'Start fresh')
          : r.automatic && r.bout.status === 'fight'
            ? row('take', 'Take control', 'take', 'Switch to practice')
            : '') +
        row('help', 'How to play', 'help') +
        row('settings', 'Options', 'settings') +
        row('home', 'Title screen', 'back')
      tail = main('back', 'Resume') + quiet('again', 'Restart', 'restart')
      commit = true
      break
    case 'result':
      over = modes[r.kind]
      ;({ title, body, tail } = result(r))
      commit = true
      break
    case 'settings':
      title = 'Options'
      body =
        list('pace', 'advice') +
        row('display', 'Picture & motion', 'expand') +
        row('hearing', 'Sound & captions', 'audio') +
        row('controls', 'Controls', 'settings') +
        explain(
          'Slow runs at 45% speed, Steady at 70% and Full at 100%. Timing affects both fighters. Preferences stay in this browser.',
        )
      break
    case 'display':
      title = 'Picture & motion'
      over = 'Options'
      body =
        list('large', 'solid', 'outline', 'flash', 'motion', 'level', 'scenery') +
        explain(
          (ui.arena
            ? 'Loaded scenery is ' + ui.arena.scenery + '. Reload the page to change it. '
            : '') +
            'Small saves 2.7 MB with simpler scenery and shadows, including in photos. Auto chooses Small for touch screens, low memory or software rendering.',
        ) +
        explain(
          'Reduced motion stills the leaves and limits menu animation. With sparks on Auto, reduced motion also suppresses flashes. Blade outline highlights visible steel during an attack.',
        )
      break
    case 'hearing':
      title = 'Sound & captions'
      over = 'Options'
      body =
        list('sound', 'captions', 'guide') +
        explain(
          'Audio signals mark a suggested action. One knock means Parry, a double knock means Step and a bright ring means Cut. They work with sound effects on, even when text hints are hidden.',
        )
      break
    case 'controls':
      title = 'Controls'
      over = 'Options'
      body =
        row('keys', 'Keyboard', 'settings') +
        row('pad', 'Controller', 'settings') +
        list('stick', 'touch') +
        explain(
          'Arrow keys and the D-pad always work for movement. Use Escape or Start to pause. In menus, use Enter or A to select, Escape or B to go back.',
        )
      break
    case 'keys':
    case 'pad':
      title = id === 'keys' ? 'Keyboard' : 'Controller'
      over = 'Controls'
      body =
        keys(pack, id) +
        explain(
          id === 'keys'
            ? 'Select an action to change its key. Escape, Enter, Tab and arrows stay available for menus. Labels use physical US key positions.'
            : 'Use a controller with a standard layout. The D-pad and menu buttons stay reserved. Labels use Xbox button names.',
        )
      tail = back + reset(id)
      break
    case 'assign':
      title = controls[data.action]
      over = data.which === 'keys' ? 'Keyboard' : 'Controller'
      body =
        explain(
          data.which === 'keys'
            ? 'Press a letter, number, punctuation key, Shift or Space. Press Escape to cancel.'
            : 'Press a face button, shoulder button, trigger or stick button. Press Start to cancel.',
        ) + '<div id="bindStatus" role="status"></div>'
      tail = quiet('back', 'Cancel', 'back')
      break
    case 'swap':
      over = 'Key conflict'
      title = 'Swap bindings?'
      body = explain(
        `${cap(data.which, data.code)} is already assigned to ${controls[data.owner]}. Give it to ${controls[data.action]} and use ${cap(data.which, data.previous)} for ${controls[data.owner]}?`,
      )
      tail = quiet('back', 'Cancel', 'back') + main('swap', 'Swap', 'restart')
      break
    case 'practice':
      title = 'Practice'
      over = 'Choose a pattern'
      body =
        explain(
          'No elimination. Repeat an attack until you can read it. You can change the pattern from Pause and start again.',
        ) +
        Object.entries(patterns)
          .map(([k, label]) =>
            row('pattern', label, k === 'mix' ? 'duel' : k, '', 'data-pattern="' + k + '"'),
          )
          .join('')
      break
    case 'help':
      title = 'How to play'
      body = help(pack)
      if (!r) tail = main('lesson', 'Guided lesson', 'lesson') + back
      break
    case 'confirm':
      title = 'Leave the duel?'
      over = 'Return to title'
      body = explain(
        'This clears the current replay. You can still go back to review the last exchange.',
      )
      tail = quiet('back', 'Go back', 'back') + main('clear', 'Leave', 'next')
      break
    case 'take':
      title = data.rewind
        ? data.kind === 'high'
          ? 'Retry the overhead?'
          : data.kind === 'cross'
            ? 'Retry the side cut?'
            : 'Retry the exchange?'
        : 'Take control?'
      over = 'Practice · Tick ' + data.at
      body = explain(
        (data.rewind
          ? data.kind
            ? 'Go back to the start of the attack. '
            : 'Return to the first available moment. '
          : 'Take control of Heron from this pose. ') +
          'Practice has no score limit. Starting replaces this replay and resets both scores. Release the controls, then choose Begin.',
      )
      tail = main('branch', 'Begin', 'take') + quiet('back', 'Cancel', 'back')
      break
    case 'problem':
      title = 'The gate stayed closed'
      over = 'Could not start'
      body =
        explain(
          'Check the connection and make sure WebGL 2 is available. A reload clears the current round.',
        ) +
        '<a href="../" class="entry">Return to Realism Lab ' +
        icon('next') +
        '</a>'
      tail = main('reload', 'Reload', 'restart') + quiet('clear', 'Title screen', 'back')
      break
    default:
      throw Error('Unknown panel')
  }
  write(el('sheetTitle'), title)
  write(el('sectionName'), over)
  el('scroll').innerHTML = body
  el('tail').innerHTML = tail
  const scroll = el('scroll')
  scroll.scrollTop = 0
  scroll.tabIndex = scroll.querySelector('button,a') ? -1 : 0
  el('panel').dataset.sheet = id
  pictogram(
    el('sheet').querySelector('.corner'),
    'close',
    id === 'result' ? 'Title screen' : id === 'pause' ? 'Resume' : 'Back',
  )
  return (
    (commit && el('tail').querySelector('.commit')) ||
    el('scroll').querySelector('button,a') ||
    (scroll.tabIndex === 0 && scroll.scrollHeight > scroll.clientHeight + 1 && scroll) ||
    el('tail').querySelector('button')
  )
}
