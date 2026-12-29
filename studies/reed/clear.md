# The photograph that came back

[Plan](clear-plan.md) · [Test](../../tests/reed-storage.mjs) · [Journal implementation](../../web/reed/journal.mjs) · [Save and recovery guide](../../skills/realism-lab/references/history.md)

A Firefox run cleared the journal, observed zero entries, reloaded the game and found the three required shots again. Our [HUD comparison](goal.md) tested what was visible after a clear. That left an important boundary untested.

## Make the window observable

The old game removed the in-memory entries, reset the task and then queued a database clear. A reload could interrupt the write. Even a successful request inside an IndexedDB transaction can be followed by an [abort](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/abort_event). The transaction's [complete event](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event) confirms that it committed.

The test uses a fresh browser context. Photograph a portrait in a frozen scene. Intercept the clear request only for the game's own shot store. After the request succeeds, keep its real transaction active by issuing reads for a missing key. Inspect the journal while those requests are outstanding. In one run stop issuing requests. In another, abort the transaction. Reload both.

| Photo count | Before, commit | After, commit | Before, abort | After, abort |
| --- | ---: | ---: | ---: | ---: |
| Request succeeded, transaction open | 0 | 1 | 0 | 1 |
| Transaction settled | 0 | 0 | 0 | 1 |
| After a reload | 0 | 0 | 1 | 1 |

The sequence matched in Chromium, Firefox and WebKit. This is a controlled reproduction of a failure window. We did not measure how often an ordinary user would encounter it. Transaction completion alone cannot establish power-loss durability, permanent storage or synchronization across multiple browser tabs.

## What the user sees now

The button displays progress and remains unavailable while the transaction is open. The previous set and its preview stay visible. A player can close the journal, move the camera and reopen the panel. New captures wait for a fresh press after the pending deletion. A failure leaves the photos and an explanation with a retry. After a commit the game releases the object URLs, clears image and download references, cancels the old confirmation and resets the task. The tab-only mode can complete a clear immediately in memory.

The test also attempts a second clear, a shot during deletion, a retry, a new capture and removal with storage denied. Run the ordinary [round trip](../../tests/reed.mjs) as well. It reloads immediately after the revised game finishes clearing. Using a fixed sleep in the test would hide the timing problem.

```sh
node tests/reed-storage.mjs --before
node tests/reed-storage.mjs
node tests/reed.mjs
```

Serve `docs/` locally at `http://127.0.0.1:4178/` or set `LAB_URL`. Use `LAB_ENGINE=firefox` or `LAB_ENGINE=webkit` to repeat. The baseline replaces the game assets with the versions from `3279774`, which requires that commit in the local checkout. All generated pictures live in test contexts.
