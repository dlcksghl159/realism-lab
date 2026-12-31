# What the two cues leave out

The [earlier study](../patch-notes/again/) followed 20 repairs through 108 entries. The most useful disputed match concerned a menu closing and a tool taking effect. A second patch added no cases under the rule requiring the same visible fault. Here we ask whether a single new check would discriminate between an approved result and a conflicting one.

## Why these examples?

The **repair** cue pairs [OpenTTD 13.2, line 15](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt#L15) with [the lab's Tab test](https://github.com/dlcksghl159/realism-lab/blob/a46666b296995152a1d9a0a35d6f032cbd281ec7/studies/patch-notes/again/openttd-13.2.tsv#L3). The developer reported the focus rule. The lab chose the key.

The **developer example** cue combines two separate examples. An [osu! framework change](https://github.com/ppy/osu-framework/pull/5658) describes a disabled item dismissing a menu. A [different check](https://github.com/ppy/osu-framework/blob/5b63f685ccf45aaecb2bbd89d49f702ac2ffe022/osu.Framework.Tests/Visual/UserInterface/TestSceneClosableMenu.cs#L110-L126) watches the selected item and an underlying input handler. This cue has a closer connection to the game under study. The cues also differ in input device and observed result. The comparison applies to these exact prompts.

## Calibration key

Withhold this page from readers. After the main and later choices are locked, give both routes the same four situations with the role and property supplied. Replace row labels with opaque IDs. Hide the last column. Each row starts fresh.

| Situation | Role | Property | Required |
| --- | --- | --- | --- |
| Open a closable menu and submenu. Click a leaf with no action. | parent menu | open | true |
| Open the same menus. Click a leaf with an assigned action. | parent menu | open | false |
| Click a working menu item above a mouse handler. | item action | fired | true |
| Click a working menu item above a mouse handler. | underlying handler | fired | false |

The [menu checks](https://github.com/ppy/osu-framework/blob/5b63f685ccf45aaecb2bbd89d49f702ac2ffe022/osu.Framework.Tests/Visual/UserInterface/TestSceneClosableMenu.cs#L44-L94) include a case where the action becomes available during navigation. Keep the action fixed for these controls. The handler check establishes whether an action fired. Its boolean leaves the number of calls open.

## Vocabulary for every reader

Use `true` or `false` for a boolean. The role is the named object, action or input on the card.

| Property | Meaning |
| --- | --- |
| open | Logically open |
| visible | Shown on screen |
| active | In its active state |
| enabled | Available for use |
| focused | Holds input focus |
| selected | Currently chosen |
| fired | Action occurred |
| handled | Input was consumed |
| count | Number observed, as a nonnegative integer |
| value | One alternative explicitly listed on the card |

Give readers only the vocabulary, the [shared instruction and their cue](before.md#same-budget-different-evidence) and their current cards. Keep source links, labels, keys and interpretation out of the handoff.
