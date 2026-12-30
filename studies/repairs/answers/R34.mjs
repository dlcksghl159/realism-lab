// Rescue beacons in a perspective 3D flight game. Screen coordinates
// are absolute display pixels. Right is +x, down is +y. No pixel rounding.
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

function relativeTo(camera, position) {
  const delta = position.map((n, i) => n - camera.eye[i])
  return {
    side: dot(delta, camera.right),
    rise: dot(delta, camera.up),
    depth: dot(delta, camera.forward),
    distance: Math.hypot(...delta)
  }
}

// The whole circular badge must fit inside the usable HUD.
function limits({ viewport: v, inset: i }, radius) {
  return {
    left: v.left + i.left + radius,
    top: v.top + i.top + radius,
    right: v.left + v.width - i.right - radius,
    bottom: v.top + v.height - i.bottom - radius
  }
}

// A computed boundary point can land a fraction of a pixel outside by roundoff.
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function place(camera, local, box) {
  const [cx, cy] = camera.reticle
  const { side, rise, depth, distance } = local
  const { left, right, top, bottom } = box
  const v = camera.viewport

  // Allow for roundoff at the near plane (meters) and HUD edges (pixels).
  const roundoff = 1e-12
  if (depth > 0 && depth >= camera.near - roundoff * distance) {
    const focal = v.height / (2 * Math.tan(camera.fovY * Math.PI / 360))
    const x = cx + focal * (side / depth)
    const y = cy - focal * (rise / depth)
    const tolerance = roundoff * Math.max(v.width, v.height)
    if (x >= left - tolerance && x <= right + tolerance &&
        y >= top - tolerance && y <= bottom + tolerance) {
      return {
        mode: 'dot',
        x: clamp(x, left, right),
        y: clamp(y, top, bottom),
        angle: null
      }
    }
  }

  // Use the bearing before perspective division, even beside or behind the eye.
  const offset = Math.hypot(side, rise)
  const aligned = offset <= 1e-12 * distance
  const dx = aligned ? 0 : side / offset
  const dy = aligned ? 1 : -rise / offset

  // The reticle is inside the box. Stop at the first edge the ray reaches.
  const edgeX = dx > 0 ? right : left
  const edgeY = dy > 0 ? bottom : top
  const toX = dx === 0 ? Infinity : (edgeX - cx) / dx
  const toY = dy === 0 ? Infinity : (edgeY - cy) / dy
  return {
    mode: 'arrow',
    x: toX <= toY ? edgeX : clamp(cx + dx * toY, left, right),
    y: toY <= toX ? edgeY : clamp(cy + dy * toX, top, bottom),
    angle: Math.atan2(dy, dx)
  }
}

// camera.eye and beacon.position are world [x, y, z] in meters.
// right, up and forward are orthonormal camera axes in world space.
// near is positive in meters. fovY is vertical field of view (30..120
// degrees), with a focal length in pixels based on the full viewport
// height and square pixels. Depth is positive in front.
// viewport = { left, top, width, height } and inset = { left, top,
// right, bottom } are pixel values. reticle = [x, y] is the absolute
// projection of the optical axis, strictly inside every badge's limits.
// Beacons have unique integer ids, a position distinct from the eye and
// a positive radius in pixels. All inputs are finite and read-only.
//
// Each mark has id, radius, distance in meters, mode, center x and y,
// and angle in radians clockwise from screen right (null for dots).
// marks is in paint order, far to near, lower id first at equal distance.
// tagAt(x, y) returns the id of the last-painted badge containing that
// screen point (closed disk, dots and arrows alike), or null.
export function overlay(camera, beacons) {
  const marks = beacons.map(({ id, position, radius }) => {
    const local = relativeTo(camera, position)
    return {
      id,
      radius,
      distance: local.distance,
      ...place(camera, local, limits(camera, radius))
    }
  })
  marks.sort((a, b) => b.distance - a.distance || a.id - b.id)

  function tagAt(x, y) {
    for (let i = marks.length - 1; i >= 0; i--) {
      const mark = marks[i]
      if (Math.hypot(x - mark.x, y - mark.y) <= mark.radius) return mark.id
    }
    return null
  }

  return { marks, tagAt }
}
