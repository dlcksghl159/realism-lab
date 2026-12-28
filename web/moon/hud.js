import { sites, range, degrees } from './dial.js'
import { windTime } from './night.js'
import { byId, all, icon, write, announce, changeIcon } from './ui.js'

function bearing(p, from) {
  return Math.atan2(p.x - from.x, from.z - p.z)
}
const side = (p, from) => {
  if (range(p, from) < 1.5) return 'here'
  return ['ahead', 'upper right', 'right', 'lower right', 'behind', 'lower left', 'left', 'upper left'][
    (Math.round((bearing(p, from) * 4) / Math.PI) + 8) % 8
  ]
}
function status(el, message) {
  el.hidden = !message
  if (message) write(el, message)
}
export function indicators(plan) {
  const route = byId('target'),
    arrow = byId('needle'),
    alert = byId('warning')
  const cue = byId('cue'),
    caption = byId('caption'),
    action = byId('action')
  const pace = byId('pace'),
    score = byId('score'),
    keys = byId('keys')
  const phases = all('#moons i'),
    touch = byId('touch'),
    watch = byId('watch')
  const quietButton = touch.querySelector('[data-touch="quiet"]')
  const bell = touch.querySelector('[data-touch="bell"]')
  const wind = touch.querySelector('[data-touch="use"]')
  let notice = null,
    subtitle = null
  const device = () => document.body.dataset.input
  const key = (k) => plan.label(device() === 'pad' ? 'pad' : 'keys', k)
  const tip = () => (device() === 'touch' ? 'Tap Wind' : 'Press ' + key('use'))
  function legend(tour) {
    const finger = device() === 'touch'
    touch.hidden = !finger || tour
    keys.hidden = tour || finger || !plan.prefs.guide
    watch.hidden = !tour
    if (keys.hidden) return
    const pad = device() === 'pad'
    const move = pad
      ? plan.prefs.stick === 'Right stick'
        ? 'RS'
        : 'LS'
      : ['up', 'left', 'down', 'right'].map(key).join(' ')
    keys.innerHTML = [
      [move, 'Move'],
      [key('quiet'), plan.prefs.toggle ? 'Toggle quiet' : 'Hold for quiet', 'quiet'],
      [key('bell'), 'Bell', 'bell'],
      [key('use'), 'Wind', 'use'],
      [key('map'), 'Map'],
      [pad ? 'Menu' : 'Esc', 'Pause'],
    ]
      .map(([code, label, kind = '']) => `<span class="${kind}"><kbd>${code}</kbd>${label}</span>`)
      .join('')
  }
  function reset(tour) {
    write(
      watch.firstElementChild,
      'Run · ' + (tour === 'early' ? 'Bell at start' : tour === 'late' ? 'Bell at 0.75 s' : 'No bell'),
    )
    notice = subtitle = null
    legend(tour)
    caption.hidden = cue.hidden = action.hidden = alert.hidden = pace.hidden = true
  }
  function handle(g, event) {
    function message(s) {
      notice = { s, to: g.clock + 214 }
      announce(s)
    }
    function sound(s, span = 164, rank = 1) {
      if (!plan.prefs.captions) return
      if (subtitle && subtitle.to >= g.clock && subtitle.rank > rank) return
      subtitle = { s, to: g.clock + span, rank }
    }
    switch (event.type) {
      case 'phase':
        message(g.keys.length === 3 ? 'Return to the sky clock' : sites[event.index].name + ' wound')
        break
      case 'lock':
        announce('Winding ' + sites[event.index].name)
        notice = null
        break
      case 'warning':
        announce('In sight. Leave the light.')
        break
      case 'miss':
        message('Move closer to ' + sites[event.index].name.toLowerCase())
        break
      case 'pending':
        message('Bell ready in ' + Math.ceil(event.ticks / 120) + ' s')
        break
      case 'leave':
        message('Bell set · move away')
        break
      case 'ring':
        sound('Bell rings · ' + side(event, g.root), 130, 2)
        break
      case 'chime':
        sound('Spring clicks into place', 138, 2)
        break
      case 'heard': {
        const who = g.eyes.find((e) => e.name === event.eye)
        const both = g.eyes.every((e) => e.collected && e.collected.decoy === event.decoy)
        sound(
          (both ? 'Both owls' : event.eye + ' owl') +
            ' heard ' +
            (event.decoy ? 'the bell' : 'steps') +
            (both ? '' : ' · ' + side(who, g.root)),
          152,
          3,
        )
        break
      }
      case 'step':
        if (event.brass && !event.quiet && g.watching) sound('Steps on brass', 100)
    }
  }
  function render(g, next, quiet, tour) {
    const goal = g.reach ? g.next : next
    const site = sites[goal]
    write(score, g.keys.length + ' / 3')
    phases.forEach((el, i) => el.classList.toggle('lit', g.keys.includes(i)))
    arrow.style.transform = 'rotate(' + bearing(site, g.root) / degrees + 'deg)'
    const name = goal === 3 ? 'Sky clock' : site.name
    const distance = range(site, g.root)
    write(route, name + (g.reach ? '' : ' · ' + Math.ceil(distance) + ' cm'))
    const eye = g.eyes[Number(g.eyes[1].level > g.eyes[0].level)]
    const danger = g.watching && g.alert > 0
    const protectedTime = g.grace > 0
    alert.hidden = !danger && !protectedTime
    if (!alert.hidden) {
      const value = danger ? g.alert : g.grace / g.graceSpan
      const exposed = eye.fraction > 1 / 3
      changeIcon(alert, danger ? 'eye' : 'eyeOff')
      alert.classList.toggle('low', !danger || !exposed)
      write(byId('warningText'), danger ? (exposed ? eye.name + ' owl sees you' : 'Fading') : 'Safe')
      alert.querySelector('b').style.transform = 'scaleX(' + value + ')'
    }
    const winding = g.lock !== null
    const inReach = g.reach && !winding
    action.hidden = !winding && (!inReach || tour)
    if (!action.hidden) {
      write(action.firstElementChild, winding ? 'Winding ' + name : tip() + ' to wind')
      action.lastElementChild.hidden = !winding
      action.querySelector('b').style.transform = 'scaleX(' + g.wind / windTime + ')'
    }
    const ready = !g.cooldown
    const time = ready ? '' : Math.ceil(g.cooldown / 120) + ' s'
    const label = ready ? 'Bell' : time
    wind.classList.toggle('ready', inReach)
    quietButton.setAttribute('aria-pressed', String(quiet))
    bell.setAttribute('aria-disabled', String(!ready))
    write(bell.lastElementChild, label)
    keys.classList.toggle('quietOn', quiet)
    keys.classList.toggle('inReach', inReach)
    const detail = keys.querySelector('.bell')
    if (detail) write(detail.lastChild, label)
    const showPace = quiet && !tour && keys.hidden && touch.hidden
    status(pace, showPace ? 'Quiet' : null)
    const intro = !tour && g.travel < 5 && g.keys.length === 0 && !g.grace && !g.alert && g.clock < 860
    const prompt =
      notice && notice.to >= g.clock ? notice.s : intro ? 'Follow the arrow · Wind three moons' : null
    status(cue, action.hidden && !danger ? prompt : null)
    status(caption, plan.prefs.captions && subtitle && subtitle.to >= g.clock ? subtitle.s : null)
  }
  return { legend, reset, handle, render }
}
