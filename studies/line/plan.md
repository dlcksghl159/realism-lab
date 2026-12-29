# The Orchard Line

Build one quiet railway puzzle with the same rules, decisions and recovery on a model railway and on a flat diagram. Use it to test the skill on a different kind of game. A player should be able to leave for dinner in the middle of a move, come back and try the idea they almost discarded.

## The model

A small locomotive works three sidings from the left. Each siding holds four wagons. Pick one or two from the open, left end of any occupied siding. Move them together to the open end of another siding with room. Their order stays the same. Every accepted move has a legal inverse. Match the whole departure siding to the order card, left to right. Jobs use distinct wagons. Nonrequested wagons still take up space. A player can try as many moves as they need.

Build an introduction, a chance to try again, a transfer to another siding without a prompt and several harder routes. Check whether a lesson is optional even if its *intended* solution uses a new idea. A player may never need that idea. Test a second presentation with the same underlying move trace.

### Sources for the decisions

- A [Game Makers report from Japan](https://gamemakers.jp/article/2026_02_06_130389/) describes preparing the conditions for discovery in the approach. Try setting up a pair that already has the desired order before asking for a pair transfer.
- [Treenod in Korea](https://www.treenod.com/blog/1349.html) discusses shared rules for constructing stages. Use a solver to find candidates, then review what each actually teaches. [Inven’s report on varying difficulty](https://www.inven.co.kr/webzine/news/?news=162164&site=mobilegame) motivates including a breathing space.
- A [design article with playable examples](https://www.gamedeveloper.com/design/how-to-make-a-good-puzzle---an-explorable-explanation) raises the difference between structural measures and observed difficulty. A [ThinkyCon session overview](https://thinkygames.com/events/thinkycon/2025/talks/playful-puzzle-mechanics/) describes a comparison of teaching approaches. Do not infer what people learned from a shortest path.
- [Undo in a tweened puzzle](https://blog.ourcade.co/posts/2020/command-pattern-undo-player-actions/) and [a developer's account of recorded button reads](https://devforum.play.date/t/andy-presents-cribbage-devlog/21098) suggest testing interruptions at every phase. Keep the turn independent of animation and input polling.

## Set the checks ahead of the build

**Puzzle design.** Treat one transfer as one turn. Find minimum turns by breadth-first search. Compare with a separately implemented search. Inspect all shortest first moves, the effect of disallowing two-wagon transfers and the number of moves available from the opening. For small puzzles, enumerate every reachable state with distinct wagons. Verify that ignoring the identity of nonrequested wagons preserves legal actions, completion, minimum turns and the available shortest first moves. Preserve a counterexample if an intended lesson can be skipped. Compare guidance that protects a correct suffix of the order with guidance based on the whole position. A shorter solution need not be easier to see.

**Selection and presentation.** Use one decision trace in a plan view and a perspective model. Compare small model parts, a layout with deliberate space for controls and the old expansion policy from the [selection study](../choice/README.md). Preserve intended blank actions. Measure projected sizes and incorrect choices for known synthetic requests. Inspect the full scene, a close crop and intermediate frames. Check track continuity, wheel attachment, coupling gaps and obstacle clearance with actual moving geometry. Make speed and visual motion adjustable. Keep commands available without dragging, colour discrimination, sound or a precision camera.

**Recovery.** A preview owns no move. Interrupt at selection, accepted action, motion, victory, undo and redo. Try undo in the first, middle and last part of a transfer. The next command must see exactly one committed state. Reject stale callbacks and repeated input. After undo, a rejected action keeps redo. A valid new branch discards only the abandoned future. Restart must have a way back. Test a late save, access denied, quota refusal, malformed data, incompatible rules, an externally changed slot and restoration of an undone branch. No server, remote player data or account.

**People.** Set up a local, optional handoff for an uncoached player. Observe how they predict the order of a pair, recover from a full siding and apply the rule once the goal changes. Compare first-time participants separately from returning players. If no participants are available, publish an unfilled protocol, not invented results.
