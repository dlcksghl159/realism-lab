# What changing the step can and cannot show

[Back to the pennant](README.md) · [Independent integration](force.mjs) · [One-mass control](control.mjs)

[Small Steps in Physics Simulation](https://mmacklin.com/smallsteps.pdf) compares repeated constraint iterations with more frequent integration. Its examples motivate the split used here. They provide no guarantee about the sampled tip of a particular game asset. We tested a specific [six-edge strand](../../../skills/realism-lab/scripts/strand.mjs). A cloth model with directional stretch, shear and bending, such as [Baraff and Witkin’s](https://graphics.stanford.edu/courses/cs448-01-spring/papers/baraff2.pdf), has other degrees of freedom.

## A separate force calculation

Take a link with current displacement d from parent to child, length ℓ = ‖d‖, rest L = 0.12 m and positive compliance c = 0.0004 m/N. Apply the energy and gradient in [Macklin, Müller and Chentanez, equations 5–6](https://mmacklin.com/xpbd.pdf#page=3).

```text
energy       = (ℓ − L)² / (2c)
child force  = −(ℓ − L) d / (cℓ)
parent force = −child force
```

For each free point sum adjacent forces, divide by m = 0.012 kg, add the [scripted acceleration](inputs.md) and subtract Γv, where Γ = 15/s. Integrate position and velocity together. The pin follows its prescribed path regardless of the reaction. Edges push in compression. Zero compliance or collapsed edges need a different treatment.

We used classical fourth-order Runge–Kutta. First compare 2,880 and 5,760 steps per second. Repeat at 11,520 for the six detailed settings or if the difference exceeds 0.05 mm RMS or 0.5 mm at any tick. T is the last trajectory in each setting. Every [panel case](panel.tsv) met both checks. The worst final pair differed by 0.00715 mm RMS and 0.06265 mm or less at every tick. The shortest stage length exceeded 107 mm. No case was excluded.

[Python](replay.py) independently integrates the pilot using the 3/8 rule at 5,760 steps per second. It differs from T by 0.000095 mm RMS, 0.000552 mm peak. Both formulas are in [TU Berlin’s examples 5 and 6](https://www3.math.tu-berlin.de/Vorlesungen/SS14/NumMath2/ExpRKMethods.pdf). This checks the implementation and numerical sensitivity. The shared equations, geometry and input assumptions can still be wrong for a project.

## Passes and time steps answer different questions

For the [pilot](ladder.tsv), two more passes at 36 substeps moved the trajectory 0.053 mm RMS. Doubling to 72 substeps with two passes each moved it 9.78 mm. The next doubling moved it 6.62 mm. Two more passes at 144 substeps moved it 0.00024 mm. More passes barely moved this path. Reducing the time step still mattered.

At 89% with crossing waves, 30 and 60 Hz, the second step change was **larger** than the first. A [longer test](deep.tsv) held four passes and used a single spring trajectory at 23,040 steps per second. With default settings RMS fell from 0.344 to 0.022 mm over the plotted range. The crossing sea behaved differently.

![At 90%, crossing and 90 Hz, doubling from 144 to 288 steps raised RMS from 7.66 to 8.11 mm while the peak fell from 47.40 to 40.47 mm. Later both fell.](steps.svg)

We adopt the caution in NASA’s [time refinement](https://www.grc.nasa.gov/www/wind/valid/tutorial/tempconv.html) and [asymptotic range](https://www.grc.nasa.gov/www/wind/valid/tutorial/spatconv.html) guidance for fluid simulation. We have no reliable power law here to extrapolate a limiting error. [Chen et al.](https://www.sciencedirect.com/science/article/abs/pii/S0097849324000359) discuss a different convergence problem involving nonlinear hyperelastic solves. This sweep alone cannot attribute our change in RMS to that mechanism.

## One edge can favor A

Fix one end. Accelerate the mass along +X at 25 m/s². The static extension is cm × 25 = 0.00012 m. Start another 0.020 m beyond that equilibrium at rest. For displacement x from equilibrium, set k = 1/(mc), b = Γ/2 and w = √(k − b²). The [underdamped solution](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/7e212064ad281d00e1dac893b1f722a7_MIT18_03SCF11_s13_2text.pdf) and the single-edge runtime update reduce to

```text
x(t) = 0.020 exp(−bt) [cos(wt) + (b/w) sin(wt)]

r = exp(−Γh)                 D = 1 + kh²
x′ = (x + h r v) / D         v′ = (r v − hk x) / D
```

The positive collinear edge has a fixed direction. After prediction the length solve divides displacement from rest by D. Shifting the origin to equilibrium cancels the constant acceleration term. Taking v′ = (x′ − x)/h gives the second equation. A second pass has no further correction.

The update matrix has determinant r/D and complex eigenvalues for these steps. Their magnitude is √(r/D). The numerical envelope decays at **b + log(D)/(2h)** per second. It is 129.76 for A, 180.01 for B, 54.68 for R and 19.54 for F. The analytic rate is 7.5.

At twelve 60 Hz samples from 1/60 to 0.2 s, A missed by **6.938 mm RMS**, B by **6.965**, R by **6.351** and F by **3.990**. The [control](control.tsv) also held equilibrium from rest. The oscillation is about 73 Hz, so these samples underspecify the waveform. This is a counterexample about a sampled transient. It does not explain all motion of six coupled links.
