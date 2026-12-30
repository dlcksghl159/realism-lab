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

function clamp(value, low, high) {
  return Math.min(high, Math.max(low, value))
}

function place(camera, local, box) {
  const [cx, cy] = camera.reticle
  const { side, rise, depth, distance } = local

  // Allow roundoff at the near plane and at a tangency to the HUD.
  if (depth >= camera.near - 1e-12 * camera.near) {
    const { width, height } = camera.viewport
    const focal = height / (2 * Math.tan(camera.fovY * Math.PI / 360))
    const x = cx + focal * (side / depth)
    const y = cy - focal * (rise / depth)
    const tolerance = 1e-12 * Math.max(width, height)
    if (x >= box.left - tolerance && x <= box.right + tolerance &&
        y >= box.top - tolerance && y <= box.bottom + tolerance) {
      return {
        mode: 'dot',
        x: clamp(x, box.left, box.right),
        y: clamp(y, box.top, box.bottom),
        angle: null
      }
    }
  }

  // The screen bearing is independent of depth, even behind the pilot.
  const lateral = Math.hypot(side, rise)
  const aligned = lateral <= 1e-12 * distance
  const dx = aligned ? 0 : side / lateral
  const dy = aligned ? 1 : -rise / lateral

  // Stop at the first edge reached by the ray. Use that edge's exact
  // coordinate so a click at the tangent point still hits the badge.
  const edgeX = dx > 0 ? box.right : box.left
  const edgeY = dy > 0 ? box.bottom : box.top
  const tx = dx === 0 ? Infinity : (edgeX - cx) / dx
  const ty = dy === 0 ? Infinity : (edgeY - cy) / dy
  return {
    mode: 'arrow',
    x: tx <= ty ? edgeX : clamp(cx + ty * dx, box.left, box.right),
    y: ty <= tx ? edgeY : clamp(cy + tx * dy, box.top, box.bottom),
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
