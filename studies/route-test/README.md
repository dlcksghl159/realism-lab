# Can Enter finish a word without sending it?

Try this in an offline build. Choose a word from the keyboard's candidate list with Enter. Let go and read the draft. **Also count how many messages the game tried to send.** The word can be right while the count is wrong.

That second check came close to disappearing twice. Our sample of game reports skipped [a premature send](https://github.com/ppy/osu/issues/17231). Of 220 three-test lists, just one covered all five reported failures beyond a routine spelling check in the sample. It missed the early send too.

## Which manual would you open?

An input method editor (IME) can show a temporary reading, revise it and offer several possible words. That interval is called composition. We wanted three checks to add after typing a word and inspecting its final spelling. We [set a menu](plan.md), read four pages and [fixed the two lists](locked.md) before opening game reports.

| Reading route | Three checks | First 18 reports | Next 13 | Skipped 13, read later |
| --- | --- | ---: | ---: | ---: |
| [SDL 2](https://wiki.libsdl.org/SDL2/Tutorials-TextInput) and [Godot 4.4](https://docs.godotengine.org/en/4.4/classes/class_lineedit.html) | Open the field, watch a reading change, edit within it | 0 | 2 | 0 |
| [Microsoft in Japanese](https://support.microsoft.com/ja-jp/windows/hardware/input-devices/microsoft-japanese-ime) and [Apple in Chinese](https://support.apple.com/zh-hans/guide/chinese-input-method/cimkeys36647/mac) | Switch modes, visit candidates, accept with a key | 1 | 2 | 1 |

Each point means an operation matched a reported failure outside the routine check. **Switching modes earned every point for the keyboard guides in both planned samples.** The first depends on [one DDNet report](https://github.com/ddnet/ddnet/issues/1008) that leaves the field unspecified. The second sample tied. One report concerns [temporary text missing until confirmation](https://github.com/ppy/osu/issues/25851), a reason to keep the implementation guide open.

Enter was already a [suspect](scope.md). The [Japanese instructions](https://support.microsoft.com/ja-jp/windows/hardware/input-devices/microsoft-japanese-ime) put a gesture into the budget. Successive Space presses can convert a reading, open the list and move the selection. Enter selects the focused candidate. Confirmation by key earned its first separate point when we [checked the gaps in the sample](reading.md#what-the-sample-left-out). The brief report warrants an experiment. It supplies no event trace.

## A problem with the evidence a game receives

![Two histories finish the same word before an idle Enter down and up. In one, Enter chose the word. In the other, a new Enter should send the message.](enter.svg)

Active and idle describe composition. In the [UI Events draft example](https://www.w3.org/TR/2026/WD-uievents-20260221/#events-composition-key-events), the exit key goes down while active and comes up idle. Remembering the state at key down protects the draft in case 1. [WebKit changed event ordering](https://bugs.webkit.org/show_bug.cgi?id=311717). A [later macOS Web App report](https://bugs.webkit.org/show_bug.cgi?id=324380) describes case 2 in a particular configuration. In case 3 another action chose the word and a new Enter should send it.

We [scripted](probe-plan.md) ten variants of each case, varying gaps and repeats. The [model](chat.py) receives display and draft updates, key events, composition state and ticks. It sees nothing inside the system's candidate window. In all 30 runs the field ends at `North 山`.

| Rule for paired Enter events | Premature sends out of 20 | Deliberate sends deferred out of 10 |
| --- | ---: | ---: |
| Check composition on release | 20 | 0 |
| Remember it at key down | 10 | 0 |
| Also block through two ticks after an unpaired end | 4 | 6 |
| Require a distinct Send action after an unpaired end | 0 | 10 |
| Give the model a correct flag for keys handled by the IME | 0 | 0 |

**Ten pairs have identical records and opposite goals.** Any deterministic rule using just those records makes at least one wrong initial choice per pair. Even the timestamps match. Blocking Enter through eight ticks after an unpaired end prevents all early sends in this grid. The same rule sends prematurely at nine. The gaps are synthetic queue positions. [What the extra flag assumes](integration.md)

## Take it back to a build

1. Open a 2D chat strip or a name field attached to a 3D object. Switch input modes and back with the field open. Watch the temporary text and the first ordinary letter after conversion.
2. Compare choosing a candidate by Enter with choosing it another way and pressing a fresh Enter. Capture event order, field session, which keys the host handled and the local command count. Use dummy text. Disable real posts.
3. If key ownership is lost and a premature post matters, try a separate, clearly labelled Send action reachable by keyboard and pointer. Keep the draft visible. This cost **one extra activation per deferred send** in our script. Check for shortcuts and automatic form submission that could bypass it.

```sh
python -B -S studies/route-test/check.py
python -B -S studies/route-test/check.py --gap 9
```

Python 3.10 or later. The offline check replays saved judgments and synthetic events. No browser, player or game build was tested. [Study design and reversals](reading.md) · [Every report](reports.md) · [Adapter checks](integration.md) · [Study index](../)
