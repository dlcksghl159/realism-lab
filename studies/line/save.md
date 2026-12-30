# I chose job 6. Why am I back on job 2?

[Play the map](https://dlcksghl159.github.io/realism-lab/line/?map) · [Reproduce the interruption](../../tests/line-saving.mjs) · [Apply this check to another game](../../skills/realism-lab/references/history.md#reload-while-the-save-is-pending)

An automated browser run selected job 6, asked for a hint and reopened the map. Job 2 came back. Three immediate reruns passed. There was no recording of the original storage timeline, so those runs cannot establish the cause. We set up a repeatable case with the same visible result.

| While a write is pending | After the last confirmation |
| --- | --- |
| ![The Orchard Line job selector shows Saving above In bloom.](save-wait.png) | ![The same selector shows Saved. The title, arrow and move count stay put.](save-done.png) |

The board accepts a choice before the browser commits it. Keep the board responsive. Keep a visible title and keyboard focus in place as the receipt changes. For a short write the normal job number stays on screen. After 180 ms the label reads **Saving…**. Once the latest write succeeds, **Saved** replaces it for 1.4 seconds. These are design choices for this scene. The test checks focus, text and control bounds. It cannot determine how long someone needs to notice the message.

## Make the failure repeatable

Use a new browser profile for each run. The [test](../../tests/line-saving.mjs) controls when a database open starts and when the game hears about a successful commit. It still uses the game and the browser's real IndexedDB storage. An independent read checks the saved job and generation.

1. Save job 2 in an empty profile. Select job 6 and hold the next database open. Try the full track and consult the hint. The screen says 6 and the stored packet says 2.
2. In [v0.17.0](https://github.com/dlcksghl159/realism-lab/tree/v0.17.0), opening the map again at this point lost the selection in Chromium, Firefox and WebKit here. This is a deliberately stopped write. It does not estimate the frequency of lost moves.
3. In the current build, first let the operation finish. The screen, a separate storage read and the reloaded board all say 6. Then queue 3 followed by 4. Deliver the reply for 3 and hold the reply for 4. The screen must still say **Saving…** for 4, even once the separate reader sees 4.
4. Reject the next open. The board can show 7 while the last save still contains 4. Check **Not saved**, use **Try again**, reopen and verify 7.

IndexedDB signals a committed transaction with its [complete event](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event). A successful read within the transaction is too early. The [journal](../../skills/realism-lab/scripts/checkpoint.mjs) also checks the old serialized value in that transaction. A write from a competing tab can change the answer.

## Interrupt the write

<img src="save-mobile.png" width="320" alt="Saving was interrupted. The player can save a draft of job 1 with one move or discard it and return to job 7.">

In this Windows Playwright run Chromium and WebKit showed a native leave prompt on the attempted reload. Dismissing it left the pending board in place. In the Firefox automation run the reload proceeded without that prompt. A first attempt to copy the board only when leaving the page also failed in repeated Firefox runs. We can check the actual next visit without depending on either behavior.

- At a decision the [game](../../web/line/game.js) submits a snapshot and keeps a bounded, temporary [proposal](../../web/line/draft.mjs) in tab storage. It clears that copy after the last reply. When the page leaves with a pending board it also tries to refresh the copy. There is no per-frame storage write.
- A normal return can offer a valid proposal when the previous profile **and its generation** still match the database. Checkpoints from practice, unreadable slots and a backup awaiting approval cannot authorize this write. Explicit links to a job or tour take precedence.
- Choose **Discard draft** and confirm that job 7 remains intact. Next, interrupt job 1 after one accepted move. Close the panel, undo and redo. The player can keep playing with a warning and the saved profile remains unchanged. Use **Review** and **Save this board**. Reopening should show one move and one completed job.
- Try the other order. Leave the offer open and save job 2 from a different tab. Accept the older offer. The first tab reports the conflict and the saved profile still opens on job 2.

The [leave prompt](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) is attached only while the write is pending. A [pagehide notification](https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event) can be missed. A [tab copy](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) can disappear when a tab closes or be copied into an opener's child. The game limits the combined proposal to 65,536 UTF-16 code units because [Web Storage is synchronous](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API). A blocked store, quota limit, later competing write or a different committed generation can leave only the last confirmed save. None of this measures crash durability. The small viewport is simulated. We did not test a phone being shut down by its operating system.

## Repeat

Run from the repository root after `npm ci` with Playwright browsers installed. Start `npm run serve` in one terminal. In a second terminal use the following commands. `LAB_ENGINE` selects `chromium`, `firefox` or `webkit`.

```sh
npm run test:line-saving
node tests/line-saving.mjs --pictures
node tests/line.mjs
```

The optional images are written under `.local/line/`. To run the older case, serve the `docs` directory from a separate v0.17.0 checkout on a different port, point `LAB_URL` at its root and run the **current** `node tests/line-saving.mjs --baseline`. Use a disposable test context. The old run deliberately abandons work. The [data checks](../../tests/draft.mjs) cover bad records, stale generations, denied access and the size limit.
