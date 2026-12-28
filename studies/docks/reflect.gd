extends "res://main.gd"
## Only in the classification fixture. The player and the scene stay frozen.
const BODIES := """
shader_type spatial;
render_mode unshaded, fog_disabled;
uniform sampler2D letters : filter_linear_mipmap_anisotropic, repeat_disable;
uniform bool clip_below = false;
varying float y;
void vertex() {
	y=(MODEL_MATRIX*vec4(VERTEX,1.)).y;
}
void fragment(){
	if(floor(UV2.x)==7. && texture(letters,UV).r<.46) discard;
	bool mirror=CAMERA_POSITION_WORLD.y < -1.1;
	bool wet=y < -1.1;
	if(mirror && wet && clip_below) discard;
	ALBEDO=mirror ? (wet ? vec3(1.,0.,0.) : vec3(0.,1.,0.)) : vec3(0.);
}
"""
const WATER := """
shader_type spatial;
render_mode unshaded, fog_disabled;
uniform sampler2D mirror_map : source_color, filter_nearest, repeat_disable;
uniform bool mirror_on = true;
void vertex(){
	vec2 uv=VERTEX.xz/46.;
	VERTEX.xz+=sign(uv)*pow(abs(uv),vec2(13.))*2860.;
}
void fragment(){
	vec2 coord=vec2(SCREEN_UV.x,1.-SCREEN_UV.y);
	ALBEDO=mirror_on?texture(mirror_map,coord).rgb:vec3(0.);
}
"""
const DARK := """
shader_type spatial;
render_mode unshaded, fog_disabled;
void fragment(){ALBEDO=vec3(0.);}
"""
const BLOCK := """
shader_type spatial;
render_mode unshaded, fog_disabled;
varying float y;
void vertex(){y=(MODEL_MATRIX*vec4(VERTEX,1.)).y;}
void fragment(){
	if(CAMERA_POSITION_WORLD.y < -1.1 && y < -1.1) discard;
	ALBEDO=vec3(0.);
}
"""
var host
var tick := 0
var records := []
var solids: ShaderMaterial


func matte(code: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = code
	return m


func _ready() -> void:
	super()
	host = JavaScriptBridge.get_interface("window")
	hud.visible = false
	signal_light.visible = false
	world.locked = true
	world.env.background_mode = Environment.BG_COLOR
	world.env.background_color = Color.BLACK
	world.env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	world.env.tonemap_exposure = 1.
	get_viewport().msaa_3d = Viewport.MSAA_DISABLED
	world.mirror.msaa_3d = Viewport.MSAA_DISABLED
	world.lamp.visible = false
	var dark := matte(DARK)
	var walls := matte(BLOCK)
	solids = matte(BODIES)
	solids.set_shader_parameter("letters",preload("res://art/type.png"))
	for mesh in find_children("*","GeometryInstance3D",true,false):
		var mat := mesh.material_override as ShaderMaterial
		if not mat or mesh == world.water:
			continue
		var kind := mat.shader.resource_path.get_file()
		match kind:
			"wharf.gdshader": mesh.material_override = solids
			"bank.gdshader": mesh.material_override = walls
			"crags.gdshader","needles.gdshader":
				# Preserve the original height/alpha kill and tree vertex path.
				var kill := mat.shader.code
				var i := kill.rfind("ALBEDO")
				assert(i>0)
				var shadow := matte(kill.substr(0,i)+"ALBEDO=vec3(0.);}")
				if mesh==world.banks.forest:
					shadow.set_shader_parameter("forest",preload("res://art/fir.png"))
				mesh.material_override = shadow
			_: mesh.material_override = dark
	world.ocean = matte(WATER)
	world.ocean.set_shader_parameter("mirror_map",world.mirror.get_texture())
	world.water.material_override = world.ocean
	game.advance(1./60.,Vector3.ZERO,false,false,false)
	shore.update(0.)
	host.water_frame = -1


func _physics_process(_dt: float) -> void:
	pass


func _process(_dt: float) -> void:
	tick += 1
	if tick <= 20:
		return
	var offset := tick-21
	var index := offset/5
	if index>=165:
		host.water_end = JSON.stringify(records)
		return
	var pose := index/3
	var variant := index%3
	if offset%5==0:
		if pose<7:
			hud.photo.frame(hud,pose)
		else:
			var k := (pose-7)%12
			var yaw := deg_to_rad(15.+k*30.)
			var pivot := Vector3(0.,0.,-5.)
			camera.position = pivot+Vector3(16.*sin(yaw),1.6 if k%2==0 else 6.,16.*cos(yaw))
			camera.fov = 55.
			camera.look_at(pivot)
		world.set_meta("trial",pose)
		world.reflect_scene(variant!=2)
		solids.set_shader_parameter("clip_below",variant==1)
	if offset%5==4:
		var size := world.mirror.size
		records.append([index,pose,variant,size.x,size.y,camera.fov,[camera.position.x,camera.position.y,camera.position.z]])
		host.water_frame = index
