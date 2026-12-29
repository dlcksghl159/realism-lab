/** One order is the entire departure siding, read from the engine to the stop. */
import { read } from './yard.mjs'
function job(id, title, start, track, order, idea) {
  return { id, title, start: read(start), track, order, idea }
}
export const jobs = [
  job('dawn', 'First light', 'm/a/l', 0, 'am', 'New arrivals go on the left.'),
  job('twin', 'Two together', 'pl/a/m', 2, 'plm', 'Take a pair to keep its order.'),
  job('fold', 'Return ticket', 'm/ap/h', 1, 'amp', 'A wagon can visit another siding and come back.'),
  job('dock', 'The ferry', 'l/cf/ab', 2, 'abl', 'A pair can wait together while you reach the stop.'),
  job('mill', 'Mill pond', 'pam/l/h', 1, 'pmhl', 'Leave a space for the next arrival.'),
  job('bloom', 'In bloom', 'm/a/pchf', 0, 'fpma', 'A full siding can still send wagons out.'),
  job('lunch', 'At noon', 'mf/pl/a', 1, 'mf', 'A short order can leave spaces empty.'),
  job('hill', 'Hill farm', 'fc/m/labh', 2, 'chfl', 'It can help to lend out the departure track.'),
  job('market', 'Market day', 'lmf/pah/cb', 1, 'lmba', 'The wagon at the stop may need to move first.'),
  job(
    'spur',
    'The long way',
    '/falh/cpbm',
    0,
    'apmf',
    'Try using the empty track before filling the order.',
  ),
  job('harvest', 'Harvest', 'mfhl/a/bpc', 1, 'lpfc', 'Make room for two wagons to travel together.'),
  job('evening', 'Last light', 'b/pmal/chf', 0, 'amfl', 'Try planning backwards from the final pair.'),
]
