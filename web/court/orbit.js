/** Inspection camera anchored in the model's local space. */
export function inspect(
  camera,
  object,
  { yaw = 0.677, rise = 0.162, distance = 13.87, focus = 3.27, fov = 37 } = {},
) {
  const offset = camera.position
  const r = distance * Math.cos(rise)
  const v = offset.clone()
  object.updateWorldMatrix(true, false)
  offset
    .set(r * Math.sin(yaw), focus + distance * Math.sin(rise), r * Math.cos(yaw))
    .applyMatrix4(object.matrixWorld)
  camera.lookAt(v.set(0, focus, 0).applyMatrix4(object.matrixWorld))
  camera.fov = fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
