# Undo a turn, resume a game

Pick an action with a consequence. Move a wagon to another siding, choose a line of dialogue, equip a tool or spend a key. State what the player expects to recover and where the promise ends. For an online game, use the authority's rules. A local undo cannot retract another player's result, a real purchase or a sent achievement.

## Name the boundary

| Moment | Persist | Reconstruct or discard |
| --- | --- | --- |
| Preview | Last accepted turn | Highlight, pointer, drag ghost, tooltip, pending sound |
| Commit | New logical state, consumed resources, turn number and relevant random state | Motion between endpoints |
| Victory | Completion and any durable award with its identity | Confetti, stamp and camera move |
| Undo | Restored position, redo branch if promised and current history cursor | In-flight callbacks, old selection and stale hints |
| Resume | Loaded version and restored commitments | Rebuild the view, input ownership and focus from current information |

A move from one inventory to another is one transaction. Validate source identity, available count, destination and authority together before changing either count. For a rejected drop leave the item at its original position. For a successful one, the inverse restores the original slot, stack, resource and any affected state. A cancel needs no history entry. Offer a [route without a drag](selection.md).

Choose which effects survive reversal. For example, record a solved job once even if the player undoes the last move to try a shorter route. A redo must not pay a second prize. For an action game that respawns instead, say which inventory, region, checkpoint and enemy changes are retained. Check the first playable frame after restoring.

## Keep the transition independent of the display

[turns.mjs](../scripts/turns.mjs) keeps small frozen JSON snapshots and commands. Provide a deterministic, side-effect-free transition and a state validator. Return null to reject a command. Use plain JSON records, arrays, strings, booleans and finite numbers. Capture random choices or store a deterministic generator state. Do not put scene objects, promises, real clocks or storage writes inside the transition.

```js
import { TurnLog } from './scripts/turns.mjs'
const start = { left: 2, right: 0 }
const settings = {
  rules: 'shed/1', initial: start, keep: 64,
  valid: s => [s.left,s.right].every(n => Number.isSafeInteger(n) && n >= 0)
    && s.left + s.right === 2,
  step(s, n) {
    if (n === 'restart') return start
    if (n !== 1 && n !== 2 || n > s.left) return null
    return { left: s.left - n, right: s.right + n }
  }
}
const run = new TurnLog(settings)
const pending = run.revision
console.assert(run.apply(1, pending))
console.assert(!run.apply(1, pending))
console.assert(run.undo() && !run.apply(3) && run.redoCount === 1)
const resumed = new TurnLog(settings)
resumed.restore(JSON.parse(JSON.stringify(run.capture())))
console.assert(resumed.redo() && resumed.current.right === 1)
console.assert(resumed.undo() && resumed.apply(2) && resumed.redoCount === 0)
console.assert(resumed.apply('restart') && resumed.undo() && resumed.current.right === 2)
```

Use `revision` to invalidate a press or an animation callback within this instance. Also check the session or owner when replacing the instance. The last `keep` accepted commands can be undone. Older commands fold into a base state. A valid branch discards only the abandoned future. Restart is a command here so the player can undo it.

On load, check the **whole** packet before installing anything. The helper validates the base, replays even the redo tail and checks the saved visible and final states. A rule or schema change requires a deliberate migration. Replayed commands never grant rewards. A state guard must verify domain rules, including unique item IDs and legal balances. This is a consistency check for a local save. It cannot establish the origin of a record.

If validation cost grows too large, separate the most recent working history from a periodic checkpoint. Measure encode time and memory using large real saves. Change the UI promise if you trim history.

## Enter from a link without losing a save

An invitation to a challenge, a daily puzzle or a replay is another way to start a level. Check it against the same replacement rule as the stage selector. Test it with an unfinished level, a completed one and an invalid link.

1. Load and validate the last save first. Resolve the destination to a known local ID and a supported set of rules. Treat names and parameters as data. Avoid allowing an arbitrary file, command or rich text in a link.
2. When accepting would discard progress, show the old and new destination, what stays, and a way to keep playing. Do this before persisting even a hint, option, or automatically selected move under the new ID. A preview can live in its own slot.
3. Dismiss with Back or the same control used to enter. Check the old progress, rewards, input device, focus and any generator history. Reload or reconnect. Consume one-shot instructions on a handled link so a reload cannot silently restart the challenge.
4. Repeat after accepting. Undo, pause and reload. If two instances can save to one slot, check the version before writing or give each a separate slot. A confirmation inside one instance cannot protect against stale writes from another.

The [tea service check](https://github.com/dlcksghl159/realism-lab/blob/main/tests/house.mjs) opens a numbered table over a half-played one, declines and checks the original serialized save byte for byte. Then it accepts a new one and reloads. The browser demo assumes a single active writer.

## Keep a known good checkpoint

[checkpoint.mjs](../scripts/checkpoint.mjs) expects a cell with `read()` returning an exact string or null and `swap(expected, next)` atomically replacing that string only if the old one still matches. Use a dedicated database with `indexedCell('your-game', 'profile-id')` in a browser. The example below runs locally with one in-memory test cell.

```js
import { openJournal } from './scripts/checkpoint.mjs'
let bytes = null
const cell = {
  read: async () => bytes,
  async swap(old, next) {
    if (bytes !== old) return false
    bytes = next
    return true
  }
}
const valid = s => s.version === 1 && Number.isSafeInteger(s.turn) && s.turn >= 0
const first = await openJournal(cell, valid)
const other = await openJournal(cell, valid)
console.assert(first.status === 'empty')
const saved = await Promise.all([first.put({version:1, turn:3}), first.put({version:1, turn:4})])
console.assert(saved.every(v => v === 'saved'))
console.assert(await other.put({version:1, turn:9}) === 'conflict')
const reload = await openJournal(cell, valid)
console.assert(reload.snapshot().turn === 4)
```

- Capture the whole profile, including any turn packets, after the decision. Use a synchronous validator returning true only for a complete compatible payload. Catch both immediate validation errors and rejected promises. Keep playing in memory on failure. Show the last confirmed save separately from current progress.
- Writes from one journal execute in submission order. A competing writer produces `conflict` and no replacement. Offer reload or a separate copy. Do not treat a stale callback as proof the latest state is saved.
- With `recovered`, the newest payload is invalid but its previous payload passed. Keep the slot read-only until a player knowingly accepts replacement with `acceptPrevious()`. If a newer game version may own the slot, prefer launching that version. With `unreadable` preserve the original and offer a fresh, separate profile.
- Both payloads share a storage record. A malformed outer record, quota failure, revoked permission or storage loss may defeat both. A local journal is no substitute for a separate backup or a cloud conflict policy.
- Test lifecycle boundaries. A browser can close without a final event. Checkpoint at useful decisions. Pause input on [visibility change](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) and recheck the session on return. Wait for the [transaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction) before displaying success. A [storage limit](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) is a normal failure path.

## Reload while the save is pending

The selected item, accepted game state and last confirmed save can be three different things. Hold one write while the player makes a second choice. Delay the first success until the second choice is visible. Keep focus and control bounds stable and label only the latest confirmed choice as saved. A [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) can report a long wait without moving focus.

Try a normal return and an actual refresh. Read the stored state independently before reopening. A [leave warning](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) may never appear. If a small in-progress board is worth recovering, bind the temporary copy to the previous state, version and revision. Validate all of them again. Offer a choice only when the old slot still matches. Recheck inside the transaction if the player accepts. Test a second writer **while the offer is visible**. Keep an explicit practice run isolated.

The [Orchard Line experiment](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/save.md) delays database open and the completion reply separately. On the browser path, budget the synchronous work and size of any temporary copy. Closing a tab, losing storage access or changing profiles can leave only the last completed transaction.

## Test a destructive change between request and commit

For a deleted slot, spent resource or replaced checkpoint, keep the old state recoverable while the write is unresolved. Show progress. Prevent a second incompatible action during that window. Support closing the panel. If the operation aborts, preserve the previous entries, explain the failure and offer a retry. On completion, clear stale results, cached links, previews and completion flags together.

In a disposable test profile, stop at request success **before** transaction completion. Check the UI and a second action. Resume one run and abort the other. Reopen, reload, retry, then make another save. Test the memory-only path separately. [Reedlight's test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/clear.md) reproduced an empty album that restored a photograph on reload. Browser IndexedDB uses the transaction's [complete event](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event) to signal a commit. A remote service may also need a durable operation ID to reconcile an ambiguous response.

## Adapt to the project

| Engine | What to verify |
| --- | --- |
| Godot | Store player data under [user data](https://docs.godotengine.org/en/stable/tutorials/io/data_paths.html). Resolve owners before [restoring children](https://docs.godotengine.org/en/stable/tutorials/io/saving_games.html). Check [undo merge rules](https://docs.godotengine.org/en/stable/classes/class_undoredo.html) if combining one continuous gesture. |
| Unity | Test the [persistent location](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Application-persistentDataPath.html) across builds. Round-trip actual [serializable fields](https://docs.unity3d.com/jp/current/ScriptReference/JsonUtility.html) on the target. Measure [preference saves](https://docs.unity3d.com/jp/current/ScriptReference/PlayerPrefs.Save.html) away from critical input. |
| Unreal | Pair [async writes](https://dev.epicgames.com/documentation/unreal-engine/saving-and-loading-your-game-in-unreal-engine) with a slot, player and revision. Check the actual final record after an older save finishes late. Debounce or serialize writes to the same slot. |
| Desktop sync | Check [profile paths and sync](https://partner.steamgames.com/doc/features/cloud?l=english) after offline progress on two machines. Device settings and campaign progress may need different scope. |

## Break the happy path

Pause before selection, after validation, halfway through motion, after a reward and during a write. Resume, repeat the previous command and trigger an old completion. Confirm a single inventory total, an honest save indicator and a usable place to continue. Test a loaded undo branch with a rejected move, a new move and another reload. Compare commands in the [replay guide](replay.md) when a restored run diverges.
