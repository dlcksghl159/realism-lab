# Let a returning character remember the right thing

Begin with one choice the player can describe. A visitor received a flower, a patrol saw a broken lock or a villager took the last ferry. Write the later reply **and the line that replaces it when that event never happened**. Decide who knows about it, when it becomes true and what would invalidate it. Keep a clear version of the next objective on either route.

## Give each fact a lifetime

| Question | Example decision | Test that could prove it wrong |
| --- | --- | --- |
| Which actor? | Stable guest ID, independent of seat and display name | Exchange seats, change language, give two guests the same title |
| Which choice? | Committed ingredient ID, independent of portrait, preview and current stock | Preview every option, then choose the first |
| When is it true? | Today's page appears on completion. Keep the old edition until leaving | Finish, undo, quit and return to the collection |
| How long does it last? | Last completed story visit, per local player | Replay a day with a different choice, then start a practice round |
| What can this actor know? | Only their own earlier gift | Join a later chapter directly or skip the scene |
| How often may the response fire? | A line can replay. A reward needs its own grant record | Skip, rewind and re-enter during the response |

Do not couple progress, collectibles, dialogue and currency by accident. A milestone can remain earned while the current puzzle is reversible. If an unlocked line must persist after undo, label it as a memory of a previous route. If taking an item back should undo its consequence, keep the grant and the event in the same [history](history.md). Do not let a voice line's completion callback own payment.

## Build the smallest useful branch

1. Write one unconditional line for the immediate situation and one optional response to a past event. The optional response should change the player's understanding of the character or the next opportunity. Cut it if it merely repeats an inventory log.
2. Derive a **specific** fact from validated saved events. Match chapter, actor, action, world and version. Keep a missing value distinct from a real zero, a declined choice or an explicit refusal. Reject a partial chapter if the line assumes its ending.
3. Give eligible lines explicit precedence and a stable tie break. Avoid reading facts learned later in this same transaction. Select the line once per beat. Restore the same line after pause, loading, changing display speed or rewrapping the subtitle.
4. Separate the message ID and its parameters from translations and recorded clips. Budget speaker changes and interruption rules. Support [text layout](locale.md), [captions](hearing.md), skip, repeat, a readable log and a way to check the current goal.
5. Call back at a moment where the player can notice it. Rejoin a shared next action when the wider story does not need to split. For a consequential branch, also change a reachable option, location, relationship or resource downstream. Tell players what can be undone.

## Try a route matrix

In [Yuja House](https://dlcksghl159.github.io/realism-lab/tea/?day=3), serve **Yuja, Bloom, Yuja, Bloom, Mint**. Advance to the next day and give Yeon Yuja. Replay day three with **Yuja, Mint, Bloom, Bloom, Yuja**. Serve Yeon the same Yuja on day four. Yeon moves from the third seat to the first. The reply can mention a seed in one visit and a pressed flower in the other. A new player who starts on day four should hear neither. Use a clean save for the last check.

[The test](https://github.com/dlcksghl159/realism-lab/blob/main/tests/post.mjs) crosses all three winning routes from day three with the three from day four. It inspects five ordinary responses for each pair. The last guest ends the day and shows the letter instead. The six contextual lines cover three returning guests, two gifts each. Another test restores an interrupted service from committed cups. [See the saved state](https://github.com/dlcksghl159/realism-lab/blob/main/web/tea/post.mjs).

For a larger story, keep a short table of mutually exclusive facts, prerequisites, known time order, mandatory endings and impossible combinations. Cover every ending and every condition that can suppress a required instruction. Add pairwise cases and explicit three-way interactions where a companion, location and prior choice can conflict. Walk the route with players. Ask which earlier action they think mattered, then compare with the line that actually played. A passing state test cannot show that someone noticed the connection.
