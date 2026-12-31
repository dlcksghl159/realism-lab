# Before counting the stars

Which test earns time on a game camera? Suppose the first fix suggested for poor distance judgment is to add more visible features. Would we get the same advice when the route is fast, or when the player stops the motion instead of judging it afterward?

## What we already know

We read [Bansal, McManus and Harris, 2026](https://doi.org/10.1371/journal.pone.0333039), including the findings averaged over speed in Experiment 4. They report a contrast between 10 and 100 stars on one task. They explicitly left the density by speed interaction out of their model. We want a **different**, descriptive comparison about error size, consistency and which case to test first. We chose the study knowing its conditions and main results.

We inspected the public [file list](https://github.com/ambikabansal/Virtual-Environments/tree/c9a4acd6acf976178a270b2bbef4b616498a1772/Data_Density) and [analysis code](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R). While looking for headers we saw one row of P1 in each of two experiments. The first row in the density file was marked N and falls outside our three conditions. This plan precedes any aggregate calculation with the files. It is a secondary analysis with no new participants or blind replication.

**Account for the rows first.** The paper lists 18 participants, two tasks, three densities, three speeds and six distances. One observation per cell would give 108 per person. Neither that product across people nor the directory entry count immediately explains the stated 1,152 data points before removal. Report what is present. Do not guess why a file or cell is absent. Keep the archive and the publication distinct.

## Primary comparison

Use only the three conditions mapped to 10, 100 and 1,000 stars by the authors’ plotting script (L, M, D). Use speed in m/s, distances 10, 15, 20, 25, 30 and 40 m and tasks 1 and 2. Treat one file as one unit. Never pair rows across files. Check duplicate keys and missing or additional conditions. Exclude the N marker, nonfinite or nonpositive measurements and ambiguous duplicate cells. Record their counts separately.

Use gain `g` in the paper's direction. In Move-To-Target, divide the target distance by the distance the observer traveled before stopping. In Adjust-Target, divide the adjusted distance by the presented travel. If speed or task coding disagrees with the description, resolve that from author material or stop the affected comparison.

- Measure **multiplicative error** by `abs(ln(g))`. Half and double get equal penalties. Keep signed `ln(g)` as a separate measure of direction. Average errors *after* taking absolute values.
- For each task and speed take error at 1,000 stars minus error at 10, within file and distance. Negative values favor the denser scene. First test whether the sign changes from **1 to 10 m/s** in Move-To-Target. Report the fast minus slow difference of these paired contrasts. Then check the same comparison in Adjust-Target and report both 5 m/s results without changing the analysis.
- For the primary table require a complete block of all six distances, both tasks, all three speeds and the two extreme densities in the same file. Weight distances equally within each file, then files equally. Show the mean change, its range if one file is omitted, its range if one distance is omitted and how many files favor each side. If no complete block remains, leave this table empty.
- Examine 100 minus 10, then 1,000 minus 100 separately, on the common three-density block. A middle optimum could be missed by the extreme pair. For each comparison also show a more permissive reading using every available within-distance pair, weighting files equally. Also report the number of sign changes across slow and fast within complete files. Treat absolute changes below `1e-12` as numerical ties.

## What could change the decision?

Check the sign against the absolute distance from gain 1, and against an exclusion variant. For the latter first remove responses whose value divided by speed is below 0.5, as in the supplied script. Within each task, speed, density and distance, drop values outside the quartiles extended by 1.5 interquartile ranges using linear interpolation. Pair the survivors and show coverage. Keep this distinct from reproducing the published model.

If signs conflict across tasks, sampling or speed, preserve those conditions in a game test. Even if signs agree, look for dependence on a single person or distance and for disagreement between bias and absolute error. More appearances of the same person give no new independent observers. Neither these tasks nor a frame-difference measurement can tell us which fog shader feels faster or which treatment players prefer.

The source repository has no separate license we could find for repackaging the files. Link to the original, read only public research measurements and publish new code and summaries. Leave individual trials, participant codes and authors’ scripts out of the package.
