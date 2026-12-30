# Field guide

[Open the guide](https://dlcksghl159.github.io/realism-lab/guide/) · [한국어](https://dlcksghl159.github.io/realism-lab/guide/#ko/clarity) · [Other languages and plain text](../../i18n/) · [Installation](../../README.md#install)

Open the 45° view in [Moonwinder](https://dlcksghl159.github.io/realism-lab/guide/#en/clarity). The owl hides part of the beetle. A check of the beetle’s center says the view is fine. What did that check miss?

[![The camera chapter with the hidden beetle and a short check for the player's view.](previews/en.webp)](https://dlcksghl159.github.io/realism-lab/guide/#en/clarity)

Open **A** and **B**, then drag the divider. Follow the edge of the shell. Try the same view from the opposite direction in your own game. [Read the experiment](../../studies/moon/framing.md).

## Use a scene from your game

1. Pick the visible problem in **Checks**. The first 62 entries lead into nine chapters. The next 33 offer short tests you can run, such as [switching between movement and aim on one stick](https://dlcksghl159.github.io/realism-lab/guide/#en/t-stick). The two images are an example for the whole chapter. Use the game's actual pixels and controls to decide whether the advice applies.
2. Change the text under **First check**. Describe a particular place, input and device. Add the rule or visual detail that must survive the change. Copy the prompt to an agent with the skill installed. The copy includes `$realism-lab`.
3. Try **Prompts** for 90 longer examples. Each has a stable number in every language. Change languages on [number 26](https://dlcksghl159.github.io/realism-lab/guide/#en/q-camera). The problem stays the same. Each language keeps its own edits while this tab is open.
4. The arrow at the top of the editor can restore the original text. Press it again to recover the edit. Copy anything you need before closing or reloading. The address stores only the language and entry.

**When nothing quite fits**, [build your own test](https://dlcksghl159.github.io/realism-lab/guide/#en/own). Write what happens during play, a similar moment that works and one detail to preserve. You can leave the last two blank. Copy the result into a conversation with the skill. The form writes a prompt. It has no access to your project.

Search first if you like. An empty result may have matches on the other tab. Follow the count to see them. Pick the button below any search to keep your words and build a test. With no results, Enter opens the form. Press Escape to return. It remembers the draft for this language and query until you reload or close the page. You can start from a blank sheet under Help. No text goes into the link or to a server.

Use `/` to search the open list. Type a number, an English term or words in the current language. In Korean try `ㅋㅁㄹ`. Press ↓ to reach a result, Enter to open it, or Escape to clear. On a narrow screen the menu at the top opens the contents. Tab to the divider and use the arrow keys for fine adjustments.

From the skill directory, `node scripts/start.mjs --guide --edition en "two controllers"` prints up to three results with the same local links. For the other tab use `--prompts`. The broader index is available by leaving both switches out. The [comparison plan](../../studies/find-it/plan.md) separates finding known titles from investigating a new symptom.

## Try the same stick at two angles

Open [Small diagonals vanish](https://dlcksghl159.github.io/realism-lab/guide/#en/q-deadzone). Use the angle slider or the arrow keys. At **42°** the per-axis result points horizontally. At **45°** it vanishes. At **0°** both methods agree. The triangle marks the input. The bright dot is the output and the faint trail traces the entire turn. Both plots enlarge the same output range. The sample uses screen coordinates with positive Y down.

**Compare fine aim** opens the same sample and bearing in [Stick Check](https://dlcksghl159.github.io/realism-lab/look/#fine/42). The tool keeps the reader’s language. Try the [Korean result at 42°](https://dlcksghl159.github.io/realism-lab/look/#ko/fine/42) or [Japanese at 45°](https://dlcksghl159.github.io/realism-lab/look/#ja/fine/45). At 45°, each component of a quarter push is about 0.177. Each falls inside the 0.18 threshold. The length of the whole vector still exceeds 0.18. Try a real trace before deciding which treatment belongs in your game. [Data and assumptions](../../studies/look/README.md#where-the-diagonal-went)

## What each comparison shows

| Chapter | Look for | What a still cannot establish |
| --- | --- | --- |
| [Choose a moment](https://dlcksghl159.github.io/realism-lab/guide/#en/polish) | [The outline of the bill against the reeds](../../studies/reed/pupil.md) | Whether focus holds through a turn |
| [Light and materials](https://dlcksghl159.github.io/realism-lab/guide/#en/surface) | [An arc of shade inside a dial](../../studies/play/rendering.md) | Which individual change accounts for the difference |
| [Camera](https://dlcksghl159.github.io/realism-lab/guide/#en/clarity) | [The space between the owl and the beetle](../../studies/moon/framing.md) | Whether a different angle makes the next turn easier |
| [HUD and controls](https://dlcksghl159.github.io/realism-lab/guide/#en/hud) | [Type against a sunlit floor](../../studies/route/wayfinding.md) | Whether the new controls are easy to reach |
| [Contact and motion](https://dlcksghl159.github.io/realism-lab/guide/#en/clearance) | [The knee against the shell](../../studies/moon/fit.md) | Minimum clearance throughout the swing. The second design also changes the trim and plate. |
| [Animation transfer](https://dlcksghl159.github.io/realism-lab/guide/#en/transfer) | [The raised wing at 7.6167 s](../../studies/reed/transfer/godot.md) | How often the import departs from the source |
| [Feedback](https://dlcksghl159.github.io/realism-lab/guide/#en/feedback) | [A brass warning lamp](../../studies/impact/cues.md) | Whether the warning lasted long enough |
| [Information](https://dlcksghl159.github.io/realism-lab/guide/#en/detection) | [A waypoint covering the helmet](../../studies/docks/guide.md) | Whether the displaced waypoint jumps during camera motion |
| [Verification](https://dlcksghl159.github.io/realism-lab/guide/#en/evidence) | [A second pose at 7.800 s](../../studies/reed/transfer/godot.md) | A similar pose here can hide a large difference elsewhere. This pair also changes shading. |

## Offline use

Open `scripts/guide.html` from the installed skill in a browser. Text, images, editing and search work offline. The English technical links point into the adjacent `references` folder. Some browsers offer to save a Markdown file. The short study links and credits open GitHub. Nothing is submitted to an agent. The reader does not store your draft on disk. Browser extensions and system clipboard history are outside its control.

The website uses the same HTML bytes. On the site, the technical links go to the repository. For a text edition without JavaScript, open the [language index](../../i18n/).

## Rebuild

- Edit the shared [checks](../prompts/field/) and [prompts](../prompts/words/) in their original catalogs. The [chapter index](../prompts/field.mjs) maps a request to one check or to a chapter if several causes could fit. The [reader labels and captions](words.json) have matching keys in every edition.
- The [image list](plates.json) names both original pictures and the study for each chapter. To change an image, review the source license and run `node web/guide/plates.mjs` with FFmpeg and FFprobe. The published images are 800 px wide and use the full composition. Avoid UI screenshots that contain private data.
- With the locked Node dependencies, run `npm run build:prompts` to refresh the web, GitHub and installed copies. Start `npm run serve` and run `npm run test:guide` in another terminal. The [checks](../../tests/guide.mjs) exercise the browser and the local file. Repeat with `LAB_ENGINE=firefox` and `LAB_ENGINE=webkit`.
- After changing the interface, run `node web/guide/previews.mjs` to record the linked page in each language. The screenshots use the installed file, Chromium and FFmpeg. Check each caption against the two views.
- The automated runs compare 855 short instructions and 810 prompt payloads with the source catalogs. Each desktop engine checks 405 combinations of viewport, language and text scale, plus keyboard and emulated touch. The [search checks](../../tests/guide-search.mjs) cover titles, linked angles and 108 additional layouts per engine. A [draft check](../../tests/guide-own.mjs) also takes the [36 search phrases](../../studies/find-it/questions.tsv) through the blank form, then substitutes the full request and a comparison for each. It covers 180 layouts per engine across file and site. The clipboard is simulated. The tests cannot establish comfort on a physical device or quality of translation.

[Realism Lab contributors](../../ATTRIBUTION.md) · [MIT code](../../LICENSE) · [CC BY 4.0 text and images](https://creativecommons.org/licenses/by/4.0/)
