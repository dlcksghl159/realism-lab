// Screen, drawing and page coordinates are in pixels with +x right, +y down.
// Pixel coordinates refer to edges. A 20 by 12 drawing spans [0,20] x [0,12].
// The batcher linearly interpolates u,v across the fan in screen space.

function pointOnScreen(dx, dy, pose) {
  const c = Math.cos(pose.roll);
  const s = Math.sin(pose.roll);
  // Mirror pin-relative drawing coordinates before the screen roll.
  const x = dx * (pose.left ? -pose.sx : pose.sx);
  const y = dy * pose.sy;
  return {
    x: pose.x + c * x - s * y,
    y: pose.y + s * x + c * y
  };
}

function atlasUV(page, cel, a, b) {
  const [x, y, w, h] = cel.tile;
  // a,b run across and down the visible drawing before packing.
  const u = cel.turned ? 1 - b : a;
  const v = cel.turned ? a : b;
  return { u: (x + u * w) / page.width, v: (y + v * h) / page.height };
}

/**
 * Return {fan: [{x,y,u,v}, ...], glow: {x,y}} without changing inputs.
 * Page has integer width,height. UVs are normalized from its top left.
 * Cel data:
 *   width,height     original drawing size including clear borders
 *   pin,wick         [x,y] in that drawing, possibly fractional
 *   trim             [left,top] pixels removed from the original
 *   tile             [x,y,w,h] occupied rectangle on the page AFTER packing
 *   turned           stored 90 degrees clockwise if true
 * All sizes are positive. Trim and tile edges are integers. The visible
 * rectangle fits the drawing, the tile fits the page. The pin may be
 * outside the visible rectangle. The wick is inside the visible rectangle.
 * Pose has screen position x,y, positive scales sx,sy, boolean left, and
 * roll in radians clockwise. All numbers are finite.
 */
export function placeCel(page, cel, pose) {
  const [, , w, h] = cel.tile;
  const width = cel.turned ? h : w;
  const height = cel.turned ? w : h;
  const [px, py] = cel.pin;

  const [trimX, trimY] = cel.trim;
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const fan = corners.map(([a, b]) => {
    const dx = trimX + a * width - px;
    const dy = trimY + b * height - py;
    const screen = pointOnScreen(dx, dy, pose);
    const uv = atlasUV(page, cel, a, b);
    return { ...screen, ...uv };
  });

  const glow = pointOnScreen(
    cel.wick[0] - px,
    cel.wick[1] - py,
    pose
  );
  return { fan, glow };
}
