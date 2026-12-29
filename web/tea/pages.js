import {
  days,
  ticket,
  leaves,
  remaining,
  advice,
  forecast,
  choose,
  serve,
  shortage,
  current,
} from './orders.mjs'
import { icon, art, options, summary } from './receipt.js'

export const titles = {
  menu: 'Yuja House',
  post: 'Keepsakes',
  book: 'Order book',
  hint: 'A little help',
  help: 'How to play',
  days: 'Choose a day',
  test: 'Cover the orders',
  stop: 'Turn off switch play?',
  controls: 'Table settings',
  resume: 'Ready to return?',
  replace: 'Start a new round?',
}

const link = (a, text, detail = '') =>
  `<button class="link" data-action="${a}"><span>${text}${detail ? '<small>' + detail + '</small>' : ''}</span>${icon('right')}</button>`
const toggle = (a, text, on) =>
  `<button class="link setting" aria-pressed="${on}" data-action="${a}">${text}<span>${on ? 'On' : 'Off'}</span></button>`
const close = (text = 'Back to the table') =>
  `<button class="action" data-action="close">${text}</button>`
const cost = (stock) =>
  `<ul class="stores">${leaves.map((name, i) => `<li class="${name}">${name} <b>${stock[i]}</b></li>`).join('')}</ul>`

function book(s, opts, pages) {
  const rows = s.deal.queue
    .map((_, i) => {
      const q = ticket(s, i),
        served = i < s.log.length
      const label = served ? 'Served' : current(s) === i ? 'Now' : 'Guest ' + (i + 1)
      return `<li class="${served ? 'prior' : label === 'Now' ? 'now' : ''}">${art(q.animal)}
      <span><small>${label}</small><b>${q.name}</b></span><span class="leader"></span>
      ${options(served ? [s.log[i]] : q.wants)}${served ? icon('tick') : ''}</li>`
    })
    .join('')
  return `${opts.scan ? '<p>' + summary(s, pages) + '</p>' : ''}<p>One garnish per cup. If a guest asks for two options, either one works.</p>
    ${cost(remaining(s))}<ol class="entries">${rows}</ol>
    ${s.phase === 'order' ? link('hint', 'Check my options') : ''}${close()}`
}

function hint(s) {
  const guest = ticket(s),
    stock = remaining(s)
  return `<p>${advice(s)}</p><div class="options">${guest.wants
    .map((i) => {
      const selected = serve(choose(s, i))
      const ok = stock[i] > 0 && forecast(selected).possible
      const message =
        stock[i] === 0 ? 'Out of stock' : ok ? 'Enough left for everyone.' : shortage(selected)
      return `<button class="consider" data-action="choose-${i}" ${!stock[i] ? 'disabled' : ''}>
      <span><b>${leaves[i]}</b>${ok ? icon('tick') : ''}</span>
      <small>${message}</small>${stock[i] ? '<span class="pickIt">Select ' + leaves[i] + '</span>' : ''}</button>`
    })
    .join(
      '',
    )}</div><p class="footnote">Check the remaining orders again after every cup. Choosing here won’t spend anything.</p>${close()}`
}

function calendar(s, stamps, recent) {
  const entries = days
    .map(
      (d, i) => `<button class="link" data-action="day-${i + 1}">
    <span><small>Day 0${i + 1} · ${d.queue.length} guests${stamps.has(i + 1) ? ' · served' : ''}</small>${d.name}</span>
    ${stamps.has(i + 1) ? icon('tick') : icon('right')}</button>`,
    )
    .join('')
  const seed = s.deal.seed || 76
  return `<p>Each day begins with a full tray. Replay a visit or share a numbered table with a friend.</p>
    ${entries}
    ${link('practice', 'Practice an opening', 'Serve ' + (1 + (recent.length % 16)) + ' of 16 · A different pattern each turn')}
    <form id="shuffle">
    <label for="tableNo">Table number from 1 to 999999</label>
    <div><input type="number" id="tableNo" min="1" max="999999" value="${seed}" inputmode="numeric" required>
    <button type="submit" class="action">Play table</button></div></form>
    ${link('random', 'Deal a random table')}${s.deal.seed ? ' <a class="share" href="?table=' + s.deal.seed + '">Link to table ' + s.deal.seed + '</a>' : ''}`
}
function letters(pages) {
  const cards = days
    .map((d, i) => {
      const known = !!pages[i]
      const gift = `<svg class="trinket" aria-hidden="true" viewBox="0 0 88 88"><use href="#gift${i + 1}"/></svg>`
      const title = known ? d.stamp : d.name
      return `<li class="keepsake ${known ? 'found' : ''}">${known ? gift : '<span class="emptySlot">' + icon('sun') + '</span>'}
       <div><small>Day 0${i + 1}</small><h3>${title}</h3>
       ${known ? '<p>' + d.letter + '</p>' : '<p>Finish this day to open.</p>'}</div></li>`
    })
    .join('')
  return `<ol class="collection">${cards}</ol><p class="footnote">Each page remembers the last time you finished that day. A familiar face may remember your choice.</p>${link('days', 'Choose a day')}${link('book', 'Order book')}${close()}`
}

function experiment(s, opts) {
  const mode = opts.clues
  const modes = [
    ['full', 'All orders', 'Read the remaining requests.'],
    ['next', 'One ahead', 'See only the next guest.'],
    ['covered', 'Current guest', 'Make a choice with the rest covered.'],
  ]
  return `<p>Keep this table and change how much you can see. Switch back at any time. The order book always has the full list.</p>
    <div class="options">${modes
      .map(
        ([
          id,
          label,
          text,
        ]) => `<button class="consider" aria-pressed="${mode === id}" data-action="clues-${id}">
    <span>${label} ${mode === id ? icon('tick') : ''}</span><small>${text}</small></button>`,
      )
      .join('')}</div>
    <p><b>Try the same opening twice.</b> Days 1 and 2 have identical stock and the same first three requests. Does your first choice still work when the last request changes?</p>
    ${link('days', 'Choose a day')}<a href="https://github.com/dlcksghl159/realism-lab/tree/main/studies/tea">Read the experiment</a>`
}

function settings(opts, status) {
  return `<div>${toggle('sound', 'Sound effects', opts.sound)}
    ${toggle('fixed', 'Still camera', opts.fixed)}
    ${toggle('fast', 'Skip pouring motion', opts.fast)}
    ${toggle('contrast', 'High contrast', !!opts.contrast)}
    ${toggle('read', 'Large print', opts.read)}
    ${toggle('shortcuts', 'Letter and number keys', opts.shortcuts)}
    ${toggle('scan', 'Single switch', opts.scan)}
    ${opts.scan ? '<button class="link setting" data-action="rate">Time per item<span>' + opts.rate + ' s</span></button>' : ''}
    ${toggle('still', 'Use still pictures', status === 'still')}</div>
    <p class="footnote">Large print expands the receipt into a scrolling page. Short windows and enlarged text spacing can also open this layout automatically.</p>
    <p class="footnote">With Single switch on, wait for the double outline. Press Space, Enter or gamepad A once to choose. Release before choosing again. The scan loops and waits while you hold. In a long menu, choose Read at my pace to scroll one section per press. Tab pauses it for manual navigation. Click, tap or use Escape to resume.</p>
    <p class="footnote">This page’s link keeps switch play and its speed. You can also open <a href="?scan">the switch edition</a> directly.</p>
    <p class="footnote">The still view uses less graphics power. The same orders and stock rules apply. Changing the view keeps your place.</p>
    <p class="footnote">This browser remembers your day and display choices when local storage is available. Sound starts off each visit.</p>
    ${close()}`
}

function guide() {
  const keys = [
    ['Select', '1, 2, 3 or ← →', '← →'],
    ['Pour or continue', 'Enter', 'A'],
    ['Undo', 'U', 'X'],
    ['Hint', 'H', 'Y'],
    ['Order book', 'B', 'LB'],
    ['Inspect', 'V', 'View'],
    ['Sound', 'M', 'RB'],
    ['Menu or back', 'Esc', 'Start or B'],
  ]
  return `<p>Serve one cup to every guest. Read the choices on the ticket and keep enough for the people who come later.</p>
    <ol class="how"><li>Select a dish to see it in the cup. The little number on the rim shows how many portions remain.</li>
    <li>Choose <b>Pour</b> to spend one portion. Read the guest’s note, then move on.</li>
    <li>If the stock comes up short, <b>Undo</b> the pour. Open the book to check every order, or try a hint.</li></ol>
    <p>Yuja is citrus, Bloom is chrysanthemum and Mint is peppermint. There’s no timer.</p>
    <p>In practice, each set of 16 numbered tables uses a different opening pattern each time. Direct links and random tables are separate. You can switch between them in Choose a day.</p>
    <table><thead><tr><th>Action</th><th>Keyboard</th><th>Gamepad</th></tr></thead>
    <tbody>${keys.map((row) => '<tr>' + row.map((key) => '<td>' + key + '</td>').join('') + '</tr>').join('')}</tbody></table>
    <p class="footnote">Single switch play is in Table settings. With letter and number keys off, use Tab and Enter for the same actions.</p>
    <p class="footnote">Use Tab to focus a control and Enter to activate it. In a menu use the D-pad and A, with B to return. Your gamepad needs a standard browser mapping.</p>${close('Got it')}`
}

export function pageBody(panel, { s, opts, stamps, status, recent, pages, upcoming }) {
  switch (panel) {
    case 'post':
      return letters(pages)
    case 'book':
      return book(s, opts, pages)
    case 'hint':
      return hint(s)
    case 'help':
      return guide()
    case 'test':
      return experiment(s, opts)
    case 'days':
      return calendar(s, stamps, recent)
    case 'controls':
      return settings(opts, status)
    case 'stop':
      return `<p>To play again with one button, turn Single switch on in Table settings or open the switch edition.</p>${link('back-scan', 'Keep scanning')}<button class="action" data-action="stop-scan">Turn off</button>`
    case 'replace':
      return `<p>Start <b>${upcoming}</b> and replace your progress on ${s.deal.name}? Finished days stay in your collection.</p><button class="action" data-action="confirm">Start the round</button>${link('close', 'Keep this table')}`
    case 'resume':
      return `<p>The pour is paused. Continue from this moment or serve the cup right away.</p>${close('Resume pour')}${link('finish', 'Finish pouring')}`
    default:
      return `<p class="signature">${s.deal.name} · ${s.log.length} of ${s.deal.queue.length} cups served</p>
      ${close('Resume')}
      ${link('help', 'How to play')}
      ${link('days', 'Choose a day', 'Story and numbered tables')}
      ${link('post', 'Keepsakes', pages.filter(Boolean).length + ' of 4 letters')}
      ${link('reset', 'Restart this round')}
      ${link('controls', 'Table settings')}
      ${link('test', 'Compare the clues', 'An experiment in planning ahead')}
      ${status === 'live' ? link('camera', 'Explore the scene', 'Move the camera, replay a pour or compare materials') : ''}
      <div class="sitemap"><a href="../">Realism Lab</a><a href="https://github.com/dlcksghl159/realism-lab/tree/main/studies/tea">Source &amp; research</a></div>`
  }
}
