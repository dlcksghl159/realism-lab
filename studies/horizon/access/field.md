# Follow one label through a real build

[Experiment](README.md) · [Design](plan.md) · [Outside observations](signals.md)

The fixture assumes instantaneous interruption, one output channel, fixed token lengths and a value frozen for each visit. Start with those assumptions on a test screen where the author controls the objects. Break them individually. Run the same inspection on the shipped controls, languages and audio mix before drawing conclusions.

## Pair a grid with a cutaway

Use the same four addresses and readings in two presentations. In each, inspect B4, move elsewhere, change B4 in the test data and return. Inject one delayed reply from the first visit and one duplicate of the current reply. Then ask to hear the label again. Keep the person's settings and controls available from launch through recovery.

| Department | 2D panel | 3D instrument rack | Evidence |
| --- | --- | --- | --- |
| Art and layout | Scroll the first row away and reuse its view for a different item. Increase text size and change language. | Put two instruments at one address and project their labels. Rotate until the nearer instrument covers the other. | Capture the highlighted object and the full identifying fields at the smallest size. Can the last distinguishing glyph disappear? |
| Motion | Reorder the grid during a selection tween. Repeat with movement suppressed. | Pass one address under the reticle as the camera settles on another. Repeat with an instant camera cut. | Record the object that owns focus on each presented frame, including the instant the panel opens or closes. Identify the first mismatch with the project's intended selection. |
| Sound | Alternate built-in speech and the platform reader. Compare an expanded column word with the letter alone. | Repeat beside an environmental cue with the same spectra in both runs. Turn the listener during the phrase and try mono. | Capture the actual words, restarts, interruptions and cues lost in the mix. Preserve the player's own voice and speed settings. |
| Input | Request a repeat while a row is being recycled. Try a direct command and a single-switch route. | Dwell on a projected label during camera motion, look away and return. Try a separate confirmation device. | Record the intended target, input edges, commands issued and return path. Check whether the player can use repeat a second time and restore their place. |

A camera crossing an object need not change focus. Get the intended behavior from the project. Keep the set of information the player is entitled to inspect identical in both views. A useful label can reveal a hidden actor if it is attached to every projected object without checking that boundary.

## Trace the request

For a disposable focus description under application control, log the owner, visit, object, state revision, locale, request ID and reason. Keep these identifiers outside the translated text. Give the replay its own ID even when it asks for exactly the same sentence. In a test harness use a small state machine like this.

```text
on focus change
    invalidate outstanding descriptions for the old visit
    stop that visit's playback where the application owns it
    record the new visit and issue a fresh description

on intentional repeat of current information
    read the current object and value again
    issue a fresh request in this visit

on response for a disposable description
    return if its ticket differs from the latest issued ticket
    return if the response for this ticket was already accepted
    return if the object, state revision or locale has changed
    mark the ticket accepted and submit the description
```

Serialize these checks with the state changes. Give the next owner a fresh identifier across reopen, load and reconnect. When state or language changes, invalidate the old request **and arrange a replacement** if the description is still wanted. Coalesce a rapidly changing gauge or expose an inspect command. Dropping every out-of-date value while changes continue can leave the listener with silence. If playback fails, record the failure and provide a fresh retry.

That rule covers the current description. A receipt, a conversation log and an independently requested replay of history have different lifetimes. Preserve the historical object and reading when that is the intended question. Label the time or context clearly. An important message may need a recoverable log even after focus leaves. [Players have reported both useful overlap and costly interruption](signals.md#challenge-the-simplest-fix).

## Check where control ends

- **Application speech.** On Android, give app-owned text-to-speech requests distinct utterance IDs. [UtteranceProgressListener](https://developer.android.com/reference/android/speech/tts/UtteranceProgressListener) distinguishes audio generation, anticipated playback of a range, stopping, failure and completion. Range callbacks depend on engine support. Log missing timing as unknown. Do not infer that a word finished from its start callback.
- **Platform reader.** A web page can expose focus, accessible names, values and live regions. [WAI-ARIA on live region priorities](https://www.w3.org/TR/wai-aria-1.2/#aria-live) describes how assertive messages may clear previous output and how user settings affect handling. A DOM update is insufficient evidence of delivered words. Inspect the accessibility tree and listen on each supported reader. Keep an external reader's queue separate from app-owned speech in the report.
- **Spoken commands.** Test the visible command and accessible name together. A pronunciation expansion that replaces the printed address can break voice input. Preserve the visible text in the accessible name as described in [WCAG's Label in Name guidance](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html). Try an optional spoken expansion in an appropriate output path and verify what that path and the reader actually say together. Avoid duplicate speech.

## Replace the artificial losses

Use a known list of eligible objects before a run. Keep a recording of the presented frames and system audio from the test scene with consent. Match request logs to observed output on a shared clock. If the association is uncertain, mark it unknown. Reconstruct which fields actually finished before each interruption. Try both the shortest and longest supported names in context, including a role that becomes necessary on another screen.

With compensated players who use these controls, separate three questions. Which object was described? What was its value? Could they obtain the missing detail or hear it again without losing their place? Let participants use their own setup, allow breaks and avoid capturing unrelated notifications or private data. Track clarification requests and mismatches alongside preferences. A correct guess with indistinguishable words may reveal another cue the software model omitted.

If a pair stays confusable on the tested voice, try a localized alternative with a fluent speaker. If the longer name delays the value or masks another cue, try putting the distinguishing field earlier or offering a detailed replay. Recheck the original task at normal speed. No result in the [software tables](results.md) settles that choice.
