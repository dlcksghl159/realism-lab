# Why each report counted

[Scoring instructions](plan.md) · [Manual choices](locked.md) · [Original scores](primary.tsv)

We used the title and opening description only. A point needs a reported operation and an effect in the stated phase. **Possible** includes a close operation with an unspecified phase. A general inability to type may warrant the routine check Z, but it leaves a final committed field unspecified. A dash in both columns also covers a real problem outside all thirteen checks.

## DDNet

| Report | Judgment |
| --- | --- |
| [1008](https://github.com/ddnet/ddnet/issues/1008) | **B.** Activating Fcitx works. A second shortcut to switch the active layout in the client fails. The text control itself is unspecified. |
| [3185](https://github.com/ddnet/ddnet/issues/3185) | Possible F, G, I. After typing in Chinese, further text can be appended but sending and leaving with Escape fail. We cannot tell whether a conversion is still pending. |
| [4397](https://github.com/ddnet/ddnet/issues/4397) | Possible D, E. A relayed report describes missing candidates in fullscreen. It gives neither a position after moving the caret nor a navigation sequence. |
| [4888](https://github.com/ddnet/ddnet/issues/4888) | Possible A, H, I, K. Try Backspace after entry and open chat again after sending. The written account leaves the visible symptom and stage of deletion unclear. A proposed buffer cause is speculative. |
| [6668](https://github.com/ddnet/ddnet/issues/6668) | Crash attributed to Chinese input. No operation isolates a step. This ID also matched the language query. |
| [10090](https://github.com/ddnet/ddnet/issues/10090) | **J.** With an IME, Shift can remain active in the game after physical release, affecting navigation and bindings. The explanation for why is tentative. |
| [1030](https://github.com/ddnet/ddnet/issues/1030) | Possible Z. Japanese entry is reported broken with no more specific step. |
| [2019](https://github.com/ddnet/ddnet/issues/2019) | Changing font coverage. |
| [2593](https://github.com/ddnet/ddnet/issues/2593) | Unifying fonts and concerns about rendering cost. |
| [2810](https://github.com/ddnet/ddnet/issues/2810) | Delay receiving another player's message. |
| [4192](https://github.com/ddnet/ddnet/issues/4192) | A recording fails for a name containing Chinese characters. No text-entry failure is described. |

## Luanti

Earlier reports use the former project name Minetest.

| Report | Judgment |
| --- | --- |
| [10099](https://github.com/luanti-org/luanti/issues/10099) | Possible Z. Unable to type in two scripts in chat. |
| [9198](https://github.com/luanti-org/luanti/issues/9198) | Font fallback and display. |
| [10466](https://github.com/luanti-org/luanti/issues/10466) | Possible Z. Sending fails in a modified chat path. The opening text leaves where the string failed unspecified. |
| [10634](https://github.com/luanti-org/luanti/issues/10634) | Possible Z. Both entry and display are reported broken. |
| [12200](https://github.com/luanti-org/luanti/issues/12200) | Possible Z. An issue with text of variable width is reported in the field. The written symptom does not identify what went wrong. |
| [12909](https://github.com/luanti-org/luanti/issues/12909) | Possible Z. Unable to enter Chinese in the chat field. |
| [13813](https://github.com/luanti-org/luanti/issues/13813) | The field displays the intended characters. The returned message loses them. This is an explicit miss in a test that ends at the field. |

## Decision at the extension gate

Only two of the 18 opening reports receive any direct mark. The implementation route gets zero primary matches. The operating route gets one (B), all on one input framework in one client. J belongs to neither list. No direct report distinguishes the lists in the language stratum. The [scope](scope.md) calls for both reserve projects. We kept these judgments before opening their indexes.

## Extension

We applied the same screen to the two reserve projects. [Scores](extension.tsv) keep this second opening separate.

| Report | Judgment |
| --- | --- |
| [osu! 3326](https://github.com/ppy/osu/issues/3326) | Possible Z. Polish input by typing fails where paste works. No explicit point of commitment. |
| [osu! 11573](https://github.com/ppy/osu/issues/11573) | **A, B.** Compare opening fields with a different input method already selected and changing it during use. Even changing back can leave the fields unresponsive. Possible Z. |
| [osu! 25851](https://github.com/ppy/osu/issues/25851) | **C.** Text in a field on Android appears only after IME confirmation. |
| [osu! 28255](https://github.com/ppy/osu/issues/28255) | Special field with a different candidate policy. Outside the chat and naming task. |
| [osu! 28274](https://github.com/ppy/osu/issues/28274) | **F, B.** In a Windows Vietnamese Telex example, Space fails to finish the word. A switch back to ordinary input leaves keys ineffective. Possible K since deletion is mentioned but the relevant text units are unspecified. The opening does not establish the proposed library cause. |
| [osu! 31441](https://github.com/ppy/osu/issues/31441) | Possible A, J. Relative mouse motion changes behavior with an active IME. This needs a pointer interaction beyond the named typing tests. |
| [osu! 3230](https://github.com/ppy/osu/issues/3230) | Possible Z. An unspecified Korean input problem in chat. |
| [osu! 3328](https://github.com/ppy/osu/issues/3328) | Installation failure. |
| [osu! 8439](https://github.com/ppy/osu/issues/8439) | **F, Z.** A Japanese word fails to appear after Enter. Switching the IME off and typing an ordinary letter reveals both. The routine already checks for the missing final word. |
| [osu! 11838](https://github.com/ppy/osu/issues/11838) | Kana rendering in displayed metadata. |
| [osu! 14837](https://github.com/ppy/osu/issues/14837) | Wrapping a displayed comment. |
| [osu! 22857](https://github.com/ppy/osu/issues/22857) | Missing or clipped characters in the game. No typing operation. |
| [OpenRA 19318](https://github.com/OpenRA/OpenRA/issues/19318) | General request for Chinese support without a field or action. |

The extension ties at two reports each. The shared one is 11573. The separate ones are 25851 and 28274. All three are from the same project. A single issue already covered by Z would give F another point if we also counted checking the same final word again.

## After the first two comparisons

The [sensitivity plan](stress.md) opened [all remaining eligible reports](rest.tsv) in the same osu! strata. These were outside the scored sample.

| Report | Judgment |
| --- | --- |
| [9177](https://github.com/ppy/osu/issues/9177) | Possible B, J, Z. A method switch during play affects Escape and subsequent search. The switch begins outside the field. |
| [17231](https://github.com/ppy/osu/issues/17231) | **F.** The title names pressing Enter while composing and a premature send. The opening provides little beyond that. This precise lead was missed by the rank sample. |
| [28261](https://github.com/ppy/osu/issues/28261) | General report of regressions. The opening points elsewhere for the details. |
| [30919](https://github.com/ppy/osu/issues/30919) | **D.** The reported location of an IME popup changes incorrectly with display scale. We accept changing the field's scale as a placement test. |
| [2954](https://github.com/ppy/osu/issues/2954) | Possible C, Z. Unwanted letters when typing in Chinese. Pasting works. The moment of commitment is unclear. |
| [3281](https://github.com/ppy/osu/issues/3281) | Installation failure. |
| [4556](https://github.com/ppy/osu/issues/4556) | No specific typing operation. |
| [8388](https://github.com/ppy/osu/issues/8388) | Which form of a song title appears. |
| [9118](https://github.com/ppy/osu/issues/9118) | Possible Z. The concrete failure comes after saving and trying to open the tournament client again. |
| [13650](https://github.com/ppy/osu/issues/13650) | Wrong translation variant after changing the interface language. |
| [13843](https://github.com/ppy/osu/issues/13843) | Regional glyph forms in the interface. |
| [22625](https://github.com/ppy/osu/issues/22625) | Clipping in the setup wizard. |
| [25231](https://github.com/ppy/osu/issues/25231) | Rendering issue without a typing step in the opening text. |

Three [index returns](index.tsv) failed the exact title filter. In [DDNet 2584](https://github.com/ddnet/ddnet/issues/2584) the term is part of a macro, preceded by an underscore. The request could prompt an activation test, but it supplies no specific failing step. The plural phrase in [osu! 4201](https://github.com/ppy/osu/issues/4201) and [23945](https://github.com/ppy/osu/issues/23945) concerns touch or pointing devices. None earns a direct point.
