# The two readers disagreed at a circle

The [first settings](selection-plan.md) are frozen. The first transfer used nine new layouts. The winners among the three preselected rules matched the pooled pilot for all three primary scenarios. More precise counts will need a correction.

During independent recomputation in Python the map gave 1,531 correct direct hits. JavaScript gave 1,508. We deliberately sampled circles around the centre, including offsets equal to a pin's radius. Project a mathematically exact point onto a circle, then subtract the centre again and evaluate its length. A tiny roundoff can turn an exact hit into a gap. The polygon check already accepted edges within a billionth of a pixel but the disk and rounded-rectangle paths used a hard zero. The reach comparison also used a hard cutoff.

Keep both original archives, and rerun with a consistent closed boundary at 10⁻⁹ display units for all three shapes and reach. A lead must already be more than that much above its threshold. Use the same anchors, inputs and settings. Compare all outputs again by a second implementation. Check the decision table and report differences, including any changed winner. This is an amendment after seeing the data. These nine layouts cannot be used as an unseen test of a new setting.
