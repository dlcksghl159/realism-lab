# Will more space between the controls help?

The first run gave more correct answers and more wrong actions on whole tracks than on individual proxies. Keep the controls wide enough for the track letter and wagons. Try changing just the vertical gap. Let every pixel of the button remain actionable, including its disabled state message.

Use previously untested field sizes in CSS pixels. Keep both diagram and perspective. Sample 24 different outgoing actions per job where available by visiting states in breadth-first order. Exclude all position and action pairs from the earlier shortest paths. Discard duplicate position and action pairs across jobs. Stop on completion of a job. Evaluate these independently of optimal play.

- Fields are 308 × 219, 352 × 285, 375 × 420, 394 × 540, 402 × 480, 412 × 316, 532 × 289, 642 × 251, 682 × 560, 799 × 680, 912 × 374, 1024 × 292, 1184 × 572 and 1440 × 686.
- Baseline height is 90.8% of the smaller adjacent centre separation. Candidate height reserves a minimum gap of 16 CSS pixels at the expense of the baseline height. Use the same clamps from 44 to 133 px. A gap below 16 is possible on the smallest boards because of the minimum height.
- Test the badge centre, primary wagon or receiving slot centre and point 20% inside that wagon slot from the left. On a pair also test the second wagon or slot centre. Repeat with the same clean point and sixteen directions at radii 5, 11, 19, 27, 35 and 43 px, rotated by half an angular step. Use only offsets inside both views. Treat each issued request as one observation in the test, including the two steps in a move. Test each direction, size and mode again with a constant downward drift of 6 px.
- Count correct targets, wrong actions, no action and a new wrong action. When a requested destination is missed, tapping the source to cancel counts as an incorrect action. A disabled button only provides a reason. Verify all clean centres are still accepted.
- Make a change only if both the ordinary and shifted data reduce combined cost in each view assuming a wrong action costs four misses, and correct activations fall by at most two percentage points per view. Keep the misses, the high-cost setting of 16 and counterexamples available even if this rejects the change.

This crossover is for a forgiving turn-based puzzle with undo. It cannot set a target size for other games. The stimulus is artificial and the consequences are given hypothetical weights.
