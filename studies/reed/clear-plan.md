# Is the journal clear?

In Firefox an immediate reload after the interface showed zero photos once restored all three required entries. The journal at `3279774` clears memory before the IndexedDB transaction completes. A timing-sensitive reload alone makes a poor regression test.

In a fresh Playwright profile, trigger a real clear of one generated portrait. From the success callback of the clear request, queue harmless reads inside the same transaction to keep it open until the test releases it. Observe the visible photo count, preview, disabled state and access to the old entry between request success and transaction completion. Finish one transaction and abort another. Test a reload, retry and deliberately unavailable storage. Use Chromium, Firefox and WebKit. Observe the original and revised result separately.

The interface should indicate progress while the write is unresolved. Confirm deletion only when the transaction completes. Preserve the pictures and the option to retry after an abort. While the journal changes, new photos must neither disappear into the old set nor race a second clear. Test that another shot works afterward. Avoid blocking normal camera input and the ability to close the journal.
