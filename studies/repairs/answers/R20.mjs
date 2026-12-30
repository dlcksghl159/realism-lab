// Right-handed 3D world. All vectors are [x,y,z] arrays, distances in metres.
// A local +x is right, +y is up and +z points along the rail.
function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function scaled(v, amount) {
  return v.map(n => n * amount);
}

function add(a, b) {
  return a.map((n, i) => n + b[i]);
}

function unit(v) {
  return scaled(v, 1 / Math.hypot(...v));
}

function mount(center, forward, right, up, bank) {
  // Positive bank rotates right toward up around forward.
  const c = Math.cos(bank);
  const s = Math.sin(bank);
  const screenRight = add(scaled(right, c), scaled(up, s));
  const screenUp = add(scaled(up, c), scaled(right, -s));

  // Offsets in the banked car frame. The renderer uses these two world
  // positions and the screen up hint for its look-at camera.
  const eye = add(center, add(scaled(screenUp, 1.2), scaled(forward, -4)));
  const aim = add(center, add(scaled(screenUp, 0.25), scaled(forward, 6)));
  return { forward, right: screenRight, up: screenUp, eye, aim };
}

/**
 * Bake one camera pose per rail key in playback order. No pose for entry.
 * entry: {forward, up}. The initial up is the normalized projection of
 * entry.up onto the plane perpendicular to entry.forward.
 * keys: [{center, tangent, bank}, ...]. Each center is a world position.
 * Tangents give the direction at the key, independent of center spacing.
 * Bank is in radians. All values are finite. Directions have length
 * 0.01 to 100. The sine of the angle between entry.forward and entry.up
 * is at least 0.00001. Consecutive forward directions
 * may be exactly equal or opposite. Otherwise the sine of their angle
 * has magnitude at least 0.00001, including the turn from entry.
 *
 * Return [{forward, right, up, eye, aim}, ...]. The axes are orthonormal,
 * right cross up = forward, forward follows tangent. Eye and aim use
 * the banked frame as above. Do not modify entry or keys.
 */
export function chase(entry, keys) {
  let previous = unit(entry.forward);
  let up = cross(previous, unit(cross(entry.up, previous)));
  const result = [];
  for (const key of keys) {
    const forward = unit(key.tangent);
    const sum = add(previous, forward);
    const length = Math.hypot(...sum);
    // For non-reversals the input bounds keep this length at least 1e-5.
    if (length > 1e-8) {
      // Two reflections give the shortest turn. The plane normal to
      // previous leaves up unchanged, so only reflect it across the
      // plane normal to the bisector.
      const bisector = scaled(sum, 1 / length);
      up = add(up, scaled(bisector, -2 * dot(up, bisector)));
    }

    // At a reversal, keeping up gives a half turn about that axis.
    // Re-orthogonalize the ride frame and apply bank only in mount.
    const right = unit(cross(up, forward));
    up = cross(forward, right);
    previous = forward;
    result.push(mount(key.center, forward, right, up, key.bank));
  }
  return result;
}
