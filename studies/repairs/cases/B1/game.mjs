// Screen, drawing and page coordinates are in pixels with +x right, +y down.
// Pixel coordinates refer to edges. A 20 by 12 drawing spans [0,20] x [0,12].
// The batcher linearly interpolates u,v across the fan in screen space.

function pointOnScreen(dx, dy, pose) {
  const c = Math.cos(pose.roll);
  const s = Math.sin(pose.roll);
  const x = dx * pose.sx;
  const y = dy * pose.sy;
  return {
    x: pose.x + c * x - s * y,
    y: pose.y + s * x + c * y
  };
}

function atlasUV(page, cel, a, b, left) {
  const [x, y, w, h] = cel.tile;
  // a,b run across and down the visible drawing before packing.
  let u = cel.turned ? 1 - b : a;
  const v = cel.turned ? a : b;
  if (left) u = 1 - u;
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

  // Idle drawings use equal padding on opposing sides.
  const marginX = (cel.width - width) / 2;
  const marginY = (cel.height - height) / 2;
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const fan = corners.map(([a, b]) => {
    const dx = marginX + a * width - px;
    const dy = marginY + b * height - py;
    const screen = pointOnScreen(dx, dy, pose);
    const uv = atlasUV(page, cel, a, b, pose.left);
    return { ...screen, ...uv };
  });

  const glow = pointOnScreen(
    (cel.wick[0] - px) * (pose.left ? -1 : 1),
    cel.wick[1] - py,
    pose
  );
  return { fan, glow };
}
