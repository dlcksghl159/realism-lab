import { Brush } from "./game.mjs";

const brush = new Brush();
// The brush and the drifting bloom both pass (50, 0) halfway through.
console.log(brush.sample(16, { x: 0, y: 0 }, [{ id: 7, x: 50, y: -30, r: 3 }]));
console.log(brush.sample(80, { x: 100, y: 0 }, [{ id: 7, x: 50, y: 30, r: 3 }]));
