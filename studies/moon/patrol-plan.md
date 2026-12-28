# Four ways across a watchmaker's bench

**Question.** Should the controls tell a player that moving slowly is safer? Turning off footstep reports and slowing down a walk change two different parts of this game. A quiet walk could give a watcher time to see you.

## Design

Run [four fixed waypoint policies](crossings.mjs) on the [desk](../../web/moon/bench.json). They choose different orders and sides of the same obstacles. Move the normal player, press once when less than 1 cm from a needed centre, and wait out the winding animation. Keep movement, hearing and contact at the game's 120 Hz. Allow a full route in Explore. The first catch would stop Night watch. Stop the measurement there.

We developed the routes at the default patrol phase and already saw quiet losses there. Exclude that phase. Offset both initial headings by the same elapsed patrol time at 144 midpoints of equal intervals across 360 seconds. At 37 and −42 degrees/s this samples one joint period. Apply this offset to the guards only. The game starts with empty memories and meters. These phases are deliberate coverage of a pattern, with no implied distribution of player choices.

At each phase compare three runs.

- **Run.** Play at 12 cm/s with real noise.
- **Silent run.** Keep the entire movement and wind recording from Run. Drop only the noise reports going to the watchers. This is an experimental intervention.
- **Creep.** Play at 6 cm/s with quiet movement, as shipped. Drive the same waypoints. The exact arcs, turns and arrival times can change. Compare to Silent run for the whole slower movement policy.

Each watcher integrates the visible fraction of nine shell marks, steers on current observations or a limited memory, and scans again after expiry. Any full meter counts as a catch. Use the 162 full-sight ticks of Night watch for all three. Preserve the first tick, source, route leg, heard reports to that point and peak level. A run finishes clean if the beetle opens the sky clock without a catch, even with a near miss.

## Checks and decision

For each pair, count phases where both finish, both fail, or only one finishes, by route and total. Retain a first example of each disagreement. Compare first catch times within a run, never as the common clock across walking speeds. Replay both real treatments on the integrated game at the first and last phases and check the first terminal outcome and tick. Also compare the silent run to the integrated game with a muted ear. No phase reweighting, removal of bad routes or guard tuning after seeing the table.

If there are losses in both directions for the actual controls, teach a choice with a specific example in each direction. If silence alone can lose, inspect where the beam would have turned. Do not conclude that people will wait, get caught or prefer either control at these rates. The test covers fixed routes and angles on one flat floor with two stationary observers.
