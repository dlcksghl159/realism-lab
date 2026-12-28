import { actions, settings } from './prefs.js'
import { timing, runName } from './replay.js'
import { modes } from './night.js'
import { marks, map } from './map.js'
import { sites } from './dial.js'
import { button, icon } from './ui.js'

const main = (cmd, text, kind = 'gold') => button(cmd, text, kind, 'data-first')
const type = (name) => ({ keys: 'Keyboard', pad: 'Controller', touch: 'Touch' })[name]
const note = (text, tag = '') => '<p class="note ' + tag + '">' + text + '</p>'
const pile = (...parts) => '<div class="pile">' + parts.join('') + '</div>'
const inline = (...parts) => '<div class="group">' + parts.join('') + '</div>'
const list = (...rows) =>
  '<dl>' +
  rows.map(([name, value]) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>').join('') +
  '</dl>'
const option = (value, title, text, cmd) => {
  const kind = 'option' + (value ? ' chosen' : '')
  return button(
    cmd,
    `<span><b>${title}</b><small>${text}</small></span>${icon('next')}`,
    kind,
    value ? 'data-first' : '',
  )
}
const modeHint = {
  play: 'Keep out of the amber beams. Retry from the last moon.',
  drift: 'See the beams and take your time. You can’t be caught.',
  rush: 'The owls spot you faster. Use cover and listen for the bell.',
}
const writtenTime = (t) => {
  const s = Math.floor(t / 120)
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's'
}

function about(plan, which) {
  const key = (action) => plan.label('keys', action)
  const pad = (action) => plan.label('pad', action)
  const keyMove = ['up', 'left', 'down', 'right'].map(key).join(' ')
  const slow = plan.prefs.toggle ? 'Toggle' : 'Hold'
  const row = (description, k, p, t) => [description, { keys: k, pad: p, touch: t }[which]]
  const devices = inline(
    ...['keys', 'pad', 'touch'].map((n) =>
      button('help-' + n, type(n), 'pin', `aria-pressed="${n === which}"`),
    ),
  )
  return (
    note(
      'Stand on each glowing moon and wind it once. Then return to the star at home and wind the sky clock.',
    ) +
    `<div class="lesson">${marks.map((name, i) => '<span>' + icon(name) + (i === 3 ? 'Home' : sites[i].name) + '</span>').join('')}</div>` +
    note(
      'Hide behind objects or step out of the light before the eye fills. Brass carries sound farther. Check bell range on the desk map. Leave a bell and slip away before it rings. Owls ignore sounds while you wind and during Safe.',
    ) +
    devices +
    list(
      row('Move', keyMove + ' or arrows', plan.prefs.stick + ' or D-pad', 'Drag the stick'),
      row('Wind once', key('use') + ' or Space', pad('use'), 'Tap Wind'),
      row('Quiet walk', slow + ' ' + key('quiet'), slow + ' ' + pad('quiet'), 'Tap Quiet to toggle'),
      row('Leave a bell', key('bell'), pad('bell'), 'Tap Bell'),
      row('Desk map', key('map'), pad('map'), 'Tap the arrow'),
      row('Photo mode', key('photo'), pad('photo'), 'Tap the lens'),
      row('Pause', 'Esc', 'Menu', 'Tap pause'),
    ) +
    (which === 'pad'
      ? note(
          'Use the D-pad or stick in menus. A selects and B goes back. LB and RB step through every control.',
        )
      : '') +
    inline(main('back', 'Got it'), button('settings', 'Settings', 'pin'))
  )
}

function settingsPage(plan, api) {
  const settingsBlock = Object.keys(settings).map((name) => {
    const enabled = plan.prefs[name]
    const s = typeof enabled === 'boolean'
    return button(
      'setting-' + name,
      '<span>' +
        settings[name][0] +
        '</span><strong>' +
        (s ? (enabled ? 'On' : 'Off') : enabled) +
        '</strong>',
      'setting',
      s ? 'aria-pressed="' + enabled + '"' : '',
    )
  })
  return (
    pile(...settingsBlock, button('layout', 'Remap controls' + icon('next'), 'setting')) +
    note(
      'Motion affects the title, the final camera and particles. Graphics and controls are saved on this device when storage is available.',
    ) +
    inline(
      main('back', 'Done'),
      api.canScreen()
        ? button('screen', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen', 'pin')
        : '',
    )
  )
}

function layout(plan, which) {
  const links = Object.keys(plan.mapping[which].snapshot()).map((action) =>
    button(
      'bind-' + action,
      '<span>' + actions[action] + '</span><strong>' + plan.label(which, action) + '</strong>',
      'setting',
    ),
  )
  return (
    inline(
      ...['keys', 'pad'].map((n) =>
        button('layout-' + n, type(n), 'pin', 'aria-pressed="' + (which === n) + '"'),
      ),
    ) +
    note(
      which === 'pad'
        ? 'Stick and D-pad always move. Menu pauses. In menus, use A to select and B to go back.'
        : 'Arrows always move. Space and Enter wind. Esc pauses. Key names follow physical US positions.',
    ) +
    pile(...links) +
    inline(main('back', 'Done'), button('reset', 'Reset ' + type(which).toLowerCase(), 'pin'))
  )
}

export function pages(api, plan, page, extra) {
  const game = api.game(),
    mode = modes[game.mode].name
  const title = () => button('leave', 'Title screen', 'plain')
  const snap = () => button('photo', icon('lens') + 'Photo mode', 'pin')
  const menu = () => button('menu', 'Title screen', 'plain')
  const drop = timing(api.tour())
  const edit = () =>
    drop ? '<a class="pin" href="../moonwinder.html?drop=' + drop + '#bell">Change timing</a>' : ''
  if (drop && (page === 'caught' || page === 'win')) {
    const result =
      page === 'caught' ? api.found() + ' owl caught the beetle.' : 'All three moons are home.'
    return [
      page === 'caught' ? 'Spotted' : 'Run complete',
      note(result) +
        list(
          ['Run', runName(drop)],
          ['Time on the desk', writtenTime(game.elapsed)],
          ['Alerts', game.warnings],
        ) +
        pile(
          main('repeat', 'Watch again'),
          inline(edit(), snap()),
          inline(button('start', 'Play', 'plain'), menu()),
        ),
    ]
  }
  switch (page) {
    case 'watch':
      return [
        'One route, three runs',
        note(
          'The beetle takes the same path each night. Change when it leaves a bell and watch where the owls turn.',
        ) +
          pile(
            option(true, 'No bell', 'See the whole route at normal speed.', 'tour-none'),
            option(false, 'At the start', 'Both owls hear the first ring.', 'tour-early'),
            option(false, 'After 0.75 seconds', 'Only the west owl hears it.', 'tour-late'),
          ),
      ]
    case 'start':
      return [
        'Choose your night',
        pile(
          ...['play', 'drift', 'rush'].map((k) =>
            option(plan.mode === k, modes[k].name, modeHint[k], 'run-' + k),
          ),
        ) +
          inline(
            button('help', icon('help') + 'How to play'),
            button('settings', icon('options') + 'Settings'),
          ),
      ]
    case 'pause':
      return [
        api.tour() ? 'Run paused' : 'Paused',
        note(
          (api.tour() ? 'Watch a run' : mode) +
            ' · ' +
            game.keys.length +
            ' of 3 moons · ' +
            writtenTime(game.elapsed),
        ) +
          pile(
            main('back', 'Resume'),
            inline(button('map', icon('map') + 'Desk map', 'pin'), snap()),
            inline(
              button('help', icon('help') + 'How to play', 'pin'),
              button('settings', icon('options') + 'Settings', 'pin'),
            ),
            api.tour()
              ? inline(edit(), menu())
              : inline(button('resetRun', 'Start over', 'plain'), title()),
          ),
      ]
    case 'help':
      return ['How to play', about(plan, extra.device)]
    case 'settings':
      return ['Settings', settingsPage(plan, api)]
    case 'layout':
      return ['Remap controls', layout(plan, extra.device)]
    case 'map':
      return ['Desk map', map(game, api.target()) + main('back', 'Back')]
    case 'leave':
    case 'resetRun':
      return [
        page === 'leave' ? 'Leave this run?' : 'Start over?',
        note('Your progress on this desk will be lost.') +
          inline(
            main('back', 'Keep playing'),
            button(
              page === 'leave' ? 'menu' : 'restart',
              page === 'leave' ? 'Leave' : 'Start over',
              'pin',
            ),
          ),
      ]
    case 'reset':
      return [
        'Reset controls?',
        note('Restore the original ' + type(extra.device).toLowerCase() + ' mapping.') +
          inline(main('back', 'Cancel'), button('defaults', 'Reset', 'pin')),
      ]
    case 'bind':
      return [
        'Set ' + actions[extra.action].toLowerCase(),
        note(
          'Press a new ' +
            (extra.device === 'pad'
              ? 'controller button. Menu cancels.'
              : 'letter, number, symbol or Shift. Esc cancels.'),
        ) +
          '<p id="badKey" role="status"></p>' +
          main('back', 'Cancel', 'pin'),
      ]
    case 'swap':
      return [
        'Swap controls?',
        note(
          actions[extra.action] +
            ' gets ' +
            extra.newLabel +
            '. ' +
            actions[extra.owner] +
            ' gets ' +
            extra.oldLabel +
            '.',
        ) + inline(main('confirm', 'Swap'), button('back', 'Cancel', 'pin')),
      ]
    case 'caught':
      return api.tour()
        ? [
            'The east owl turns',
            note(
              'The first bell reached both owls. The east owl now faces the beetle near the full moon.',
            ) + pile(main('watch', 'Compare runs'), inline(snap(), menu())),
          ]
        : [
            'Spotted',
            note(
              api.found() +
                ' owl saw you. ' +
                (game.keys.length
                  ? 'Try again from ' + sites[game.start].name + '.'
                  : 'Try the west edge first. Move left and stay below the brass ring.'),
            ) +
              note('The owls rest until you move, then for another 1.5 seconds.') +
              pile(
                main('retry', 'Try again'),
                inline(snap(), button('help', icon('help') + 'How to play', 'pin')),
                inline(button('start', 'Change mode', 'plain'), menu()),
              ),
          ]
    case 'win':
      return [
        api.tour() ? 'Run complete' : 'The clock wakes',
        note('All three moons are home.') +
          list(
            ['Time on the desk', writtenTime(game.elapsed)],
            ['Times spotted', game.caught],
            ['Alerts', game.warnings],
          ) +
          pile(
            main('start', api.tour() ? 'Play' : 'Play again'),
            inline(snap(), menu()),
            api.tour() ? button('watch', 'Compare runs') : '',
          ),
      ]
    default:
      throw RangeError('Unknown menu page')
  }
}
