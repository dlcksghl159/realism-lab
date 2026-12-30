import { Hopper } from "./game.mjs";

// At -2 px/tick the courier is three ticks from the reed.
const courier = new Hopper(8, -2);
const changes = [
  [["key", true]],
  [["key", false]],
  [],
  [],
  [],
];
for (const batch of changes) console.log(courier.tick(batch));
