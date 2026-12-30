# Can a creator reach a check we already have?

A Korean search for `스틱 하나` in the browser offers a metal material exercise. The letters for stick occur inside the word for plastic. A separate test for using one stick to walk and aim already exists in the installed materials. Those 33 short exercises are absent from the reader. The [previous attempt at broader search](../first-route/) also put many weak matches first.

## Two different tasks

1. **Looking up a known check.** Can I find an item by the title I saw in the guide? Test every local title in all nine editions in its own collection. Compare the website and the offline HTML, then the optional command-line entry for the same collection. Include language changes and links back to the appropriate exercise, technical guide and local tool. Report duplicate titles separately. This task can be checked mechanically.
2. **Finding a first action from a symptom.** Could a suggested action help me make the decision even if I never saw its title? Write down what we need to observe and a working comparison before ranking. Keep these cases separate from the title tests.

Development cases include all published exercises, [Doors](../doors/), [First Route](../first-route/), `스틱 하나`, `블루투스`, `패드 두 개`, `Bluetooth`, `two controllers`, the small-diagonal example and the camera framing exercise. Use them to improve the reader. They cannot establish success on new requests.

## New requests

Ask three collectors in fresh assistant contexts for four cases per writing edition. They cannot inspect the project. They can use public web sources. Each gets three editions. Keep the requests and source list closed until publication of the candidate matching logic, any changes to the exercise text and the baseline. Record the collection instructions. Collectors should report only counts to the implementer. If a case is revealed early, flag it as development.

- **External.** Seek a first-hand report in the given language about input or feedback and another about visuals or movement. Take the first concrete source the collector can read for each slot. Record the original fact separately from our proposed test. Retain sparse and difficult cases. Record any missing, duplicate or unsupported source. Verify support before scoring the results. Searches are our own paraphrases, not a sample of real search traffic.
- **Prompted.** Write two additional original requests on supplied topics that seem close to existing exercises. The implementer knows these topics in advance. The collector decides the question. Report these separately even if an outside source happens to concern the same issue.
- Each gets a short search in the writing edition, a full request, one observation and a comparison that should still work. The **short search** is the primary input. Pass it unchanged with an explicit language. Show the full request in review. The full sentence as search input is a secondary check of list coverage only.

## Budget and scoring

Give each method up to three results. Compare the current Checks list, the same filter with the 33 tests added, the new Checks list and the existing optional `start.mjs` with all field notes. Also report the reader's Prompts list separately. For the old filter run the actual archived reader or verify its equivalent against the archive. Check the candidate with an actual browser. Report result gaps separately from query failures. A search returning no results cannot receive a wrong first result.

Show two new independent AI readers each request, observation, comparison and the pooled, deduplicated candidate texts in shuffled order. Hide the method, rank, filenames and other reader. They should judge the text visible after choosing an entry, without following other links. Keep the reasons and each reader's vote.

- **Direct** gives an action or change and an observation that could distinguish the reported failure. A concrete test of the same mechanism in a different scene can qualify.
- **Partial** checks a relevant part, without separating the alternatives yet.
- **Off target** would send the creator to investigate another problem or need an invented connection to become useful.

Report how often both readers agree on a direct result first, on at least one **same** direct result in the first three, and on an off-target first result. Count disagreements. Show per-case gains and losses relative to the old Checks list. Report disagreements separately from empty lists. Cases share authors, languages and often mechanisms. Do not infer human satisfaction, independence or a population advantage.

## Decision

Ship access to all the exercises if every unique title can be found first with a stable link and the original paths and ordinary keyboard controls still work. Prefer the new ordering for symptoms if it adds at least two jointly direct results in the first three on the external set, loses none and adds no jointly off-target first results compared with the current Checks list. Otherwise preserve the existing order for ambiguous cases, offer specific title and phrase matches first and leave broader guesses opt-in. Report any post-comparison changes separately. Never present a word match as a diagnosis.
