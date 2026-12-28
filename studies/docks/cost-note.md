# Where did seven milliseconds go?

The [first interval](cost-plan.md) spans the whole callback. We collected 24,192 observations over 12 sessions with no exclusions. The camera rows and number of draws changed as intended. But the paired difference between a full mirror and a horizon fallback ranged from −0.037 to +0.022 ms at the four size medians. Removing all tree cards also gave differences close to zero. The corresponding medians of individual frames were near 7 ms. No size cleared the spending rule. See [first scores](budget-summary.json) and [raw queries](budget.json.gz).

A query can include time when the GPU is waiting for more commands. A callback can enclose more than the draws. The game uses fixed simulation time. A regular gap in the browser or engine is one possible explanation. Another possibility is that the two views actually cost about the same on this setup.

## Follow-up before measuring again

Run the same project, sizes, driver, order, sessions and decision rule, but start a new elapsed query just before the first draw and end it just after the last draw in each sampled callback. Use the preceding draw count to predict the last draw within each settled condition. Fail a session if a measured frame has a different count or a missing marker. All original measured cells had constant draw counts within their 24 frames. Record whole-callback wall intervals split into start to first draw, first to last draw and remaining tail. Retain the original interval results. Only one duration query may be active at a time.

This narrower interval deliberately omits non-draw operations before and after those boundaries. It can include waits and uploads between draws. It does not isolate pure GPU execution or establish the cause of an idle period. Check whether the results move in the expected direction when removing full passes. If measurement remains inconclusive, do not claim speedups. State the interval used in each conclusion.
