# Before running the message probe

This second plan follows the [rank check](stress.md). The skipped [game report](https://github.com/ppy/osu/issues/17231) is enough reason to try Enter while converting. We know its title. We have no trace from that game. The exercise below is new.

A composition is the interval in which the input method can still revise a reading. In the [UI Events working draft, §3.6.5](https://www.w3.org/TR/2026/WD-uievents-20260221/#events-composition-key-events), the exit key goes down during that interval and comes up outside it. [WebKit 311717](https://bugs.webkit.org/show_bug.cgi?id=311717) records a change to event ordering. A later [macOS Web App report](https://bugs.webkit.org/show_bug.cgi?id=324380) describes a configuration where the interval ends before the confirming Enter reaches script. Treat these orders as cases worth probing on target builds. The [SDL 3 text input contract](https://wiki.libsdl.org/SDL3/SDL_StartTextInput) separately warns that some key presses can be withheld. These sources are outside the four-page comparison.

## Restricted game interface

Use a local chat draft. The field supplies its provisional display and, once settled, its complete stable value. The game also sees Enter down, repeat and up, an active-composition flag and an integer tick on each delivered event. Hide the originating action in the input method, platform-specific codes, pointer events in the system's candidate window and any consumed-key flag. This restriction is the hypothesis to challenge. One alternative adds a reliable owner on down. Other applications may retain different evidence.

Keep two temporary displays and one stable value the same across trials. At tick 3 finish converting a word. Cross five gaps of 0, 1, 2, 4 and 8 ticks with two release delays of 1 and 4 ticks. These are queue coordinates. No time scale or population weights. Release at tick 3 plus gap plus delay. For delay 4 insert a repeat one tick after tick 3 plus gap. Preserve listed order within a tick.

| Case | Enter down | Intended result on release |
| --- | --- | --- |
| Key first | Tick 2, composing | Keep draft |
| End first | Tick 3 plus gap, idle, this key accepted the candidate | Keep draft |
| Fresh key | Tick 3 plus gap, idle, another action accepted the candidate | Send once |

Compare paired presses checked on release, latched at down, and latched with a delay guard on unresolved ends. Sweep inclusive gap limits 0 through 8. Also try requiring a distinct Send activation after an unresolved end, and then adding a reliable owner tag. Count premature sends and deferred intended sends separately. Check every displayed revision, the settled draft and every payload. Supply a distinct Send action after each intentional deferral and count the extra steps separately. Only a local recorder can receive a payload.

Group identical observations before deciding whether a rule can get every trial right. An error-free choice from the restricted records would defeat our concern. If the advice depends on a tag, break that tag. Also try a gap of nine ticks, an unpaired release, a lost release, a fresh Enter after a paired conversion, cancellation, an interrupted session and a final word followed by another letter. These are checks on the mechanism outside the scored grid.
