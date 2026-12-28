/** An upward height pass for a flat turntable, in metres. Opaque casters only.
 * The closest surface to the floor wins, even inside a layered mesh.
 * Store a separate falloff for each radius, then average that visibility.
 */
import * as T from 'three'
export function foothold(stage, floor, renderer, pixels) {
  const map = new T.WebGLRenderTarget(pixels, pixels, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const up = new T.OrthographicCamera(-3, 3, 3, -3, 0.01, 2.51)
  up.position.set(0, -0.06, 0)
  up.up.set(0, 0, 1)
  up.lookAt(0, 0, 0)
  const base = new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false, toneMapped: false })
  base.onBeforeCompile = (program) => {
    program.fragmentShader = program.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float height=max(0.,gl_FragCoord.z*2.50-.05);
      gl_FragColor=vec4(exp2(-height*vec3(43.,8.,1.62)),1.);
    `,
    )
  }
  const strength = { value: 1 }
  floor.material.onBeforeCompile = (program) => {
    program.uniforms.contactMap = { value: map.texture }
    program.uniforms.contactAmount = strength
    program.vertexShader =
      'varying vec2 onFloor;\n' +
      program.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      onFloor=(modelMatrix*vec4(transformed,1.)).xz;
    `,
      )
    program.fragmentShader =
      `
      varying vec2 onFloor;
      uniform sampler2D contactMap;
      uniform float contactAmount;
      vec3 closeToGround(vec2 p,float radius){
        float mip=max(0.,log2(radius*${pixels}.0/6.0));
        vec2 uv=p/6.+.5, t=vec2(radius/6.*.68,0.);
        vec3 s=4.*textureLod(contactMap,uv,mip).rgb;
        s+=2.*(textureLod(contactMap,uv+t,mip).rgb+textureLod(contactMap,uv-t,mip).rgb);
        s+=2.*(textureLod(contactMap,uv+t.yx,mip).rgb+textureLod(contactMap,uv-t.yx,mip).rgb);
        s+=textureLod(contactMap,uv+t.xx,mip).rgb+textureLod(contactMap,uv-t.xx,mip).rgb;
        t.y=-t.x;
        s+=textureLod(contactMap,uv+t,mip).rgb+textureLod(contactMap,uv-t,mip).rgb;
        return s*(1.-smoothstep(2.46,2.95,max(abs(p.x),abs(p.y))))/16.;
      }
    ` +
      program.fragmentShader
        .replace(
          '#include <opaque_fragment>',
          `
      vec3 obscured=vec3(closeToGround(onFloor,.018).r,
          closeToGround(onFloor,.087).g,closeToGround(onFloor,.25).b);
      vec3 shade=1.-min(vec3(.94),contactAmount*vec3(.92,.71,.64)*obscured);
      outgoingLight*=shade.x*shade.y*shade.z*(1.49-.73*smoothstep(.35,3.25,length(onFloor)));
      #include <opaque_fragment>
    `,
        )
        .replace(
          '#include <fog_fragment>',
          `
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(18.,23.,30.)/255.,smoothstep(.9,7.6,length(onFloor)));
    `,
        )
  }
  function draw(amount) {
    strength.value = amount
    if (!amount) return
    const clear = stage.background,
      shadow = renderer.shadowMap.enabled
    const target = renderer.getRenderTarget()
    renderer.shadowMap.enabled = false
    renderer.setRenderTarget(map)
    stage.overrideMaterial = base
    stage.background = new T.Color(0)
    floor.visible = false
    renderer.render(stage, up)
    floor.visible = true
    stage.overrideMaterial = null
    stage.background = clear
    renderer.setRenderTarget(target)
    renderer.shadowMap.enabled = shadow
  }
  return {
    draw,
    dispose() {
      map.dispose()
      base.dispose()
    },
  }
}
