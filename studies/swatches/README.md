# The moth keeper’s palette

[Try the portrait](https://dlcksghl159.github.io/realism-lab/swatches/) · [Open the local file](index.html) · [Plan](plan.md) · [Source notes and replay](fieldwork.md)

A [player writing in German](https://eu.forums.blizzard.com/de/wow/t/lila-hautfarbe-bei-draenei-hilfe/153005) wanted purple skin, wanted to avoid blue and asked for the number for black hair. Replies differed about whether a dark shade was black or green. That changes the design question. **What can someone choose by name, repeat by number and verify on the actual character?**

In this original palette **S26, S37 and S51** are purple. **H08** is black. Those are the artist’s descriptions for this portrait. The numbers apply only here.

![An illustrated moth keeper holds a golden moth. The two paint trays have six labeled shades each. S26 Purple and H08 Black are checked.](portrait.webp)

## Try a different purple

1. Choose **S51 Purple** and **H08 Black**. Save the pair. The page address now carries both codes.
2. Preview S26 instead. Change to moonlight. Both skin shades are called Purple. Restore the pair and check which one returns. The light stays where you set it.
3. Open **Compare the controls**. Hide the numbers and sort the chips. Then bring the numbers back.
4. Make black hair unavailable. The [old portrait](https://dlcksghl159.github.io/realism-lab/swatches/?look=S51-H08&short=1) can still be shown. To save a new pair, choose another hair color explicitly or restore the supply. The tool keeps the old receipt until you save.

The comparison changes visible captions. Accessible names still give the code and local color name in every mode. Tab moves between groups and the arrow keys change a preview. Only **Save pair** writes a new pair to the address.

## A family and an exact shade are different requests

With only the visible words on the chips as evidence, unlabeled chips leave the request open. Short captions identify all three purple and black pairs, but two share the same words. No amount of reading “Purple” will tell a friend which one to pick. A number becomes useful once someone knows what it means.

A [scripted reader](measure.py) saved each possible pair three ways and [replayed the receipts](repeat.tsv). The name rule takes the first match. The alternate order sorts each tray by its public numbers. The paints never change.

| What the receipt kept | Original order | Sorted order |
| --- | ---: | ---: |
| Position in each tray | 36 / 36 | 0 / 36 |
| Short color names | 30 / 36 | 30 / 36 |
| Public codes | 36 / 36 | 36 / 36 |

These are exact recoveries. Positions work perfectly while the trays stay fixed. This particular sort moves every shade in both trays. Twelve name receipts admit two answers each. Taking the first one happens to recover six of those twelve. All three broad requests still succeed by name. A unique descriptive name per shade could also distinguish the two purples within one language.

## A correct receipt can hide a wrong portrait

For the [reserved trial](paint.tsv) we exchanged two rows in the artist’s paint table. The controls, chip colors and saved codes stayed put. On the left, a renderer still uses the old row number for H08. On the right, the renderer looks up H08 in the current table.

![The left curl uses dark green in both lights. The right curl uses black. All four portraits have the same saved codes S51 and H08. Top row neutral, bottom row moonlight.](repacked.webp)

The wrong lookup passed every receipt and chip check. **24 of 72 portraits used the wrong hair paint**, covering all six skin shades, both exchanged hair shades and both lights. No skin sample changed. Looking up the current paint by code brought all 72 portraits back to their original pixels.

An extra check after the trial tried naming each correctly painted area by the nearest unlit chip in RGB. It recovered all 12 codes under neutral light and [only four in moonlight](relabel.tsv). S37 light purple was assigned S14 blue. H45 dark green was assigned H08 black. This is a failure of that particular lookup rule. It tells us nothing about which colors a person sees.

## What to ship

Print a localized shade name on the chip. Add a stable code when people need to share an exact choice or recover it across edits. Keep the same code attached to the artist’s paint through sorting, lighting, saving and loading. If an option disappears, name what is missing and give the player a way back. Check one final rendered patch against an independent art reference.

No people were timed or scored. The preview reversals were scripted. Whether the words fit a particular reader’s vocabulary, or whether the preview gives them confidence, needs observation with that reader.

[Evidence, engine details and reproduction](fieldwork.md) · [Catalog](catalog.tsv) · [Results](totals.tsv) · [Read-only check](check.py)

Original code is [MIT](../../LICENSE). Writing, artwork and data are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) by Realism Lab.
