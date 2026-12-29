import { days, ticket } from './orders.mjs'

// Remember a completed visit by guest identity. Seating order changes tomorrow.
// A numbered table cannot write a story fact, even if its orders happen to match.
function whole(day, picks) {
  if (!Array.isArray(picks) || picks.length !== day.queue.length) return false
  const stock = day.stock.slice()
  for (const [i, k] of picks.entries()) {
    if (!day.queue[i].includes(k) || stock[k] === 0) return false
    stock[k]--
  }
  return true
}
export function letters(raw) {
  return days.map((day, i) => (Array.isArray(raw) && whole(day, raw[i]) ? raw[i].slice() : null))
}

// While on the ending, preview the new page. File it only on leaving the day.
// Undo before leaving restores the previous edition, including a blank one.
export function file(s, album) {
  const day = days.indexOf(s.deal)
  if (s.phase !== 'won' || day === -1 || !whole(s.deal, s.log)) return album
  return album.map((r, i) => (i === day ? s.log.slice() : r))
}

// Only call back to a day the player finished. A direct visit to day four
// must make sense even without the earlier scene.
const echoes = {
  deer: {
    0: 'A seed from yesterday’s slice is planted by my door. I hope it takes.',
    1: 'I pressed yesterday’s flower. See the lantern? That’s it on the paper.',
  },
  bird: {
    0: 'That slice you sent upriver made the whole cabin smell like an orchard.',
    2: 'Yesterday’s mint is riding in a little tin on the ferry. Still green!',
  },
  rabbit: {
    1: 'My sister wrote back. The petal from your cup made it all the way.',
    2: 'Your mint got me up the hill yesterday. I delivered every letter.',
  },
}
export function reply(s, album = []) {
  const who = ticket(s)
  const earlier = days[2]
  const row = album[2]
  if (s.deal === days[3] && s.phase === 'thanks' && whole(earlier, row)) {
    const seat = earlier.guests.indexOf(s.deal.guests[s.log.length - 1])
    const memory = echoes[who.animal]?.[row[seat]]
    if (memory) return memory
  }
  return who.reply[s.pick]
}
