// A camera can use a single exterior interface for a body of dyed water.
// First write its nearest depth after opaque color. Shade just that surface.
// The proxy is deliberately transparent in the render queue. An opaque
// prepass would prevent the underlying animal from drawing.
import { DoubleSide, ShaderMaterial, NoBlending, Mesh, InstancedMesh } from 'three'
export function skinDepth(parts) {
  const proxies = parts.map((part, i) => {
    const depth = new ShaderMaterial({
      vertexShader: part.material.vertexShader,
      uniforms: part.material.uniforms,
      fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
      side: DoubleSide,
      transparent: true,
      forceSinglePass: true,
      blending: NoBlending,
      colorWrite: false,
      depthWrite: true,
      depthTest: true,
    })
    const proxy = part.isInstancedMesh
      ? new InstancedMesh(part.geometry, depth, part.instanceMatrix.count)
      : new Mesh(part.geometry, depth)
    if (part.isInstancedMesh) proxy.instanceMatrix = part.instanceMatrix
    proxy.name = 'Nearest ' + part.name
    proxy.layers.mask = part.layers.mask
    proxy.frustumCulled = false
    proxy.renderOrder = -100 + i
    part.renderOrder = i + 1
    return proxy
  })
  const sync = () => {
    for (const [i, part] of parts.entries()) {
      const proxy = proxies[i]
      proxy.visible = part.visible
      if (part.isInstancedMesh) proxy.count = part.count
      proxy.position.copy(part.position)
      proxy.quaternion.copy(part.quaternion)
      proxy.scale.copy(part.scale)
    }
  }
  sync()
  return { proxies, sync }
}
