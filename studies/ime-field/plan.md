# Browser transfer plan

Set before sending the first composition commands. This follows the [earlier model](../route-test/README.md). The question here is what arrives at a browser field, especially when the browser itself can activate a control.

Use a fresh offline Playwright Chromium page for each script. Set a public prefix, then request two candidate strings with the experimental DevTools command `Input.imeSetComposition`. Try `Input.insertText` as a way to finish the edit. Check for actual composition events and native value agreement rather than treating command success as evidence of either. Keep order and flags. Exclude timing, key identities apart from Enter, entered strings and system data from the traces.

1. Request Enter down before the final insertion, then up. Compare an idle release check with remembering the first down, and with deferring Enter after a composition end with no matching edit key. Test a second down while held.
2. Request the final insertion before Enter down and up. The script supplies **one** sequence. Evaluate it under both intentions from the earlier model, keeping the word and sending deliberately. No launch can tell us which one a person meant.
3. Check plain Enter, insertion without composition, empty draft, cancellation, a lost release across focus change and a distinct button activation. Keep the draft after every attempt so repeated commands are visible.
4. Repeat both key orders with Korean and Chinese example strings in addition to Japanese. These are strings fed to one engine. Nobody is operating three input methods.
5. In an isolated form with a submit button, count default clicks and canceled submit events before keyup. Compare plain Enter and the two Japanese orders. Challenge the shortcut of adding only a release guard. Compare canceling an idle Enter down, checking the final draft as well. Do not cancel a down that appears to belong to editing.

A useful transfer needs observable editing, a known final draft and separately countable commands. Record disagreements even if they invalidate the planned interpretation. A form event that precedes release is direct evidence against relying on a release guard alone in that setup. If the experimental path is unavailable, narrow the browser claim to supported controls. No synthetic sequence establishes any real keyboard's event order, reliability or user preference.
