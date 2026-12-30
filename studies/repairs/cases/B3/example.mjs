import { createWake, advance, draw } from './game.mjs';

const wake = createWake({ x: 0, y: 2 }, 3, 200);
advance(wake, [{ x: 3, y: 2, ms: 60 }]);
console.log('cruising', draw(wake));

advance(wake, [{ x: 13, y: 2, ms: 100 }]);
console.log('boosting', draw(wake));
// At the end of the boost the wake spans x = 3, 6, 9 and 12.
// The fleck at x = 12 should already be 10 ms old.
