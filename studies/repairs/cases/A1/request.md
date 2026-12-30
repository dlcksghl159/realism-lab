# Reed Relay · short hops

The courier sometimes lands and sits there when I tap jump just before reaching a reed. A very quick tap on a reed can disappear too. Holding jump from the ground already gives the right arc. Please fix the response in `game.mjs` and keep the public interface.

The keyboard and pad share one jump button. It is down while either is down. Every transition counts in delivery order, even between two physics ticks. Only an up-to-down transition requests a jump. Keep the latest request for four ticks including the one that received it. Spend it once at the first opportunity on the floor, including the instant of landing. Releasing early still earns a short hop. Holding through a later landing must not repeat a spent jump.

Apply the changes before movement. Each release of the shared button caps any current rise at 4 px/tick, even if pressed again in that batch. Keep the existing flight and landing physics. After movement and contact, launch at 9 px/tick if still held, otherwise 4. A buffered landing should show the lift pose immediately with the land and spring cues in that order. Keep all tick snapshots and particle timing consistent with those rules. How you store the input is up to you.
