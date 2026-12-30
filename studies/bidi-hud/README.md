# Two docks, one call

The dispatcher asks for `27-R`. The message shows `R-27`. The game recorded the right destination, kept the call on one line and left both docks clickable. **The two possible calls produced identical pixels.**

[Play Signal Quay](https://dlcksghl159.github.io/realism-lab/quay/) · [Compare two calls](https://dlcksghl159.github.io/realism-lab/quay/compare.html) · [Step through the last minute](https://dlcksghl159.github.io/realism-lab/quay/clock.html)

In Signal Quay, a dock has two physical plates. One dock has a letter on its left plate and a number on its right. The other has those parts exchanged. The rule is to match the plates. It gives us a way to test mixed right-to-left and left-to-right text without guessing how someone reads it.

Run the first command from the repository root for the saved results. The second [checks the public build](method.md#the-public-demo) with the web dependencies installed.

```sh
python -B -S studies/bidi-hud/check.py --case 24
node web/build-quay.mjs --check
```

![At step two, the number-left dock is farther right on the map and farther left in perspective. Both plain calls show R on the left. Isolating the two parts gives each dock its own call.](gates.png)

*Step 2, Chromium. The views are cropped around the signs. The four complete 320 × 48 call images match the [saved pixels](method.md#inspect-the-captures) byte for byte. The lower row is the request at this step. The upper row changes only the destination.*

## Try the switch

At step 2, select [Try sign order](https://dlcksghl159.github.io/realism-lab/quay/#en/2/view/sign), then **Map**. Follow the plates as you move the camera. The replay waits for each step. Changing the interface language leaves the test strings intact.

For a controlled comparison, open [Two calls](https://dlcksghl159.github.io/realism-lab/quay/compare.html#en/18). Choose **Caller A** and **Caller B** in turn. They load cases 18 and 24 with the same paragraph, mark, digits and clock. Only the sender changes.

Look at the plain row. With Caller A both codes match their signs, yet both cards carry a warning. Read the groups from the right. The code comes before the caller. With Caller B the groups fall into place, but both codes now show the letter on the left.

Try **Arabic mark** next. In this English paragraph with a Latin sender, plain text puts the number on the left for both docks. A game can encounter this case before it ships a right-to-left interface.

## Test the two possible decisions

A collision means the **entire opaque card** is identical for two different requests in the same setting. A fixed lookup from pixels to action must give the same answer twice. At least one choice will be wrong. Unequal pixels give no guarantee either. Two requests can exchange appearances while remaining perfectly distinct.

The [plan](plan.md) fixes 54 contexts across three paragraph settings, three callers, three letter scripts and two digit sets. Each context has two requests. Every row below uses exactly the same text for a given request. We varied which parts the browser lays out in isolation. The clock always has its own left-to-right wrapper. Each row after the first also isolates the caller.

| Treatment | Identical pairs / 54 | Both correct / 54 | Both exchanged / 54 | Sign matches / 108 | Sender, ID, clock in order / 108 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Plain | 6 | 8 | 40 | 22 | 78 |
| Isolate caller only | 12 | 6 | 36 | 24 | 108 |
| Whole ID, automatic | 0 | 18 | 36 | 36 | 108 |
| Whole ID, left to right | 18 | 18 | 18 | 54 | 108 |
| Separate parts, physical sign order | 0 | 54 | 0 | 108 | 108 |
| Separate parts, paragraph order | 0 | 18 | 36 | 36 | 108 |

Each of the [three browser builds](builds.tsv) gave these counts on one Windows host. All 2,700 cards across the main test, challenge and route passed the logical text, internal mark and digit order, one-line and bounds checks. These deliberately paired examples cannot estimate player error rates. [See all scores](scores.tsv) and [individual pairs](pairs.tsv).

The six identical plain pairs involve only **four distinct ambiguous images**. Different paragraphs can produce the same card. Even a lookup table that memorized the best answer for each image could get only [102 of the 108 plain requests](method.md#how-much-information-survived) right using the card alone. Matching the visible plates directly gives just 22.

Three findings changed what we would test in a game.

- **A stable error can replace an intermittent one.** Across 36 fixed requests, changing only the caller switched the ID’s sides in four. Isolating the caller eliminated those changes and corrected all 30 outer order failures. It also [created six new pixel collisions](callers.tsv). Inside the ID, four individual requests improved and two regressed.
- **A unique call can point straight at the other dock.** Automatic direction for the whole ID worked for all 36 requests with a Latin mark. It exchanged the parts of all 72 with Arabic or Hebrew marks. In an additional comparison after capture, each of those 72 cards matched the complete pixels of the *other* request in physical sign order.
- **The task decides which side comes first.** For a queue that advances from the start of the paragraph, the first step belongs on the right in a right-to-left paragraph. Rescore the same images with that rule. Separate parts in paragraph order now match 108 requests. Fixed sign order matches only 36.

We also reserved nine pairs with longer marks and three-digit numbers. Plain calls tied twice. Whole-ID automatic direction tied zero times and matched 6 of 18 signs. Fixed sign order matched all 18. That narrow challenge leaves mixed-script marks, diacritics and real product names open.

## Keep world position separate

The nearer dock sits to the west of the farther one. In the first four camera poses its center projects to the **right** of the other center. Between steps 4 and 5 the projected order changes while the requested dock stays the same. The map order never changes. [All 864 automated center clicks](path.tsv) selected the intended button and returned the expected match or mismatch. That rules out a swapped button at those points. It says nothing about how easy a distant sign is to tap.

A player matching the signs needs the order *within* a sign to survive both views. Bind actions to stable dock IDs. Project the buttons independently. Set the paragraph direction for the message and give each meaningful part its own boundary. [The actual renderer](calls.js) uses `textContent` and markup like this for the number-left request.

```html
<div lang="ar" dir="rtl"><bdi dir="auto">رنا</bdi> · <bdi dir="ltr"><bdi dir="auto">27</bdi>-<bdi dir="auto">R</bdi></bdi> · <bdi dir="ltr">00:11</bdi></div>
```

The [HTML isolation element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-bdi-element) keeps a field’s directional effects inside its boundary. [Automatic direction](https://html.spec.whatwg.org/multipage/dom.html#the-dir-attribute) can follow the first strong letter. That letter knows nothing about a dock’s physical slots. For prose, give translators the whole message and agree on field semantics before imposing a position. [Godot’s mirroring guide](https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html#bidirectional-text-and-ui-mirroring) separates layout direction from coordinates. Its [structured text controls](https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html#structured-text-bidi-override) are a place to investigate in that engine. We tested HTML.

## Take it into review

Pick two real choices that use the same parts in a different order. Test each with changing senders and a frozen clock. Then move the camera, switch input and verify the action that fired. Check any spoken prompt, copy operation and focus sequence with fluent reviewers. Include a [countdown through the minute boundary](clock.md). Here two spaces turned one second of elapsed time into an apparent gain of 3,539 seconds under fixed minute and second labels.

[Why we chose this test and how to replay it](method.md) · [Original plan](plan.md) · [Clock experiment](clock.md) · [Localization guide](../../skills/realism-lab/references/locale.md)
