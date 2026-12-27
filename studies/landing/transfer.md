# The last six ticks on a ferry

[Plan](transfer-plan.md) · [Controller](../../examples/harbor/deck_motor.gd) · [Fixture](transfer.gd) · [First traces](baseline/transfer/) · [Rerun](transfer/)

At 60 Hz a player walked off a ferry moving sideways at 1.25 m/s. A shape was still in contact with the deck, but the centre of the capsule was over water. A ray under that centre missed. The controller lost the deck's identity **six ticks before losing the floor**. On landing it was 77 cm short along the direction of the ferry.

Here is the Jolt crossing. X increases towards the edge. Z increases along the moving ferry. The edge is at X = 2.25 m. Positions are from the sole origin of the capsule.

| Tick | First controller | Revised controller |
| --- | --- | --- |
| 59 | X 2.262 m, support A | Support A |
| 60 | X 2.300 m, floor true, support unknown | Floor true, support A |
| 61–65 | Floor true, Z speed 0 | Floor true, still being carried |
| 66 | In air, Z speed 0 | In air, Z speed 1.25 m/s |
| 97 | Lands at Z 1.250 m | Lands at Z 2.021 m |

## One change and a rerun

The original [centre ray](baseline/deck_motor.gd) was a fallback when slide contacts did not identify the support. We kept the failed data. We changed the fallback to a short downward [test_move](https://docs.godotengine.org/en/4.8/classes/class_physicsbody3d.html#class-physicsbody3d-method-test-move) using the body's actual shape. Check for a walkable normal in the returned contacts. The query does not move the actor. Both versions read the engine's floor flag first. Both use the same physical support transform and resolve one movement per tick.

The initial failure motivated the change. We reran **all 204 attempts** after the edit. The controllers saw the same inputs. The first controller was also rerun from its archived copy. Its 12 uncompressed trace hashes matched. The table combines six physics rates with both backends. All rates and conditions are in the [plan committed before the first test](https://github.com/dlcksghl159/realism-lab/commit/889e94b). These are deterministic comparisons in a box fixture.

| Task | Engine carry | Explicit, ray fallback | Explicit, shape fallback | Deliberate fault |
| --- | ---: | ---: | ---: | ---: |
| Walk on a turntable | 0/12 | 12/12 | 12/12 | — |
| Ride into a wall, then retreat | 12/12 | 12/12 | 12/12 | 0/12 fixed anchor |
| Jump A → B | 12/12 | 12/12 | 12/12 | 0/12 strip speed |
| Jump B → A | 12/12 | 12/12 | 12/12 | 0/12 strip speed |
| Walk off A | 12/12 | **0/12** | **12/12** | 0/12 strip speed |

Only the walk-off rows changed. Across those 12 explicit runs, the count of grounded samples with unidentified support dropped from 91 to zero. There were still two such **diagnostic** samples on the engine path at 144 Hz, one per backend. Engine carry uses its own internal tracking. Both runs met the landing and speed criteria. The external query cannot be assumed to identify every internal contact.

## What else could break

- **Intended steps.** Walking back and forth in deck coordinates, peak horizontal path error reached 152.836 mm with engine carry and 1.039 mm with the finite incremental step. A 5 mm budget was chosen for this path.
- **Wall contact.** At 60 Hz in Jolt, engine, incremental and fixed anchor reached X maxima of 1.150, 1.147 and 1.147 m. They began retreat at 1.149, 1.147 and 1.147 m, ending at −1.251, −1.253 and 0.000 m. The anchor respected the wall but undid the displacement when the deck retreated. Worst retreat error over the grid was 1.214 mm for engine, 0.802 mm for incremental and 1,262.222 mm for the anchor.
- **Switching supports.** Both correct methods left on command with the old deck's velocity, hit the opposite deck and stayed there. Peak post-landing XZ drift was below 0.001 mm for engine and at most 1.421 mm for incremental. Stripping inherited velocity after takeoff cost 1.25 m/s eastbound and 0.85 m/s westbound along Z. Finishing on the right boat alone would hide this error.
- **Vertical offsets.** On walking, wall and east/west crossing cases, absolute Y offset on the explicit path reached 1.787, 4.219, 0.958 and 0.958 mm. At the edge the capsule's origin dropped up to 104.225 mm below the top plane while still grounded. The curved capsule can rest on a corner with its centre outside the horizontal deck. This measures a plane offset. Inspect the actual shape before diagnosing penetration.
- **Launch from a turn.** We compared with the analytic tangent at the intended mark at t = 0.5 s, projected from the intended prior grounded point for 0.5 s. Peak velocity and position differences were 132.504 mm/s and 94.469 mm for engine, 63.307 mm/s and 31.654 mm for incremental, 2,700 mm/s and 1,331.308 mm for stripped inheritance. This combines initial drift and a chord vs tangent difference. A launch based on the previous tick's tangent is another reasonable reference. There was no pass criterion for this diagnostic.

## Use in a game

See the [integration and porting notes](../../skills/realism-lab/references/platforms.md). If the stock controller meets the game's tolerance, keep it. The explicit path covers a narrow case with known, horizontal, yawing floors. The static catch floor is 1.5 m down. The sample has no steering while airborne. Actual walkable triangles, narrow gaps, overlapping shapes, ceilings, safety margins, wall slopes and cost at crowd scale require their own tests.

## Replay

Python 3.10+ standard library. Run from the repository root.

```sh
python -S studies/landing/handover.py --baseline --csv
python -S studies/landing/handover.py --csv
python -S -m unittest discover -s tests -p test_landing.py
```

Each compressed JSONL stream has six sections. The first line of each section gives the scene and method order. Then come 12 settling rows and 3.5 seconds of samples. Columns are tick, A origin X and Z, A yaw cosine and sine, B origin Z, then X, Y, Z, VX, VY, VZ, grounded and support ID per actor. IDs are 0 unknown, 1 A, 2 B, 3 catch and 4 other. The last line records build, rate and active direct state class. In CSV sequences only, −1 is airborne. CSV distance is metres, speed is m/s. The console quantities are mm and mm/s. The walk-off check interprets a stop as staying within 5 mm of the landing point. Both correct methods stayed fixed after landing at the precision of the trace.

With a Godot 4.8 standard executable, add `--godot godot` to either capture command, replacing the second `godot` with its path. Fresh measurements go in `.local/landing/transfer` and each run overwrites that scratch dataset. The separate CSVs persist as `baseline.csv` and `transfer.csv`. For a recheck of the first fixture, pass both `--baseline` and `--local`.

## Use the marker tool on a real recording

```sh
python -S studies/landing/export_contacts.py --all
python -S skills/realism-lab/scripts/contacts.py .local/landing/example/world.csv --poses .local/landing/example/poses.csv --plane-y-m 0 --max-gap-s 0.017
```

The export replays the [earlier ride study](README.md). It keeps a 60 Hz Jolt turntable example with 16 markers. The portable quaternion tool anchors to the first recorded point. The independent yaw scorer anchors to the design mark. The maximum difference in reported XZ peaks across 1,920 rides was below 0.000072 mm. That checks arithmetic and interchange, separate from controller accuracy.
