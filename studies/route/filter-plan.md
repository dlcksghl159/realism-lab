# Can a quieter floor hide worse contacts?

A noisy diffuse cache is conspicuous on a long concrete floor. Neighbour averaging can suppress the noise, yet push light under a crate. Evaluate those outcomes separately before choosing the shipped filter.

## Development observations

The first intake layout contained 389,702 vertices including movable parts. One point on the floor received 128 cosine rays in the candidate and 512 in the independent reference. At all static vertices the raw mean absolute RGB difference was 0.010585 in relative linear radiance units. A single smoothing step brought the floor from 0.023390 to 0.013853, but raised the mean on vertices with ambient visibility below 0.7 from 0.002922 to 0.012026. A visibility and intensity gate gave 0.007439 across the scene and 0.002900 near contacts. Among 0, 1, 3, 6 and 12 passes the smallest floor mean at 128 rays was near six gated passes. This is exploratory work. Use the observations to fix the candidate below, then close tuning.

## Fixed comparison

Use the finished depot mesh and freeze its vertex and index streams before the first challenge run. Keep the art, light intensities, fixture coordinates and original sample integration model fixed between each candidate and its reference. Rotate the key light into three directions, each normalised in world XYZ.

| Lighting | Vector | Candidate seed | Reference seed |
| --- | --- | ---: | ---: |
| High west | −0.70, 1.05, 0.31 | 4831 | 96011 |
| East | 0.94, 0.71, −0.26 | 5303 | 98347 |
| Raking | −0.91, 0.42, 0.83 | 6727 | 99149 |

The raw candidate gets 128 rays per receiver. Each reference gets 512 with its own independent azimuth phase. Use four Jacobi iterations for all six bakes. Evaluate unquantised outgoing diffuse radiance of a unit-albedo white receiver, before tone mapping, probe sampling, the camera-visible sun hit and screen-space effects. Exclude mutable parts and the light volume.

For each directed triangle edge, use the positive dot product of endpoint normals to the power 36 times exp(−(distance / 0.236 m)²). Cut at 0.45 m. Add the transpose, set the self-weight to 1.52 and normalise each row. Compare four choices.

- **Raw** leaves the candidate untouched.
- **Smooth** applies that matrix once.
- **Gated** adds two factors before normalisation. Use exp(−(Δvisibility / 0.117)²) and exp(−(Δlog / 0.59)²), where log is ln(0.069 + mean linear RGB). Estimate both from the candidate. Apply once.
- **Split** applies the same gated matrix six times on concrete floor panels and once elsewhere. The gate remains fixed.

Report mean, 95th percentile and maximum of per-vertex mean absolute channel difference on all vertices, floor, other surfaces and contacts. Contacts are a subset where the reference fraction of short-range visibility is below 0.7. Weight each vertex equally. Include a failure example. Reference noise, the art's tessellation and invisible geometry all count. These numbers cannot establish a viewer preference or physical ground truth.

Choose **Split** for the 128-ray game export only if its mean over all vertices is at least 15% below raw for every challenge and no contact mean rises by more than 5% relative to raw. Otherwise apply the same test to **Gated**, then fall back to **Raw**. Report results for all four choices regardless of selection.
