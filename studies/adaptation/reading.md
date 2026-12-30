# What the handbooks changed

We [chose eight product families](plan.md) before looking for instructions on 30 December 2026. We wanted to know how a player moves the visible part of an enlarged screen. It matters even when the game has its own text size and camera controls.

The useful split came from the manuals. A view can stay fixed during play, follow a pointer near the middle, or wait for the pointer to reach an edge. **Only the last of our three models needs to remember where the pointer has been.** That suggested repeating a selection from the opposite side.

## Eight slots, six publishers

Each row is one family. An em dash means the written instructions we could inspect did not establish the operation. We did not test the devices. The details below qualify the short entries.

| Product | Move the view | Keep it or return control | Follow | Leave zoom |
| --- | --- | --- | --- | --- |
| N · [Nintendo Switch](https://en-americas-support.nintendo.com/app/answers/detail/a_id/44641/~/how-to-use-zoom) | — | — | — | Home twice |
| P · [PS5, French](https://www.playstation.com/fr-fr/support/hardware/ps5-accessibility-settings/) | Right stick | Confirm, fixed during play | Movement in some contexts | PS + square, then circle |
| X · [Xbox Series](https://support.xbox.com/help/account-profile/accessibility/use-magnifier) | — | — | — | — |
| S · [Steam Deck](https://help.steampowered.com/en/faqs/view/69E3-14AF-9764-4C28) | — | — | — | — |
| W · Windows 11 | [Keys](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-3-zooming-panning) | [Disable specific tracking](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-2-choosing-view) | Pointer, focus, caret, Narrator | [Windows + Esc](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-1-introducing-magnifier) |
| M · [macOS, German](https://support.apple.com/de-lu/guide/mac-help/mh35715/27/mac/27) | Detach from pointer | Hold across displays | Pointer and keyboard focus | [Accessibility shortcuts](https://support.apple.com/de-lu/guide/mac-help/mchl779716b8/27/mac/27) |
| A · [Android, Spanish](https://support.google.com/accessibility/android/answer/6006949?hl=es) | Two fingers | — | Mouse, focus, caret | Repeat shortcut |
| I · [iPhone, Brazilian Portuguese](https://support.apple.com/pt-br/guide/iphone/iph3e2e367e/27/ios/27) | Three fingers | — | Pointer, selections, insertion point | Three fingers, double tap |

- **The console exception matters.** The [PS5 instructions](https://www.playstation.com/fr-fr/support/hardware/ps5-accessibility-settings/) allow manual positioning with automatic adjustment off. They describe a fixed area during gameplay even with automatic adjustment on. They also list exclusions such as Remote Play and screen sharing. Only this row explicitly establishes that fixed behavior during play.
- **Level and location differ.** Our Japanese search led to update information. The [US Switch guide](https://en-americas-support.nintendo.com/app/answers/detail/a_id/44641/~/how-to-use-zoom) and [French equivalent](https://www.nintendo.com/fr-fr/Assistance/Depannage/Comment-utiliser-le-zoom-1549110.html) describe locking the amount of zoom. We left position open. Both warn that the saved screenshot shows the ordinary view. They count once.
- **Three publishers describe edge and center options.** [Windows](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-2-choosing-view) distinguishes following a mouse from following keyboard focus or a text cursor. Disabling mouse tracking can still leave other tracking active. [Apple on Mac](https://support.apple.com/de-lu/guide/mac-help/mh35715/27/mac/27) describes keeping the pointer near the center and a separate temporary hold across multiple displays. [Apple on iPhone](https://support.apple.com/pt-br/guide/iphone/iph3e2e367e/27/ios/27) specifies pointer settings when a pointing device is in use. [Google](https://support.google.com/accessibility/android/answer/6006949?hl=es) describes full-screen mouse modes and a separate temporary touch mode that ends on release. Some steps require Android 13 or later. The linked Apple editions are version 27.
- **Two misses.** The [Xbox overview](https://www.xbox.com/en-US/community/for-everyone/accessibility/) mentions magnification. A settings illustration hints at controller focus. The linked instructions required JavaScript in our text reader. Neither the [English](https://help.steampowered.com/en/faqs/view/69E3-14AF-9764-4C28) nor [French](https://help.steampowered.com/fr/faqs/view/69E3-14AF-9764-4C28) Steam Deck help page returned usable steps. We excluded update announcements and community shortcuts.

Counting explicit movement gives five families across four publishers. Counting exits gives six across five. For pointer tracking, four families reduce to three publishers. Only one guide documents our particular game-specific exception. Calling every tracking preference a lock or treating a screenshot of a setting as an instruction would weaken the comparison.

The choice of test survives losing any one of the three publishers describing centered and edge tracking. Our first idea, comparing a stationary crop with a centered one, could show whether the distant detail follows. Neither policy in the [model](crop.py) can change the final crop when we approach the middle from the other side. The extra operation in the manuals changed which input traces we saved.

## One action on two surfaces

In the [1.18.4 Wesnoth manual, section 2.4](https://github.com/wesnoth/wesnoth/blob/1.18.4/doc/manual/manual.en.html#L772-L781), clicking a unit reveals movement information on a hex board. The [right panel](https://github.com/wesnoth/wesnoth/blob/1.18.4/doc/manual/manual.en.html#L233-L243) includes a profile for the last selection. We used the [tagged manual](https://raw.githubusercontent.com/wesnoth/wesnoth/1.18.4/doc/manual/manual.en.html) because the [stable manual links](https://wiki.wesnoth.org/WesnothManual) declined the request.

In the [0 A.D. controls](https://gitea.wildfiregames.com/0ad/0ad/wiki/Manual_BasicGameplay), a left click selects an object under the pointer. An outline identifies the candidate. The [interface guide](https://gitea.wildfiregames.com/0ad/0ad/wiki/Manual_GUI_Overview) puts object details and actions at the bottom. We read these public pages at the destinations of the project's [older gameplay](https://play0ad.com/4-training-units/) and [interface](https://play0ad.com/2-user-interface-basics/) links. The [manual index](https://gitea.wildfiregames.com/0ad/0ad/wiki/0adManual) calls it a work in progress. The project also describes [its models and camera tools](https://play0ad.com/new-release-0-a-d-alpha-22-venustas/).

Both manuals connect selecting an object with inspecting its details elsewhere. We count one example per game across the linked versions. This filled both slots without a third title. Neither manual establishes a need to see both places at the same instant or the use of a magnifier in that game. That stricter task belongs to [our synthetic board and shelf](test.md).

## Would the existing checks catch it?

We searched the lab guides and [1,000 English exercises](../../skills/realism-lab/references/field-notes.jsonl) for magnification, crop, zoom, viewport, off-screen detail and moving panels or tooltips. We revisited the [access](../../skills/realism-lab/references/access.md), [selection](../../skills/realism-lab/references/selection.md), [framing](../../skills/realism-lab/references/camera.md) and [HUD](../../skills/realism-lab/references/hud.md) instructions. This was a targeted review by one assistant.

The closest exercise, [p985](https://dlcksghl159.github.io/realism-lab/library/?note=p985#results), already asks for a magnified view. A tooltip can stay open across a gap, accept focus and close correctly in a centered magnifier. The same build can lose one end of a field just after selection in an edge-following view. A tester who tried both directions on that device could already find it. The addition is to **hold the game image constant, vary the path into it and inspect the external crop before the next movement**. A normal screenshot test could pass every frame.

## Try this route with another aid

Open a user guide at the instructions for entering, moving and leaving the aid. Find a choice the guide lets the player make while the game state stays unchanged. Write down two histories that reach the same game frame. Name the extra observation needed to distinguish them and check the closest existing exercise. Keep the new test only if a build could pass that exercise and still fail the specific task.
