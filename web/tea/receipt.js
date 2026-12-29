import {
  ticket,
  leaves,
  garnishes,
  details,
  current,
  remaining,
  days,
  shortage,
  blocked,
} from './orders.mjs'
import { reply } from './post.mjs'
export const $ = (id) => document.getElementById(id)
export const icon = (name, css = '') =>
  `<svg class="${css}" aria-hidden="true"><use href="#i-${name}"/></svg>`
export const art = (name) =>
  `<svg class="art" viewBox="0 0 132 140" aria-hidden="true"><use href="#${name}"/></svg>`
const symbol = ['citrus', 'flower', 'leaf']
const keycap = (s) => (s ? '<kbd aria-hidden="true">' + s + '</kbd>' : '')
export const options = (indices, hidden = false) =>
  '<span class="orderText"' +
  (hidden ? ' aria-hidden="true"' : '') +
  '>' +
  indices
    .map((i) => `<span class="${leaves[i]}">${icon(symbol[i])}${leaves[i]}</span>`)
    .join('<small>or</small>') +
  '</span>'
export function initialize() {
  $('row').innerHTML = leaves
    .map(
      (
        name,
        i,
      ) => `<button data-pick="${i}" class="dish" title="${details[i]} (${i + 1})" aria-pressed="false">
    <span class="name"><kbd aria-hidden="true">${i + 1}</kbd>${name}</span>
    <span class="ceramic"><img alt="" draggable="false" src="art/pick-${garnishes[i]}.webp"><span class="count"></span></span>
    <span class="sr"> left. ${details[i]}.</span></button>`,
    )
    .join('')
}
export function upcoming(s) {
  return s.deal.queue.map((_, i) => (i > current(s) ? ticket(s, i) : null)).filter(Boolean)
}
export function summary(s, pages) {
  const who = ticket(s)
  if (s.phase === 'pour') return 'Pouring ' + leaves[s.pick] + ' tea for ' + who.name + '.'
  if (s.phase === 'short') return 'Short on garnishes. ' + shortage(s) + ' Undo the last cup.'
  if (s.phase === 'won') return 'Everyone served. ' + s.deal.stamp + '. ' + s.deal.letter
  if (s.phase === 'thanks') return who.name + ' says ' + reply(s, pages)
  return (
    'Guest ' +
    (current(s) + 1) +
    ' of ' +
    s.deal.queue.length +
    '. ' +
    who.name +
    ' wants ' +
    who.request +
    '. Selected ' +
    leaves[s.pick] +
    '. ' +
    remaining(s)
      .map((n, i) => leaves[i] + ' ' + n)
      .join(', ') +
    '. ' +
    blocked(s)
  )
}
export function paint(s, prefs, pages) {
  const { deal, log, phase, pick } = s,
    n = current(s)
  const who = ticket(s),
    { name, animal, trade, wants } = who
  const stock = remaining(s)
  const live = phase === 'order',
    serving = phase === 'pour',
    ending = phase === 'won'
  const last = n === deal.queue.length - 1
  const day = days.indexOf(deal) + 1
  $('game').dataset.size = deal.queue.length - n >= 5 ? 'full' : 'normal'
  $('game').dataset.phase = phase
  $('day').innerHTML = icon('sun') + (day ? 'Day ' + String(day).padStart(2, '0') : deal.name)
  $('progress').textContent = ending ? 'All served' : 'Guest ' + (n + 1) + ' of ' + deal.queue.length
  const request = wants.map((k) => '<b>' + leaves[k] + '</b>').join(' or ')
  const line = live
    ? '“' + request + ', please.”'
    : serving
      ? 'One ' + leaves[pick] + ' tea…'
      : ending
        ? '“Thank you!”'
        : phase === 'short'
          ? 'One cup short.'
          : '“Thank you for the ' + leaves[pick].toLowerCase() + '.”'
  $('caller').innerHTML =
    art(animal) +
    `<div class="request"><h2>${name}</h2><span class="trade">${trade}</span><p>${line}</p></div>`
  const notes = ending && day > 0
  $('book').dataset.action = notes ? 'post' : 'book'
  $('book').innerHTML = icon('book') + (notes ? 'Keepsakes' : 'Order book')
  const queue = upcoming(s)
  $('groupName').textContent =
    live || serving
      ? queue.length
        ? queue.length > 3
          ? 'Up next · ' + queue.length + ' left'
          : 'Up next'
        : 'Last guest'
      : ending
        ? 'A parting gift'
        : phase === 'short'
          ? 'Short on stock'
          : 'A note from ' + name
  const mode = prefs.clues || 'full'
  if ((live || serving) && queue.length && mode !== 'full')
    $('groupName').textContent = mode === 'covered' ? 'Orders covered' : 'One ahead'
  const rows = mode === 'full' ? queue : mode === 'next' ? queue.slice(0, 1) : []
  $('queue').classList.toggle('many', rows.length >= 4 && !!(live || serving))
  $('queue').classList.toggle(
    'crowded',
    rows.length === 3 && rows.some((r) => r.wants.length > 1) && !!(live || serving),
  )
  const info = ending
    ? '<strong>' + deal.stamp + '</strong> ' + deal.letter
    : phase === 'short'
      ? shortage(s)
      : reply(s, pages)
  const wait = queue.length
    ? 'Open the book to see the remaining orders.'
    : 'One cup to go. You’ve saved enough for the last guest.'
  $('queue').innerHTML =
    !live && !serving
      ? '<li class="message">' + info + '</li>'
      : rows.length
        ? rows
            .map(
              (q) =>
                `<li><span class="sr">${q.name} wants ${q.request}.</span>${art(q.animal)}<b aria-hidden="true">${q.name}</b><span class="leader"></span>${options(q.wants, true)}</li>`,
            )
            .join('')
        : '<li class="message">' + wait + '</li>'
  const reason = blocked(s)
  $('instruction').textContent =
    reason ||
    (live
      ? last
        ? 'Pour the last cup.'
        : 'Save one garnish for each guest.'
      : serving
        ? 'Preparing ' + name + '’s tea…'
        : phase === 'short'
          ? 'Take back the last cup to try again.'
          : ending
            ? deal.queue.length + ' cups served.'
            : 'Next up · ' + queue[0].name)
  $('instruction').classList.toggle('warn', Boolean(reason) || phase === 'short')
  const primary = $('primary')
  primary.setAttribute('aria-disabled', String(Boolean(reason)))
  const label = live
    ? 'Pour ' + leaves[pick]
    : serving
      ? 'Skip pour'
      : phase === 'short'
        ? 'Undo pour'
        : ending
          ? day === days.length || deal.seed
            ? 'Practice'
            : 'Next day'
          : 'Next guest'
  primary.innerHTML =
    icon(live ? 'pot' : serving ? 'next' : phase === 'short' ? 'undo' : 'right') +
    '<span>' +
    label +
    '</span>' +
    keycap(prefs.pad ? 'A' : prefs.scan ? 'Space' : 'Enter')
  $('hint').disabled = !live
  $('back').disabled = log.length === 0
  $('back').querySelector('kbd').textContent = prefs.pad ? 'X' : 'U'
  $('hint').querySelector('kbd').textContent = prefs.pad ? 'Y' : 'H'
  for (const el of $('row').children) {
    const i = +el.dataset.pick
    el.setAttribute('aria-pressed', String(i === pick))
    el.classList.toggle('used', stock[i] === 0)
    el.querySelector('.count').textContent = stock[i]
    el.title = details[i] + (prefs.shortcuts ? ' (' + (i + 1) + ')' : '')
    if (prefs.shortcuts) el.setAttribute('aria-keyshortcuts', String(i + 1))
    else el.removeAttribute('aria-keyshortcuts')
    el.disabled = !live
  }
  for (const [id, label, key] of [
    ['back', 'Undo', 'U'],
    ['hint', 'Hint', 'H'],
    ['camera', 'Inspect the tea', 'V'],
    ['sound', 'Sound', 'M'],
  ]) {
    const el = $(id)
    el.title = label + (prefs.shortcuts ? ' (' + key + ')' : '')
    if (prefs.shortcuts) el.setAttribute('aria-keyshortcuts', key)
    else el.removeAttribute('aria-keyshortcuts')
  }
  $('dishes').querySelector('h2 span').textContent = prefs.scan
    ? prefs.pad
      ? 'Switch · A to choose'
      : 'Switch · Space to choose'
    : live
      ? 'Choose one garnish'
      : ending
        ? 'Service complete'
        : serving
          ? 'Pouring ' + leaves[pick]
          : 'Garnishes left'
  if (prefs.pad) for (const el of $('row').querySelectorAll('kbd')) el.hidden = true
  else for (const el of $('row').querySelectorAll('kbd')) el.hidden = false
}
