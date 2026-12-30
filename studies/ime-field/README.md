# What did Enter submit before the word was ready?

Open [Mountain post on the web](https://dlcksghl159.github.io/realism-lab/ime/) or save [one HTML file](field.html) locally. Select a word in the system keyboard's candidate list. Let go, then check **both the draft and Local attempts**. If you meant only to choose a word, even one attempted send is worth investigating. The page keeps the draft visible. Nothing is sent.

Try the instructions for [Microsoft Japanese](https://dlcksghl159.github.io/realism-lab/ime/#ja), [Korean](https://dlcksghl159.github.io/realism-lab/ime/#ko) or [Mac Pinyin](https://dlcksghl159.github.io/realism-lab/ime/#zh). Selecting an example only changes the instructions. Use your own input method. On Windows try the [Korean Hanja conversion menu](https://learn.microsoft.com/en-us/globalization/input/korean-ime#convert-hangul-to-hanja-characters) if right Ctrl is mapped differently.

In our Chromium form, a scripted Enter produced a submit event while the draft still contained a preview. The final word looked right. **Changing one parameter in the automation removed that submit.** The browser test is useful for finding a second route to a command. Only a separate test with the target keyboard can say which route a player takes.

## Try it with a keyboard

Use sample text. Choose instructions, switch your system input method and press Reset. Availability and gestures vary.

- With [Microsoft Japanese IME](https://support.microsoft.com/ja-jp/windows/hardware/input-devices/microsoft-japanese-ime), type やま. Use Space to convert and select 山. Confirm with Enter.
- With [Korean input on macOS](https://support.apple.com/ko-kr/guide/korean-input-method/him001/104/mac/26), type 산. Try Option + Return for Hanja. If 山 is offered, highlight it and use Return.
- With [Pinyin on macOS](https://support.apple.com/zh-hans/guide/chinese-input-method/cim12992/mac), type shan. Choose 山 by number. Pause, then press a **fresh** Enter to try sending.

Check focus and attempts after selection and after a deliberate send. If Enter is on hold, try Tab then Space on **Try Send**. Reset and repeat with plain typing, a canceled candidate and a held key. Count extra actions as a cost. The instructions do not switch your keyboard.

The page keeps 40 event labels in memory and cumulative counters until reset. It records no draft contents. Your input method can have its own history and cloud settings. For a voluntary comparison, share only the keyboard and browser versions, intended action, focus, whether the draft matched, attempt counts and relevant event order. Omit text, screenshots and personal details.

## One field, three rules

The [earlier model](../route-test/README.md) and a [Japanese developer's account](https://zenn.dev/nadarakainc/articles/aa194aef79516e) raised the ordering question. We [planned](plan.md) an independent transfer into a native single-line input. Chromium 145.0.7632.6 received two scripted previews and a final insertion. We tried three pairs of strings in that same browser. Each ended at `North 山` and gave these **Enter attempts per run**.

| Observed order | Check release | Remember down | Also ask for review |
| --- | ---: | ---: | ---: |
| Down during composition, end, idle up | 1 | 0 | 0 |
| End, idle down, idle up | 1 | 1 | 0 |

The second row admits two intentions. Review protects a word selection and delays a deliberate send. The field requests a separate button action after an unmatched end, including cancellation. It counts every attempt, keeps the draft, ignores modified presses and drops a held key on blur. The button has no enclosing form. This is a test policy with a visible cost.

## The form changed the question

A separate throwaway form has a default submit button. [HTML implicit submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission) gives the browser a way to activate it. We canceled every submit and observed the draft phase inside that listener.

| Script | Default submit events | Cancel only idle Enter downs |
| --- | ---: | ---: |
| Plain Enter | 1 on prefix | 0 |
| Down before insertion | 1 on preview | 1 on preview |
| Down after insertion | 1 on final | 0 |
| Down and repeat before insertion | 2 on preview | 2 on preview |

Every recorded submit preceded release. The first down during composition carried `isComposing = true`. A keyup filter alone would arrive late for a game that posts on the default click or submit.

Then we [challenged the driver](challenge.md). In three single-press controls, direct DevTools `keyDown` without text gave zero submits. Supplying only `text: "\r"` gave three, matching Playwright. A separate `rawKeyDown` without text also gave zero. The key flags, edit order and final drafts agreed across these controls. The carriage return also added a noncomposing `beforeinput` event.

**In a game**, put a counter at the command boundary before any transport. Inspect field events, default clicks, submit events and game shortcuts in one run. Route every posting path through one decision. Check that a deliberate, distinct activation remains reachable by keyboard. Repeat with the target keyboard and host. These scripts supply the order, bypass the candidate window and make no claims about real timing, user preference or other engines.

## Reproduce

From the repository root, run `python -B -S studies/ime-field/check.py`. It replays [36 saved observations](chromium.json) and compares the three rules, focus, counters and form controls. It cannot validate a changed browser or page.

With Playwright and its Chromium already installed, run `node studies/ime-field/capture.mjs`. It launches a fresh offline browser, checks the page at seven widths and compares behavior with the saved runs. Version metadata is reported separately. `--record` replaces only the local fixture. Review any differences before updating it.

To check the [public and local interface](../../tests/mountain.mjs), set `LAB_URL` to the address you serve `docs/` from, ending in a slash. Run `node tests/mountain.mjs` with `LAB_ENGINE` set in turn to `chromium`, `firefox` and `webkit`. The test enters 산 with Playwright's `fill`. Firefox recorded a composition end on our run. Chromium and WebKit recorded none. The review rule held the next Enter only on Firefox. All three accepted a plain `a` keypress and Enter after reset. This difference speaks to the driver and browser pair. It tells us little about Hanja selection with a real keyboard.

[Playwright CDPSession](https://playwright.dev/docs/api/class-cdpsession) sends [DevTools Input commands](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Input.pdl). Both composition and insertion commands are experimental. We observed insertion ending composition here. An unsupported command is a failed transfer.

In [the script](capture.mjs), `12` requests two previews, `F` inserts 山, `X` requests cancellation, `D/U` press and release Enter, `M` presses Shift + Enter, `B` moves focus away and back, and `T/P` press Tab and Space. Each step checks the native value against its scripted expectation. Only mismatched step numbers are stored. Event suffixes `+` and `-` carry the browser's [composition flag](https://www.w3.org/TR/2026/WD-uievents-20260221/#events-composition-key-events).

Original illustration, study and code by Realism Lab contributors. See [attribution](../../ATTRIBUTION.md) and [license](../../LICENSE).
