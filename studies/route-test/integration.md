# Keep the draft and the command separate

A small test for an engine adapter. Use a local receiver that records the attempted command. Feed it invented text. Keep networking disabled. In a 2D overlay, watch the field and the shortcut it shares with the game. In a 3D panel, repeat after moving the camera or changing display scale. Compare the candidate window to the projected insertion point. The latter is an extra check suggested by [a placement report](https://github.com/ppy/osu/issues/30919). The Python test covers events only.

## What reaches the model

[Chat](chat.py) represents one draft, one physical Enter key and one separate Send control. Give each session a fresh instance. Preserve order within a tick, including the order of key down and field updates. Deliver a complete current value in each text event.

| Record | Responsibility |
| --- | --- |
| `preview` | Show the latest temporary value. Leave the stable draft alone. An empty preview can still be active. |
| `settle` | Read the stable draft from the field once conversion has finished or been cancelled. Replace the display. Keep any command separate. |
| `plain` | Apply a new stable field value outside composition, including a letter typed immediately after conversion. |
| `down`, `repeat`, `up` | Remember the decision on down. Ignore repeat for the game command. Only a matching release can trigger the modeled keyboard submission. |
| `activate` | A distinct activation of Send after editing settles. The same Enter reaching a default button would violate this assumption. |
| `leave` | Close this session and disregard further callbacks. Moving between the connected field and Send control stays inside the session. |

These are normalized records. A host may have insertion deltas, selection ranges, a native preedit display or a complete widget value. Establish who owns edits. A native widget can already draw and update the temporary reading. Adding that reading a second time in game code can duplicate it.

In the [UI Events draft](https://www.w3.org/TR/2026/WD-uievents-20260221/#event-type-compositionend) the end event follows the control update and also covers cancellation. The [GTK commit signal](https://docs.gtk.org/gtk4/signal.IMContext.commit.html) can follow the end of preediting. Converting every backend's first end notification directly into the model's settled value would be unsafe. Check what actually arrived. The [SDL 2 text event](https://wiki.libsdl.org/SDL2/SDL_TextInputEvent) can even split a long result across events.

## What the model gives up

A press seen during composition belongs to editing here. An end without such a held Enter leaves an unresolved question. Was Enter responsible? The default `review` path keeps the draft and requires a distinct activation when ownership remains unknown. It has no timeout. A plain letter updates the draft and leaves the requirement in place. A later paired conversion can resolve it. Show a visible, focusable Send control and expose `Chat.hint` with the draft. A distinct button label alone cannot prevent a default form submission.

The richer model supplies a handled flag on key down. There is precedent for this kind of information. [GTK's key filter](https://docs.gtk.org/gtk4/method.IMContext.filter_keypress.html) tells the caller to stop processing a handled key event. That contract applies to an event. It does **not** certify intent. Our extra assumption is that in these tasks an idle, unhandled, paired Enter means Send. With no reliable evidence the value is unknown. Inverting a single flag in our test sends the draft prematurely or blocks a fresh press. The [WebKit report](https://bugs.webkit.org/show_bug.cgi?id=324380) mentions additional platform-specific details that the restricted model discards. Verify what the shipping wrapper exposes.

The [grid](probe-plan.md) has 30 traces and only 20 distinct observations. For each identical group any deterministic choice incurs at least the smaller of its keep and send counts. The sum is ten. A two-tick guard blocks gaps 0, 1 and 2 at both release delays. That defers six intended sends. The other four pairs each let one unintended send through. The extra activation column in the checker counts scripted actions supplied after each missed deliberate send. It says nothing about whether anyone would find the control.

## Break the assumptions

- Route the same Enter through the default action too. On the web, [implicit form submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission) can fire a click on the default button. In a follow-up control we deliberately label a click at key down as an independent activation. The review path now sends prematurely. Check every route to the command, including the form itself.
- After a paired conversion release Enter and press it again in the same tick. The second press sends the settled word. Interrupt the session first and stale callbacks send nothing.
- Suppress the down or the up. [SDL 3](https://wiki.libsdl.org/SDL3/SDL_StartTextInput) warns that some key presses may never arrive. The model blocks automatic sends on unpaired events. A lost release can leave the key latched. Our recovery test uses the separate action. A real adapter also needs a way to cancel stale holds.
- Cancel the conversion. The original draft must survive in this fixture. Change input modes during a second run and establish the host's actual commit or cancel behavior before checking the next letter.
- Keep text edits when blocking commands. After the scoring pass we followed the [framework change linked to the Enter report](https://github.com/ppy/osu-framework/pull/5141). Its discussion includes ordinary input arriving in the same poll as a conversion result. In our separate control, `North 山` settles just before `North 山x` arrives in the same tick. A filter keeping only the first stable value sends a draft missing `x`. Passing both in order preserves it.

No trace here reconstructs that game. The model assumes one key, reliable session routing, identifiable repeats and an independent activation path. An input method can also run without keyboard presses. Keep alternate paths available and verify the actual event contract on each target.
