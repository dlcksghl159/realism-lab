# Contributing a counterexample

The most useful contribution is a small scene where the current advice fails. A measurement, public implementation or source correction is welcome even if the fix is unknown. Use English for the main article and test instructions. Localized entries belong in the [language editions](#language-editions). Cite the source in its original language.

## Report

1. Show the symptom from a player's view. Give the target device, engine build, renderer, viewing distance and intended budget.
2. Provide the smallest reusable input with author, direct source, license and allowed redistribution. If the project is private, use a synthetic reproduction. Keep access keys, absolute personal paths and unrelated assets out of the report.
3. State what changed and what stayed fixed. Name the outcome that would make you reject the change. Include a wider angle, motion or a second asset when it could change the decision.
4. Include paired values, original units, per-run differences, omissions and a reproduction command. Show a counterexample if you found one. Separate cost from appearance and label offline footage.
5. Propose a small update to one existing skill page if justified. Keep the installation independent of this repository and its asset downloads.

A reading note in [the notebook](docs/notebook.json) needs a unique ID and source URL, topic, actual review scope, creator or publication, original language, short searchable tag, one test idea in English, a local guide name and a related example under `docs/`. Optional keywords should describe the proposed test. Use the original source and a timestamp for a clip. Do not paste a transcript or present a translation as independent confirmation. Run `python tools/notebook.py` to update the offline copy inside the skill. Add a search check for new terms and verify the related example and guide.

## Language editions

The [English README](README.md) holds the complete index. The [localized editions](i18n/) cover installation, 61 short field checks, 90 example prompts, visual comparisons, nine playable games and the scope of the evidence. Use the usual game development terms for the region. Keep prompt examples natural in the reader's language and preserve the exact executable commands. Document which parts are still in English. Avoid flag icons.

For a new edition, choose a BCP 47 language tag, add its native name to every switcher and its three short cover lines to [editions.json](web/reed/editions.json). Rebuild the cover from the [film's numbered PNGs](studies/reed/film/README.md) on a system with the matching fonts, Chromium and FFmpeg. The third argument is a scratch directory. For example, to check Korean locally, run

```sh
node web/reed/jacket.mjs print .local/ko .local/ko-frames --lang=ko
python -m unittest discover -s tests -p "test_editions.py"
```

For the [research notes](web/library/), translate each title and proposed test as a pair. Retain all experimental conditions and IDs. Leave names, source links and review scopes in the shared catalog. Run `npm run build:library` and `npm run test:library`. Try a native query and a switch of reading language with the same source filter.

For the [homepage and the live cover comparison](web/home/), add short button labels, a first check for each example and the comparison copy. Keep the 90 IDs unchanged. Run `npm run build:home` before `npm run test:home` against the local server. Test the longest label at 200% text size.

Review both `realism-lab.jpg` and `cover.webp` at narrow width. Keep a static fallback. Publish the two files alongside the translation. Technical links and the installed skill stay shared across editions. For the localized film, supply the same keys as the [English catalog](web/reed/words/en.json) and ten short sound descriptions under `sounds`. The [Korean catalog](web/reed/words/ko.json) shows the structure. Run `node web/build-reed.mjs` and open the new page with scripts both enabled and disabled. Check fast switches, text zoom and the original cue timing.

For the [playable camera](studies/reed/field/), edit the [field catalog](web/reed/field/) in that language. Keep action keys, slot names like `{title}` and bracketed button tokens intact. Keep the [old English text](web/reed/legacy.json) intact as lookup keys for older journals. Rebuild the [type subsets](tools/reading_type.py) when adding characters. Run `npm run build:reed` and `npm run test:camera` with the local server running. Try a shot, change languages with `L`, open the journal and export a sheet. Check the eye and feet with the time controls open. Please note which screens you read and whether you tested on a device.

For the [prompt browser](web/prompts/README.md), edit the matching [prompt catalog](web/prompts/words/) and [field guide](web/prompts/field/) and regenerate the HTML and GitHub documents with `npm run build:prompts`. Keep the stable ID, the failure and the conditions of each test. For each field check, describe one observable symptom and something the reader can try on a repeatable scene. Preserve the link to its technical reference. Try searching with the local keyboard. Check a copied command and open the same example in another language. Update the [language index](i18n/README.md) when adding an edition.

## Local checks

```sh
python tools/check.py
python tools/package_skill.py
python tools/package_farwater.py
python -S tools/package_reed.py
python -S tools/package_flight.py
```

For web edits install the locked development dependencies. In one terminal run the server, then use a second for the test. Node.js 22 and Python 3.10 were used for this release.

```sh
npm ci
npx playwright install chromium
npm run serve
```

```sh
npm run test:front
npm run test:look
npm run test:reed
npm run test:camera
npm run test:film
npm run test:model
npm run test:flight
npm run test:flight-frames
npm run test:prompt-library
npm run test:tea
npm run test:tables
npm run test:house
npm run test:frame
npm run test:hud
npm run test:pixel
npm run test:line
npm run test:line-saving
npm run test:bench
npm run test:pick
npm run test:turns
npm run test:rail
npm run test:scenery
npm run test:round
npm run test:court
npm run test:angles
npm run test:gallery
npm run test:booth
npm run test:library
npm run test:impact
npm run test:arc
npm run test:timing
npm run test:stride
npm run test:moon
npm run test:controls
npm run test:actors
npm run test:hearing
npm run test:sight
npm run test:echo
npm run test:audio
npm run test:harbor
npm run test:route
npm run test:geometry
npm run test:web
npm run test:game
npm run test:studio
```

For [The missing turn](studies/line/transfer/), `npm run test:transfer` checks the path helper, recorded poses and measurements without a browser. To rebuild the kit use `npm run build:stock`. Include a turn, a return, a straight control and the times of any contact keys when submitting a new reduction rule. Record the reader version and every change to its import settings. [Full procedure](studies/line/transfer/reproduce.md)

For [The Orchard Line](studies/line), check the same transfer in 3D and on the map. Try undo during travel and a reload after arrival. The short Python replay in `npm run test:line` requires Node for the input table. Remove `--short` from the Python command for all twelve jobs. For a change to picking, check [empty space](studies/choice) and [a moving blocker](studies/window). The latter includes optional C++, C# and Godot runners.

For [Wake](studies/wake/), [Pen turns](studies/pen-turns/) and [Signal Quay](studies/bidi-hud/), run `npm run test:wake`, `npm run test:pen` and `npm run test:quay`. Each checks the generated pages before opening a browser. Keep the standalone copies in sync. For a new [research question](skills/realism-lab/references/scouting.md), explain which existing comparison you tried, where it fell short and what would change your mind.

For [first-person input](studies/look/), run `npm run test:look`. To compare engines, supply `GODOT` or `CSC` in the environment. For [Stick Check](web/look/), run `npm run build:stick`, then `npm run test:stick` with the server running. Keep the offline and served files identical. A gamepad is optional.

The [offline reader](web/guide/) shares the field checks and examples. Edit its [controls and captions](web/guide/words.json) in all editions. Run `npm run build:guide` and `npm run test:guide` with the site running. Open `skills/realism-lab/scripts/guide.html` directly as well. Test a long request, another language, a narrow screen and a failed copy before sharing.

For [HUD Check](studies/hud/), edit the [source](web/hud/) and its [catalogs](web/hud/i18n/). Run `npm run build:hud` and `npm run test:hud` while the site is running. Try the same frame in the installed HTML file with the network disconnected. Check a bad import, both layouts, text scaling, exported PNGs and reloading the geometry. Use original or cleared frames for any public example. Keep private test images local. When the published example changes, check [the nine short tours](studies/hud/#watch-the-20-second-comparison), including the localized titles and the two recorded placements.

When editing [Rooftop Post](studies/pixel), send the same controls through all four camera modes. Check [Frame Check](studies/frame) on both the served page and a local file. The offline tool is also shipped inside the skill. Rebuild it with `npm run build:frame` and compare the exported data.

For [The Lacquer Court](studies/court), choose the [targeted checks](studies/court#play-and-test-locally) for your change. Compare the same input in the game, the review and the export where applicable. Use `python tools/package_court.py` for the three models and Godot example. Rebuilding [the scenery](studies/court#rebuild-the-art) is optional for input, UI and animation changes.

For [Moonwinder](studies/moon), try the same desk at [tick 83](https://dlcksghl159.github.io/realism-lab/moon/?drop=83), tick 84 and without a bell. If you change sight or hearing, check whether the map and caption still tell the truth. Use `npm run serve` for film tests. The player needs HTTP range requests to seek. [Rebuild the workshop](studies/moon/workshop.md) for changes to the models and materials.

The optional [character kit](studies/moon#the-delivery-files) needs source models first. With the locked npm dependencies and NumPy 1.26.4 installed, run these in order. The packer compares all 12 GLBs to their recorded digests.

```sh
python studies/moon/clips.py
python studies/moon/kit.py
python -S tools/package_moon.py
```

The [sight](studies/watch) and [sound](studies/echo) studies separate recorded paths from browser checks. The sample test uses OfflineAudioContext. Run it on a Web Audio build. The display tests also exercise the no-audio path. If you change a receiver, check the old trials and report the new comparison separately.

For [Farwater](examples/harbor), open the project in Godot 4.8 or use the [browser build](studies/docks#rebuild-the-browser-game). Verify controls and feedback on a first attempt, a return from pause and a reload. `tests/harbor_load.mjs --course` interrupts the pack and completes a crossing after resuming. `tests/harbor.mjs` uses fixed steps. `tests/farwater.mjs` exercises normal startup, photo export, captioned films, comparisons and the input table. Explain which devices were simulated and which you used in person.

`tests/browser.mjs` checks comparison modes, material scores, search, device widths, the film, and WebGL state including a rendered pixel change. `tests/motion.mjs` checks synchronized seeking, scoring, overlays and small screens. `tests/prop.mjs` opens the original fan, checks that the guard and rotor change the displayed pixels, then closes and reopens it. Set `LAB_GPU=1` to use the full Chromium hardware path on the tested Windows configuration. Set `LAB_URL` to an existing deployment for a read-only smoke test. Some Linux Chromium builds need H.264 support. If unavailable, document any skipped media test.

The [first contact study](studies/impact/) includes the swing geometry, damage order and warning timelines. `npm run test:impact` runs without a browser. The [reader comparison](studies/impact/ledger.md) includes instructions for Godot, C# and C++17. For a field note change, `node tests/catalog.mjs` checks search examples and compares the local Python reader with the website. `npm run test:library` also tests the site in a browser.

The [Last Dispatch guide](studies/route) covers the courier game, input timing, camera coverage, HUD tests and raw light samples. Use `npm run test:controls` without a browser to check the Node examples and solvers. `node tests/recipes.mjs --web` also loads the WebGL example in a browser. It reads the documented snippets and runs them as code. Only test trusted copies. `npm run test:route` needs the local server and locked packages. For a new experiment keep its assumptions, resources and failure cases alongside the results.

The [Morning Shift guide](studies/play/rebuild.md) covers changing the renderer, rebuilding the geometry and rescoring the original PNGs. The browser checks exercise moving and settled views, shareable lighting comparisons, the starter game and depth reconstruction on the inspector. Use a hardware WebGL 2 device for the full checks.

The checked-in demo requires no build to run. If changing the Three.js viewer, use `python studies/fetch.py viewer --download`, then `npm run build:viewer`. The fixed tabletop occlusion texture can be regenerated via `blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/occlusion.py -- OPTIX`. The comparison grid, sphere scores and motion scores are generated by `python web/measurements.py`, `python web/probes.py` and `python web/motion.py`. The animated prop comes from [the motion study](studies/motion#reuse-the-prop). The contact explorer reads [two geometry ledgers](studies/ground) and a packed hull file. Run `python web/ground_data.py` to check those displays without downloads. Run `python tools/credits.py --write` if the source manifest changes.

See [the study index](studies/README.md) to remeasure the relevant path. Do not overwrite a released snapshot merely to satisfy a test. Explain the change and preserve raw results for review. Original software contributions use [MIT](LICENSE). Original research writing and comparisons use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Third-party rights remain separate as described in [attribution](ATTRIBUTION.md).

## Yuja House

Use `node web/build-tea.mjs` after changing the game source. The browser tests run on loopback. The guide thumbnails come from `node studies/tea/cards.mjs --save`, the cover from `node studies/tea/cover.mjs --motion --save` and the large film from [the production steps](studies/tea/kit.md). The game itself needs none of those tools to play. Keep the [source portraits](web/tea/guests.svg) and the [exhibit copy](docs/teahouse/guests.svg) in sync when editing the portraits. Each WebP montage uses the repository artwork. Test the final UI in [the game](https://dlcksghl159.github.io/realism-lab/tea/) and again in [the study](https://dlcksghl159.github.io/realism-lab/teahouse/).

## Reedlight

Play [the wetland](studies/reed/) with `npm run serve` running. Run `npm run test:reed` after a game or shader change. For the film and model use `npm run test:film` and `npm run test:model`. Select a Playwright browser with `LAB_ENGINE` and a server with `LAB_URL`. To rebuild and inspect the results see [the film notes](studies/reed/film/), [character transfer](studies/reed/transfer/run.md) and [model viewer](studies/reed/transfer/viewer.md).

The English [README](README.md) and [translated introductions](i18n/) point to the same skill. Retain the native language names and keep the installation commands identical. Check long words and punctuation at narrow widths and with enlarged text. For localized film and viewer changes, edit [the source strings](web/reed/words/), then rebuild using `node web/build-reed.mjs`. [Caption checks and limitations](studies/reed/film/editions.md)

For the import comparison run `npm run test:flight` and `npm run test:flight-frames` with FFmpeg. For the [editor project](studies/reed/transfer/run.md#run-the-godot-comparison), run `python -S tools/package_flight.py` from the root. Exercise the extracted copy on a desktop renderer. Review both menus, the timeline and the language switch. The project shares [strings](web/reed/words/desk.json), artwork and fonts with the site.

Stage the short film, Blender take, two comparison clips, two desktop tours, nine HUD Check tours, caption archive, GLB, Stick Check and HUD Check with `python -S tools/package_reed.py`. To include the editable studio, [build and reopen it](studies/reed/transfer/take.md) with auto-execution off, inspect its resources and file paths, then add `--studio path/to/Reedlight.blend`. Each staged file has a separate SHA-256 checksum.

## Prepare a small installation tree

Make changes to the skill on `main`. The `install` branch lets clients download a small archive without fetching the games or their history. It includes the same `skills/realism-lab` folder, a short README and the repository license. It has no independent source edits.

From the root of a committed release checkout, fetch the existing `install` branch, run the normal checks and create the release ZIP. Then run the following command with the release version.

```sh
python tools/package_skill.py
python tools/skill_tree.py v0.19.0 --parent origin/install
```

The tool writes a local Git commit object and prints its ID. It leaves refs, the index and the working tree alone. Review `git ls-tree -r <id>` and `git show <id>:README.md`. During a release, fast-forward `install` to the reviewed commit alongside the corresponding source. Compare the installed directory with the published archive. The first release of this branch has no parent.
