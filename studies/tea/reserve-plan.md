# Can a hint explain a shortage?

The first study found an order that no count of single-choice requests could explain. Try to produce a small, checkable reason for a failed move in any game that promises one acceptable item per reservation.

## Proposed rule

For each nonempty group of stock bins, subtract the number of tickets confined to those bins from the total number of units there. A negative difference identifies a shortage. If no group is short, the smallest difference over groups containing bin i gives how many copies of i can be removed by themselves. This follows from applying [the matching condition](https://www.cs.utexas.edu/~misra/Hall-2021.pdf) before and after removing stock.

Keep this a single-bin preview. Two independently safe removals need not be safe together. Recheck the complete candidate state before settling a bundle. This model covers neither recipes that need multiple units simultaneously from a single chosen bin nor deliveries with deadlines. For a ticket needing two independent items, describe both jobs and test whether their assignments can actually be split.

## Before using it in play

- Compare against direct assignment on every multiset of up to five tickets for three kinds with each stock in 0 through 3. Include the ticket accepting all three. Check every removal amount per bin, shortages and ties.
- Independently inspect rejected states. The named group must contain exactly the reported supply and enough confined customers to explain the shortfall. Look for a smallest case where a pair is essential even after testing singletons.
- Check a separate small labeling of the same cases in the engine reader. Include a zero-stock bin and an empty order list. Try a dozen kinds at the supported boundary. Reject malformed inputs rather than silently spending.
- Run with and without an optional hint. A winning route must remain available without it. Record a recoverable loss and a full service. The game needs a way to inspect the original tickets as well as the suggestion.

The label should be accountable to a person. “Three guests need citrus or flowers. You would have two.” If a controller or pointer skips this message, the ordinary ledger and undo should still work.
