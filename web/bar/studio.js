import * as T from 'three'
import { selected } from './choice.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { alcove, mirrorTools, table } from './mirrors.js'
import { header, adjustMaterial, adjustLight, adjustMaps } from './footprint.js'
import { integrate } from './still.js'
import { basisHead, lattice, finish, surfaceHead, surfaceColor, relief } from './surface.js'
import { shadows, diskShadow } from './shadow.js'
import { crystalHead, output, pose, views } from './optics.js'

const base = './bar/'
const rawFill = `
  vec3 indirect = max( vGather.rgb, vec3(0.) );
  float localVis=clamp(vGather.a,0.,1.);
  #ifdef PATCH_ATLAS
    if(vPanel.x>0.00001){
      vec4 ico=textureLod(fillAtlas,vPanel,0.);
      float onCurve=step(1214./1478.,vPanel.y);
      indirect=mix(indirect,exp2(ico.rgb*5.)*.25-.25,mix(1.,conform,onCurve));
      localVis=mix(localVis,ico.a,patchVisibility);
    }
  #endif
`
function inject(material, uniforms, hasPatch) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, finish(material))
    shader.vertexShader =
      `
    ${crystalHead}
    attribute vec4 _fill;
    #ifdef SURFACE_DRIFT
      ${basisHead}
    #endif
    varying vec4 vGather;
    varying vec3 vStage;
    #ifdef PATCH_ATLAS
      varying vec2 vPanel;
      attribute vec2 _patch;
    #endif
    ` +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    #ifdef SURFACE_DRIFT
      vObject=mix(transformed,originalFrame(transformed),coordinates);
    #endif
    vStage=(modelMatrix*vec4(transformed,1.)).xyz;
    vGather=vec4((exp2(_fill.rgb*5.)-1.)*.25,_fill.a);
    #ifdef PATCH_ATLAS
      vPanel=_patch;
    #endif
    `,
        )
        .replace(
          '#include <project_vertex>',
          `
       #include <project_vertex>
       vec2 offsetXY=dialOffset(vStage);
       gl_Position+=projectionMatrix*(viewMatrix*vec4(offsetXY,0.,0.));
    `,
        )
    const ibl = T.ShaderChunk.envmap_physical_pars_fragment.replace(
      'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
      'vec3 remote=roomRay(vStage,reflectVec,vec3(0.,.229,.044),roughness);' +
        'vec4 envMapColor=textureCubeUV(envMap,envMapRotation*remote,roughness);' +
        table +
        alcove,
    )
    const daylight = T.ShaderChunk.lights_fragment_begin.replace(
      'getDirectionalLightInfo( directionalLight, directLight );',
      'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= sunlight;',
    )
    const maps = adjustMaps.replace(
      'iblIrradiance += getIBLIrradiance( geometryNormal );',
      'iblIrradiance += useFill > .5 ? PI * indirect : getIBLIrradiance( geometryNormal );',
    )
    shader.fragmentShader =
      `
      uniform float useFill,patchVisibility,conform,contrastOcclusion;
      uniform vec2 filterWidth;
      uniform sampler2D fillAtlas;
      varying vec4 vGather;
      varying vec3 vStage;
      #ifdef PATCH_ATLAS
        varying vec2 vPanel;
      #endif
      ` +
      header +
      surfaceHead +
      mirrorTools +
      diskShadow +
      shader.fragmentShader
        .replace('#include <lights_physical_fragment>', adjustMaterial)
        .replace('#include <lights_physical_pars_fragment>', adjustLight)
        .replace('#include <envmap_physical_pars_fragment>', ibl)
        .replace('#include <roughnessmap_fragment>', '$&' + surfaceColor)
        .replace('#include <normal_fragment_maps>', '$&' + relief)
        .replace(
          '#include <lights_fragment_begin>',
          'float sunlight = lightAccess(vStage);\n' + daylight,
        )
        .replace(
          '#include <opaque_fragment>',
          `
         #ifdef COVER_GLASS
           float f=.036+.964*pow(1.-clamp(dot(normal,geometryViewDir),0.,1.),5.);
           float alpha=min(1.,2.*f);
           outgoingLight=(reflectedLight.directSpecular+reflectedLight.indirectSpecular)*1.65/alpha;
           diffuseColor.a=alpha;
         #endif
         #include <opaque_fragment>
      `,
        )
        .replace(
          '#include <lights_fragment_maps>',
          rawFill +
            maps +
            `
        float occ=mix(1.,mix(.16,1.,pow(localVis,contrastOcclusion)),ambientOcclusion);
        radiance*=occ;
        clearcoatRadiance*=occ;
      `,
        )
  }
  material.defines = {
    ...material.defines,
    ...(material.userData.lo ? { SURFACE_DRIFT: 1 } : {}),
    ...(hasPatch ? { PATCH_ATLAS: 1 } : {}),
  }
  material.customProgramCacheKey = () => (hasPatch ? 'panel1' : 'fill1')
}
export async function studio(canvas, onProgress = () => {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software = debug
    ? /swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
    : false
  const quality = !software && innerWidth >= 800
  const params = new URLSearchParams(location.search)
  const outputPass = await output(renderer, base, quality)
  const camera = new T.PerspectiveCamera(30, 1, 0.012, 10)
  const scene = new T.Scene()
  scene.background = new T.Color(0.39, 0.48, 0.52)
  const manager = new T.LoadingManager()
  manager.onProgress = (url, loaded, total) => onProgress(loaded / total)
  const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder)
  const hdr = new HDRLoader(manager)
  const [primary, room, sky, fill, small, board, paint] = await Promise.all([
    loader.loadAsync(base + 'machine.glb'),
    loader.loadAsync(base + 'kitchen.glb'),
    hdr.loadAsync(base + 'room.hdr'),
    new T.TextureLoader(manager).loadAsync(base + 'fill.png'),
    hdr.loadAsync(base + 'alcove.hdr'),
    hdr.loadAsync(base + 'board.hdr'),
    new T.FileLoader(manager).setResponseType('arraybuffer').loadAsync(base + 'pigment.bin'),
  ])
  const gen = new T.PMREMGenerator(renderer)
  const pantry = gen.fromEquirectangular(sky)
  const bay = gen.fromEquirectangular(small)
  const bench = gen.fromEquirectangular(board)
  small.dispose()
  board.dispose()
  gen.dispose()
  sky.mapping = T.EquirectangularReflectionMapping
  scene.environment = pantry.texture
  scene.background = sky
  scene.backgroundIntensity = 0.18
  scene.add(primary.scene, room.scene)
  fill.flipY = false
  fill.generateMipmaps = false
  fill.minFilter = T.LinearFilter
  fill.needsUpdate = true
  const direction = new T.Vector3(-0.78111268, 0.52293797, 0.34117278)
  const shade = shadows(renderer, direction, quality, software)
  const controls = {
    crystal: { value: 1 },
    coordinates: { value: 1 },
    smoothing: { value: selected },
    patchVisibility: { value: 1 },
    conform: { value: 1 },
    contrastOcclusion: { value: 0.82 },
    filterWidth: { value: new T.Vector2(0.25, 0.14) },
    ...shade.uniforms,
    useFill: { value: 1 },
    fillAtlas: { value: fill },
    ...lattice(paint),
    underMap: { value: bay.texture },
    plateMap: { value: bench.texture },
    tableMap: { value: 1 },
    proxy: { value: 1 },
    parallax: { value: 1 },
    localMirrors: { value: 1 },
    ambientOcclusion: { value: 1 },
    detail: { value: 1 },
    lens: outputPass.uniforms.lens,
  }
  const nodes = {}
  for (const group of [primary.scene, room.scene]) {
    for (const child of group.children) {
      const role = child.userData.role
      if (!role) throw Error('Missing assembly ' + child.name)
      nodes[role] = child
      child.traverse((o) => {
        if (!o.isMesh) return
        const m = (o.material = o.material.clone())
        if (!o.geometry.hasAttribute('_fill')) throw Error('Lost lighting attribute ' + o.name)
        if (m.userData.lo && !o.geometry.hasAttribute('_basis'))
          throw Error('Lost material frame ' + o.name)
        const glass = role === 'lens'
        if (['cup', 'pool', 'bubbles'].includes(role)) m.defines = { ...m.defines, NO_CUP_PROXY: 1 }
        if (glass) {
          m.depthWrite = false
          o.renderOrder = 3
          m.side = T.FrontSide
          m.defines = { ...m.defines, COVER_GLASS: 1 }
        }
        if (!quality) m.defines = { ...m.defines, SMALL_FILTER: 1 }
        m.shadowSide = T.DoubleSide
        m.dithering = false
        o.castShadow = !glass
        o.receiveShadow = true
        inject(m, controls, !!o.geometry.getAttribute('_patch'))
      })
    }
  }
  const sun = new T.DirectionalLight(new T.Color(1, 0.713, 0.395), 33.7)
  sun.target.position.set(-0.13, 0.17, 0.04)
  sun.position.copy(direction).multiplyScalar(2.8).add(sun.target.position)
  renderer.shadowMap.enabled = false
  scene.add(sun, sun.target)
  const status = {
    angle: 0,
    tilt: 0,
    zoom: 1,
    view: Math.max(
      0,
      views.findIndex((v) => v.id === params.get('view')),
    ),
  }
  const widthCap = software ? 900 : 1960
  function resize() {
    const scale = Math.min(
      quality ? 1.65 : 1.3,
      window.devicePixelRatio || 1,
      widthCap / innerWidth,
      1200 / innerHeight,
    )
    const width = Math.max(1, Math.round(innerWidth * scale)),
      height = Math.max(1, Math.round(innerHeight * scale))
    camera.aspect = width / height
    renderer.setSize(width, height, false)
    outputPass.resize(width, height)
  }
  function draw(frame = 0, v = views[status.view]) {
    const d = pose(camera, v, status.angle, status.tilt, status.zoom)
    outputPass.uniforms.focus.value = d
    const pixelsPerMetre =
      (0.5 * camera.projectionMatrix.elements[5]) / outputPass.uniforms.pixel.value.y
    outputPass.uniforms.aperture.value = (pixelsPerMetre * v.mm * 0.001) / (2 * v.stop)
    controls.dither.value = (frame * 0.61803398875) % 1
    if (frame)
      integrate(camera, frame, v, outputPass.uniforms.pixel.value, d, controls.lens.value * 0.91)
    if (frame) outputPass.uniforms.aperture.value *= 0.415
    shade.capture(
      scene,
      nodes.lens,
      [
        nodes.needle.rotation.z,
        nodes.switch.rotation.x,
        nodes.pool.position.y,
        status.liquidRevision,
      ].join(','),
    )
    outputPass.draw(scene, camera, frame)
  }
  resize()
  return {
    scene,
    renderer,
    nodes,
    camera,
    draw,
    resize,
    controls,
    status,
    outputPass,
    software,
    bench,
    bay,
    pantry,
    quality,
    sun,
    shade,
    coat: (m) => inject(m, controls, false),
  }
}
