import { icon } from './marks.js'
import { cargo } from './freight.js'
import { jobs } from './jobs.mjs'
import { stops } from './tour.mjs'
import { minima } from './dispatch.mjs'

const choices = {
  speed: { standard: 'Normal', quick: 'Quick', instant: 'Instant' },
  sound: { on: 'On', off: 'Off' },
  coach: { on: 'On', off: 'Off' },
  quiet: { off: 'Live', on: 'Still' },
  pan: { follow: 'Follow', fixed: 'Fixed' },
  zoom: { off: 'Auto', on: 'Close' },
  tier: { auto: 'Auto', light: 'Light', full: 'Full' },
  view: { auto: 'Auto', model: '3D', map: 'Map' },
}
const storageKey = 'orchard-options-v1'
export function preferences(reduced, practice = false) {
  const options = {
    speed: reduced ? 'instant' : 'standard',
    sound: 'on',
    coach: 'on',
    quiet: reduced ? 'on' : 'off',
    pan: reduced ? 'fixed' : 'follow',
    zoom: 'off',
    view: 'auto',
    tier: 'auto',
  }
  if (practice) return { ...options, coach: 'off' }
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey))
    for (const [key, set] of Object.entries(choices)) {
      if (typeof stored?.[key] === 'string' && Object.hasOwn(set, stored[key]))
        options[key] = stored[key]
    }
  } catch {}
  return options
}
export function keepOption(options, name, value, practice = false) {
  if (!Object.hasOwn(choices, name) || !Object.hasOwn(choices[name], value)) return false
  options[name] = value
  if (!practice)
    try {
      localStorage.setItem(storageKey, JSON.stringify(options))
    } catch {}
  return true
}
export const problems = {
  draft: [
    'Unsaved board · Review',
    'A save was interrupted. Choose which board to keep. Saving is paused.',
  ],
  practice: [
    'Practice · No saving',
    'This game began from scratch, with opening tips off. Moves and settings are temporary. Open the normal game to return to your own progress.',
  ],
  storage: [
    'Session only',
    'Browser storage is unavailable. Play and undo work in this tab. Your moves may be lost when it closes.',
  ],
  unreadable: [
    'Session only',
    'The saved game could not be read. It has been left untouched. This session will not overwrite it.',
  ],
  recovered: [
    'Backup in use',
    'The newest local save could not be read. This session began from its previous checkpoint. Saving is paused until you agree to replace the damaged copy with your current game.',
  ],
  conflict: [
    'Save changed',
    'Another tab changed the saved game. This tab has stopped saving. To open the saved version, reload the page. Any unsaved local moves here will be lost.',
  ],
  error: [
    'Not saved',
    'The last local save failed. Your game is still open here. Check available storage and try again.',
  ],
}
function action(id, label, mark = '', style = 'text') {
  return `<button data-act="${id}" class="${style}">${mark ? icon(mark) : ''}${label}</button>`
}
const headerNumber = (n) => String(n).padStart(2, '0')
function setting(options, key, title) {
  const list = Object.entries(choices[key])
    .map(
      ([k, v]) =>
        `<button data-opt="${key}" data-value="${k}" aria-pressed="${options[key] === k}">${v}</button>`,
    )
    .join('')
  return `<div class="setting"><b>${title}</b><div class="switch" role="group" aria-label="${title}">${list}</div></div>`
}
export function content(kind, { page, desk, options, issue, chapter, lastSaved }) {
  const { game } = desk
  const inYard = page === 'yard'
  const actionRow = (items) => `<div class="sheet-actions">${items.join('')}</div>`
  if (kind === 'settings') {
    const set = (key, title) => setting(options, key, title)
    const links = [action('help', 'Help', 'info'), action('jobs', 'Jobs', 'jobs')]
    if (inYard) links.push(action('restart', 'Restart', 'start'))
    if (page !== 'tour') links.push(action('tour', 'Take a ride', 'view'))
    if (page !== 'home') links.push(action('home', 'Title screen', 'home'))
    return [
      'Settings',
      `
   ${set('sound', 'Sound effects')}
   ${set('speed', 'Move speed')}
   ${set('quiet', 'Idle motion')}
   ${set('coach', 'Opening tips')}
   <p class="small">For less motion, choose Instant and Still. The first two jobs have optional tips.</p>
   <hr>
   ${set('view', 'Board view')}
   ${set('zoom', 'Board framing')}
   ${set('pan', 'Close camera')}
   ${set('tier', '3D detail')}
   <p class="small">Map works without 3D. Close keeps the three tracks large. At normal speed, Follow pans with the moving wagons. Light reduces geometry and leaves out the room.</p>
   <div class="sheet-actions">${links.join('')}</div>
   <hr>
   <p class="small">${issue ? problems[issue][1] : 'Progress stays in this browser. Each job keeps up to 128 moves for undo and redo.'}</p>
   ${issue ? action('save', 'Save details', 'warn') : ''}
   <nav class="linklist"><a href="../">Realism Lab</a><a href="https://github.com/dlcksghl159/realism-lab/tree/main/studies/line/">Design notes</a><a href="https://github.com/dlcksghl159/realism-lab/blob/main/ATTRIBUTION.md">Credits</a></nav>`,
    ]
  }
  if (kind === 'help')
    return [
      'How to play',
      `
  <div class="pairing" aria-hidden="true">${cargo('a')}<b>+</b>${cargo('m')}${icon('go')}<span class="couple">${cargo('a')}${cargo('m')}</span></div>
  <h3>Match the departure order</h3>
  <p>Read the ticket from left to right. Put exactly those wagons on the marked track. Other tracks can finish in any order.</p>
  <h3>Start at the left end</h3>
  <p>Pick a track to take its first wagon. Pick another track to put it on the left, in front of the wagons already there. Each track holds four.</p>
  <h3>Two can travel together</h3>
  <p>Choose <b>2 wagons</b> to move the first pair in the same order. Choose the same track again to cancel. Undo works even while the train moves.</p>
  <details><summary>Keyboard and controller</summary>
    <dl>
     <dt><kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd></dt><dd>Choose a track</dd>
     <dt><kbd>1</kbd> <kbd>2</kbd></dt><dd>Number to take</dd>
     <dt><kbd>Z</kbd> <kbd>Y</kbd></dt><dd>Undo and redo</dd>
     <dt><kbd>R</kbd> <kbd>H</kbd></dt><dd>Restart and hint</dd>
     <dt><kbd>Esc</kbd></dt><dd>Cancel, pause or close</dd>
     <dt><kbd>Tab</kbd> <kbd>Enter</kbd></dt><dd>Focus and activate</dd>
     <dt><kbd>F</kbd></dt><dd>Toggle full screen</dd>
    </dl>
    <p>On a standard gamepad, use the D-pad to focus controls, the bottom face button to activate and the right face button to go back. Use the left shoulder button to undo in the yard and the right shoulder button to cycle through all controls.</p>
  </details>
  <details><summary>Views and motion</summary>
    <p>3D and Map use the same rules. Switch even during a move. In Settings choose Instant to skip travel or Still to stop idle motion. Hints are optional. Press Hint again to see a move toward a shortest route.</p>
  </details>
  ${actionRow([action(page === 'home' ? 'play' : 'close', page === 'home' ? 'Play' : 'Got it', 'tick', 'action solid')])}`,
    ]
  if (kind === 'jobs') {
    const cards = jobs.map(({ title }, i) => {
      const best = game.record(i)
      const meta = best ? 'Best ' + best + ' · Min ' + minima[i] : 'Minimum ' + minima[i]
      return `<button data-job="${i}" aria-current="${game.index === i}"><span class="number ${best ? 'stamp-ok' : ''}">${headerNumber(i + 1)}</span><span><strong>${title}</strong><small>${meta}</small></span></button>`
    })
    return [
      'Choose a job',
      `<p>${game.completed} of ${jobs.length} delivered. Each job keeps its own progress.</p><div class="journey">${cards.join('')}</div>
    ${inYard ? actionRow([action('restart', 'Restart this job', 'start')]) : ''}`,
    ]
  }
  if (kind === 'chapters') {
    const cards = stops.map(
      ([, title, word], i) =>
        `<button data-stop="${i}" aria-current="${chapter === i}"><span class="number">${headerNumber(i + 1)}</span><span><strong>${title}</strong><small>${word}</small></span></button>`,
    )
    return [
      'Take a ride',
      `<p>Choose a view. Press the gold button to hold the frame and switch one treatment off and on.</p><div class="journey">${cards.join('')}</div>`,
    ]
  }
  if (kind === 'save' && issue === 'draft') {
    const job = headerNumber(desk.game.index + 1)
    const turns = desk.game.state.turns
    const prior = lastSaved ? 'the last save on job ' + headerNumber(lastSaved) : 'a fresh board'
    return [
      'Saving was interrupted',
      `<p>This tab kept a draft of job ${job} with ${turns} ${turns === 1 ? 'move' : 'moves'}. Save this board to continue, or discard the draft and return to ${prior}.</p><p>If you close this panel, saving stays paused. Choose “Review” to decide later.</p>` +
        actionRow([
          action('resume-draft', 'Save this board', '', 'action solid'),
          action('keep-save', 'Discard draft'),
        ]),
    ]
  }
  if (kind === 'save' && issue) {
    const [title, note] = problems[issue]
    const buttons = [action('close', 'Keep playing')]
    if (issue === 'practice')
      buttons.push('<a class="action solid ordinary" href="./">Normal game</a>')
    if (issue === 'recovered') buttons.push(action('replace', 'Replace damaged save', '', 'action'))
    if (issue === 'error') buttons.push(action('retry', 'Try again', '', 'action'))
    return [title, `<p>${note}</p>` + actionRow(buttons)]
  }
  return [
    '3D unavailable',
    `<p>The miniature could not start in this browser. All twelve jobs and your progress are available on the illustrated map.</p>` +
      actionRow([
        action('play-map', 'Play on the map', 'map', 'action solid'),
        action('retry3d', 'Retry 3D'),
      ]),
  ]
}
