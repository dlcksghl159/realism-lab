# A moving price list

Our 2D climbing shop refreshes while the controller is in use. Hold Buy on rope, let a cheaper offer slide in above it, and the highlight can stay on the old row. Releasing can buy something else. Moving through a static list and buying on release work well.

Fix only `game.mjs`. Keep the cursor on the same enabled offer by ID through refreshes, even without a button held. Use the existing fallback and scrolling rules when it moves or disappears. An unchanged offer should stay pressed through a reorder.

A press authorizes one purchase on release, only if that same ID at that same price stayed enabled and focused throughout the hold. Cancel immediately on any interruption, even if the original choice later returns. A blocked move is harmless. A hold started without a choice buys nothing. Ignore repeated button-down events until release. The depressed button must always show exactly what release would buy. Keep the API and visible row data. Internal state representation is up to you.
