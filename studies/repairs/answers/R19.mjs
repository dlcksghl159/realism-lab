// Seam Skates. All vectors are world [x,y,z] in a right-handed space.
// The track supplies the contact normal. The renderer points the skates
// along nose with soles facing -up. The world advances using velocity.
const DRAG = 0.96;
const POWER = 0.45;
const LIMIT = 6;

function scale(v, k) {
  return v.map(value => value * k);
}

function add(a, b) {
  return a.map((value, i) => value + b[i]);
}

function dot(a, b) {
  return a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
}

function cross(a, b) {
  return [
    a[1]*b[2] - a[2]*b[1],
    a[2]*b[0] - a[0]*b[2],
    a[0]*b[1] - a[1]*b[0],
  ];
}

function length(v) {
  return Math.hypot(...v);
}

function unit(v) {
  return scale(v, 1 / length(v));
}

function limit(v, max) {
  const size = length(v);
  return size > max ? scale(v, max / size) : v;
}

// Rotate both vectors about the seam, using the shorter arc from up to next.
function align(up, next, nose, velocity) {
  const seam = cross(up, next);
  let sine = length(seam);
  let cosine = dot(up, next);
  let axis;
  if (sine < 1e-8) {
    // Nonparallel normals have sine >= 1e-4. Ignore roundoff from scaling.
    if (cosine > 0) return { nose, velocity };
    axis = unit(cross(nose, up));
    sine = 0;
    cosine = -1;
  } else {
    axis = scale(seam, 1 / sine);
  }

  // Rodrigues' rotation formula also handles a half turn about rider right.
  function carry(v) {
    return add(
      add(scale(v, cosine), scale(cross(axis, v), sine)),
      scale(axis, dot(axis, v) * (1 - cosine)),
    );
  }
  return { nose: carry(nose), velocity: carry(velocity) };
}

export class Skater {
  // Start on any plate. Nose is a unit tangent. Velocity is tangent in
  // m/s, length <= 6. All supplied normals have length in [0.25, 4].
  constructor(up = [0, 1, 0], nose = [0, 0, -1], velocity = [0, 0, 0]) {
    this.up = unit(up);
    this.nose = [...nose];
    this.velocity = [...velocity];
  }

  // One 1/60 s tick. The new outward normal can differ by any angle.
  // Consecutive normals are parallel, opposite or have |sin(angle)| >= 1e-4.
  // Turn is in [-pi, pi] radians, positive toward the rider's right.
  // Push is [right, forward], each in [-1, 1]. Normalize diagonals over 1.
  tick(normal, turn = 0, push = [0, 0]) {
    const up = unit(normal);
    const board = align(this.up, up, this.nose, this.velocity);

    const rightBeforeTurn = cross(board.nose, up);
    const nose = unit(add(
      scale(board.nose, Math.cos(turn)),
      scale(rightBeforeTurn, Math.sin(turn)),
    ));
    const right = cross(nose, up);

    // Steering the board alone does not redirect the skid.
    const [side, forward] = limit(push, 1);
    const drive = add(scale(nose, forward), scale(right, side));
    const velocity = limit(add(
      scale(board.velocity, DRAG),
      scale(drive, POWER),
    ), LIMIT);

    this.up = up;
    this.nose = nose;
    this.velocity = velocity;
    return { up: [...up], nose: [...nose], right, velocity: [...velocity] };
  }
}
