# Keep the 280 corners and check finer times

[Decision rule](skin-box-plan.md) · [16 steps](skin-coverage-55.json) · [32 steps](skin-coverage-fine-55.json)

At 16 subdivisions per game tick, the 21 landmarks gave 1,169 poses in five seconds. Adding one extreme per joint gave 1,177. The box corners gave 1,189. The latter two choices put a corner on Heron's shoulder plate 2.144 mm from the source at tick 194.96875, halfway between candidate times. This is a warning on a **virtual** point.

Keep the conservative 0.55 rule and fit at 32 subdivisions. That leaves 478 and 708 poses. The combined 1,186 fit poses cost slightly less than the 1,202 regular poses at 120 Hz. On both actors, all fitted times and the fresh intervening times at 1/64 of a tick stay within 0.554 of the budgets. Confirm on all three exports. Check the entire skin in Three.js at the original absolute 1/8 ticks, the retained keys, three internal fractions per interval, and eight further fractions per tick. Keep the release and the first candidate identifiable by digest.
