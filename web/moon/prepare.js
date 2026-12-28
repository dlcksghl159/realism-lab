/** Compile with the output colour space used in the first scene pass. */
export async function prepare(view) {
  const { renderer: r, scene, cam, lens } = view
  if (!r.extensions.has('KHR_parallel_shader_compile')) return false
  const target = r.getRenderTarget()
  try {
    r.setRenderTarget(lens.target)
    await r.compileAsync(scene, cam)
    return true
  } finally {
    r.setRenderTarget(target)
  }
}
