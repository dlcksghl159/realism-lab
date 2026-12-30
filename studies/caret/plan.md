# Where should the choices open?

Written before the trial. [N14](../second-route/sealed/inputs.tsv) reports both missing choices and text in a corner. The [independent check](../second-route/demand.tsv) asks about movement. [Mountain post](../ime-field/) tests submission. Here the decision is when to refresh a game’s insertion rectangle and how to find it on a moving surface.

Use a fictional sign with four fixed cells spelling `shan`. Start with the cursor at the end. Move the sign without changing text, move the cursor inside the same spelling, then scroll the line. Replay the same edits with the sign stationary. Compare a rectangle cached on text change, the current spelling end, the cursor interpolated across the projected line box and the two cursor endpoints projected after layout. Include a mistaken second conversion to backing pixels at device scales 1 and 2.

Measure the top and foot of the drawn cursor independently in offline Chromium with CSS transforms and marker bounds. Compare each prediction in client CSS pixels using the largest absolute coordinate error. Require at most 0.5 px at both ends before rounding. Report every miss and count requests when refreshing only on geometry changes. Reject a shortcut if it loses a visible cursor where projection passes. Withhold the projection recommendation if it misses too.

Reserve a sign turned 55° about its vertical axis at 500 px perspective inside an offset game view. Run it only after fixing the flat comparison. Check the same view face on. Keep the intermediate cursor and the scroll. A correct line box might still give the wrong interior point.

Separately clip the active cursor, put a mock choice strip near a lower edge and omit the strip on an otherwise identical frame. Score cursor visibility and strip fit separately from coordinate error. Record a single synthetic selection and a cancel against an unchanged draft. No system input method, actual typing, messages or player observations. A passing rectangle cannot establish that a platform showed a choice.
