# Four shifts with one button

[Play in still view](https://dlcksghl159.github.io/realism-lab/tea/?day=1&scan&still) · [Try live 3D](https://dlcksghl159.github.io/realism-lab/tea/?day=1&scan) · [Use the method in another game](../../skills/realism-lab/references/access.md)

Wait for the double outline. Tap Space, Enter or the primary button on a standard mapped gamepad. Release to make another choice. Select a garnish to preview it, then choose Pour to spend it. The selected dish has its own rim, separate from the moving outline. You can wait for the outline to come back. Missing a lap spends nothing.

## Try it

- On the first day choose Bloom and pour. Open the book or read the shortage. Undo the cup. Choose Yuja this time.
- Open the menu, choose **Table settings**, then change **Time per item**. The four intervals are 1, 1.75, 2.5 and 4 seconds. A new context also has a 350 ms settling time. We chose those options for this prototype. Individual needs differ.
- The link remembers the mode and speed. `?scan=4` starts the slowest option. Turning off the mode takes a separate confirmation. The puzzle also works without automatic scanning. Leave it off if your own assistive software already handles item scanning.
- Tab pauses scanning for manual navigation. Click, tap or press Escape to resume. Letter and number shortcuts have their own setting. Use the book to read all requests, including in the experimental mode with future orders covered.

## When the card runs out of room

At 320 × 568 the compact guest list collapsed to zero available height after a spacing override. A picture and the words underneath overlapped the row above and the instruction below. In [Large print](https://dlcksghl159.github.io/realism-lab/tea/?day=4&scan&read&still) the ticket returns to normal document flow. Names, portraits and complete requests stay together and the page grows downwards. The game also checks an invisible type sample on resize. A change in line height, spacing or the root type size can trigger the layout while the viewport stays the same. Local overrides on individual controls can escape that probe. The manual choice remains available.

With scanning on, a long dialog offers **Read at my pace**. Activate it, wait as long as you need, then step down by three quarters of the space below the header. At the end, choose Resume scan to return to the controls. In the expanded layout the book comes first so a player can check every ticket before choosing a garnish.

[The geometry suite](../../tests/tea-layout.mjs) exercised 78 story states per layout. It checks 30 standard layouts and seven more with each of two overrides, for **3,432 checks per browser**. The overrides are a 200% root font size and a [spacing change](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) including 1.5 line height, 0.12 em letter spacing, 0.16 em word spacing and two em after paragraphs. All three engines passed the tested bounds. The scrolling layout allows vertical overflow intentionally. The test checks horizontal overflow and order, text and action geometry. A separate input trip waits 15 simulated seconds with the reader parked, reaches the end, resumes scanning, pours, removes the override and confirms the manual preference survives reload. Browser zoom, translations, images of text and reading comfort still need specific testing.

## What we exercised

[An automated trip](../../tests/house.mjs) runs in Chromium, Firefox and WebKit using a 320 × 568 viewport. Test time moves to a command but the test never assigns focus. Each press acts on a real focused button, checked for visibility, hit testing and identity. **81 Space activations** include the book, a mistake, holding and repeating Space on a pour, undo, a hint, changing speed, declining to turn the mode off, all four successful days, inspecting four keepsakes and reaching practice. These are one scripted route and its deliberate detours. The count is neither a lower bound nor the number of steps a person would take.

The suite also tests an attempted input on return from a simulated interruption, menu replacement, a typed number field, disabling shortcuts, reloading and a synthetic standard gamepad. The 3D test covers the live pour, pause and restoration separately. [Clock tests](../../tests/scan.mjs) exercise 448,800 sampled updates at ten refresh rates and four intervals plus simultaneous holds, lost contexts and long gaps. The [focus implementation](../../web/tea/switch.js) checks the current button before dispatch. The [portable clock](../../skills/realism-lab/scripts/scan.mjs) knows only the ordered commands, time and held sources.

At the smallest width the upcoming guests were represented visually by pictures. The names had disappeared from the accessibility tree. A dedicated text equivalent now carries the name and complete request. Visible dish labels precede the counts and details in reading order. We checked the exposed names in browser snapshots. A local axe-core 4.14.1 pass in Chromium across eight views at 320 × 568 and 1366 × 768 found mismatches between printed and accessible labels before the change. The retest reported no violations in those views and left color contrast for [separate investigation](lettering.md).

## What remains open

The single-button path covers solving, undo, hints, story selection and practice. Typing an arbitrary table number, following external links, direct manipulation of the 3D camera and continuous scrub values still use their normal inputs. A physical switch, system scanning, speech input, controller firmware, a mobile device, screen readers and comfort over a session need tests with people and their actual setups. Keyboard automation cannot establish accessible play for everyone.

For a session, ask the player to set their own pace, take a break whenever they want and find a way back after an error. Record missed targets and the cost of an extra lap separately from puzzle mistakes. Invite them to compare a predictable loop with groups. [Study the effect of hidden clues](README.md) separately from changing the control method.
