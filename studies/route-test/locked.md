# Two lists before opening the reports

**30 December 2026.** The [question sheet](plan.md) preceded these four pages. The pages and [scores](manuals.tsv) precede the individual game reports. The aggregate query sizes were visible. We used the current publisher pages with the versions indicated below. This is a present-day reading exercise. A guide may have changed since a report was filed. No text from search snippets or related pages was scored.

## Game implementation

- The [SDL 2 text tutorial](https://wiki.libsdl.org/SDL2/Tutorials-TextInput) gives the start of a text session (A), temporary versus committed input (C), positioning support for the candidate list (D) and the selection and cursor within a composition (H). The initial slash-separated URL failed. The wiki uses a hyphen in this page name. The page gives weaker leads on activating a mode (B), using a list (E), committing (F), stopping entry (I) and interception of keys (J). It leaves the particular commit key and what happens to a conflicting game shortcut open.
- The [Godot 4.4 LineEdit reference](https://docs.godotengine.org/en/4.4/classes/class_lineedit.html) distinguishes focus and edit entry (A). Its methods distinguish pending input and cancellation (C, G). Its composite-character editing and limits directly support K and L. Submission by Enter and applying IME text are described separately (F, weak). Ordinary caret movement, focus changes and control shortcuts are weaker support for H, I and J.

**Run A, C, H** after the routine. Open a field in the intended mode, observe a temporary reading change and check the insertion point within it. A and C have two direct pages. H beats four other one-page leads by its additional weak support.

## Operating the keyboard

- [Microsoft's Japanese-language IME instructions](https://support.microsoft.com/ja-jp/windows/hardware/input-devices/microsoft-japanese-ime) cover Windows 10 and 11. They give keys for switching modes (B). In the conversion table, successive Space presses can convert, open the list and move the selection (E). With a candidate focused, Enter selects it (F). Enabling Japanese input and the account of converting a reading weakly motivate A and C. The instructions cover multiple key templates. Keep the active one with a reproduction.
- [Apple's Simplified Chinese shortcut page](https://support.apple.com/zh-hans/guide/chinese-input-method/cimkeys36647/mac) gives keys for changing input methods including Pinyin (B) and requesting a set of candidates (E). It gives weaker leads for A through switching methods, G through undoing a substitution and J through the warning about shortcuts and keyboard layouts. Undoing a previous replacement might affect a different stage from cancelling a pending one.

**Run B, E, F** after the routine. Switch input modes, visit the list and accept a candidate with the keyboard. B and E have two direct pages and F only one. A physical key that does two jobs is a lead. These pages do not establish that an application receives a particular event.

## How the list could change

Neither primary cutoff has a tie. Counting all weak support as direct creates a six-way choice among A, C, F, H, I and J for the implementation route. The keyboard route then selects A, B and E. The implementation check A and keyboard check B test different transitions. Treating a mode change as a field opening would blur that distinction.

The four pages differ in length, audience, platform and purpose. A test omitted from one short page may be fully documented elsewhere by the same publisher. Only one manual directly specifies confirmation by key in this reading. A broader reading of Godot's submit behavior or SDL's candidate operation deserves inspection after scoring.
