# Does the driver create the submit?

Added after the first [planned](plan.md) capture. In that run a scripted Enter during composition appeared to submit a preview in a form. The automation chose both the candidate and the Enter. That choice might have caused the very behavior under test.

[Playwright's Chromium driver in 1.58.2](https://github.com/microsoft/playwright/blob/v1.58.2/packages/playwright-core/src/server/chromium/crInput.ts#L51-L80) selects an event type based on whether the key description includes text. The [protocol](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Input.pdl) exposes the type and text separately.

Before trying direct dispatch, reserve three controls for each single-press form script. Keep the same field, insertions, key name, code, virtual key, keyup and submit canceler. Send a raw key down without text, a key down without text and a key down with one carriage return. Do not cancel the down. Compare composing flags, edit order, default clicks, submit phase and final value.

If the key pair and edit agree while submit counts change, do not attribute the count to key order alone. If they agree on everything, these variants still say nothing about a system keyboard.
