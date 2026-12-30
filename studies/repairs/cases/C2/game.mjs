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

function place(camera, local, box) {
  const [cx, cy] = camera.reticle
  const { side, rise, depth } = local
  const focal = camera.viewport.height / (2 * Math.tan(camera.fovY * Math.PI / 360))
  const divisor = depth === 0 ? camera.near : depth
  const x = cx + focal * side / divisor
  const y = cy - focal * rise / divisor

  if (depth >= camera.near && x >= box.left && x <= box.right &&
      y >= box.top && y <= box.bottom) {
    return { mode: 'dot', x, y, angle: null }
  }

  return {
    mode: 'arrow',
    x: Math.min(box.right, Math.max(x, box.left)),
    y: Math.min(box.bottom, Math.max(y, box.top)),
    angle: Math.atan2(y - cy, x - cx)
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
