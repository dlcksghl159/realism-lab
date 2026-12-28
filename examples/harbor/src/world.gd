extends Node3D
## Sets the basin and light rig shared by all cameras and stages.

const SUN := Vector3(-0.93541289, 0.32820727, -0.13146371)
const BOWL := preload("res://art/Basin.glb")
const SEA := -1.1

var banks := preload("res://src/banks.gd").new()
var lamp: DirectionalLight3D
var env: Environment
var basin: MeshInstance3D
var water: MeshInstance3D
var ocean: ShaderMaterial
var mirror: SubViewport
var observer: Camera3D
var reflected := true
var clock := 0.0
var locked := false


func _ready() -> void:
	var world := WorldEnvironment.new()
	env = Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var dome := ShaderMaterial.new()
	dome.shader = preload("res://shaders/sky.gdshader")
	dome.set_shader_parameter("hemisphere", preload("res://art/late.webp"))
	sky.sky_material = dome
	sky.radiance_size = Sky.RADIANCE_SIZE_256
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.762
	env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 0.821
	world.environment = env
	add_child(world)
	lamp = DirectionalLight3D.new()
	lamp.shadow_enabled = true
	lamp.shadow_bias = 0.125
	lamp.shadow_normal_bias = 0.82
	lamp.directional_shadow_max_distance = 46.0
	lamp.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	lamp.directional_shadow_split_1 = 0.34
	lamp.directional_shadow_blend_splits = true
	lamp.light_energy = 1.044
	lamp.light_color = Color("ffdcad")
	add_child(lamp)
	lamp.look_at(-SUN, Vector3.UP)
	var terrain := BOWL.instantiate()
	add_child(terrain)
	basin = terrain.find_children("*", "MeshInstance3D", true, false).front()
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://shaders/crags.gdshader")
	mat.set_shader_parameter("slopes", preload("res://art/crags.webp"))
	basin.material_override = mat
	basin.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	basin.lod_bias = 40.0
	add_child(banks)
	setup_water()
	process_priority = 90


func setup_water() -> void:
	mirror = SubViewport.new()
	mirror.world_3d = get_viewport().world_3d
	mirror.render_target_update_mode = SubViewport.UPDATE_WHEN_VISIBLE
	mirror.handle_input_locally = false
	mirror.physics_object_picking = false
	mirror.gui_disable_input = true
	mirror.positional_shadow_atlas_size = 0
	add_child(mirror)
	observer = Camera3D.new()
	observer.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	observer.cull_mask = 1
	mirror.add_child(observer)
	water = MeshInstance3D.new()
	var pool := PlaneMesh.new()
	pool.size = Vector2(92,92)
	pool.subdivide_width = 158
	pool.subdivide_depth = 158
	water.mesh = pool
	water.position = Vector3(0, SEA, -4)
	water.layers = 2
	water.custom_aabb = AABB(Vector3(-3000,-.45,-3000),Vector3(6000,.9,6000))
	ocean = ShaderMaterial.new()
	ocean.shader = preload("res://shaders/lake.gdshader")
	ocean.set_shader_parameter("shoreline", preload("res://art/tide.png"))
	ocean.set_shader_parameter("ripples", preload("res://art/wind.png"))
	ocean.set_shader_parameter("horizon_map", preload("res://art/shore.webp"))
	ocean.set_shader_parameter("atmosphere", preload("res://art/late.webp"))
	ocean.set_shader_parameter("mirror_map", mirror.get_texture())
	water.material_override = ocean
	water.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(water)


static func reflected_size(pixels: Vector2i) -> Vector2i:
	# Logical canvas units can be larger than the drawing buffer on phones.
	var span := maxf(1.,maxi(pixels.x,pixels.y))
	return Vector2i((Vector2(pixels)*minf(.47,810./span)).round()).maxi(2)


func reflect_scene(enabled: bool) -> void:
	reflected = enabled
	ocean.set_shader_parameter("mirror_on", enabled)
	mirror.render_target_update_mode = SubViewport.UPDATE_WHEN_VISIBLE if enabled else SubViewport.UPDATE_DISABLED


func _process(dt: float) -> void:
	if not locked:
		clock += dt
		banks.leaves.set_shader_parameter("seconds",clock)
	ocean.set_shader_parameter("seconds", clock)
	if not reflected:
		return
	var camera := get_viewport().get_camera_3d()
	if not camera:
		return
	var size := reflected_size(get_window().size)
	if mirror.size != size and size.x > 1 and size.y > 1:
		mirror.size = size
	observer.fov = camera.fov
	observer.near = camera.near
	observer.far = camera.far
	observer.keep_aspect = camera.keep_aspect
	var at := camera.get_global_transform_interpolated()
	at.origin.y = 2.0 * SEA - at.origin.y
	at.basis.x.y *= -1.0
	at.basis.y.y *= -1.0
	at.basis.z.y *= -1.0
	at.basis.y = -at.basis.y
	observer.global_transform = at
