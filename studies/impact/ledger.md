# Give four readers the same strike

[Plan](ledger-plan.md) · [Rules and error counts](windows.md) · [Reference digests](ledger.json) · [Copyable examples](../../skills/realism-lab/references/strike.md)

Begin with one target whose arm and body overlap the attack at ticks 12 through 19. The target becomes vulnerable at 14. We expect one hit at 14. Stepping again at 16 while both parts still overlap should produce an empty list. Cancel at 14 instead and the first step should also be empty.

We used the 6,144 synthetic attacks from the ordering study. Eight schedules and two candidate orders give **98,304 replay traces and 238,832 events per reader**. Every reader matched the independent Python tick scan for each tick, category, actor and part. Empty traces are included. Commands also tried invalid intervals, rewinds, a closed activation and new instances near the signed 32-bit upper limit in the three native examples.

| Reader | Tested with | What was compared |
| --- | --- | --- |
| [JavaScript](../../skills/realism-lab/scripts/strike.mjs) | Node 22.17.0 | First-contact queries backed by the same integer intervals |
| [C#](../../skills/realism-lab/scripts/StrikeLedger.cs) | Microsoft Visual C# compiler 14.8.10001.0 on Windows | Half-open spans of overlap and eligibility |
| [C++17](../../skills/realism-lab/scripts/strike_ledger.hpp) | GCC 13.3.0 on Ubuntu | The same spans |
| [GDScript](../../skills/realism-lab/scripts/strike_ledger.gd) | Headless Godot 4.8 stable on Windows | The same spans |

The C# and C++ readers run outside Unity and Unreal. Their inputs are integers. The study does not establish agreement between physics engines or their animation systems. The [moving capsule study](space.md) gives one reason to test the input measurements separately.

## Repeat the check

Use the repository root. The Python script writes temporary data, compares the archived JavaScript traces to a fresh tick scan, and checks any supplied executable against the same expected stream. An executable path must point to a trusted test reader. The readers below take one input filename and one output filename. The Godot option takes the engine executable.

```sh
python -S studies/impact/ledger.py
c++ -std=c++17 -O2 studies/impact/ledger.cpp -o ledger
python -S studies/impact/ledger.py --cpp ./ledger
python -S tests/compiled_examples.py --cxx c++
```

With a Windows developer shell and the C# compiler on the path, run these commands.

```powershell
csc /out:Ledger.exe skills/realism-lab/scripts/StrikeLedger.cs studies/impact/Ledger.cs
python -S studies/impact/ledger.py --cs .\Ledger.exe
python -S tests/compiled_examples.py --csc csc.exe
```

With Godot, substitute the actual executable path.

```sh
python -S studies/impact/ledger.py --godot /path/to/godot
python -S tests/godot_examples.py --godot /path/to/godot
```

The sample tests pull code blocks from the actual skill guide. Use `--skill` with the path to an installed skill to test another copy of the guide and its imports. The harness stays in the repository.
