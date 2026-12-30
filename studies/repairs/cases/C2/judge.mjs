function near(actual, expected) {
  return Number.isFinite(actual) &&
    Math.abs(actual - expected) <= 1e-8 * Math.max(1, Math.abs(expected))
}

function checks(tests) {
  const result = {}
  for (const [name, test] of Object.entries(tests)) {
    try {
      result[name] = test() === true
    } catch {
      result[name] = false
    }
  }
  return result
}

function cockpit() {
  return {
    eye: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1],
    viewport: { left: 0, top: 0, width: 640, height: 360 },
    inset: { left: 12, top: 12, right: 12, bottom: 12 },
    reticle: [320, 180], near: 0.5, fovY: 90
  }
}

function sideSeat() {
  return {
    eye: [10, -4, 7], right: [0, 1, 0], up: [0, 0, 1], forward: [1, 0, 0],
    viewport: { left: 700, top: 40, width: 720, height: 400 },
    inset: { left: 84, top: 28, right: 26, bottom: 62 },
    reticle: [1020, 270], near: 0.75, fovY: 60
  }
}

function beacon(id, position, radius = 8) {
  return { id, position, radius }
}

function dotAt(mark, x, y) {
  return mark.mode === 'dot' && mark.angle === null && near(mark.x, x) && near(mark.y, y)
}

// A valid arrow touches one edge, lies within all four, and has both
// its center and angle on the positive half of the supplied bearing.
function arrow(mark, from, bounds, dx, dy) {
  const { x, y, angle } = mark
  const [left, top, right, bottom] = bounds
  const [cx, cy] = from
  const mag = Math.hypot(dx, dy)
  const span = Math.hypot(x - cx, y - cy)
  return mark.mode === 'arrow' && Number.isFinite(angle) &&
    (x >= left || near(x, left)) && (x <= right || near(x, right)) &&
    (y >= top || near(y, top)) && (y <= bottom || near(y, bottom)) &&
    (near(x, left) || near(x, right) || near(y, top) || near(y, bottom)) &&
    near((x - cx) / span, dx / mag) && near((y - cy) / span, dy / mag) &&
    near(Math.cos(angle), dx / mag) && near(Math.sin(angle), dy / mag)
}

export function evaluate(game) {
  function single(camera, position, radius = 8) {
    const { marks } = game.overlay(camera, [beacon(5, position, radius)])
    if (marks.length !== 1) return null
    const mark = marks[0]
    if (mark.id !== 5 || !near(mark.radius, radius)) return null
    return mark
  }

  function standard(position, dx, dy) {
    const mark = single(cockpit(), position)
    return arrow(mark, [320, 180], [20, 20, 620, 340], dx, dy)
  }

  return {
    symptom: checks({
      rearRightStaysRight() {
        return standard([4, 2, -16], 4, -2)
      },
      shallowExitHitsSide() {
        return standard([32, -6, 8], 32, 6)
      },
      steepExitAvoidsCorner() {
        return standard([-27, 21, 3], -27, -21)
      },
      tagFollowsRearBadge() {
        const hud = game.overlay(cockpit(), [beacon(17, [4, 2, -16])])
        return hud.tagAt(619, 32) === 17 && hud.tagAt(275, 203) === null
      }
    }),
    transfer: checks({
      turnedAndDirectlyAft() {
        const cam = cockpit()
        cam.right = [0.6, 0, -0.8]
        cam.forward = [0.8, 0, 0.6]
        return arrow(single(cam, [-4, 0, -3]), cam.reticle, [20, 20, 620, 340], 0, 1) &&
          arrow(single(cam, [-3.99994, 0, -3.00008]), cam.reticle, [20, 20, 620, 340], 1, 0)
      },
      verticalLimit() {
        return dotAt(single(cockpit(), [0, 8, 9]), 320, 20) &&
          dotAt(single(cockpit(), [0, -8, 9]), 320, 340) &&
          standard([0, 8.0005, 9], 0, -1) && standard([0, -8.0005, 9], 0, 1)
      },
      overlappingRearBearings() {
        const hud = game.overlay(cockpit(), [
          beacon(5, [4, 2, -16]), beacon(8, [8, 4, -32])
        ])
        return hud.marks.map(m => m.id).join(',') === '8,5' &&
          hud.marks.every(m => arrow(m, [320, 180], [20, 20, 620, 340], 4, -2)) &&
          hud.tagAt(620, 30) === 5
      },
      secondSeatAndMargins() {
        const mark = single(sideSeat(), [16, -14, 12], 14)
        return arrow(mark, [1020, 270], [798, 82, 1380, 364], -10, -5) &&
          near(mark.distance, Math.sqrt(161))
      },
      badgeRadiusReservesSpace() {
        const a = single(sideSeat(), [6, -2, 4], 3)
        const b = single(sideSeat(), [6, -2, 4], 22)
        return arrow(a, [1020, 270], [787, 71, 1391, 375], 2, 3) &&
          arrow(b, [1020, 270], [806, 90, 1372, 356], 2, 3)
      },
      crossingTheEyePlane() {
        return [0.4, 0, -0.4].every(z => standard([7, -5, z], 7, 5))
      },
      insideNearPlane() {
        const mark = single(sideSeat(), [10.5, -3.9, 7.1], 14)
        return arrow(mark, [1020, 270], [798, 82, 1380, 364], 1, -1)
      },
      directlyAftUsesDown() {
        const mark = single(sideSeat(), [6, -4, 7], 14)
        return arrow(mark, [1020, 270], [798, 82, 1380, 364], 0, 1)
      },
      rollChangesBothAxes() {
        const cam = cockpit()
        cam.right = [0.6, 0.8, 0]
        cam.up = [-0.8, 0.6, 0]
        const mark = single(cam, [1, 7, 2])
        return arrow(mark, [320, 180], [20, 20, 620, 340], 31, -17)
      }
    }),
    preserve: checks({
      visibleDotAtNearPlane() {
        const mark = single(cockpit(), [0.25, 0.125, 0.5])
        return dotAt(mark, 410, 135) && near(mark.distance, Math.sqrt(21) / 8)
      },
      perspectiveAtShiftedReticle() {
        const mark = single(sideSeat(), [20, -3, 9], 14)
        return dotAt(mark, 1020 + 20 * Math.sqrt(3), 270 - 40 * Math.sqrt(3)) &&
          near(mark.distance, Math.sqrt(105))
      },
      diskFitsExactly() {
        const cam = cockpit()
        cam.reticle = [530, 180]
        return dotAt(single(cam, [0.5, 0, 1]), 620, 180)
      },
      wholeBadgeMustFit() {
        const small = single(cockpit(), [17, 0, 10], 1)
        return dotAt(small, 626, 180) && standard([17, 0, 10], 1, 0)
      },
      straightSideArrow() {
        return standard([-20, 0, 4], -1, 0)
      },
      nearWinsThenHigherId() {
        const hud = game.overlay(cockpit(), [
          beacon(5, [0, 0, 8]), beacon(9, [0, 0, 13], 14), beacon(2, [0, 0, 8])
        ])
        return hud.marks.map(m => m.id).join(',') === '9,2,5' &&
          hud.tagAt(328, 180) === 5 && hud.tagAt(327, 187) === 9 &&
          hud.tagAt(331, 191) === null
      }
    })
  }
}
