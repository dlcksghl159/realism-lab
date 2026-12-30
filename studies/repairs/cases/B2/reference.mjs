// Right-handed 3D world. All vectors are [x,y,z] arrays, distances in metres.
// A local +x is right, +y is up and +z points along the rail.
function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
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
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

// Carry the unbanked lateral direction through a single bend.
function turnRightAxis(oldForward, forward, right) {
  const rotation = cross(oldForward, forward);
  const sine = Math.hypot(...rotation);
  const cosine = dot(oldForward, forward);
  if (sine < 1e-9) {
    // A half turn around the old up reverses forward and right.
    return cosine < 0 ? scaled(right, -1) : right;
  }
  const axis = unit(rotation);
  const along = scaled(axis, dot(axis, right) * (1 - cosine));
  const across = scaled(cross(axis, right), sine);
  return add(add(scaled(right, cosine), across), along);
}

export function chase(entry, keys) {
  let lastForward = unit(entry.forward);
  let right = unit(cross(entry.up, lastForward));
  const result = [];
  for (const key of keys) {
    const forward = unit(key.tangent);
    right = turnRightAxis(lastForward, forward, right);
    const up = unit(cross(forward, right));
    right = cross(up, forward);
    result.push(mount(key.center, forward, right, up, key.bank));
    lastForward = forward;
  }
  return result;
}
