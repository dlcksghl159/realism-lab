# Can six reports settle a choice across a whole shortlist?

[The German test](../preis/reach.md) had just one chance to improve on checking type in every game. This time choose the evidence before spending the calls. Keep **every eligible game** in the comparison even if we never open its report.

Written on 31 December 2026 after the festival and German results. We saw the Japanese list, its direct store links and one overlap. We have yet to request a new store label or Deck report.

## One question per game

Use the two juried fields for visual and sound design in the [Japanese BitSummit 2025 nominations](https://bitsummit.org/%E3%80%8Cbitsummit-the-13th%E3%80%8D%E3%82%A2%E3%83%AF%E3%83%BC%E3%83%89%E3%83%8E%E3%83%9F%E3%83%8D%E3%83%BC%E3%83%88%E4%BD%9C%E5%93%81%E7%99%BA%E8%A1%A8%E3%81%AE%E3%81%8A%E7%9F%A5%E3%82%89%E3%81%9B/). Set aside the audience votes. The [roster](finalists.tsv) follows the organizer's order, seven games per section.

Our new rule sends a visual nominee (V) to **type** and a sound nominee (S) to **button symbols**. Will lettering survive when the image shrinks? Can someone acting on a sound find the pictured button? The award subject is a guess about which test to prioritize. It cannot establish that a game times actions to sound or uses stylized text.

The rule has to find strictly more reviewer warnings than **each** of two alternatives on the whole field, even after removing any one game.

- Use the controller label. Check type on games that advertise full controller support and symbols elsewhere.
- Check type throughout. This was the stronger fixed choice in the [first study](../portable/).

## Two public decisions

First publish this plan and the roster. Use only the linked base game IDs. Exclude repeats within this roster after the first appearance, all IDs in the [festival](../portable/choices.tsv) or [German](../preis/choices.tsv) sheets, the five [pilots](../portable/before.md) and the other Peppered (1213600). The organizer's ID can follow a rename. Make one US English Steam `appdetails` request for basic details and categories per remaining ID. Exclude failed requests, missing categories and games listed as demos, playtests or other products. Record each reason. Never replace a title. Use category 28 for full support.

Then publish the assignment sheet and the initial choice of calls before opening any new reports. Spend at most **six** Deck requests in total. Each title costs one attempt, including errors. Use only the [original two pairs of Deck tokens](../portable/before.md#two-questions). Missing, conflicting, failed and unopened findings remain unknown.

## What could a set of calls establish?

A warning for the chosen question scores one, a pass zero. For each rival separately, subtract its score from the new rule's on each game. The difference is exactly zero when they choose the same question. Otherwise it can be −1, 0 or +1.

For each rival, sum the differences and subtract the largest positive difference, or zero if there is none. This is the worst margin after removing at most one game. Take the smaller of the two margins. The worst deletion can differ by rival because the lead must hold against **each** rival for **every** deletion.

For the lower bound, fill any missing answer for the new rule with a pass and any missing opposite answer with a warning. Reverse these fillings for the upper bound. Use each game's two values consistently across the three rules. Both rivals, whenever they differ from the new choice, must choose the same opposite question. The two worst margins therefore reach their lower bounds together. The upper bounds also coincide in one completion.

For any proposed set of calls, compute the **best lower bound** it could achieve. Give the new rule a warning and its opposite a pass in every newly requested game. Keep observed answers and apply the worst filling to everything still unknown, including earlier incomplete reports. A positive result means these calls could settle the choice even if every remaining blank worked against it.

## Select and stop

Compare six slots alternating V and S from the top of the eligible lists, starting with V and continuing down either remaining list, with the best set of six. Use fewer slots when the field is smaller. This comparison costs no reports. Count all sets that could establish a lead.

Before each request, including the first, apply these tests in order.

1. Stop for success if the lower bound is positive.
2. Stop for failure if the upper bound is zero or negative.
3. Enumerate sets of remaining calls up to the remaining budget. Skip games where all three rules agree. If the best attainable lower bound is zero or negative, stop as **unresolved within budget**.
4. Prefer the highest attainable lower bound, then the highest sum of the two attainable lower margins, then fewer calls, then the lexicographically earliest set of roster positions. In that set take the first game differing from both rivals if possible, otherwise the first by roster order. Open only that report and repeat.

Publish the trajectory including unused slots. Do not infer how many warnings are present in unopened games or how often players have trouble.
