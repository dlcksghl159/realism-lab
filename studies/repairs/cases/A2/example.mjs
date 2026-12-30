import { Skater } from "./game.mjs";

const d = Math.SQRT1_2;
const skater = new Skater([0, 1, 0], [d, 0, -d], [3, 0, -1]);
console.log("flat", skater.tick([0, 1, 0]));
console.log("wall", skater.tick([1, 0, 0]));
